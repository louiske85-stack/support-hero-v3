import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import {
  ChevronLeft,
  ChevronRight,
  ChevronDown,
  Save,
  Globe,
  RotateCcw,
  Trash2,
} from 'lucide-react';

const SectionCard = ({ section, expanded, onToggle, values, onUpdate }) => (
  <div className="bg-white rounded-2xl border border-gray-200 overflow-hidden">
    
    {/* Header */}
    <button
      onClick={onToggle}
      className="w-full flex items-center justify-between p-5 hover:bg-gray-50 transition-colors"
    >
      <span className="text-sm font-semibold text-violet-600">{section.label}</span>
      {expanded ? (
        <ChevronDown className="w-5 h-5 text-gray-400" />
      ) : (
        <ChevronRight className="w-5 h-5 text-gray-400" />
      )}
    </button>
    
    {/* Content */}
    {expanded && (
      <div className="px-5 pb-5 pt-0 border-t border-gray-100">
        <div className="grid grid-cols-2 gap-4 pt-4">
          {section.fields.map((field) => (
            <div key={field.key} className="col-span-1">
              <label className="block text-xs font-medium text-gray-500 mb-1.5">
                {field.label}
              </label>
              {field.type === 'textarea' ? (
                <textarea
                  value={values[field.key] || ''}
                  onChange={(e) => onUpdate(field.key, e.target.value)}
                  placeholder={field.label}
                  rows={3}
                  className="w-full px-4 py-2.5 border border-gray-200 rounded-xl text-sm resize-none focus:border-violet-500 focus:ring-1 focus:ring-violet-500 outline-none"
                />
              ) : (
                <input
                  type="text"
                  value={values[field.key] || ''}
                  onChange={(e) => onUpdate(field.key, e.target.value)}
                  placeholder={field.label}
                  className="w-full px-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:border-violet-500 focus:ring-1 focus:ring-violet-500 outline-none"
                />
              )}
            </div>
          ))}
        </div>
      </div>
    )}
    
  </div>
);

