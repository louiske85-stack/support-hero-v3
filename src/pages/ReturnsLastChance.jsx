import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import { ChevronLeft, ChevronDown, Save, Plus, Trash2, Globe } from 'lucide-react';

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

// Step Item
const StepItem = ({ number, text }) => (
  <div className="flex items-start gap-3">
    <span className="w-5 h-5 rounded-full bg-gray-100 text-gray-600 text-xs font-medium flex items-center justify-center flex-shrink-0 mt-0.5">
      {number}
    </span>
    <span className="text-sm text-gray-600">{text}</span>
  </div>
);

// Aktivierung Card
const AktivierungCard = ({ systemAktiv, setSystemAktiv }) => (
  <div className="bg-white rounded-2xl border border-gray-200 p-6">
    <div className="mb-6">
      <h2 className="text-base font-bold text-gray-900">Last-Chance-Angebote</h2>
      <p className="text-sm text-gray-500">Überzeuge Kunden, Artikel zu behalten</p>
    </div>
    
    <div className="flex items-center justify-between">
      <div>
        <span className="text-sm font-medium text-gray-900">System aktivieren</span>
        <p className="text-xs text-gray-500 mt-0.5">
          Bei "Zurücksenden" erscheint ein Angebot
        </p>
      </div>
      <Toggle checked={systemAktiv} onChange={setSystemAktiv} />
    </div>
  </div>
);

// So funktioniert es Card
const SoFunktioniertEsCard = () => (
  <div className="bg-white rounded-2xl border border-gray-200 p-6">
    <div className="mb-4">
      <h2 className="text-base font-bold text-gray-900">So funktioniert es</h2>
      <p className="text-sm text-gray-500">Das Level-System im Überblick</p>
    </div>
    
    <div className="space-y-3">
      <StepItem number={1} text='Kunde wählt "Zurücksenden" bei einem Artikel' />
      <StepItem number={2} text="Modal erscheint mit dem ersten Rabatt-Angebot" />
      <StepItem number={3} text="Bei Ablehnung folgt das nächste, höhere Angebot" />
      <StepItem number={4} text="Nach dem letzten Level wird normal retourniert" />
    </div>
  </div>
);

