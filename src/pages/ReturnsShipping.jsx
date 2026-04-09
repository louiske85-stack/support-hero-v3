import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import { ChevronLeft, ChevronDown, ChevronUp, Save, Plus, Trash2, Info, ArrowRight, Package, Truck, QrCode } from 'lucide-react';

// Toggle Component
const Toggle = ({ checked, onChange }) => (
  <button
    type="button"
    role="switch"
    aria-checked={checked}
    onClick={() => onChange(!checked)}
    className={`
      relative inline-flex h-6 w-10 flex-shrink-0 cursor-pointer rounded-full 
      transition-colors duration-200 ease-in-out
      ${checked ? 'bg-violet-500' : 'bg-gray-200'}
    `}
  >
    <span
      className={`
        pointer-events-none inline-block h-5 w-5 transform rounded-full 
        bg-white shadow-sm ring-0 transition duration-200 ease-in-out
        ${checked ? 'translate-x-4' : 'translate-x-0.5'}
        mt-0.5
      `}
    />
  </button>
);

// DHL Retoure Card
const DHLRetoureCard = () => (
  <div className="bg-white rounded-2xl border border-gray-200 p-6">
    
    {/* Header */}
    <div className="flex items-start gap-4 mb-6">
      <div className="w-10 h-10 rounded-xl bg-yellow-100 flex items-center justify-center">
        <QrCode className="w-5 h-5 text-yellow-600" />
      </div>
      <div>
        <h2 className="text-base font-bold text-gray-900">DHL Retoure</h2>
        <p className="text-sm text-gray-500">QR-Code für papierlose Retoure</p>
      </div>
    </div>
    
    {/* Info Banner */}
    <div className="p-4 bg-amber-50 border border-amber-200 rounded-xl">
      <div className="flex items-start gap-3">
        <Info className="w-5 h-5 text-amber-600 flex-shrink-0 mt-0.5" />
        <div>
          <p className="text-sm text-amber-800">
            Um DHL-Retourenlabels zu aktivieren, verbinde dein DHL Geschäftskunden-Konto.
          </p>
          <Link to={createPageUrl('Integrations')} className="text-sm text-violet-600 hover:text-violet-700 font-medium mt-1 inline-flex items-center gap-1">
            Zu den Integrationen
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </div>
    </div>
    
  </div>
);

