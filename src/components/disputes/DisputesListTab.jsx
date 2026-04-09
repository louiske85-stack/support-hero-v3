import React, { useState, useMemo, useRef } from 'react';
import { 
  Search, ChevronRight, X, AlertCircle, Clock, TrendingUp, 
  Euro, Upload, Package, FileText, Trash2, FileX, Check, Shield,
  Loader2, CheckCircle, XCircle, Percent, CreditCard, BarChart3
} from 'lucide-react';
import { toast } from 'sonner';

// ============ INITIAL DATA ============
const INITIAL_DISPUTES = [
  {
    id: 'DIS-001',
    provider: 'paypal',
    status: 'offen',
    betrag: 149.99,
    kunde: { name: 'Max Müller', email: 'max@email.de' },
    bestellung: { id: 'ORD-98765', datum: '2026-01-15' },
    grund: 'Artikel nicht erhalten',
    grundKategorie: 'item_not_received',
    erstellt: '2026-02-01',
    frist: '2026-03-15',
    tageVerbleibend: 5,
    produkte: [{ name: 'Sneaker Classic', sku: 'SHO-004', menge: 1, preis: 149.99 }],
    dokumente: [],
    antwort: '',
  },
  {
    id: 'DIS-002',
    provider: 'shopify',
    status: 'offen',
    betrag: 89.99,
    kunde: { name: 'Lisa Schmidt', email: 'lisa@email.de' },
    bestellung: { id: 'ORD-98764', datum: '2026-01-12' },
    grund: 'Nicht autorisierte Transaktion',
    grundKategorie: 'unauthorized',
    erstellt: '2026-02-03',
    frist: '2026-03-13',
    tageVerbleibend: 3,
    produkte: [{ name: 'Basic T-Shirt', sku: 'TSH-001', menge: 3, preis: 29.99 }],
    dokumente: [],
    antwort: '',
  },
  {
    id: 'DIS-003',
    provider: 'paypal',
    status: 'gewonnen',
    betrag: 59.99,
    kunde: { name: 'Tom Weber', email: 'tom@email.de' },
    bestellung: { id: 'ORD-98763', datum: '2026-01-10' },
    grund: 'Doppelt belastet',
    grundKategorie: 'duplicate',
    erstellt: '2026-01-20',
    frist: '2026-02-05',
    abgeschlossen: '2026-02-02',
    produkte: [],
    dokumente: [{ id: 1, name: 'beweis_1.pdf', size: 102400 }],
    antwort: 'Rückerstattung war bereits erfolgt.',
  },
  {
    id: 'DIS-004',
    provider: 'airwallex',
    status: 'offen',
    betrag: 199.99,
    kunde: { name: 'Anna Berg', email: 'anna@email.de' },
    bestellung: { id: 'ORD-98760', datum: '2026-01-08' },
    grund: 'Erheblich abweichend von Beschreibung',
    grundKategorie: 'not_as_described',
    erstellt: '2026-02-05',
    frist: '2026-03-20',
    tageVerbleibend: 10,
    produkte: [{ name: 'Winterjacke Premium', sku: 'JAC-002', menge: 1, preis: 199.99 }],
    dokumente: [],
    antwort: '',
  },
  {
    id: 'DIS-005',
    provider: 'shopify',
    status: 'verloren',
    betrag: 79.99,
    kunde: { name: 'Peter Schulz', email: 'peter@email.de' },
    bestellung: { id: 'ORD-98755', datum: '2026-01-05' },
    grund: 'Artikel nicht erhalten',
    grundKategorie: 'item_not_received',
    erstellt: '2026-01-15',
    frist: '2026-01-30',
    abgeschlossen: '2026-01-28',
    produkte: [],
    dokumente: [],
    antwort: '',
  },
  {
    id: 'DIS-006',
    provider: 'airwallex',
    status: 'angefochten',
    betrag: 249.99,
    kunde: { name: 'Sarah Klein', email: 'sarah@email.de' },
    bestellung: { id: 'ORD-98750', datum: '2026-01-02' },
    grund: 'Nicht wie beschrieben',
    grundKategorie: 'not_as_described',
    erstellt: '2026-01-10',
    frist: '2026-01-25',
    tageVerbleibend: 8,
    produkte: [{ name: 'Laptop Stand Pro', sku: 'ACC-012', menge: 1, preis: 249.99 }],
    dokumente: [{ id: 1, name: 'fotos.zip', size: 2048000 }, { id: 2, name: 'versandnachweis.pdf', size: 51200 }],
    antwort: 'Der Artikel entspricht exakt der Beschreibung. Fotos und Versandnachweis anbei.',
  },
];

