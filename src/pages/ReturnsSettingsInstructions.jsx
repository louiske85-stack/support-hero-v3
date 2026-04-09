import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import {
  ChevronLeft,
  Save,
  Globe,
  ClipboardList,
  Coins,
  ListChecks,
  Package,
  Check,
} from 'lucide-react';

// ============ SHARED COMPONENTS ============

const SpracheTabs = ({ sprache, setSprache }) => {
  const sprachen = [
    { code: 'de', label: 'Deutsch', flag: '🇩🇪' },
    { code: 'en', label: 'English', flag: '🇬🇧' },
    { code: 'fr', label: 'Français', flag: '🇫🇷' },
  ];
  
  return (
    <div>
      <div className="flex items-center gap-2 text-xs text-gray-500 mb-2">
        <Globe className="w-3.5 h-3.5" />
        Sprache
      </div>
      <div className="flex gap-2">
        {sprachen.map((lang) => (
          <button
            key={lang.code}
            onClick={() => setSprache(lang.code)}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${
              sprache === lang.code
                ? 'bg-gray-900 text-white'
                : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
            }`}
          >
            <span className="text-xs">{lang.flag}</span>
            {lang.label}
          </button>
        ))}
      </div>
    </div>
  );
};

const AnleitungTextarea = ({ label, description, value, onChange, placeholder }) => (
  <div>
    <label className="block text-sm font-medium text-gray-900 mb-1">{label}</label>
    {description && (
      <p className="text-xs text-gray-500 mb-2">{description}</p>
    )}
    <textarea
      value={value}
      onChange={(e) => onChange(e.target.value)}
      placeholder={placeholder || `z.B. ${label}...`}
      rows={3}
      className="w-full px-4 py-3 border border-gray-200 rounded-xl text-sm resize-none focus:border-violet-500 focus:ring-1 focus:ring-violet-500 outline-none"
    />
  </div>
);

const Toggle = ({ checked, onChange }) => (
  <button
    type="button"
    onClick={() => onChange(!checked)}
    className={`relative w-10 h-6 rounded-full transition-colors ${
      checked ? 'bg-violet-500' : 'bg-gray-200'
    }`}
  >
    <span
      className={`absolute top-0.5 left-0.5 w-5 h-5 bg-white rounded-full shadow-sm transition-transform ${
        checked ? 'translate-x-4' : 'translate-x-0'
      }`}
    />
  </button>
);

// ============ CARD COMPONENTS ============

const ArtikelEntscheidungenCard = ({ sprache, setSprache, texte, setTexte }) => {
  const updateText = (key, value) => {
    setTexte(prev => ({
      ...prev,
      [sprache]: { ...prev[sprache], [key]: value }
    }));
  };
  
  return (
    <div className="bg-white rounded-2xl border border-gray-200 p-6">
      <div className="flex items-start gap-4 mb-5">
        <div className="w-10 h-10 rounded-xl bg-amber-100 flex items-center justify-center">
          <ClipboardList className="w-5 h-5 text-amber-600" />
        </div>
        <div>
          <h2 className="text-base font-bold text-gray-900">Artikel-Entscheidungen</h2>
          <p className="text-sm text-gray-500">
            Anleitungen für jede Art von Artikel-Entscheidung, die der Kunde treffen kann
          </p>
        </div>
      </div>
      
      <SpracheTabs sprache={sprache} setSprache={setSprache} />
      
      <div className="space-y-5 mt-5">
        <AnleitungTextarea
          label="Rücksendung"
          description="Anleitung für Artikel, die zurückgesendet werden"
          value={texte[sprache]?.ruecksendung || ''}
          onChange={(val) => updateText('ruecksendung', val)}
        />
        <AnleitungTextarea
          label="Größen-/Farbtausch"
          description="Anleitung für Artikel, die in einer anderen Größe/Farbe getauscht werden"
          value={texte[sprache]?.groessenFarbtausch || ''}
          onChange={(val) => updateText('groessenFarbtausch', val)}
        />
        <AnleitungTextarea
          label="Produkttausch"
          description="Anleitung für Artikel, die gegen ein anderes Produkt getauscht werden"
          value={texte[sprache]?.produkttausch || ''}
          onChange={(val) => updateText('produkttausch', val)}
        />
        <AnleitungTextarea
          label="Behalten mit Rabatt"
          description="Anleitung für Artikel, die der Kunde mit Rabatt behält"
          value={texte[sprache]?.behaltenMitRabatt || ''}
          onChange={(val) => updateText('behaltenMitRabatt', val)}
        />
      </div>
    </div>
  );
};

const ErstattungsmethodenCard = ({ sprache, setSprache, texte, setTexte }) => {
  const updateText = (key, value) => {
    setTexte(prev => ({
      ...prev,
      [sprache]: { ...prev[sprache], [key]: value }
    }));
  };
  
  return (
    <div className="bg-white rounded-2xl border border-gray-200 p-6">
      <div className="flex items-start gap-4 mb-5">
        <div className="w-10 h-10 rounded-xl bg-yellow-100 flex items-center justify-center">
          <Coins className="w-5 h-5 text-yellow-600" />
        </div>
        <div>
          <h2 className="text-base font-bold text-gray-900">Erstattungsmethoden</h2>
          <p className="text-sm text-gray-500">
            Anleitungen für jede Erstattungsmethode, die der Kunde wählen kann
          </p>
        </div>
      </div>
      
      <SpracheTabs sprache={sprache} setSprache={setSprache} />
      
      <div className="space-y-5 mt-5">
        <AnleitungTextarea
          label="Sofort im Shop einlösen"
          description="Anleitung wenn der Kunde das Guthaben direkt im Shop verwendet"
          value={texte[sprache]?.sofortImShop || ''}
          onChange={(val) => updateText('sofortImShop', val)}
        />
        <AnleitungTextarea
          label="Gutschein"
          description="Anleitung wenn der Kunde einen Gutschein erhält"
          value={texte[sprache]?.gutschein || ''}
          onChange={(val) => updateText('gutschein', val)}
        />
        <AnleitungTextarea
          label="Erstattung"
          description="Anleitung wenn der Kunde eine Rückerstattung erhält"
          value={texte[sprache]?.erstattung || ''}
          onChange={(val) => updateText('erstattung', val)}
        />
      </div>
    </div>
  );
};

const NaechsteSchritteCard = ({ sprache, setSprache, schritte, setSchritte, anzeigemodus, setAnzeigemodus }) => {
  const updateSchritt = (key, field, value) => {
    setSchritte(prev => ({
      ...prev,
      [sprache]: {
        ...prev[sprache],
        [key]: { ...prev[sprache][key], [field]: value }
      }
    }));
  };
  
  const schritteList = [
    { key: 'behalten', icon: <Check className="w-4 h-4" />, label: 'Behalten', isCheck: true },
    { key: 'einpacken', icon: <span className="text-xs font-bold">1</span>, label: 'Einpacken' },
    { key: 'versenden', icon: <span className="text-xs font-bold">2</span>, label: 'Versenden' },
    { key: 'erstattung', icon: <span className="text-xs font-bold">3</span>, label: 'Erstattung' },
  ];
  
  return (
    <div className="bg-white rounded-2xl border border-gray-200 p-6">
      <div className="flex items-start gap-4 mb-5">
        <div className="w-10 h-10 rounded-xl bg-gray-100 flex items-center justify-center">
          <ListChecks className="w-5 h-5 text-gray-600" />
        </div>
        <div>
          <h2 className="text-base font-bold text-gray-900">Nächste Schritte</h2>
          <p className="text-sm text-gray-500">
            Anzeige auf Bestätigungsseite & E-Mail
          </p>
        </div>
      </div>
      
      <div className="flex items-center justify-between mb-4">
        <div>
          <span className="text-sm font-medium text-gray-700">Anzeigemodus</span>
          <p className="text-xs text-gray-500">Timeline oder eigene Nachricht</p>
        </div>
        <div className="flex items-center bg-gray-100 rounded-lg p-1">
          <button
            onClick={() => setAnzeigemodus('timeline')}
            className={`px-4 py-1.5 rounded-md text-sm font-medium transition-colors ${
              anzeigemodus === 'timeline' 
                ? 'bg-white shadow-sm text-gray-900' 
                : 'text-gray-500'
            }`}
          >
            Timeline
          </button>
          <button
            onClick={() => setAnzeigemodus('statisch')}
            className={`px-4 py-1.5 rounded-md text-sm font-medium transition-colors ${
              anzeigemodus === 'statisch' 
                ? 'bg-white shadow-sm text-gray-900' 
                : 'text-gray-500'
            }`}
          >
            Statisch
          </button>
        </div>
      </div>
      
      <SpracheTabs sprache={sprache} setSprache={setSprache} />
      
      <div className="space-y-3 mt-5">
        {schritteList.map((schritt) => (
          <div key={schritt.key} className="flex items-center gap-3">
            <div className={`w-6 h-6 rounded-full flex items-center justify-center ${
              schritt.isCheck 
                ? 'bg-green-100 text-green-600' 
                : 'bg-gray-100 text-gray-600'
            }`}>
              {schritt.icon}
            </div>
            <span className="text-sm font-medium text-gray-700 w-24">{schritt.label}</span>
            <Toggle 
              checked={schritte[sprache]?.[schritt.key]?.aktiv || false}
              onChange={(val) => updateSchritt(schritt.key, 'aktiv', val)}
            />
          </div>
        ))}
        
        <div className="space-y-3 mt-4 pt-4 border-t border-gray-100">
          {schritteList.map((schritt) => (
            <input
              key={schritt.key}
              type="text"
              value={schritte[sprache]?.[schritt.key]?.text || ''}
              onChange={(e) => updateSchritt(schritt.key, 'text', e.target.value)}
              placeholder={schritt.label}
              className="w-full px-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:border-violet-500 focus:ring-1 focus:ring-violet-500 outline-none"
            />
          ))}
        </div>
      </div>
      
      <p className="text-xs text-gray-400 mt-4">
        Nur relevante Schritte werden angezeigt
      </p>
    </div>
  );
};

const VersandmethodenCard = ({ sprache, setSprache, texte, setTexte }) => {
  const updateText = (key, value) => {
    setTexte(prev => ({
      ...prev,
      [sprache]: { ...prev[sprache], [key]: value }
    }));
  };
  
  return (
    <div className="bg-white rounded-2xl border border-gray-200 p-6">
      <div className="flex items-start gap-4 mb-5">
        <div className="w-10 h-10 rounded-xl bg-orange-100 flex items-center justify-center">
          <Package className="w-5 h-5 text-orange-600" />
        </div>
        <div>
          <h2 className="text-base font-bold text-gray-900">Versandmethoden</h2>
          <p className="text-sm text-gray-500">
            Anleitungen für jede Versandmethode, die der Kunde wählen kann
          </p>
        </div>
      </div>
      
      <SpracheTabs sprache={sprache} setSprache={setSprache} />
      
      <div className="space-y-5 mt-5">
        <AnleitungTextarea
          label="Selbst versenden"
          description="Anleitung wenn der Kunde selbst versendet"
          value={texte[sprache]?.selbstVersenden || ''}
          onChange={(val) => updateText('selbstVersenden', val)}
        />
        <AnleitungTextarea
          label="Benutzerdefinierte Versandoption"
          description=""
          value={texte[sprache]?.benutzerdefiniert || ''}
          onChange={(val) => updateText('benutzerdefiniert', val)}
          placeholder="Anleitung für ..."
        />
      </div>
    </div>
  );
};

// ============ MAIN PAGE ============

export default function ReturnsSettingsInstructions() {
  const [isSaving, setIsSaving] = useState(false);
  
  const [artikelSprache, setArtikelSprache] = useState('de');
  const [erstattungSprache, setErstattungSprache] = useState('de');
  const [schritteSprache, setSchritteSprache] = useState('de');
  const [versandSprache, setVersandSprache] = useState('de');
  
  const [anzeigemodus, setAnzeigemodus] = useState('timeline');
  
  const [artikelTexte, setArtikelTexte] = useState({
    de: {
      ruecksendung: 'z.B. Bitte verpacke den Artikel sicher und sende ihn innerhalb von 14 Tagen zurück...',
      groessenFarbtausch: 'z.B. Dein neuer Artikel wird nach Eingang der Retoure versendet...',
      produkttausch: 'z.B. Dein Ersatzprodukt wird nach Eingang der Retoure versendet...',
      behaltenMitRabatt: 'z.B. Du kannst den Artikel behalten. Der Rabatt wird automatisch erstattet...',
    },
    en: { ruecksendung: '', groessenFarbtausch: '', produkttausch: '', behaltenMitRabatt: '' },
    fr: { ruecksendung: '', groessenFarbtausch: '', produkttausch: '', behaltenMitRabatt: '' },
  });
  
  const [erstattungTexte, setErstattungTexte] = useState({
    de: {
      sofortImShop: 'z.B. Dein Guthaben wurde automatisch auf deinen Warenkorb angerechnet...',
      gutschein: 'z.B. Du erhältst deinen Gutscheincode per E-Mail innerhalb von 24 Stunden...',
      erstattung: 'z.B. Die Erstattung erfolgt auf dein ursprüngliches Zahlungsmittel innerhalb von 5-7 Werktagen...',
    },
    en: { sofortImShop: '', gutschein: '', erstattung: '' },
    fr: { sofortImShop: '', gutschein: '', erstattung: '' },
  });
  
  const [schritte, setSchritte] = useState({
    de: {
      behalten: { aktiv: true, text: 'Behalten' },
      einpacken: { aktiv: true, text: 'Einpacken' },
      versenden: { aktiv: true, text: 'Versenden' },
      erstattung: { aktiv: true, text: 'Erstattung' },
    },
    en: {
      behalten: { aktiv: true, text: 'Keep' },
      einpacken: { aktiv: true, text: 'Pack' },
      versenden: { aktiv: true, text: 'Ship' },
      erstattung: { aktiv: true, text: 'Refund' },
    },
    fr: {
      behalten: { aktiv: true, text: 'Garder' },
      einpacken: { aktiv: true, text: 'Emballer' },
      versenden: { aktiv: true, text: 'Expédier' },
      erstattung: { aktiv: true, text: 'Remboursement' },
    },
  });
  
  const [versandTexte, setVersandTexte] = useState({
    de: {
      selbstVersenden: 'Anleitung für Selbst versenden...',
      benutzerdefiniert: 'Anleitung für ...',
    },
    en: { selbstVersenden: '', benutzerdefiniert: '' },
    fr: { selbstVersenden: '', benutzerdefiniert: '' },
  });

  const handleSave = async () => {
    setIsSaving(true);
    await new Promise(r => setTimeout(r, 1000));
    console.log('Saved:', { artikelTexte, erstattungTexte, schritte, versandTexte });
    setIsSaving(false);
  };

  return (
    <div className="min-h-screen bg-gray-50">
      
      {/* Header */}
      <div className="bg-white border-b border-gray-200 px-6 py-5">
        <div className="max-w-6xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Link 
              to={createPageUrl('ReturnsSettings')}
              className="w-10 h-10 flex items-center justify-center border border-gray-200 rounded-xl hover:bg-gray-50 bg-white"
            >
              <ChevronLeft className="w-5 h-5 text-gray-600" />
            </Link>
            <div>
              <h1 className="text-xl font-bold text-gray-900">Anleitungen</h1>
              <p className="text-sm text-gray-500">
                Konfiguriere Anleitungen für verschiedene Retouren-Entscheidungen, Erstattungsmethoden und Versandarten
              </p>
            </div>
          </div>
          
          <button 
            onClick={handleSave}
            disabled={isSaving}
            className="flex items-center gap-2 px-5 py-2.5 bg-violet-600 hover:bg-violet-700 text-white rounded-xl font-medium disabled:opacity-50"
          >
            <Save className="w-4 h-4" />
            {isSaving ? 'Speichern...' : 'Speichern'}
          </button>
        </div>
      </div>
      
      {/* Content */}
      <div className="max-w-6xl mx-auto px-6 py-6">
        <div className="grid grid-cols-2 gap-6">
          <ArtikelEntscheidungenCard 
            sprache={artikelSprache}
            setSprache={setArtikelSprache}
            texte={artikelTexte}
            setTexte={setArtikelTexte}
          />
          <ErstattungsmethodenCard 
            sprache={erstattungSprache}
            setSprache={setErstattungSprache}
            texte={erstattungTexte}
            setTexte={setErstattungTexte}
          />
          <NaechsteSchritteCard 
            sprache={schritteSprache}
            setSprache={setSchritteSprache}
            schritte={schritte}
            setSchritte={setSchritte}
            anzeigemodus={anzeigemodus}
            setAnzeigemodus={setAnzeigemodus}
          />
          <VersandmethodenCard 
            sprache={versandSprache}
            setSprache={setVersandSprache}
            texte={versandTexte}
            setTexte={setVersandTexte}
          />
        </div>
      </div>
    </div>
  );
}