// Selbstversand Card
const SelbstversandCard = ({ aktiv, setAktiv, data, setData, badgeSprache, setBadgeSprache }) => {
  
  const sprachen = [
    { code: 'de', label: 'DE', flag: '🇩🇪' },
    { code: 'en', label: 'EN', flag: '🇬🇧' },
    { code: 'fr', label: 'FR', flag: '🇫🇷' },
  ];
  
  return (
    <div className="bg-white rounded-2xl border border-gray-200 p-6">
      
      {/* Header */}
      <div className="flex items-start justify-between mb-6">
        <div className="flex items-start gap-4">
          <div className="w-10 h-10 rounded-xl bg-amber-100 flex items-center justify-center">
            <Package className="w-5 h-5 text-amber-600" />
          </div>
          <div>
            <h2 className="text-base font-bold text-gray-900">Selbstversand</h2>
            <p className="text-sm text-gray-500">Kunde versendet selbst an deine Adresse</p>
          </div>
        </div>
      </div>
      
      {/* Aktivieren Toggle */}
      <div className="flex items-center justify-between mb-6">
        <span className="text-sm font-medium text-gray-700">Selbstversand aktivieren</span>
        <Toggle checked={aktiv} onChange={setAktiv} />
      </div>
      
      {aktiv && (
        <>
          {/* Rücksendeadresse */}
          <div className="mb-4">
            <label className="block text-sm font-medium text-gray-700 mb-2">Rücksendeadresse</label>
            <div className="grid grid-cols-2 gap-3">
              <input
                type="text"
                value={data.firma}
                onChange={(e) => setData({...data, firma: e.target.value})}
                placeholder="Firma"
                className="px-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-violet-500 focus:border-transparent"
              />
              <input
                type="text"
                value={data.strasse}
                onChange={(e) => setData({...data, strasse: e.target.value})}
                placeholder="Straße & Nr."
                className="px-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-violet-500 focus:border-transparent"
              />
              <input
                type="text"
                value={data.plz}
                onChange={(e) => setData({...data, plz: e.target.value})}
                placeholder="PLZ"
                className="px-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-violet-500 focus:border-transparent"
              />
              <input
                type="text"
                value={data.stadt}
                onChange={(e) => setData({...data, stadt: e.target.value})}
                placeholder="Stadt"
                className="px-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-violet-500 focus:border-transparent"
              />
            </div>
          </div>
          
          {/* Rücksende-Anweisungen */}
          <div className="mb-4">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Rücksende-Anweisungen (optional)
            </label>
            <textarea
              value={data.anweisungen}
              onChange={(e) => setData({...data, anweisungen: e.target.value})}
              placeholder="Bitte sende das Paket ausreichend frankiert an die oben genannte Adresse..."
              rows={3}
              className="w-full px-4 py-3 border border-gray-200 rounded-xl text-sm resize-none focus:outline-none focus:ring-2 focus:ring-violet-500 focus:border-transparent"
            />
          </div>
          
          {/* Badge-Text */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Badge-Text</label>
            <p className="text-xs text-gray-500 mb-2">Text der im Portal als Tag angezeigt wird</p>
            
            {/* Sprach-Tabs */}
            <div className="flex gap-1 mb-2">
              {sprachen.map((sprache) => (
                <button
                  key={sprache.code}
                  onClick={() => setBadgeSprache(sprache.code)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                    badgeSprache === sprache.code
                      ? 'bg-gray-900 text-white'
                      : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                  }`}
                >
                  <span className="text-xs mr-1">{sprache.flag}</span>
                  {sprache.label}
                </button>
              ))}
            </div>
            
            <input
              type="text"
              value={data.badgeText[badgeSprache] || ''}
              onChange={(e) => setData({
                ...data, 
                badgeText: {...data.badgeText, [badgeSprache]: e.target.value}
              })}
              placeholder="Keine Abzüge"
              className="w-full px-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-violet-500 focus:border-transparent"
            />
          </div>
        </>
      )}
      
    </div>
  );
};

// Versandoption Item
const VersandoptionItem = ({ option, onUpdate, onDelete, onToggleExpand }) => {
  const [badgeSprache, setBadgeSprache] = useState('de');
  
  const sprachen = [
    { code: 'de', label: 'DE', flag: '🇩🇪' },
    { code: 'en', label: 'EN', flag: '🇬🇧' },
    { code: 'fr', label: 'FR', flag: '🇫🇷' },
  ];
  
  return (
    <div className="border border-gray-200 rounded-xl overflow-hidden">
      
      {/* Header Row */}
      <div className="flex items-center justify-between p-4 bg-gray-50">
        <div className="flex items-center gap-3">
          <div onClick={(e) => e.stopPropagation()}>
            <Toggle 
              checked={option.aktiv} 
              onChange={(val) => onUpdate({aktiv: val})} 
            />
          </div>
          <span className="text-sm font-medium text-gray-900">
            {option.titel || 'Neue Versandoption'}
          </span>
        </div>
        
        <div className="flex items-center gap-2">
          <span className="px-2 py-1 bg-green-100 text-green-700 text-xs rounded font-medium">
            Kostenlos
          </span>
          <button 
            onClick={onDelete}
            className="p-1.5 hover:bg-gray-200 rounded"
          >
            <Trash2 className="w-4 h-4 text-gray-400" />
          </button>
          <button 
            onClick={onToggleExpand}
            className="p-1.5 hover:bg-gray-200 rounded"
          >
            {option.expanded ? (
              <ChevronUp className="w-4 h-4 text-gray-400" />
            ) : (
              <ChevronDown className="w-4 h-4 text-gray-400" />
            )}
          </button>
        </div>
      </div>
      
      {/* Expanded Content */}
      {option.expanded && (
        <div className="p-4 space-y-4">
          
          {/* Titel */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Titel</label>
            <input
              type="text"
              value={option.titel}
              onChange={(e) => onUpdate({titel: e.target.value})}
              placeholder="z.B. Abholung im Geschäft"
              className="w-full px-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-violet-500 focus:border-transparent"
            />
          </div>
          
          {/* Beschreibung */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Beschreibung</label>
            <input
              type="text"
              value={option.beschreibung}
              onChange={(e) => onUpdate({beschreibung: e.target.value})}
              placeholder="Kurze Beschreibung der Versandoption"
              className="w-full px-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-violet-500 focus:border-transparent"
            />
          </div>
          
          {/* Preis */}
          <div className="flex items-center justify-between">
            <label className="text-sm font-medium text-gray-700">Preis</label>
            <div className="flex items-center gap-2">
              <span className="text-sm text-green-600 font-medium">Kostenlos</span>
              <Toggle 
                checked={option.kostenlos} 
                onChange={(val) => onUpdate({kostenlos: val})} 
              />
            </div>
          </div>
          
          {/* Badge-Text */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Badge-Text</label>
            <p className="text-xs text-gray-500 mb-2">Text der im Portal als Tag angezeigt wird</p>
            
            {/* Sprach-Tabs */}
            <div className="flex gap-1 mb-2">
              {sprachen.map((sprache) => (
                <button
                  key={sprache.code}
                  onClick={() => setBadgeSprache(sprache.code)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                    badgeSprache === sprache.code
                      ? 'bg-gray-900 text-white'
                      : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                  }`}
                >
                  <span className="text-xs mr-1">{sprache.flag}</span>
                  {sprache.label}
                </button>
              ))}
            </div>
            
            <input
              type="text"
              value={option.badgeText?.[badgeSprache] || ''}
              onChange={(e) => onUpdate({
                badgeText: {...option.badgeText, [badgeSprache]: e.target.value}
              })}
              placeholder="Auf eigene Kosten"
              className="w-full px-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-violet-500 focus:border-transparent"
            />
          </div>
          
        </div>
      )}
      
    </div>
  );
};