// Angebots-Levels Card
const AngebotsLevelsCard = ({ levels, setLevels, selectedLevel, setSelectedLevel }) => {
  const addLevel = () => {
    const newLevel = {
      id: levels.length + 1,
      prozent: Math.min((levels[levels.length - 1]?.prozent || 20) + 10, 100),
      aktiv: true,
    };
    setLevels([...levels, newLevel]);
  };
  
  const toggleLevel = (id, aktiv) => {
    setLevels(levels.map(l => l.id === id ? {...l, aktiv} : l));
  };
  
  const deleteLevel = (id) => {
    const newLevels = levels.filter(l => l.id !== id);
    setLevels(newLevels);
    if (selectedLevel?.id === id && newLevels.length > 0) {
      setSelectedLevel(newLevels[0]);
    }
  };
  
  return (
    <div className="bg-white rounded-2xl border border-gray-200 p-6">
      <div className="flex items-center justify-between mb-4">
        <div>
          <h2 className="text-base font-bold text-gray-900">Angebots-Levels</h2>
          <p className="text-sm text-gray-500">{levels.length} Level konfiguriert</p>
        </div>
        <button 
          onClick={addLevel}
          className="flex items-center gap-2 px-3 py-2 border border-gray-200 rounded-lg text-sm font-medium text-gray-700 hover:bg-gray-50"
        >
          <Plus className="w-4 h-4" />
          Hinzufügen
        </button>
      </div>
      
      <div className="space-y-2 max-h-[400px] overflow-y-auto">
        {levels.map((level) => (
          <div 
            key={level.id}
            onClick={() => setSelectedLevel(level)}
            className={`flex items-center justify-between p-4 rounded-xl border cursor-pointer transition-colors ${
              selectedLevel?.id === level.id
                ? 'bg-violet-50 border-violet-200'
                : 'bg-white border-gray-200 hover:bg-gray-50'
            }`}
          >
            <div className="flex items-center gap-3">
              <ChevronDown className="w-4 h-4 text-gray-400" />
              <div>
                <span className="text-sm font-medium text-gray-900">
                  Level {level.id}: {level.prozent}%
                </span>
                <p className="text-xs text-gray-500">
                  {level.prozent}% Rabatt - Artikel behalten
                </p>
              </div>
            </div>
            
            <div className="flex items-center gap-3">
              <div onClick={(e) => e.stopPropagation()}>
                <Toggle 
                  checked={level.aktiv} 
                  onChange={(val) => toggleLevel(level.id, val)} 
                />
              </div>
              <button 
                onClick={(e) => {
                  e.stopPropagation();
                  deleteLevel(level.id);
                }}
                className="p-1.5 hover:bg-gray-100 rounded-lg"
              >
                <Trash2 className="w-4 h-4 text-gray-400" />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

// Level Editor Card
const LevelEditorCard = ({ level, setLevel, texte, setTexte, selectedSprache, setSelectedSprache }) => {
  const sprachen = [
    { code: 'de', label: 'Deutsch', flag: '🇩🇪' },
    { code: 'en', label: 'English', flag: '🇬🇧' },
    { code: 'fr', label: 'Français', flag: '🇫🇷' },
  ];
  
  return (
    <div className="bg-white rounded-2xl border border-gray-200 p-6">
      <div className="mb-6">
        <h2 className="text-base font-bold text-gray-900">Level bearbeiten</h2>
        <p className="text-sm text-gray-500">Texte für Level {level?.id || 1}</p>
      </div>
      
      {/* Rabatt Slider */}
      <div className="mb-6">
        <div className="flex items-center justify-between mb-2">
          <label className="text-sm font-medium text-gray-700">Rabatt-Prozentsatz</label>
          <span className="text-sm font-bold text-gray-900">{level?.prozent || 30}%</span>
        </div>
        <input
          type="range"
          min="10"
          max="100"
          step="5"
          value={level?.prozent || 30}
          onChange={(e) => setLevel && setLevel({ ...level, prozent: parseInt(e.target.value) })}
          className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-violet-500"
        />
      </div>
      
      {/* Sprache Tabs */}
      <div className="mb-6">
        <label className="flex items-center gap-2 text-sm text-gray-500 mb-2">
          <Globe className="w-4 h-4" />
          Sprache
        </label>
        <div className="flex gap-2">
          {sprachen.map((sprache) => (
            <button
              key={sprache.code}
              onClick={() => setSelectedSprache(sprache.code)}
              className={`flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                selectedSprache === sprache.code
                  ? 'bg-gray-900 text-white'
                  : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
              }`}
            >
              <span className="text-xs">{sprache.flag}</span>
              {sprache.label}
            </button>
          ))}
        </div>
      </div>
      
      {/* Titel */}
      <div className="mb-4">
        <label className="block text-sm font-medium text-gray-700 mb-2">Titel</label>
        <input
          type="text"
          value={texte.titel}
          onChange={(e) => setTexte({...texte, titel: e.target.value})}
          placeholder="z.B. 30% Rabatt - Artikel behalten"
          className="w-full px-4 py-3 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-violet-500 focus:border-transparent"
        />
      </div>
      
      {/* Untertitel */}
      <div className="mb-4">
        <label className="block text-sm font-medium text-gray-700 mb-2">Untertitel</label>
        <input
          type="text"
          value={texte.untertitel}
          onChange={(e) => setTexte({...texte, untertitel: e.target.value})}
          placeholder="z.B. Behalte deinen Artikel und erhalte 30% sofort zurück"
          className="w-full px-4 py-3 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-violet-500 focus:border-transparent"
        />
      </div>
      
      {/* Buttons */}
      <div className="grid grid-cols-2 gap-4 mb-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">Annehmen-Button</label>
          <input
            type="text"
            value={texte.annehmenButton}
            onChange={(e) => setTexte({...texte, annehmenButton: e.target.value})}
            placeholder="30% Rabatt annehmen"
            className="w-full px-4 py-3 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-violet-500 focus:border-transparent"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">Ablehnen-Button</label>
          <input
            type="text"
            value={texte.ablehnenButton}
            onChange={(e) => setTexte({...texte, ablehnenButton: e.target.value})}
            placeholder="Trotzdem zurücksenden"
            className="w-full px-4 py-3 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-violet-500 focus:border-transparent"
          />
        </div>
      </div>
      
      {/* Vorteile */}
      <div className="mb-6">
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Vorteile (ein Vorteil pro Zeile)
        </label>
        <textarea
          value={texte.vorteile}
          onChange={(e) => setTexte({...texte, vorteile: e.target.value})}
          placeholder={"Kein Rückversand nötig\nSofortige Teilrückerstattung\nZeit und Aufwand sparen"}
          rows={4}
          className="w-full px-4 py-3 border border-gray-200 rounded-xl text-sm resize-none focus:outline-none focus:ring-2 focus:ring-violet-500 focus:border-transparent"
        />
      </div>
      
      {/* Als finales Angebot */}
      <div className="flex items-center justify-between p-4 bg-gray-50 rounded-xl">
        <div>
          <span className="text-sm font-medium text-gray-900">Als finales Angebot</span>
          <p className="text-xs text-gray-500 mt-0.5">
            Zeige auf der Rücksendemethode-Seite als letzte Chance
          </p>
        </div>
        <Toggle 
          checked={texte.alsFinalesAngebot} 
          onChange={(val) => setTexte({...texte, alsFinalesAngebot: val})} 
        />
      </div>
    </div>
  );
};

// Main Page Component
export default function ReturnsLastChance() {
  const [systemAktiv, setSystemAktiv] = useState(true);
  const [levels, setLevels] = useState([
    { id: 1, prozent: 30, aktiv: true },
    { id: 2, prozent: 40, aktiv: true },
    { id: 3, prozent: 50, aktiv: true },
    { id: 4, prozent: 60, aktiv: true },
    { id: 5, prozent: 70, aktiv: true },
    { id: 6, prozent: 80, aktiv: true },
    { id: 7, prozent: 90, aktiv: true },
  ]);
  const [selectedLevel, setSelectedLevel] = useState(levels[0]);
  const [selectedSprache, setSelectedSprache] = useState('de');
  const [levelTexte, setLevelTexte] = useState({
    titel: '30% Rabatt - Artikel behalten',
    untertitel: 'Behalte deinen Artikel und erhalte 30% sofort zurück',
    annehmenButton: '30% Rabatt annehmen',
    ablehnenButton: 'Trotzdem zurücksenden',
    vorteile: 'Kein Rückversand nötig\nSofortige Teilrückerstattung\nZeit und Aufwand sparen',
    alsFinalesAngebot: false,
  });

  const handleSave = () => {
    // TODO: Implement save functionality
    console.log('Saving...', { systemAktiv, levels, levelTexte });
  };

  const updateSelectedLevel = (updatedLevel) => {
    setSelectedLevel(updatedLevel);
    setLevels(levels.map(l => l.id === updatedLevel.id ? updatedLevel : l));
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
            <span className="text-gray-900 font-medium">Last-Chance Angebote</span>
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
                <h1 className="text-xl font-bold text-gray-900">Last-Chance Angebote</h1>
                <p className="text-sm text-gray-500">
                  Rabattangebote für Kunden, die zurücksenden möchten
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
        
        {/* Row 1: Aktivierung + So funktioniert es */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <AktivierungCard systemAktiv={systemAktiv} setSystemAktiv={setSystemAktiv} />
          <SoFunktioniertEsCard />
        </div>
        
        {/* Row 2: Angebots-Levels + Level Editor */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <AngebotsLevelsCard 
            levels={levels} 
            setLevels={setLevels}
            selectedLevel={selectedLevel}
            setSelectedLevel={setSelectedLevel}
          />
          <LevelEditorCard 
            level={selectedLevel}
            setLevel={updateSelectedLevel}
            texte={levelTexte}
            setTexte={setLevelTexte}
            selectedSprache={selectedSprache}
            setSelectedSprache={setSelectedSprache}
          />
        </div>
        
      </div>
    </div>
  );
}