const PROVIDERS = [
  { id: 'alle', label: 'Alle' },
  { id: 'paypal', label: 'PayPal' },
  { id: 'shopify', label: 'Shopify Payments' },
  { id: 'airwallex', label: 'Airwallex' },
];

const PROVIDER_NAMES = {
  paypal: 'PayPal',
  shopify: 'Shopify Payments',
  airwallex: 'Airwallex',
};

// ============ COMPONENTS ============

const StatsCard = ({ label, value, sublabel, icon: Icon, iconColor = 'text-gray-400', highlighted }) => (
  <div className={`rounded-2xl border p-5 ${
    highlighted ? 'bg-red-50 border-red-200' : 'bg-white border-gray-200'
  }`}>
    <div className="flex items-start justify-between">
      <div>
        <p className="text-sm text-gray-500">{label}</p>
        <p className={`text-2xl font-bold mt-1 ${highlighted ? 'text-red-600' : 'text-gray-900'}`}>{value}</p>
        <p className="text-xs text-gray-400 mt-0.5">{sublabel}</p>
      </div>
      <Icon className={`w-5 h-5 ${iconColor}`} />
    </div>
  </div>
);

const StatusBadge = ({ status }) => {
  const styles = {
    offen: { bg: 'bg-amber-100', text: 'text-amber-700', dot: 'bg-amber-500', label: 'Offen' },
    angefochten: { bg: 'bg-blue-100', text: 'text-blue-700', dot: 'bg-blue-500', label: 'Angefochten' },
    gewonnen: { bg: 'bg-emerald-100', text: 'text-emerald-700', dot: 'bg-emerald-500', label: 'Gewonnen' },
    verloren: { bg: 'bg-red-100', text: 'text-red-700', dot: 'bg-red-500', label: 'Verloren' },
  };
  
  const s = styles[status] || styles.offen;
  
  return (
    <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium ${s.bg} ${s.text}`}>
      <span className={`w-1.5 h-1.5 rounded-full ${s.dot}`} />
      {s.label}
    </span>
  );
};

const DetailRow = ({ label, value, sublabel, isLink, onClick }) => (
  <div className="flex items-start justify-between py-3 border-b border-gray-100 last:border-0">
    <span className="text-sm text-gray-500">{label}</span>
    <div className="text-right">
      {isLink ? (
        <button 
          onClick={onClick}
          className="text-sm font-medium text-violet-600 hover:text-violet-700 hover:underline"
        >
          {value}
        </button>
      ) : (
        <span className="text-sm font-medium text-gray-900">{value}</span>
      )}
      {sublabel && <p className="text-xs text-gray-500 mt-0.5">{sublabel}</p>}
    </div>
  </div>
);

// ============ CASE SLIDEOUT ============

const CaseSlideout = ({ dispute, onUpdate, onClose }) => {
  const [activeTab, setActiveTab] = useState('details');
  const [loadingAction, setLoadingAction] = useState(null);
  
  // Lokale States für Bearbeitung
  const [dokumente, setDokumente] = useState(dispute.dokumente || []);
  const [antwortText, setAntwortText] = useState(dispute.antwort || '');
  const [uploadProgress, setUploadProgress] = useState(null);
  
  const fileInputRef = useRef(null);
  
  // Debug log
  console.log('CaseSlideout rendered, status:', dispute.status);
  
  const formatCurrency = (amount) => new Intl.NumberFormat('de-DE', { style: 'currency', currency: 'EUR' }).format(amount);
  
  // === DOKUMENT HOCHLADEN ===
  const handleFileSelect = (e) => {
    const files = Array.from(e.target.files);
    if (files.length === 0) return;
    
    files.forEach(file => {
      setUploadProgress({ name: file.name, progress: 0 });
      
      let progress = 0;
      const interval = setInterval(() => {
        progress += 20;
        if (progress >= 100) {
          clearInterval(interval);
          const newDoc = {
            id: Date.now() + Math.random(),
            name: file.name,
            size: file.size,
            type: file.type,
            uploadedAt: new Date().toISOString(),
          };
          setDokumente(prev => [...prev, newDoc]);
          setUploadProgress(null);
          toast.success(`${file.name} hochgeladen`);
        } else {
          setUploadProgress({ name: file.name, progress });
        }
      }, 150);
    });
    
    e.target.value = '';
  };
  
  // === DOKUMENT ENTFERNEN ===
  const handleRemoveDoc = (docId) => {
    setDokumente(prev => prev.filter(d => d.id !== docId));
    toast.success('Dokument entfernt');
  };
  
  // === DISPUTE AKZEPTIEREN ===
  const handleAkzeptieren = () => {
    console.log('Akzeptieren clicked');
    const confirmed = window.confirm(
      `Möchten Sie diesen Dispute wirklich akzeptieren?\n\nDer Betrag von ${formatCurrency(dispute.betrag)} wird dem Kunden erstattet.`
    );
    
    if (!confirmed) return;
    
    setLoadingAction('akzeptieren');
    
    setTimeout(() => {
      const updatedDispute = {
        ...dispute,
        status: 'verloren',
        abgeschlossen: new Date().toISOString(),
        dokumente,
        antwort: antwortText,
      };
      
      onUpdate(updatedDispute);
      toast.success('Dispute akzeptiert. Der Betrag wird erstattet.');
      setLoadingAction(null);
      onClose();
    }, 1000);
  };
  
  // === DISPUTE ANFECHTEN ===
  const handleAnfechten = () => {
    console.log('Anfechten clicked, dokumente:', dokumente.length);
    if (dokumente.length === 0) {
      toast.error('Bitte laden Sie mindestens ein Beweis-Dokument hoch.');
      setActiveTab('dokumente');
      return;
    }
    
    const confirmed = window.confirm(
      `Möchten Sie diesen Dispute anfechten?\n\nIhre Beweise (${dokumente.length} Dokument(e)) werden an ${PROVIDER_NAMES[dispute.provider]} übermittelt.`
    );
    
    if (!confirmed) return;
    
    setLoadingAction('anfechten');
    
    setTimeout(() => {
      const updatedDispute = {
        ...dispute,
        status: 'angefochten',
        dokumente,
        antwort: antwortText,
        angefochtentAm: new Date().toISOString(),
      };
      
      onUpdate(updatedDispute);
      toast.success(`Dispute erfolgreich angefochten! ${PROVIDER_NAMES[dispute.provider]} wird Ihren Fall prüfen.`);
      setLoadingAction(null);
      onClose();
    }, 1500);
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      
      {/* Backdrop */}
      <div 
        className="absolute inset-0 bg-black/20 backdrop-blur-sm" 
        onClick={onClose} 
      />
      
      {/* Slideout Panel */}
      <div 
        className="relative bg-white w-full max-w-md h-full shadow-2xl flex flex-col"
        style={{ animation: 'slideInRight 0.3s ease-out' }}
      >
        
        {/* === HEADER === */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
          <div>
            <div className="flex items-center gap-3">
              <h2 className="text-base font-semibold text-gray-900">#{dispute.id}</h2>
              <StatusBadge status={dispute.status} />
            </div>
            <p className="text-sm text-gray-500">{PROVIDER_NAMES[dispute.provider]}</p>
          </div>
          <button 
            onClick={onClose}
            className="p-2 hover:bg-gray-100 rounded-xl transition-colors"
          >
            <X className="w-5 h-5 text-gray-400" />
          </button>
        </div>
        
        {/* === TABS === */}
        <div className="px-6 border-b border-gray-100">
          <div className="flex items-center gap-6">
            {[
              { id: 'details', label: 'Details' },
              { id: 'dokumente', label: 'Dokumente', count: dokumente.length },
              { id: 'antwort', label: 'Antwort' },
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`py-3 text-sm font-medium border-b-2 transition-colors ${
                  activeTab === tab.id
                    ? 'text-violet-600 border-violet-600'
                    : 'text-gray-500 border-transparent hover:text-gray-700'
                }`}
              >
                {tab.label}
                {tab.count !== undefined && tab.count > 0 && (
                  <span className="ml-1.5 px-1.5 py-0.5 bg-violet-100 text-violet-700 rounded text-xs">
                    {tab.count}
                  </span>
                )}
              </button>
            ))}
          </div>
        </div>
        
        {/* === CONTENT === */}
        <div className="flex-1 overflow-y-auto p-6">
          
          {/* DETAILS TAB */}
          {activeTab === 'details' && (
            <div className="space-y-6">
              
              {/* Betrag */}
              <div className="text-center py-6 bg-gray-50 rounded-2xl">
                <p className="text-3xl font-bold text-gray-900">{formatCurrency(dispute.betrag)}</p>
                <p className="text-sm text-gray-500 mt-1">Streitbetrag</p>
              </div>
              
              {/* Frist Warnung */}
              {dispute.status === 'offen' && dispute.tageVerbleibend && (
                <div className={`p-4 rounded-xl flex items-start gap-3 ${
                  dispute.tageVerbleibend <= 3 
                    ? 'bg-red-50 border border-red-100' 
                    : 'bg-amber-50 border border-amber-100'
                }`}>
                  <Clock className={`w-5 h-5 flex-shrink-0 mt-0.5 ${
                    dispute.tageVerbleibend <= 3 ? 'text-red-500' : 'text-amber-500'
                  }`} />
                  <div>
                    <p className={`text-sm font-medium ${
                      dispute.tageVerbleibend <= 3 ? 'text-red-700' : 'text-amber-700'
                    }`}>
                      Frist in {dispute.tageVerbleibend} Tagen
                    </p>
                    <p className="text-xs text-gray-500 mt-0.5">
                      Antwort erforderlich bis {new Date(dispute.frist).toLocaleDateString('de-DE')}
                    </p>
                  </div>
                </div>
              )}
              
              {/* Details Liste */}
              <div className="space-y-1">
                <DetailRow label="Grund" value={dispute.grund} />
                <DetailRow 
                  label="Kunde" 
                  value={dispute.kunde.name} 
                  sublabel={dispute.kunde.email} 
                />
                <DetailRow 
                  label="Bestellung" 
                  value={`#${dispute.bestellung.id}`} 
                  isLink 
                />
                <DetailRow 
                  label="Erstellt" 
                  value={new Date(dispute.erstellt).toLocaleDateString('de-DE')} 
                />
                <DetailRow 
                  label="Zahlungsanbieter" 
                  value={PROVIDER_NAMES[dispute.provider]} 
                />
              </div>
              
              {/* Betroffene Produkte */}
              {dispute.produkte && dispute.produkte.length > 0 && (
                <div>
                  <h3 className="text-sm font-medium text-gray-900 mb-3">Betroffene Produkte</h3>
                  <div className="space-y-2">
                    {dispute.produkte.map((produkt, i) => (
                      <div key={i} className="flex items-center justify-between p-3 bg-gray-50 rounded-xl">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 bg-gray-200 rounded-lg flex items-center justify-center">
                            <Package className="w-5 h-5 text-gray-400" />
                          </div>
                          <div>
                            <p className="text-sm font-medium text-gray-900">{produkt.name}</p>
                            <p className="text-xs text-gray-500">{produkt.sku} • Menge: {produkt.menge}</p>
                          </div>
                        </div>
                        <p className="text-sm font-medium text-gray-900">{formatCurrency(produkt.preis)}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}
              
            </div>
          )}
          
          {/* DOKUMENTE TAB */}
          {activeTab === 'dokumente' && (
            <div className="space-y-4">
              
              {/* Upload Area */}
              <div 
                onClick={() => fileInputRef.current?.click()}
                className="border-2 border-dashed border-gray-200 rounded-xl p-8 text-center hover:border-violet-500 hover:bg-violet-50/50 transition-all cursor-pointer"
              >
                <input
                  ref={fileInputRef}
                  type="file"
                  multiple
                  accept=".pdf,.png,.jpg,.jpeg,.doc,.docx"
                  onChange={handleFileSelect}
                  className="hidden"
                />
                <Upload className="w-8 h-8 text-gray-400 mx-auto mb-3" />
                <p className="text-sm font-medium text-gray-700">Beweise hochladen</p>
                <p className="text-xs text-gray-400 mt-1">PDF, PNG, JPG, DOC bis 10MB</p>
              </div>
              
              {/* Upload Progress */}
              {uploadProgress && (
                <div className="p-3 bg-violet-50 border border-violet-100 rounded-xl">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm text-violet-700 truncate">{uploadProgress.name}</span>
                    <span className="text-xs text-violet-600">{uploadProgress.progress}%</span>
                  </div>
                  <div className="h-1.5 bg-violet-200 rounded-full overflow-hidden">
                    <div 
                      className="h-full bg-violet-600 rounded-full transition-all duration-200"
                      style={{ width: `${uploadProgress.progress}%` }}
                    />
                  </div>
                </div>
              )}
              
              {/* Hochgeladene Dokumente */}
              {dokumente.length > 0 ? (
                <div className="space-y-2">
                  <p className="text-xs font-semibold text-gray-500 uppercase">
                    Hochgeladene Dokumente ({dokumente.length})
                  </p>
                  {dokumente.map((doc) => (
                    <div 
                      key={doc.id} 
                      className="flex items-center justify-between p-3 bg-gray-50 rounded-xl group"
                    >
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 bg-violet-100 rounded-lg flex items-center justify-center">
                          <FileText className="w-5 h-5 text-violet-600" />
                        </div>
                        <div>
                          <p className="text-sm font-medium text-gray-900">{doc.name}</p>
                          {doc.size && (
                            <p className="text-xs text-gray-500">
                              {(doc.size / 1024).toFixed(1)} KB
                            </p>
                          )}
                        </div>
                      </div>
                      <button 
                        onClick={() => handleRemoveDoc(doc.id)}
                        className="p-2 opacity-0 group-hover:opacity-100 hover:bg-red-100 rounded-lg transition-all"
                      >
                        <Trash2 className="w-4 h-4 text-gray-400 hover:text-red-500" />
                      </button>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-8">
                  <FileX className="w-10 h-10 text-gray-300 mx-auto mb-2" />
                  <p className="text-sm text-gray-500">Noch keine Dokumente hochgeladen</p>
                  <p className="text-xs text-gray-400 mt-1">
                    Laden Sie Beweise hoch um den Dispute anzufechten
                  </p>
                </div>
              )}
              
              {/* Empfohlene Dokumente */}
              <div className="p-4 bg-blue-50 border border-blue-100 rounded-xl">
                <p className="text-sm font-medium text-blue-900 mb-2">Empfohlene Beweise:</p>
                <ul className="text-xs text-blue-700 space-y-1">
                  <li className="flex items-center gap-2">
                    <Check className="w-3 h-3" />
                    Versandnachweis / Tracking-Informationen
                  </li>
                  <li className="flex items-center gap-2">
                    <Check className="w-3 h-3" />
                    Lieferbestätigung mit Unterschrift
                  </li>
                  <li className="flex items-center gap-2">
                    <Check className="w-3 h-3" />
                    Kommunikation mit dem Kunden
                  </li>
                  <li className="flex items-center gap-2">
                    <Check className="w-3 h-3" />
                    Produktfotos vor Versand
                  </li>
                </ul>
              </div>
              
            </div>
          )}
          
          {/* ANTWORT TAB */}
          {activeTab === 'antwort' && (
            <div className="space-y-4">
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Ihre Antwort an {PROVIDER_NAMES[dispute.provider]}
                </label>
                <textarea
                  value={antwortText}
                  onChange={(e) => setAntwortText(e.target.value)}
                  placeholder="Beschreiben Sie warum dieser Dispute ungerechtfertigt ist..."
                  rows={8}
                  className="w-full px-4 py-3 border border-gray-200 rounded-xl text-sm resize-none focus:border-violet-500 focus:ring-2 focus:ring-violet-500/20 outline-none"
                />
                <p className="text-xs text-gray-400 mt-1 text-right">
                  {antwortText.length} / 2000 Zeichen
                </p>
              </div>
              
              {/* Schnellantworten */}
              <div>
                <p className="text-xs font-semibold text-gray-500 uppercase mb-2">
                  Schnellantworten
                </p>
                <div className="flex flex-wrap gap-2">
                  {[
                    'Der Artikel wurde nachweislich geliefert.',
                    'Tracking-Nachweis ist beigefügt.',
                    'Die Rückerstattung wurde bereits durchgeführt.',
                    'Der Kunde wurde mehrfach kontaktiert.',
                  ].map((vorlage, i) => (
                    <button
                      key={i}
                      onClick={() => setAntwortText(prev => 
                        prev + (prev ? '\n\n' : '') + vorlage
                      )}
                      className="px-3 py-1.5 bg-gray-100 hover:bg-gray-200 rounded-lg text-xs text-gray-700 transition-colors"
                    >
                      + {vorlage.substring(0, 25)}...
                    </button>
                  ))}
                </div>
              </div>
              
              {/* Zusammenfassung */}
              <div className="p-4 bg-gray-50 rounded-xl">
                <p className="text-xs font-semibold text-gray-500 uppercase mb-3">
                  Bereit zum Anfechten?
                </p>
                <div className="space-y-2 text-sm">
                  <div className="flex items-center justify-between">
                    <span className="text-gray-500">Dokumente</span>
                    <span className={`font-medium flex items-center gap-1 ${
                      dokumente.length > 0 ? 'text-emerald-600' : 'text-red-500'
                    }`}>
                      {dokumente.length > 0 ? (
                        <>
                          <CheckCircle className="w-3.5 h-3.5" />
                          {dokumente.length} hochgeladen
                        </>
                      ) : (
                        <>
                          <XCircle className="w-3.5 h-3.5" />
                          Keine (erforderlich)
                        </>
                      )}
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-gray-500">Antwort</span>
                    <span className={`font-medium ${
                      antwortText.length > 50 ? 'text-emerald-600' : 'text-gray-400'
                    }`}>
                      {antwortText.length > 50 ? 'Verfasst' : 'Optional'}
                    </span>
                  </div>
                </div>
              </div>
              
            </div>
          )}
          
        </div>
        
        {/* === FOOTER ACTIONS === */}
        {dispute.status === 'offen' && (
          <div className="px-6 py-4 border-t border-gray-100 bg-white">
            <div className="flex gap-3">
              <button 
                type="button"
                onClick={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  handleAkzeptieren();
                }}
                disabled={loadingAction !== null}
                className="flex-1 flex items-center justify-center gap-2 px-4 py-2.5 border border-gray-200 rounded-xl text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
              >
                {loadingAction === 'akzeptieren' ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <Check className="w-4 h-4" />
                )}
                Akzeptieren
              </button>
              <button 
                type="button"
                onClick={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  handleAnfechten();
                }}
                disabled={loadingAction !== null}
                className={`flex-1 flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-sm font-medium transition-colors ${
                  dokumente.length > 0
                    ? 'bg-violet-600 hover:bg-violet-700 text-white'
                    : 'bg-violet-200 text-violet-400 cursor-not-allowed'
                } disabled:opacity-50`}
              >
                {loadingAction === 'anfechten' ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <Shield className="w-4 h-4" />
                )}
                Anfechten
              </button>
            </div>
            {dokumente.length === 0 && (
              <p className="text-xs text-amber-600 text-center mt-2">
                Laden Sie Beweise hoch um anfechten zu können
              </p>
            )}
          </div>
        )}
        
        {/* Angefochten Status */}
        {dispute.status === 'angefochten' && (
          <div className="px-6 py-4 border-t border-gray-100 bg-blue-50">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-blue-100 rounded-xl flex items-center justify-center">
                <Clock className="w-5 h-5 text-blue-600" />
              </div>
              <div>
                <p className="text-sm font-medium text-blue-700">
                  Warten auf Entscheidung
                </p>
                <p className="text-xs text-gray-500">
                  {PROVIDER_NAMES[dispute.provider]} prüft Ihren Fall
                </p>
              </div>
            </div>
          </div>
        )}
        
        {/* Abgeschlossen Status */}
        {(dispute.status === 'gewonnen' || dispute.status === 'verloren') && (
          <div className={`px-6 py-4 border-t ${
            dispute.status === 'gewonnen' ? 'bg-emerald-50' : 'bg-red-50'
          }`}>
            <div className="flex items-center gap-3">
              <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${
                dispute.status === 'gewonnen' ? 'bg-emerald-100' : 'bg-red-100'
              }`}>
                {dispute.status === 'gewonnen' ? (
                  <CheckCircle className="w-5 h-5 text-emerald-600" />
                ) : (
                  <XCircle className="w-5 h-5 text-red-600" />
                )}
              </div>
              <div>
                <p className={`text-sm font-medium ${
                  dispute.status === 'gewonnen' ? 'text-emerald-700' : 'text-red-700'
                }`}>
                  Dispute {dispute.status === 'gewonnen' ? 'gewonnen' : 'verloren'}
                </p>
                <p className="text-xs text-gray-500">
                  Abgeschlossen am {new Date(dispute.abgeschlossen || Date.now()).toLocaleDateString('de-DE')}
                </p>
              </div>
            </div>
          </div>
        )}
        
      </div>
      
      <style>{`
        @keyframes slideInRight {
          from { transform: translateX(100%); }
          to { transform: translateX(0); }
        }
      `}</style>
    </div>
  );
};

// ============ MAIN COMPONENT ============

export default function DisputesListTab() {
  const [disputes, setDisputes] = useState(INITIAL_DISPUTES);
  const [selectedProvider, setSelectedProvider] = useState('alle');
  const [selectedCase, setSelectedCase] = useState(null);
  const [statusFilter, setStatusFilter] = useState('alle');
  const [searchQuery, setSearchQuery] = useState('');

  const formatCurrency = (amount) => new Intl.NumberFormat('de-DE', { style: 'currency', currency: 'EUR' }).format(amount);

  // Filter cases
  const filteredCases = useMemo(() => {
    return disputes.filter(c => {
      if (selectedProvider !== 'alle' && c.provider !== selectedProvider) return false;
      if (statusFilter !== 'alle' && c.status !== statusFilter) return false;
      if (searchQuery) {
        const query = searchQuery.toLowerCase();
        if (!c.kunde.name.toLowerCase().includes(query) && 
            !c.id.toLowerCase().includes(query) &&
            !c.kunde.email.toLowerCase().includes(query)) return false;
      }
      return true;
    });
  }, [disputes, selectedProvider, statusFilter, searchQuery]);

  // Stats
  const totalOrders = 1250;
  
  const stats = useMemo(() => {
    const cases = selectedProvider === 'alle' 
      ? disputes 
      : disputes.filter(c => c.provider === selectedProvider);
    
    const offen = cases.filter(c => c.status === 'offen');
    const angefochten = cases.filter(c => c.status === 'angefochten');
    const gewonnen = cases.filter(c => c.status === 'gewonnen');
    const verloren = cases.filter(c => c.status === 'verloren');
    const gesamt = cases.reduce((sum, c) => sum + c.betrag, 0);
    const totalDecided = gewonnen.length + verloren.length;
    const winRate = totalDecided > 0 ? ((gewonnen.length / totalDecided) * 100).toFixed(1) : '0.0';
    const disputeRate = totalOrders > 0 ? (cases.length / totalOrders) * 100 : 0;
    
    return { offen, angefochten, gewonnen, verloren, gesamt, winRate, total: cases.length, disputeRate };
  }, [disputes, selectedProvider]);

  // Dispute aktualisieren
  const handleUpdateDispute = (updatedDispute) => {
    setDisputes(prev => prev.map(d => 
      d.id === updatedDispute.id ? updatedDispute : d
    ));
    setSelectedCase(updatedDispute);
  };

  return (
    <div className="space-y-6">
      
      {/* Provider Tabs */}
      <div className="flex items-center gap-6 border-b border-gray-200">
        {PROVIDERS.map((provider) => (
          <button
            key={provider.id}
            onClick={() => setSelectedProvider(provider.id)}
            className={`pb-3 text-sm font-medium border-b-2 transition-colors ${
              selectedProvider === provider.id
                ? 'text-violet-600 border-violet-600'
                : 'text-gray-500 border-transparent hover:text-gray-700'
            }`}
          >
            {provider.label}
          </button>
        ))}
      </div>
      
      {/* Stats Cards */}
      <div className="grid grid-cols-5 gap-4">
        <StatsCard 
          label="Dispute Rate" 
          value={`${stats.disputeRate.toFixed(2)}%`}
          sublabel={`${stats.total} von ${totalOrders} Bestellungen`}
          icon={Percent}
          iconColor={stats.disputeRate > 1 ? 'text-red-500' : stats.disputeRate > 0.5 ? 'text-amber-500' : 'text-emerald-500'}
          highlighted={stats.disputeRate > 1}
        />
        <StatsCard 
          label="Antwort erforderlich" 
          value={stats.offen.length}
          sublabel="Offene Disputes"
          icon={AlertCircle}
          iconColor="text-amber-500"
        />
        <StatsCard 
          label="Angefochten" 
          value={stats.angefochten.length}
          sublabel="Warten auf Entscheidung"
          icon={Clock}
          iconColor="text-blue-500"
        />
        <StatsCard 
          label="Gewinnrate" 
          value={`${stats.winRate}%`}
          sublabel={`${stats.gewonnen.length} gewonnen, ${stats.verloren.length} verloren`}
          icon={TrendingUp}
          iconColor="text-emerald-500"
        />
        <StatsCard 
          label="Gesamtbetrag" 
          value={formatCurrency(stats.gesamt)}
          sublabel={`${stats.total} Disputes insgesamt`}
          icon={Euro}
          iconColor="text-gray-400"
        />
      </div>
      
      {/* Disputes Table */}
      <div className="bg-white rounded-2xl border border-gray-200">
        
        {/* Table Header */}
        <div className="px-5 py-4 border-b border-gray-100 flex items-center justify-between">
          <h2 className="text-sm font-semibold text-gray-900">
            Disputes ({filteredCases.length})
          </h2>
          <div className="flex items-center gap-3">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              <input
                type="text"
                placeholder="Suchen..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10 pr-4 py-2 border border-gray-200 rounded-lg text-sm w-48 focus:outline-none focus:border-violet-500"
              />
            </div>
            <select 
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="px-4 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:border-violet-500"
            >
              <option value="alle">Alle Status</option>
              <option value="offen">Offen</option>
              <option value="angefochten">Angefochten</option>
              <option value="gewonnen">Gewonnen</option>
              <option value="verloren">Verloren</option>
            </select>
          </div>
        </div>
        
        {/* Table */}
        {filteredCases.length === 0 ? (
          <div className="py-16 text-center">
            <AlertCircle className="w-10 h-10 text-gray-300 mx-auto mb-3" />
            <p className="text-sm text-gray-500">Keine Disputes gefunden</p>
          </div>
        ) : (
          <table className="w-full">
            <thead>
              <tr className="border-b border-gray-100 bg-gray-50">
                <th className="text-left px-4 py-3 text-xs font-medium text-gray-500 uppercase">ID</th>
                <th className="text-left px-4 py-3 text-xs font-medium text-gray-500 uppercase">Kunde</th>
                <th className="text-left px-4 py-3 text-xs font-medium text-gray-500 uppercase">Betrag</th>
                <th className="text-left px-4 py-3 text-xs font-medium text-gray-500 uppercase">Grund</th>
                <th className="text-left px-4 py-3 text-xs font-medium text-gray-500 uppercase">Status</th>
                <th className="text-left px-4 py-3 text-xs font-medium text-gray-500 uppercase">Frist</th>
                <th className="w-10"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {filteredCases.map((dispute) => (
                <tr 
                  key={dispute.id}
                  onClick={() => setSelectedCase(dispute)}
                  className="hover:bg-gray-50 cursor-pointer"
                >
                  <td className="px-4 py-3">
                    <span className="text-sm font-medium text-violet-600">#{dispute.id}</span>
                  </td>
                  <td className="px-4 py-3">
                    <p className="text-sm font-medium text-gray-900">{dispute.kunde.name}</p>
                    <p className="text-xs text-gray-500">{dispute.kunde.email}</p>
                  </td>
                  <td className="px-4 py-3">
                    <span className="text-sm font-medium text-gray-900">{formatCurrency(dispute.betrag)}</span>
                  </td>
                  <td className="px-4 py-3">
                    <span className="text-sm text-gray-600">{dispute.grund}</span>
                  </td>
                  <td className="px-4 py-3">
                    <StatusBadge status={dispute.status} />
                  </td>
                  <td className="px-4 py-3">
                    {dispute.tageVerbleibend !== null && dispute.tageVerbleibend !== undefined ? (
                      <span className={`text-sm ${dispute.tageVerbleibend <= 3 ? 'text-red-600 font-medium' : 'text-gray-500'}`}>
                        {dispute.tageVerbleibend} Tage
                      </span>
                    ) : (
                      <span className="text-sm text-gray-400">—</span>
                    )}
                  </td>
                  <td className="px-4 py-3">
                    <ChevronRight className="w-4 h-4 text-gray-400" />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
        
      </div>
      
      {/* Case Detail Slideout */}
      {selectedCase && (
        <CaseSlideout 
          key={selectedCase.id + '-' + selectedCase.status}
          dispute={disputes.find(d => d.id === selectedCase.id) || selectedCase} 
          onClose={() => setSelectedCase(null)}
          onUpdate={handleUpdateDispute}
        />
      )}
      
    </div>
  );
}