// Eigene Versandoptionen Card
const EigeneVersandoptionenCard = ({ optionen, setOptionen }) => {
  
  const addOption = () => {
    const newOption = {
      id: Date.now(),
      titel: '',
      beschreibung: '',
      kostenlos: true,
      aktiv: true,
      expanded: true,
      badgeText: { de: '', en: '', fr: '' },
    };
    setOptionen([...optionen, newOption]);
  };
  
  const updateOption = (id, updates) => {
    setOptionen(optionen.map(opt => opt.id === id ? {...opt, ...updates} : opt));
  };
  
  const deleteOption = (id) => {
    setOptionen(optionen.filter(opt => opt.id !== id));
  };
  
  const toggleExpand = (id) => {
    setOptionen(optionen.map(opt => opt.id === id ? {...opt, expanded: !opt.expanded} : opt));
  };
  
  return (
    <div className="bg-white rounded-2xl border border-gray-200 p-6">
      
      {/* Header */}
      <div className="flex items-start justify-between mb-6">
        <div className="flex items-start gap-4">
          <div className="w-10 h-10 rounded-xl bg-orange-100 flex items-center justify-center">
            <Truck className="w-5 h-5 text-orange-600" />
          </div>
          <div>
            <h2 className="text-base font-bold text-gray-900">Eigene Versandoptionen</h2>
            <p className="text-sm text-gray-500">Erstelle eigene Versandmethoden für deine Kunden</p>
          </div>
        </div>
        
        <button 
          onClick={addOption}
          className="flex items-center gap-2 px-4 py-2 text-violet-600 hover:bg-violet-50 rounded-lg text-sm font-medium transition-colors"
        >
          <Plus className="w-4 h-4" />
          Versandoption hinzufügen
        </button>
      </div>
      
      {/* Optionen Liste */}
      <div className="space-y-3">
        {optionen.map((option) => (
          <VersandoptionItem 
            key={option.id}
            option={option}
            onUpdate={(updates) => updateOption(option.id, updates)}
            onDelete={() => deleteOption(option.id)}
            onToggleExpand={() => toggleExpand(option.id)}
          />
        ))}
      </div>
      
    </div>
  );
};

