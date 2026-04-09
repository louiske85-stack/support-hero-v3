import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import {
  ArrowLeft,
  Edit3,
  CheckCircle,
  Package,
  FileText,
  Clock,
  Plus,
  DollarSign,
  ChevronDown,
  Copy,
  PauseCircle,
  X,
  Check,
  ArrowRight,
  Mail,
  ThumbsDown,
  ThumbsUp,
  Loader2,
  Send,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { base44 } from '@/api/base44Client';
import VorabInfoSection from './VorabInfoSection';

// ============ MOCK DATA ============
const mockPartialRefundData = {
  id: '1003',
  bestellung: '#1015',
  erstellt: '28. Januar 2026 um 18:36',
  gesamtbetrag: 149.99,
  aktuelleStufe: 2,
  status: 'wartend',
  stufe1Result: 'abgelehnt',
  stufe2Result: null,
  stufe3Result: null,
  stufe4Result: null,
  flowConfig: {
    hasPreCheck: true,
    requireReason: true,
    requirePhoto: true,
    requireDescription: false,
  },
  preCheckInfo: {
    reason: 'Produkt defekt / beschädigt',
    photoUrl: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=400',
    photoFileName: 'foto.jpg',
    receivedAt: '2026-01-28T10:30:00Z',
  },
  kunde: {
    name: 'Louis Keßler',
    email: 'louiske85@gmail.com',
    initials: 'LK',
  },
  order: {
    orderNumber: '1015',
    purchaseDate: '28. Januar 2026',
    processingTime: '+1 Tage',
  },
  items: [
    {
      id: 1,
      image: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=200',
      title: 'Airwell Sinus Light™',
      description: '2 Month Kit: Airwell Sinus Light + 4 Tip Sets + FREE Gift',
      quantity: 1,
      reason: 'Nicht wie erwartet',
      wish: 'Erstattung',
      price: 99.99,
    },
    {
      id: 2,
      image: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=200',
      title: 'Airwell Sinus Light™',
      description: '4 Month Kit: Airwell Sinus Light + 8 Tip Sets + 2 FREE Gifts',
      quantity: 1,
      reason: 'Defekt',
      wish: 'Erstattung',
      price: 50.00,
    },
  ],
};

const defaultStufen = [
  { stufe: 1, prozent: 20, tage: 0 },
  { stufe: 2, prozent: 30, tage: 2 },
  { stufe: 3, prozent: 50, tage: 3 },
  { stufe: 4, prozent: 100, tage: 3 },
];

// ============ PIPELINE (Same Style as Classic) ============
function PartialRefundPipeline({ angebotsStufen, aktuellesStufe, retoure, abgeschlossen }) {
  
  const erstattet = retoure.status === 'erstattet' || retoure.status === 'angenommen';
  
  const getStageStatus = (stufeIndex) => {
    const result = retoure[`stufe${stufeIndex}Result`];
    if (result === 'angenommen') return 'accepted';
    if (result === 'abgelehnt') return 'rejected';
    if (aktuellesStufe > stufeIndex) return 'completed';
    if (aktuellesStufe === stufeIndex && !abgeschlossen) return 'active';
    return 'pending';
  };

  const StepCircle = ({ status, icon, label }) => {
    const isCompleted = status === 'completed' || status === 'accepted';
    const isActive = status === 'active';
    const isRejected = status === 'rejected';
    
    return (
      <div className="flex flex-col items-center gap-2">
        <div className={`w-10 h-10 rounded-full flex items-center justify-center transition-all ${
          isCompleted ? 'bg-violet-600 text-white' :
          isActive ? 'bg-violet-600 text-white ring-4 ring-violet-100' :
          isRejected ? 'bg-red-500 text-white' :
          'bg-gray-200 text-gray-400'
        }`}>
          {icon}
        </div>
        <span className={`text-xs sm:text-sm whitespace-nowrap ${
          isActive ? 'text-violet-700 font-semibold' :
          isCompleted ? 'text-gray-900' :
          isRejected ? 'text-red-600' :
          'text-gray-400'
        }`}>
          {label}
        </span>
      </div>
    );
  };

  const Connector = ({ completed }) => (
    <div className={`h-0.5 flex-1 mx-2 sm:mx-4 transition-all ${
      completed ? 'bg-violet-600' : 'bg-gray-200'
    }`} />
  );

  // Finde die letzte abgeschlossene Stufe für Connector-Logik
  const getLastCompletedIndex = () => {
    for (let i = angebotsStufen.length - 1; i >= 0; i--) {
      const status = getStageStatus(angebotsStufen[i].stufe);
      if (status === 'completed' || status === 'accepted' || status === 'rejected') {
        return i;
      }
    }
    return -1;
  };
  
  const lastCompletedIndex = getLastCompletedIndex();

  // Determine if preCheck is active and its status
  const hasPreCheck = !!(retoure.flowConfig?.hasPreCheck || retoure.preCheckInfo);
  const preCheckCompleted = !!retoure.preCheckInfo?.receivedAt || !!retoure.preCheckInfo?.reason;

  return (
    <div className="flex items-center min-w-max">
      {/* Angemeldet */}
      <StepCircle 
        status="completed"
        icon={<CheckCircle className="w-5 h-5" />}
        label="Angemeldet"
      />
      
      <Connector completed />

      {/* Rückgabe-Check (only if flow has pre-check) */}
      {hasPreCheck && (
        <>
          <StepCircle 
            status={preCheckCompleted ? 'completed' : 'active'}
            icon={preCheckCompleted ? <CheckCircle className="w-5 h-5" /> : <Send className="w-5 h-5" />}
            label="Rückgabe-Check"
          />
          <Connector completed={preCheckCompleted} />
        </>
      )}
      
      {/* Dynamic Stufen */}
      {angebotsStufen.map((stufe, index) => {
        const status = getStageStatus(stufe.stufe);
        const isCompletedOrRejected = status === 'completed' || status === 'accepted' || status === 'rejected';
        
        return (
          <React.Fragment key={stufe.stufe}>
            <StepCircle 
              status={status}
              icon={
                status === 'rejected' ? <X className="w-5 h-5" /> :
                status === 'completed' || status === 'accepted' ? <CheckCircle className="w-5 h-5" /> :
                <span className="text-sm font-semibold">{stufe.prozent}%</span>
              }
              label={`${stufe.prozent}%`}
            />
            
            <Connector completed={index <= lastCompletedIndex} />
          </React.Fragment>
        );
      })}
      
      {/* Erstattet */}
      <StepCircle 
        status={erstattet ? 'completed' : 'pending'}
        icon={<DollarSign className="w-5 h-5" />}
        label="Erstattet"
      />
      
      <Connector completed={abgeschlossen} />
      
      {/* Details */}
      <StepCircle 
        status={abgeschlossen ? 'completed' : 'pending'}
        icon={<FileText className="w-5 h-5" />}
        label="Details"
      />
    </div>
  );
}

// ============ SIMPLE TIMELINE ITEM (für "gesendet" Events) ============
function TimelineItem({ icon, iconBg, iconColor, title, badges, meta, beschreibung, isLast }) {
  return (
    <div className={`relative pl-6 ${isLast ? '' : 'pb-6'}`}>
      {/* Icon */}
      <div className={`absolute -left-[11px] top-0 w-[22px] h-[22px] rounded-full ${iconBg} flex items-center justify-center`}>
        {icon === '✓' && <Check className={`w-3 h-3 ${iconColor}`} />}
        {icon === '✕' && <X className={`w-3 h-3 ${iconColor}`} />}
        {icon === '●' && <div className={`w-2 h-2 rounded-full ${iconColor.replace('text-', 'bg-')}`} />}
      </div>
      
      {/* Content */}
      <div>
        <div className="flex items-center gap-2 flex-wrap">
          <p className="font-semibold text-sm text-gray-900">{title}</p>
          {badges?.map((b, i) => (
            <span key={i} className={`px-2 py-0.5 rounded text-xs font-medium ${b.bg} ${b.color}`}>
              {b.text}
            </span>
          ))}
        </div>
        <p className="text-xs text-gray-400 mt-1">{meta}</p>
        {beschreibung && (
          <p className="text-sm text-gray-500 mt-1">{beschreibung}</p>
        )}
      </div>
    </div>
  );
}

// ============ TIMELINE ITEM MIT KUNDEN-ANTWORT (ausklappbar) ============
function TimelineItemWithKundenAntwort({ 
  icon, iconBg, iconColor, title, badges, meta, beschreibung,
  kundenAntwort, kundenInitials, isExpanded, onToggle, typ
}) {
  const isAccepted = typ === 'accepted';
  
  return (
    <div className="relative pl-6 pb-6">
      {/* Icon */}
      <div className={`absolute -left-[11px] top-0 w-[22px] h-[22px] rounded-full ${iconBg} flex items-center justify-center`}>
        {icon === '✓' && <Check className={`w-3 h-3 ${iconColor}`} />}
        {icon === '✕' && <X className={`w-3 h-3 ${iconColor}`} />}
      </div>
      
      {/* Content */}
      <div>
        <div className="flex items-center gap-2 flex-wrap">
          <p className="font-semibold text-sm text-gray-900">{title}</p>
          {badges?.map((b, i) => (
            <span key={i} className={`px-2 py-0.5 rounded text-xs font-medium ${b.bg} ${b.color}`}>
              {b.text}
            </span>
          ))}
        </div>
        <p className="text-xs text-gray-400 mt-1">{meta}</p>
        {beschreibung && (
          <p className="text-sm text-gray-500 mt-1">{beschreibung}</p>
        )}
        
        {/* Kunden-Antwort Card */}
        {kundenAntwort && (
          <div className={`mt-3 border rounded-xl overflow-hidden ${
            isAccepted ? 'border-green-200 bg-green-50' : 'border-red-200 bg-red-50'
          }`}>
            {/* Header - immer sichtbar */}
            <div 
              className={`p-3 flex items-center justify-between ${kundenAntwort.nachricht ? 'cursor-pointer' : ''}`}
              onClick={() => kundenAntwort.nachricht && onToggle()}
            >
              <div className="flex items-center gap-3">
                <div className={`w-7 h-7 rounded-md flex items-center justify-center text-sm ${
                  isAccepted ? 'bg-green-100' : 'bg-red-100'
                }`}>
                  {isAccepted ? '👍' : '👎'}
                </div>
                <div>
                  <p className={`font-medium text-[13px] ${isAccepted ? 'text-green-600' : 'text-red-600'}`}>
                    {isAccepted ? 'Angenommen' : 'Abgelehnt'}
                  </p>
                  <p className="text-xs text-gray-500">
                    {kundenAntwort.nachricht 
                      ? 'Kunde hat eine Nachricht hinterlassen' 
                      : isAccepted 
                        ? 'Kunde hat das Angebot akzeptiert'
                        : 'Kunde hat "Nein danke" geklickt'}
                  </p>
                </div>
              </div>
              
              {kundenAntwort.nachricht && (
                <ChevronDown className={`w-4 h-4 text-gray-400 transition-transform ${isExpanded ? 'rotate-180' : ''}`} />
              )}
            </div>
            
            {/* Kunden-Nachricht (expanded) */}
            {isExpanded && kundenAntwort.nachricht && (
              <div className={`p-3 border-t bg-white ${isAccepted ? 'border-green-200' : 'border-red-200'}`}>
                <div className="flex gap-3">
                  <div className="w-8 h-8 bg-violet-500 rounded-full flex items-center justify-center text-white text-xs font-semibold flex-shrink-0">
                    {kundenInitials || 'K'}
                  </div>
                  <div className="flex-1 p-3 bg-gray-50 rounded-lg border border-gray-200">
                    <p className="text-[13px] text-gray-700 leading-relaxed">
                      "{kundenAntwort.nachricht}"
                    </p>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}



// ============ ARTICLE CARD ============
function ArticleCard({ image, title, description, quantity, reason, wish }) {
  return (
    <div className="flex gap-4 p-4 border border-gray-200 rounded-xl hover:border-gray-300 transition-colors">
      <div className="w-20 h-20 rounded-lg bg-gray-100 flex-shrink-0 overflow-hidden">
        {image ? (
          <img src={image} alt={title} className="w-full h-full object-cover" />
        ) : (
          <div className="w-full h-full flex items-center justify-center">
            <Package className="w-8 h-8 text-gray-300" />
          </div>
        )}
      </div>
      <div className="flex-1 min-w-0">
        <h3 className="font-semibold text-gray-900 mb-1">{title}</h3>
        <p className="text-sm text-gray-500 mb-3 truncate">{description}</p>
        <div className="flex flex-wrap gap-x-4 gap-y-1 text-sm">
          <div>
            <span className="text-gray-500">Menge:</span>
            <span className="ml-1.5 font-medium text-gray-900">{quantity}</span>
          </div>
          <div>
            <span className="text-gray-500">Grund:</span>
            <span className="ml-1.5 font-medium text-gray-900">{reason}</span>
          </div>
          <div>
            <span className="text-gray-500">Wunsch:</span>
            <span className="ml-1.5 font-medium text-violet-600">{wish}</span>
          </div>
        </div>
      </div>
    </div>
  );
}

// ============ MAIN COMPONENT ============
export default function ReturnDetailPartialRefund({ returnData, einstellungen }) {
  const navigate = useNavigate();
  const [noteText, setNoteText] = useState('');
  const [expandedEmail, setExpandedEmail] = useState(null);
  const [loadedSettings, setLoadedSettings] = useState(null);
  const [loadingSettings, setLoadingSettings] = useState(true);
  
  // Load settings from GlobalSettings
  useEffect(() => {
    const loadSettings = async () => {
      try {
        const allSettings = await base44.entities.GlobalSettings.list();
        if (allSettings.length > 0 && allSettings[0].partial_refund_settings) {
          setLoadedSettings(allSettings[0].partial_refund_settings);
        }
      } catch (error) {
        console.error('Error loading partial refund settings:', error);
      } finally {
        setLoadingSettings(false);
      }
    };
    loadSettings();
  }, []);
  
  const retoure = { ...mockPartialRefundData, ...(returnData || {}) };
  
  // Build stufen from loaded settings or fallback to defaults
  const angebotsStufen = React.useMemo(() => {
    if (loadedSettings?.tiers && loadedSettings.tiers.length > 0) {
      return loadedSettings.tiers
        .filter(t => t.active !== false)
        .map((tier, index) => ({
          stufe: index + 1,
          prozent: tier.percentage,
          tage: tier.waitDays || 0,
          name: tier.name
        }));
    }
    return einstellungen?.stufen || defaultStufen;
  }, [loadedSettings, einstellungen]);
  
  const aktuellesStufe = retoure.aktuelleStufe || 1;
  const abgeschlossen = retoure.status === 'abgeschlossen' || retoure.status === 'angenommen';
  const gesamtbetrag = retoure.gesamtbetrag || 0;
  
  const urlParams = new URLSearchParams(window.location.search);
  const returnId = urlParams.get('id') || retoure.id;

  const aktuellesProzent = angebotsStufen[aktuellesStufe - 1]?.prozent || 20;
  const aktuellerBetrag = (gesamtbetrag * aktuellesProzent) / 100;
  const potenziellErsparnis = gesamtbetrag - aktuellerBetrag;



  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white border-b border-gray-200">
        <div className="px-4 sm:px-6 py-4">
          <button 
            onClick={() => navigate(createPageUrl('Returns'))}
            className="flex items-center gap-2 text-sm text-gray-500 hover:text-gray-700 mb-4"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Retouren</span>
            <span>/</span>
            <span className="text-gray-900">Retoure #{returnId}</span>
          </button>
          
          <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
            <div>
              <div className="flex flex-wrap items-center gap-3 mb-2">
                <h1 className="text-2xl font-semibold text-gray-900">Retoure #{returnId}</h1>
                <span className={`px-2.5 py-1 rounded-full text-xs font-medium ${
                  abgeschlossen ? 'bg-green-100 text-green-700' : 'bg-amber-100 text-amber-700'
                }`}>
                  {abgeschlossen ? 'Angenommen' : `Angebot ${aktuellesStufe}`}
                </span>
                <span className="px-2.5 py-1 rounded-full text-xs font-medium bg-violet-100 text-violet-700">
                  Partial Refund
                </span>
              </div>
              <p className="text-sm text-gray-500">
                {retoure.erstellt} · Bestellung {retoure.bestellung}
              </p>
            </div>
            
            <Button variant="outline" className="gap-2 self-start">
              <Edit3 className="w-4 h-4" />
              Bearbeiten
            </Button>
          </div>
        </div>
        
        {/* ==================== PIPELINE (Same Style as Classic) ==================== */}
        <div className="px-4 sm:px-6 py-6 border-t border-gray-100 overflow-x-auto">
          <PartialRefundPipeline 
            angebotsStufen={angebotsStufen}
            aktuellesStufe={aktuellesStufe}
            retoure={retoure}
            abgeschlossen={abgeschlossen}
          />
        </div>
      </div>
      
      {/* Main Content */}
      <div className="max-w-7xl mx-auto p-4 sm:p-6">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          
          {/* Left Column */}
          <div className="lg:col-span-2 space-y-6">
            
            {/* Aktuelles Angebot */}
            {!abgeschlossen && (
              <div className="bg-violet-50 rounded-xl border-2 border-violet-500 p-6">
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 bg-violet-600 rounded-xl flex items-center justify-center text-white font-bold text-lg">
                      {aktuellesProzent}%
                    </div>
                    <div>
                      <p className="font-semibold text-gray-900">Aktuelles Angebot: Stufe {aktuellesStufe}</p>
                      <p className="text-sm text-gray-500">
                        Kunde behält Ware, erhält {aktuellesProzent}% Erstattung
                      </p>
                    </div>
                  </div>
                  <div className="px-3 py-1.5 bg-amber-100 rounded-full flex items-center gap-2">
                    <Clock className="w-4 h-4 text-amber-600" />
                    <span className="text-sm font-medium text-amber-700">Wartet auf Antwort</span>
                  </div>
                </div>
                
                <div className="text-center p-6 bg-white rounded-xl mb-4">
                  <p className="text-sm text-gray-500 mb-1">Angebotene Erstattung</p>
                  <p className="text-4xl font-bold text-violet-600 mb-1">€{aktuellerBetrag.toFixed(2)}</p>
                  <p className="text-sm text-gray-500">von €{gesamtbetrag.toFixed(2)} Bestellwert</p>
                </div>
                
                <div className="flex flex-wrap gap-3">
                  <Button variant="outline" className="flex-1 gap-2">
                    <PauseCircle className="w-4 h-4" />
                    Hold
                  </Button>
                  <Button className="flex-1 gap-2 bg-green-600 hover:bg-green-700">
                    <Check className="w-4 h-4" />
                    Als angenommen markieren
                  </Button>
                  <Button variant="outline" className="flex-1 gap-2 border-violet-300 text-violet-700 hover:bg-violet-50">
                    <ArrowRight className="w-4 h-4" />
                    Nächste Stufe senden
                  </Button>
                </div>
              </div>
            )}
            
            {/* Vorab-Informationen */}
            <VorabInfoSection
              returnData={retoure}
              flowConfig={loadedSettings?.portal_config || {}}
            />
            
            {/* Angemeldete Artikel */}
            <div className="bg-white rounded-xl border border-gray-200 p-6">
              <div className="flex items-center gap-2 mb-4">
                <Package className="w-5 h-5 text-gray-400" />
                <h2 className="text-lg font-semibold text-gray-900">
                  Angemeldete Artikel ({retoure.items?.length || 0})
                </h2>
              </div>
              <div className="space-y-4">
                {retoure.items?.map((item) => (
                  <ArticleCard key={item.id} {...item} />
                ))}
              </div>
            </div>
            
            {/* ==================== AKTIVITÄTSVERLAUF MIT E-MAIL-PREVIEWS ==================== */}
            <div className="bg-white rounded-xl border border-gray-200 p-6">
              <div className="flex items-center gap-2 mb-4">
                <Clock className="w-5 h-5 text-gray-400" />
                <h2 className="text-lg font-semibold text-gray-900">Aktivitätsverlauf</h2>
              </div>
              
              {/* Notiz hinzufügen */}
              <div className="flex items-start gap-3 pb-6 border-b border-gray-100 mb-6">
                <button className="w-8 h-8 rounded-full border-2 border-dashed border-gray-300 flex items-center justify-center text-gray-400 hover:border-violet-500 hover:text-violet-500 transition-colors flex-shrink-0">
                  <Plus className="w-4 h-4" />
                </button>
                <input 
                  type="text"
                  value={noteText}
                  onChange={(e) => setNoteText(e.target.value)}
                  placeholder="Notiz hinzufügen..."
                  className="flex-1 px-3 py-2 border-0 focus:ring-0 text-sm text-gray-600 placeholder-gray-400 bg-transparent"
                />
              </div>
              
              {/* Timeline */}
              <div className="pl-4 border-l-2 border-gray-200">
                
                {/* Angebot 2 gesendet */}
                {aktuellesStufe >= 2 && (
                  <TimelineItem 
                    icon="✓"
                    iconBg="bg-green-100"
                    iconColor="text-green-600"
                    title="Angebot 2 (30%) gesendet"
                    badges={[{ text: `€${(gesamtbetrag * 0.3).toFixed(2)}`, bg: 'bg-violet-100', color: 'text-violet-600' }]}
                    meta="System · 28.01.2026, 16:30"
                    beschreibung="Automatisch nach Ablehnung des vorherigen Angebots"
                  />
                )}
                
                {/* Angebot 1 abgelehnt */}
                {retoure.stufe1Result === 'abgelehnt' && (
                  <TimelineItemWithKundenAntwort 
                    icon="✕"
                    iconBg="bg-red-100"
                    iconColor="text-red-600"
                    title="Kunde hat Angebot 1 (20%) abgelehnt"
                    badges={[
                      { text: `€${(gesamtbetrag * 0.2).toFixed(2)}`, bg: 'bg-red-100', color: 'text-red-600' },
                      { text: 'Abgelehnt', bg: 'bg-red-500', color: 'text-white' },
                    ]}
                    meta="Kunde · 28.01.2026, 16:28"
                    beschreibung="Automatisch erkannt via E-Mail-Link"
                    kundenAntwort={{
                      nachricht: 'Das Angebot ist mir zu niedrig. Ich möchte eine vollständige Erstattung.',
                    }}
                    kundenInitials={retoure.kunde?.initials || 'LK'}
                    typ="rejected"
                    isExpanded={expandedEmail === 'rejected-1'}
                    onToggle={() => setExpandedEmail(expandedEmail === 'rejected-1' ? null : 'rejected-1')}
                  />
                )}
                
                {/* Angebot 1 gesendet */}
                <TimelineItem 
                  icon="✓"
                  iconBg="bg-green-100"
                  iconColor="text-green-600"
                  title="Angebot 1 (20%) gesendet"
                  badges={[{ text: `€${(gesamtbetrag * 0.2).toFixed(2)}`, bg: 'bg-violet-100', color: 'text-violet-600' }]}
                  meta="System · 28.01.2026, 14:30"
                  beschreibung="Automatisch basierend auf Partial Refund Regeln"
                />
                
                {/* Retoure angemeldet */}
                <TimelineItem 
                  icon="●"
                  iconBg="bg-gray-200"
                  iconColor="text-gray-400"
                  title="Retoure angemeldet"
                  meta="Kunde · 27.01.2026, 14:22"
                  beschreibung="Kunde hat Retoure über Self-Service Portal angemeldet"
                  isLast
                />
                
              </div>
            </div>
          </div>
          
          {/* Right Column */}
          <div className="space-y-4">
            
            {/* Retourendetails */}
            <div className="bg-white rounded-xl border border-gray-200 p-5">
              <div className="flex items-center gap-2 mb-4">
                <FileText className="w-4 h-4 text-gray-400" />
                <h3 className="font-semibold text-gray-900">Retourendetails</h3>
              </div>
              
              <div className="flex items-start gap-3 mb-4">
                <div className="w-10 h-10 rounded-full bg-violet-500 flex items-center justify-center text-white font-medium text-sm">
                  {retoure.kunde?.initials || retoure.kunde?.name?.split(' ').map(n => n[0]).join('')}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="font-medium text-gray-900">{retoure.kunde?.name}</div>
                  <div className="text-sm text-gray-500 truncate">{retoure.kunde?.email}</div>
                </div>
              </div>
              
              <div className="space-y-3 text-sm">
                <div className="flex items-center justify-between">
                  <span className="text-gray-500">Bestellnummer</span>
                  <button className="flex items-center gap-1 text-violet-600 hover:text-violet-700 font-medium">
                    <span>{retoure.bestellung}</span>
                    <Copy className="w-3 h-3" />
                  </button>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-gray-500">Kaufdatum</span>
                  <span className="text-gray-900">{retoure.order?.purchaseDate}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-gray-500">Bearbeitungszeit</span>
                  <span className="px-2 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-700">
                    {retoure.order?.processingTime}
                  </span>
                </div>
              </div>
            </div>
            
            {/* Angebots-Historie */}
            <div className="bg-white rounded-xl border border-gray-200 p-5">
              <div className="flex items-center gap-2 mb-4">
                <Clock className="w-4 h-4 text-gray-400" />
                <h3 className="font-semibold text-gray-900">Angebots-Historie</h3>
              </div>
              
              <div className="space-y-2">
                {angebotsStufen.map((stufe) => {
                  const result = retoure[`stufe${stufe.stufe}Result`];
                  const isActive = aktuellesStufe === stufe.stufe;
                  const isPending = aktuellesStufe < stufe.stufe;
                  const betrag = (gesamtbetrag * stufe.prozent) / 100;
                  
                  return (
                    <div 
                      key={stufe.stufe} 
                      className={`p-3 rounded-lg ${
                        result === 'abgelehnt' ? 'bg-red-50' : 
                        result === 'angenommen' ? 'bg-green-50' :
                        isActive ? 'bg-amber-50 ring-2 ring-amber-400' : 
                        'bg-gray-50'
                      } ${isPending ? 'opacity-50' : ''}`}
                    >
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="font-medium text-sm">Angebot {stufe.stufe}: {stufe.prozent}%</p>
                          <p className="text-xs text-gray-500">€{betrag.toFixed(2)}</p>
                        </div>
                        <span className={`px-2 py-0.5 rounded text-xs font-medium text-white ${
                          result === 'abgelehnt' ? 'bg-red-500' : 
                          result === 'angenommen' ? 'bg-green-500' :
                          isActive ? 'bg-amber-500' : 
                          'bg-gray-400'
                        }`}>
                          {result === 'abgelehnt' ? 'Abgelehnt' : 
                           result === 'angenommen' ? 'Angenommen' :
                           isActive ? 'Wartet' : 'Ausstehend'}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
            
            {/* Finanzübersicht */}
            <div className="bg-white rounded-xl border border-gray-200 p-5">
              <div className="flex items-center gap-2 mb-4">
                <DollarSign className="w-4 h-4 text-gray-400" />
                <h3 className="font-semibold text-gray-900">Finanzübersicht</h3>
              </div>
              
              <div className="mb-4">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm text-gray-600">Erstattung</span>
                  <span className="px-2 py-0.5 rounded-md text-xs font-semibold bg-green-600 text-white">
                    PARTIAL REFUND
                  </span>
                </div>
                <div className="text-2xl font-bold text-gray-900">€{aktuellerBetrag.toFixed(2)}</div>
              </div>
              
              <div className="flex items-center gap-2 pt-4 border-t border-gray-100">
                <div className="flex -space-x-2">
                  {retoure.items?.slice(0, 2).map((item, i) => (
                    <div 
                      key={i}
                      className="w-8 h-8 rounded-lg bg-gray-200 border-2 border-white overflow-hidden"
                    >
                      {item.image && (
                        <img src={item.image} alt="" className="w-full h-full object-cover" />
                      )}
                    </div>
                  ))}
                </div>
                <span className="text-sm text-gray-600">{retoure.items?.length || 0} Artikel</span>
                <button className="ml-auto flex items-center gap-1 text-sm text-violet-600 hover:text-violet-700 font-medium">
                  Details
                  <ChevronDown className="w-4 h-4" />
                </button>
              </div>
              
              <div className="mt-4 p-3 bg-green-50 rounded-lg">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-green-700">Potenzielle Ersparnis</span>
                  <span className="font-bold text-green-700">€{potenziellErsparnis.toFixed(2)}</span>
                </div>
                <p className="text-xs text-green-600 mt-1">bei Annahme von Stufe {aktuellesStufe}</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}