export default function ReturnsSettingsLanguage() {
  const [activeLanguage, setActiveLanguage] = useState('de');
  const [expandedSections, setExpandedSections] = useState(['willkommen']);
  const [isSaving, setIsSaving] = useState(false);
  
  const [languages, setLanguages] = useState([
    { code: 'de', label: 'Deutsch', flag: '🇩🇪', deletable: false },
    { code: 'en', label: 'English', flag: '🇬🇧', deletable: true },
    { code: 'fr', label: 'Français', flag: '🇫🇷', deletable: true },
  ]);
  
  const [texte, setTexte] = useState({
    de: {
      willkommen: {
        titel: 'Retoure anmelden',
        untertitel: 'Gib deine E-Mail und Bestellnummer ein',
        emailLabel: 'E-Mail-Adresse',
        bestellnummerLabel: 'Bestellnummer',
        startButton: 'Starten',
      },
      artikelentscheidung: {
        titel: 'Was möchtest du tun?',
        retournierenButton: 'Retournieren',
        umtauschenButton: 'Umtauschen',
        behaltenButton: 'Behalten',
      },
      guthabenAuswahl: {
        titel: 'Wie möchtest du erstattet werden?',
        guthabenOption: 'Shop-Guthaben',
        rueckerstattungOption: 'Originalzahlungsmethode',
        guthabenBadge: '+10% Bonus',
      },
      miniShop: {
        titel: 'Wähle ein Ersatzprodukt',
        warenkorbButton: 'In den Warenkorb',
        weiterButton: 'Weiter ohne Umtausch',
        leererWarenkorb: 'Dein Warenkorb ist leer',
      },
      versand: {
        titel: 'Wie möchtest du das Paket zurücksenden?',
        labelButton: 'Versandlabel herunterladen',
        qrCodeButton: 'QR-Code anzeigen',
        selbstversandTitel: 'Selbst versenden',
      },
      zusammenfassung: {
        titel: 'Zusammenfassung',
        bestaetigenButton: 'Retoure bestätigen',
        zurueckButton: 'Zurück',
        artikelLabel: 'Artikel',
        versandLabel: 'Versandmethode',
      },
      bestaetigung: {
        titel: 'Vielen Dank!',
        untertitel: 'Deine Retoure wurde erfolgreich erstellt',
        trackingLink: 'Retoure verfolgen',
        emailHinweis: 'Du erhältst eine Bestätigung per E-Mail',
      },
      allgemein: {
        weiterButton: 'Weiter',
        zurueckButton: 'Zurück',
        abbrechenButton: 'Abbrechen',
        ladenText: 'Wird geladen...',
        fehlerText: 'Ein Fehler ist aufgetreten',
      },
      artikelauswahl: {
        titel: 'Welche Artikel möchtest du retournieren?',
        alleAuswaehlen: 'Alle auswählen',
        grundLabel: 'Retourengrund',
        mengeLabel: 'Menge',
      },
      fehlermeldungen: {
        emailUngueltig: 'Bitte gib eine gültige E-Mail-Adresse ein',
        bestellungNichtGefunden: 'Bestellung wurde nicht gefunden',
        allgemeinerFehler: 'Ein Fehler ist aufgetreten. Bitte versuche es erneut.',
        pflichtfeld: 'Dieses Feld ist erforderlich',
      },
      bestaetigungExtra: {
        newsletterTitel: 'Bleib auf dem Laufenden',
        newsletterButton: 'Newsletter abonnieren',
        socialText: 'Folge uns auf Social Media',
        feedbackTitel: 'Wie war deine Erfahrung?',
      },
    },
    en: {
      willkommen: {
        titel: 'Request a Return',
        untertitel: 'Enter your email and order number',
        emailLabel: 'Email Address',
        bestellnummerLabel: 'Order Number',
        startButton: 'Start',
      },
      artikelentscheidung: {},
      guthabenAuswahl: {},
      miniShop: {},
      versand: {},
      zusammenfassung: {},
      bestaetigung: {},
      allgemein: {},
      artikelauswahl: {},
      fehlermeldungen: {},
      bestaetigungExtra: {},
    },
    fr: {
      willkommen: {
        titel: 'Demander un retour',
        untertitel: 'Entrez votre email et numéro de commande',
        emailLabel: 'Adresse e-mail',
        bestellnummerLabel: 'Numéro de commande',
        startButton: 'Commencer',
      },
      artikelentscheidung: {},
      guthabenAuswahl: {},
      miniShop: {},
      versand: {},
      zusammenfassung: {},
      bestaetigung: {},
      allgemein: {},
      artikelauswahl: {},
      fehlermeldungen: {},
      bestaetigungExtra: {},
    },
  });

  const sections = [
    { 
      id: 'willkommen', 
      label: 'Willkommensseite',
      fields: [
        { key: 'titel', label: 'Titel', type: 'input' },
        { key: 'untertitel', label: 'Untertitel', type: 'input' },
        { key: 'emailLabel', label: 'E-Mail Label', type: 'input' },
        { key: 'bestellnummerLabel', label: 'Bestellnummer Label', type: 'input' },
        { key: 'startButton', label: 'Start Button', type: 'input' },
      ]
    },
    { 
      id: 'artikelentscheidung', 
      label: 'Artikelentscheidung',
      fields: [
        { key: 'titel', label: 'Titel', type: 'input' },
        { key: 'retournierenButton', label: 'Retournieren Button', type: 'input' },
        { key: 'umtauschenButton', label: 'Umtauschen Button', type: 'input' },
        { key: 'behaltenButton', label: 'Behalten Button', type: 'input' },
      ]
    },
    { 
      id: 'guthabenAuswahl', 
      label: 'Guthaben-Auswahl',
      fields: [
        { key: 'titel', label: 'Titel', type: 'input' },
        { key: 'guthabenOption', label: 'Guthaben Option', type: 'input' },
        { key: 'rueckerstattungOption', label: 'Rückerstattung Option', type: 'input' },
        { key: 'guthabenBadge', label: 'Guthaben Badge', type: 'input' },
      ]
    },
    { 
      id: 'miniShop', 
      label: 'Mini-Shop',
      fields: [
        { key: 'titel', label: 'Titel', type: 'input' },
        { key: 'warenkorbButton', label: 'Warenkorb Button', type: 'input' },
        { key: 'weiterButton', label: 'Weiter Button', type: 'input' },
        { key: 'leererWarenkorb', label: 'Leerer Warenkorb Text', type: 'input' },
      ]
    },
    { 
      id: 'versand', 
      label: 'Versand',
      fields: [
        { key: 'titel', label: 'Titel', type: 'input' },
        { key: 'labelButton', label: 'Label Button', type: 'input' },
        { key: 'qrCodeButton', label: 'QR-Code Button', type: 'input' },
        { key: 'selbstversandTitel', label: 'Selbstversand Titel', type: 'input' },
      ]
    },
    { 
      id: 'zusammenfassung', 
      label: 'Zusammenfassung',
      fields: [
        { key: 'titel', label: 'Titel', type: 'input' },
        { key: 'bestaetigenButton', label: 'Bestätigen Button', type: 'input' },
        { key: 'zurueckButton', label: 'Zurück Button', type: 'input' },
        { key: 'artikelLabel', label: 'Artikel Label', type: 'input' },
        { key: 'versandLabel', label: 'Versand Label', type: 'input' },
      ]
    },
    { 
      id: 'bestaetigung', 
      label: 'Bestätigung',
      fields: [
        { key: 'titel', label: 'Titel', type: 'input' },
        { key: 'untertitel', label: 'Untertitel', type: 'input' },
        { key: 'trackingLink', label: 'Tracking Link Text', type: 'input' },
        { key: 'emailHinweis', label: 'E-Mail Hinweis', type: 'input' },
      ]
    },
    { 
      id: 'allgemein', 
      label: 'Allgemein',
      fields: [
        { key: 'weiterButton', label: 'Weiter Button', type: 'input' },
        { key: 'zurueckButton', label: 'Zurück Button', type: 'input' },
        { key: 'abbrechenButton', label: 'Abbrechen Button', type: 'input' },
        { key: 'ladenText', label: 'Laden Text', type: 'input' },
        { key: 'fehlerText', label: 'Fehler Text', type: 'input' },
      ]
    },
    { 
      id: 'artikelauswahl', 
      label: 'Artikelauswahl',
      fields: [
        { key: 'titel', label: 'Titel', type: 'input' },
        { key: 'alleAuswaehlen', label: 'Alle auswählen Text', type: 'input' },
        { key: 'grundLabel', label: 'Grund Label', type: 'input' },
        { key: 'mengeLabel', label: 'Menge Label', type: 'input' },
      ]
    },
    { 
      id: 'fehlermeldungen', 
      label: 'Fehlermeldungen',
      fields: [
        { key: 'emailUngueltig', label: 'E-Mail ungültig', type: 'input' },
        { key: 'bestellungNichtGefunden', label: 'Bestellung nicht gefunden', type: 'input' },
        { key: 'allgemeinerFehler', label: 'Allgemeiner Fehler', type: 'input' },
        { key: 'pflichtfeld', label: 'Pflichtfeld Hinweis', type: 'input' },
      ]
    },
    { 
      id: 'bestaetigungExtra', 
      label: 'Bestätigungsseite Extra',
      fields: [
        { key: 'newsletterTitel', label: 'Newsletter Titel', type: 'input' },
        { key: 'newsletterButton', label: 'Newsletter Button', type: 'input' },
        { key: 'socialText', label: 'Social Media Text', type: 'input' },
        { key: 'feedbackTitel', label: 'Feedback Titel', type: 'input' },
      ]
    },
  ];

  const toggleSection = (sectionId) => {
    setExpandedSections(prev => 
      prev.includes(sectionId)
        ? prev.filter(id => id !== sectionId)
        : [...prev, sectionId]
    );
  };

  const updateField = (sectionId, fieldKey, value) => {
    setTexte(prev => ({
      ...prev,
      [activeLanguage]: {
        ...prev[activeLanguage],
        [sectionId]: {
          ...prev[activeLanguage][sectionId],
          [fieldKey]: value,
        },
      },
    }));
  };

  const deleteLanguage = (code) => {
    if (window.confirm(`Sprache "${code.toUpperCase()}" wirklich löschen?`)) {
      setLanguages(prev => prev.filter(l => l.code !== code));
      if (activeLanguage === code) {
        setActiveLanguage('de');
      }
    }
  };

  const handleReset = () => {
    if (window.confirm('Alle Texte auf Standardwerte zurücksetzen?')) {
      // Reset logic would go here
    }
  };

  const handleSave = async () => {
    setIsSaving(true);
    await new Promise(r => setTimeout(r, 1000));
    console.log('Saved:', texte);
    setIsSaving(false);
  };

  return (
    <div className="min-h-screen bg-gray-50">
      
      {/* Header */}
      <div className="bg-white border-b border-gray-200 px-6 py-5">
        <div className="max-w-4xl mx-auto">
          
          {/* Breadcrumb */}
          <div className="flex items-center gap-2 text-sm text-gray-500 mb-4">
            <Link to={createPageUrl('ReturnsPortalDashboard')} className="hover:text-violet-600">Retouren</Link>
            <span>/</span>
            <Link to={createPageUrl('ReturnsSettings')} className="hover:text-violet-600">Einstellungen</Link>
            <span>/</span>
            <span className="text-gray-900 font-medium">Sprache</span>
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
                <h1 className="text-xl font-bold text-gray-900">Sprache</h1>
                <p className="text-sm text-gray-500">
                  Mehrsprachige Texte und Übersetzungen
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
      </div>
      
      {/* Content */}
      <div className="max-w-4xl mx-auto px-6 py-6 space-y-4">
        
        {/* Sprachen Card */}
        <div className="bg-white rounded-2xl border border-gray-200 p-5">
          
          {/* Header */}
          <div className="flex items-center gap-2 mb-4">
            <Globe className="w-4 h-4 text-gray-500" />
            <span className="text-sm font-medium text-gray-700">Sprachen</span>
          </div>
          
          {/* Tabs + Reset */}
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              {languages.map((lang) => (
                <button
                  key={lang.code}
                  onClick={() => setActiveLanguage(lang.code)}
                  className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                    activeLanguage === lang.code
                      ? 'bg-gray-900 text-white'
                      : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                  }`}
                >
                  <span className="text-xs">{lang.flag}</span>
                  {lang.label}
                  {lang.deletable && (
                    <button 
                      onClick={(e) => {
                        e.stopPropagation();
                        deleteLanguage(lang.code);
                      }}
                      className="ml-1 opacity-50 hover:opacity-100"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  )}
                </button>
              ))}
            </div>
            
            <button 
              onClick={handleReset}
              className="flex items-center gap-2 text-sm text-gray-500 hover:text-gray-700"
            >
              <RotateCcw className="w-4 h-4" />
              Zurücksetzen
            </button>
          </div>
          
        </div>
        
        {/* Sections */}
        {sections.map((section) => (
          <SectionCard
            key={section.id}
            section={section}
            expanded={expandedSections.includes(section.id)}
            onToggle={() => toggleSection(section.id)}
            values={texte[activeLanguage]?.[section.id] || {}}
            onUpdate={(fieldKey, value) => updateField(section.id, fieldKey, value)}
          />
        ))}
        
      </div>
      
    </div>
  );
}