// Main Page Component
export default function ReturnsShipping() {
  const [selbstversandAktiv, setSelbstversandAktiv] = useState(true);
  const [selbstversand, setSelbstversand] = useState({
    firma: '',
    strasse: '',
    plz: '',
    stadt: '',
    anweisungen: 'Bitte sende das Paket ausreichend frankiert an die oben genannte Adresse...',
    badgeText: { de: 'Keine Abzüge', en: '', fr: '' },
  });
  const [badgeSprache, setBadgeSprache] = useState('de');
  
  const [versandoptionen, setVersandoptionen] = useState([
    { id: 1, titel: 'Kunde kann Paket behalten', beschreibung: '', kostenlos: true, aktiv: true, expanded: false, badgeText: { de: '', en: '', fr: '' } },
    { id: 2, titel: 'z.B. Abholung im Geschäft', beschreibung: '', kostenlos: true, aktiv: true, expanded: false, badgeText: { de: '', en: '', fr: '' } },
    { id: 3, titel: 'z.B. Abholung im Geschäft', beschreibung: 'Kurze Beschreibung der Versandoption', kostenlos: true, aktiv: true, expanded: true, badgeText: { de: 'Auf eigene Kosten', en: '', fr: '' } },
  ]);

  const handleSave = () => {
    console.log('Saving...', { selbstversandAktiv, selbstversand, versandoptionen });
  };

  return (
    <div className="min-h-screen bg-gray-50">
      
      {/* Header */}
      <div className="bg-white border-b border-gray-200 px-6 py-5">
        <div className="max-w-6xl mx-auto">
          
          {/* Breadcrumb */}
          <div className="flex items-center gap-2 text-sm text-gray-500 mb-4">
            <Link to={createPageUrl('ReturnsPortalDashboard')} className="hover:text-violet-600">Retouren</Link>
            <span>/</span>
            <Link to={createPageUrl('ReturnsSettings')} className="hover:text-violet-600">Einstellungen</Link>
            <span>/</span>
            <span className="text-gray-900 font-medium">Rücksendung</span>
          </div>
          
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <Link 
                to={createPageUrl('ReturnsSettings')}
                className="w-10 h-10 flex items-center justify-center border border-gray-200 rounded-xl hover:bg-gray-50 bg-white"
              >
                <ChevronLeft className="w-5 h-5 text-gray-600" />
              </Link>
              <div>
                <h1 className="text-xl font-bold text-gray-900">Rücksendung</h1>
                <p className="text-sm text-gray-500">
                  Versandoptionen und Retourenlabels konfigurieren
                </p>
              </div>
            </div>
            
            <button 
              onClick={handleSave}
              className="flex items-center gap-2 px-5 py-2.5 bg-green-500 hover:bg-green-600 text-white rounded-xl font-medium transition-colors"
            >
              <Save className="w-4 h-4" />
              Speichern
            </button>
          </div>
          
        </div>
      </div>
      
      {/* Content */}
      <div className="max-w-6xl mx-auto px-6 py-6 space-y-6">
        
        {/* Row 1: DHL Retoure + Selbstversand */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <DHLRetoureCard />
          <SelbstversandCard 
            aktiv={selbstversandAktiv}
            setAktiv={setSelbstversandAktiv}
            data={selbstversand}
            setData={setSelbstversand}
            badgeSprache={badgeSprache}
            setBadgeSprache={setBadgeSprache}
          />
        </div>
        
        {/* Row 2: Eigene Versandoptionen */}
        <EigeneVersandoptionenCard 
          optionen={versandoptionen}
          setOptionen={setVersandoptionen}
        />
        
      </div>
    </div>
  );
}