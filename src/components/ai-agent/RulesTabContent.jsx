import React, { useState, useEffect } from "react";
            import { 
              Check, Send, Shield, Info, CheckCircle2, FileEdit,
              Clock, Globe, Languages, ChevronDown,
              Moon, Timer, Zap, Mail, PauseCircle, Save, Plus, Upload
            } from "lucide-react";

const LANGUAGES = [
  { value: 'de', label: 'Deutsch' },
  { value: 'en', label: 'English' },
  { value: 'fr', label: 'Français' },
  { value: 'es', label: 'Español' },
  { value: 'it', label: 'Italiano' },
  { value: 'pt', label: 'Português' },
  { value: 'nl', label: 'Nederlands' },
  { value: 'pl', label: 'Polski' },
];

const TIMEZONES = [
  { value: "America/New_York", label: "Eastern (New York)" },
  { value: "America/Chicago", label: "Central (Chicago)" },
  { value: "America/Denver", label: "Mountain (Denver)" },
  { value: "America/Los_Angeles", label: "Pacific (Los Angeles)" },
  { value: "America/Anchorage", label: "Alaska" },
  { value: "Pacific/Honolulu", label: "Hawaii" },
  { value: "Europe/London", label: "Westeuropa (London)" },
  { value: "Europe/Berlin", label: "Mitteleuropa (Berlin)" },
  { value: "Europe/Helsinki", label: "Osteuropa (Helsinki)" },
  { value: "Asia/Shanghai", label: "China (Peking)" },
];

const DEFAULT_PERSONALITIES = [
  {
    id: 'emmi',
    name: 'Emmi',
    description: 'Freundlich, locker, nahbar. Duze den Kunden, verwende gelegentlich Emojis, sei herzlich und schreibe kurze Sätze.',
    gradient: 'from-pink-400 via-rose-400 to-red-500',
    avatar: null,
  },
  {
    id: 'lotte',
    name: 'Lotte',
    description: 'Professionell, sachlich, kompetent. Verwende Sie-Form, sei strukturiert und präzise. Keine Emojis, vollständige Sätze.',
    gradient: 'from-purple-400 via-violet-400 to-indigo-500',
    avatar: null,
  },
  {
    id: 'lisa',
    name: 'Lisa',
    description: 'Freundlich, locker, nahbar. Duze den Kunden, sei entspannt und hilfsbereit. Kurz und knackig, aber respektvoll.',
    gradient: 'from-blue-400 via-cyan-400 to-teal-500',
    avatar: null,
  },
  {
    id: 'simon',
    name: 'Simon',
    description: 'Professionell, sachlich, kompetent. Sie-Form, lösungsorientiert. Sachlich aber freundlich, mit klarer Struktur.',
    gradient: 'from-indigo-400 via-blue-400 to-purple-500',
    avatar: null,
  },
];



export default function RulesTabContent({ 
  personality = 'lisa', 
  setPersonality,
  autoSend = false,
  setAutoSend,
  confidence = 90,
  setConfidence,
  avatarDescriptions = {},
  setAvatarDescriptions,
  language = 'de',
  setLanguage,
  timezone = 'Europe/Berlin',
  setTimezone,
  businessHours = { start: '06:00', end: '18:00' },
  setBusinessHours,
  outsideBehavior = 'auto-response',
  setOutsideBehavior,
  responseDelay = '15',
  setResponseDelay
}) {
  // Local state fallbacks
  const [personalities, setPersonalities] = useState(DEFAULT_PERSONALITIES);
  const [localPersonality, setLocalPersonality] = useState(personality);
  const [localAutoSend, setLocalAutoSend] = useState(autoSend);
  const [localConfidence, setLocalConfidence] = useState(confidence);
  const [localLanguage, setLocalLanguage] = useState(language);
  const [localTimezone, setLocalTimezone] = useState(timezone);
  const [localBusinessHours, setLocalBusinessHours] = useState(businessHours);
  const [localOutsideBehavior, setLocalOutsideBehavior] = useState(outsideBehavior);
  const [localResponseDelay, setLocalResponseDelay] = useState(responseDelay);
  const [personalityDropdownOpen, setPersonalityDropdownOpen] = useState(false);
  const [formData, setFormData] = useState({
    description: personalities[0]?.description || '',
  });

  const selectedPersonality = setPersonality ? personality : localPersonality;
  const handlePersonalitySelect = setPersonality || setLocalPersonality;
  
  const autoSendEnabled = setAutoSend ? autoSend : localAutoSend;
  const handleAutoSendToggle = setAutoSend || setLocalAutoSend;
  
  const confidenceThreshold = setConfidence ? confidence : localConfidence;
  const handleConfidenceChange = setConfidence || setLocalConfidence;

  const currentAvatarDescriptions = setAvatarDescriptions ? avatarDescriptions : {};
  const handleAvatarDescriptionsChange = setAvatarDescriptions || (() => {});

  const currentLanguage = setLanguage ? language : localLanguage;
  const handleLanguageChange = setLanguage || setLocalLanguage;

  const currentTimezone = setTimezone ? timezone : localTimezone;
  const handleTimezoneChange = setTimezone || setLocalTimezone;

  const currentBusinessHours = setBusinessHours ? businessHours : localBusinessHours;
  const handleBusinessHoursChange = setBusinessHours || setLocalBusinessHours;

  const currentOutsideBehavior = setOutsideBehavior ? outsideBehavior : localOutsideBehavior;
  const handleOutsideBehaviorChange = setOutsideBehavior || setLocalOutsideBehavior;

  const currentResponseDelay = setResponseDelay ? responseDelay : localResponseDelay;
  const handleResponseDelayChange = setResponseDelay || setLocalResponseDelay;

  // Editor form state
  const selectedPersonalityObj = personalities.find(p => p.id === selectedPersonality) || personalities[0];

  // Load all saved personalities from DB on mount
  useEffect(() => {
    if (Object.keys(currentAvatarDescriptions).length > 0) {
      const updated = personalities.map(p => {
        const saved = currentAvatarDescriptions[p.id];
        return saved ? { ...p, ...saved } : p;
      });
      setPersonalities(updated);
    }
  }, [currentAvatarDescriptions]);

  // Update form when personality changes
  useEffect(() => {
    const pObj = personalities.find(p => p.id === selectedPersonality) || personalities[0];
    const saved = currentAvatarDescriptions[selectedPersonality];
    if (saved) {
      setFormData({
        description: saved.description || pObj.description,
      });
      const updated = personalities.map(p =>
        p.id === selectedPersonality
          ? { ...p, ...saved }
          : p
      );
      setPersonalities(updated);
    } else {
      setFormData({
        description: pObj.description,
      });
    }
  }, [selectedPersonality, currentAvatarDescriptions]);

  const getConfidenceLabel = (value) => {
    if (value < 70) return 'Niedrige Schwelle';
    if (value < 90) return 'Mittlere Schwelle';
    if (value === 90) return 'Empfohlen';
    if (value < 100) return 'Hohe Sicherheit';
    return 'Maximale Sicherheit';
  };

  const sliderProgress = ((confidenceThreshold - 50) / 50) * 100;
  
  // Berechne Prozente basierend auf Schwelle
  const getPercents = (threshold) => {
    if (threshold >= 95) return { auto: 10, draft: 90, time: '2-5m' };
    if (threshold >= 90) return { auto: 18, draft: 82, time: '2-5m' };
    if (threshold >= 85) return { auto: 35, draft: 65, time: '3-7m' };
    if (threshold >= 80) return { auto: 50, draft: 50, time: '5-10m' };
    if (threshold >= 70) return { auto: 70, draft: 30, time: '8-15m' };
    return { auto: 85, draft: 15, time: '10-20m' };
  };
  const { auto: autoSendPercent, draft: draftsPercent, time: avgTime } = getPercents(confidenceThreshold);

  // Time slider helpers
  const parseTime = (t) => {
    const [h, m] = (t || '09:00').split(':').map(Number);
    return h + m / 60;
  };
  const startHours = parseTime(currentBusinessHours?.start);
  const endHours = parseTime(currentBusinessHours?.end);
  const leftPct = (startHours / 24) * 100;
  const rightPct = 100 - (endHours / 24) * 100;
  const duration = endHours - startHours;

  return (
    <div className="space-y-6">

      <div className="w-full px-8 py-6 space-y-6" style={{maxWidth: 'none'}}>
        
        {/* Section 1: Sprache & Region + Geschäftszeiten */}
        <div className="grid grid-cols-2 gap-6">
          
          {/* Sprache & Region */}
          <div className="bg-white rounded-xl border border-slate-200 p-5">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 rounded-lg bg-blue-100 flex items-center justify-center">
                <Globe className="w-5 h-5 text-blue-600" />
              </div>
              <div>
                <h3 className="text-base font-bold text-slate-900">Sprache & Region</h3>
                <p className="text-xs text-slate-500">Standard für KI-Antworten</p>
              </div>
            </div>
            
            <div className="space-y-3 mb-3">
              <div>
                <label className="text-xs font-medium text-slate-600 mb-1.5 block">Standardsprache</label>
                <div className="relative">
                  <div className="absolute left-3 top-1/2 -translate-y-1/2 z-10">
                    <Languages className="w-4 h-4 text-slate-400" />
                  </div>
                  <select
                    value={currentLanguage}
                    onChange={(e) => handleLanguageChange(e.target.value)}
                    className="w-full pl-9 pr-8 py-2 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-violet-500 focus:border-transparent appearance-none bg-white cursor-pointer"
                  >
                    {LANGUAGES.map((option) => (
                      <option key={option.value} value={option.value}>
                        {option.label}
                      </option>
                    ))}
                  </select>
                  <div className="absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none">
                    <ChevronDown className="w-4 h-4 text-slate-400" />
                  </div>
                </div>
              </div>
              
              <div>
                <label className="text-xs font-medium text-slate-600 mb-1.5 block">Zeitzone</label>
                <div className="relative">
                  <div className="absolute left-3 top-1/2 -translate-y-1/2 z-10">
                    <Clock className="w-4 h-4 text-slate-400" />
                  </div>
                  <select
                    value={currentTimezone}
                    onChange={(e) => handleTimezoneChange(e.target.value)}
                    className="w-full pl-9 pr-8 py-2 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-violet-500 focus:border-transparent appearance-none bg-white cursor-pointer"
                  >
                    {TIMEZONES.map((option) => (
                      <option key={option.value} value={option.value}>
                        {option.label}
                      </option>
                    ))}
                  </select>
                  <div className="absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none">
                    <ChevronDown className="w-4 h-4 text-slate-400" />
                  </div>
                </div>
              </div>
            </div>
            
            <div className="flex items-start gap-2 p-2.5 bg-blue-50 rounded-lg">
              <Info className="w-4 h-4 text-blue-600 flex-shrink-0 mt-0.5" />
              <p className="text-xs text-blue-700">
                Der Agent erkennt die Sprache automatisch
              </p>
            </div>
          </div>
          
          {/* Geschäftszeiten */}
          <div className="bg-white rounded-xl border border-slate-200 p-5">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 rounded-lg bg-green-100 flex items-center justify-center">
                <Clock className="w-5 h-5 text-green-600" />
              </div>
              <div>
                <h3 className="text-base font-bold text-slate-900">Geschäftszeiten</h3>
                <p className="text-xs text-slate-500">Wann dein Support aktiv ist</p>
              </div>
            </div>
            
            {/* Visual Timeline */}
            <div className="mb-4">
              <div className="flex justify-between text-xs text-slate-400 mb-1.5 px-0.5">
                <span>00:00</span>
                <span>06:00</span>
                <span>12:00</span>
                <span>18:00</span>
                <span>24:00</span>
              </div>
              
              <div className="relative h-6 bg-slate-100 rounded-md overflow-hidden">
                <div 
                  className="absolute top-0 bottom-0 bg-green-500 rounded transition-all duration-300"
                  style={{
                    left: `${leftPct}%`,
                    width: `${100 - leftPct - rightPct}%`
                  }}
                />
              </div>
              
              <div className="flex items-center justify-center gap-2 mt-2 text-xs font-medium text-green-700">
                <span>{currentBusinessHours?.start || '06:00'} – {currentBusinessHours?.end || '18:00'}</span>
                <span className="text-slate-300">|</span>
                <span>{Math.round(duration)} Stunden aktiv</span>
              </div>
            </div>
            
            {/* Time Inputs - Horizontal */}
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-xs font-medium text-slate-600 mb-1.5 block">Von</label>
                <input
                  type="time"
                  value={currentBusinessHours?.start || '06:00'}
                  onChange={(e) => handleBusinessHoursChange({ ...currentBusinessHours, start: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent"
                />
              </div>
              <div>
                <label className="text-xs font-medium text-slate-600 mb-1.5 block">Bis</label>
                <input
                  type="time"
                  value={currentBusinessHours?.end || '18:00'}
                  onChange={(e) => handleBusinessHoursChange({ ...currentBusinessHours, end: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent"
                />
              </div>
            </div>
          </div>
          
        </div>
        
        {/* Section 2: Antwortzeit-Verzögerung + Verhalten außerhalb */}
        <div className="grid grid-cols-2 gap-6">
          
          {/* Antwortzeit-Verzögerung */}
          <div className="bg-white rounded-xl border border-slate-200 p-5">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 rounded-lg bg-violet-100 flex items-center justify-center">
                <Timer className="w-5 h-5 text-violet-600" />
              </div>
              <div>
                <h3 className="text-base font-bold text-slate-900">Antwortzeit-Verzögerung</h3>
                <p className="text-xs text-slate-500">Wie schnell die KI reagieren soll</p>
              </div>
            </div>
            
            <div className="mb-4">
              <label className="text-xs font-medium text-slate-600 mb-1.5 block">Verzögerung</label>
              <select
                value={currentResponseDelay}
                onChange={(e) => handleResponseDelayChange(e.target.value)}
                className="w-full px-3 py-2.5 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-violet-500 focus:border-transparent"
              >
                <option value="0">Sofort antworten</option>
                <option value="5">Nach 5 Minuten</option>
                <option value="10">Nach 10 Minuten</option>
                <option value="15">Nach 15 Minuten</option>
                <option value="30">Nach 30 Minuten</option>
                <option value="60">Nach 1 Stunde</option>
                <option value="120">Nach 2 Stunden</option>
                <option value="240">Nach 4 Stunden</option>
                <option value="480">Nach 8 Stunden</option>
                <option value="1440">Nach 1 Tag</option>
              </select>
            </div>
            
            {currentResponseDelay === '0' ? (
              <div className="p-3 bg-violet-50 rounded-lg border border-violet-200">
                <p className="text-xs text-violet-700">
                  <strong>Sofort:</strong> KI antwortet ohne Verzögerung. Wirkt sehr automatisiert.
                </p>
              </div>
            ) : (
              <div className="p-3 bg-blue-50 rounded-lg border border-blue-200">
                <div className="flex items-start gap-2">
                  <Info className="w-4 h-4 text-blue-600 flex-shrink-0 mt-0.5" />
                  <div>
                    <p className="text-xs text-blue-700 mb-1">
                      <strong>Verzögert:</strong> KI wartet {parseInt(currentResponseDelay) < 60 ? `${currentResponseDelay} Minuten` : parseInt(currentResponseDelay) < 1440 ? `${Math.floor(parseInt(currentResponseDelay) / 60)} Stunde(n)` : '1 Tag'} bevor sie antwortet.
                    </p>
                    <p className="text-xs text-blue-600">Wirkt menschlicher und gibt Zeit für manuelle Prüfung.</p>
                  </div>
                </div>
              </div>
            )}
          </div>
          
          {/* Verhalten außerhalb */}
          <div className="bg-white rounded-xl border border-slate-200 p-5">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 rounded-lg bg-purple-100 flex items-center justify-center">
                <Moon className="w-5 h-5 text-purple-600" />
              </div>
              <div>
                <h3 className="text-base font-bold text-slate-900">Verhalten außerhalb</h3>
                <p className="text-xs text-slate-500">Was passiert nach Geschäftsschluss</p>
              </div>
            </div>
            
            <div className="space-y-2">
              <label className={`flex items-start gap-3 p-3 rounded-lg border-2 cursor-pointer transition-all hover:bg-slate-50 ${
                currentOutsideBehavior === 'always' 
                  ? 'border-purple-500 bg-purple-50' 
                  : 'border-slate-200'
              }`}>
                <input
                  type="radio"
                  name="outsideBehavior"
                  value="always"
                  checked={currentOutsideBehavior === 'always'}
                  onChange={(e) => handleOutsideBehaviorChange(e.target.value)}
                  className="mt-0.5"
                />
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-1">
                    <Zap className="w-4 h-4 text-purple-600" />
                    <span className="text-sm font-semibold text-slate-900">Immer antworten (24/7)</span>
                  </div>
                  <p className="text-xs text-slate-600">KI antwortet rund um die Uhr</p>
                </div>
              </label>
              
              <label className={`flex items-start gap-3 p-3 rounded-lg border-2 cursor-pointer transition-all hover:bg-slate-50 ${
                currentOutsideBehavior === 'auto-response' 
                  ? 'border-purple-500 bg-purple-50' 
                  : 'border-slate-200'
              }`}>
                <input
                  type="radio"
                  name="outsideBehavior"
                  value="auto-response"
                  checked={currentOutsideBehavior === 'auto-response'}
                  onChange={(e) => handleOutsideBehaviorChange(e.target.value)}
                  className="mt-0.5"
                />
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-1">
                    <Mail className="w-4 h-4 text-blue-600" />
                    <span className="text-sm font-semibold text-slate-900">Auto-Response senden</span>
                  </div>
                  <p className="text-xs text-slate-600">Info, dass innerhalb der Geschäftszeiten geantwortet wird</p>
                </div>
              </label>
              
              <label className={`flex items-start gap-3 p-3 rounded-lg border-2 cursor-pointer transition-all hover:bg-slate-50 ${
                currentOutsideBehavior === 'wait' 
                  ? 'border-purple-500 bg-purple-50' 
                  : 'border-slate-200'
              }`}>
                <input
                  type="radio"
                  name="outsideBehavior"
                  value="wait"
                  checked={currentOutsideBehavior === 'wait'}
                  onChange={(e) => handleOutsideBehaviorChange(e.target.value)}
                  className="mt-0.5"
                />
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-1">
                    <PauseCircle className="w-4 h-4 text-amber-600" />
                    <span className="text-sm font-semibold text-slate-900">Bis Geschäftszeiten warten</span>
                  </div>
                  <p className="text-xs text-slate-600">KI antwortet erst bei Geschäftsstart</p>
                </div>
              </label>
            </div>
          </div>
          
        </div>
        
        {/* Section 3: Personality Selection - Dropdown Style */}
                <div>
                  <div className="mb-4">
                    <div className="flex items-center justify-between">
                      <div>
                        <h3 className="text-lg font-bold text-slate-900 mb-1">
                          Antwortpersönlichkeiten
                        </h3>
                        <p className="text-sm text-slate-500">
                          Bestimme, wie deine KI mit Kunden kommuniziert
                        </p>
                      </div>
                      <button
                        onClick={() => {
                          const newId = `custom-${Date.now()}`;
                          const newPersonality = {
                            id: newId,
                            name: 'Neue Persönlichkeit',
                            description: 'Beschreibe hier den Ton und Stil dieser Persönlichkeit',
                            gradient: 'from-slate-400 to-slate-600',
                            avatar: null,
                          };
                          setPersonalities([...personalities, newPersonality]);
                          handlePersonalitySelect(newId);
                        }}
                        className="flex items-center gap-2 px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg text-sm font-medium transition-colors"
                      >
                        <Plus className="w-4 h-4" />
                        Neue hinzufügen
                      </button>
                    </div>
                  </div>

                  {/* ONE LARGE CARD */}
                  <div className="bg-white rounded-xl border border-slate-200 p-6">

                    {/* Dropdown */}
                    <div className="mb-6">
                      <label className="text-sm font-semibold text-slate-900 mb-3 block">
                        Persönlichkeit auswählen
                      </label>

                      <div className="relative">
                        {/* Selected Display Button */}
                        <button
                          onClick={() => setPersonalityDropdownOpen(!personalityDropdownOpen)}
                          className="w-full flex items-center justify-between p-4 bg-slate-50 hover:bg-slate-100 border-2 border-slate-300 hover:border-violet-400 rounded-xl transition-all"
                        >
                          <div className="flex items-center gap-3">
                            {selectedPersonalityObj.avatar ? (
                              <img 
                                src={selectedPersonalityObj.avatar}
                                alt={selectedPersonalityObj.name}
                                className="w-11 h-11 rounded-full object-cover shadow-lg"
                              />
                            ) : (
                              <div className={`w-11 h-11 rounded-full bg-gradient-to-br ${selectedPersonalityObj.gradient} shadow-lg`} />
                            )}
                            <div className="text-left">
                              <div className="font-bold text-slate-900 text-base">{selectedPersonalityObj.name}</div>
                              <div className="text-sm text-slate-600 line-clamp-1">{selectedPersonalityObj.description}</div>
                            </div>
                          </div>
                          <ChevronDown className={`w-5 h-5 text-slate-600 transition-transform duration-200 ${personalityDropdownOpen ? 'rotate-180' : ''}`} />
                        </button>

                        {/* Dropdown Options */}
                        {personalityDropdownOpen && (
                          <div className="absolute top-full left-0 right-0 mt-2 bg-white border-2 border-slate-200 rounded-xl shadow-2xl overflow-hidden z-20">
                            {personalities.map((personality, index) => (
                              <button
                                key={personality.id}
                                onClick={() => {
                                  handlePersonalitySelect(personality.id);
                                  setFormData({
                                    description: personality.description,
                                  });
                                  setPersonalityDropdownOpen(false);
                                }}
                                className={`w-full flex items-center gap-3 px-4 py-3.5 hover:bg-violet-50 transition-colors ${
                                  selectedPersonality === personality.id ? 'bg-violet-50' : ''
                                } ${
                                  index !== personalities.length - 1 ? 'border-b border-slate-100' : ''
                                }`}
                              >
                                {personality.avatar ? (
                                  <img 
                                    src={personality.avatar}
                                    alt={personality.name}
                                    className="w-10 h-10 rounded-full object-cover shadow-md flex-shrink-0"
                                  />
                                ) : (
                                  <div className={`w-10 h-10 rounded-full bg-gradient-to-br ${personality.gradient} shadow-md flex-shrink-0`} />
                                )}
                                <div className="text-left flex-1">
                                  <div className="font-bold text-slate-900">{personality.name}</div>
                                  <div className="text-sm text-slate-600 line-clamp-1">{personality.description}</div>
                                </div>
                                {selectedPersonality === personality.id && (
                                  <Check className="w-5 h-5 text-violet-600" />
                                )}
                              </button>
                            ))}
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Divider */}
                    <div className="border-t border-slate-200 mb-6" />

                    {/* Edit Section */}
                    <div>
                      <div className="flex items-center justify-between mb-4">
                        <h4 className="text-sm font-bold text-slate-900">Persönlichkeit anpassen</h4>
                        <button 
                          onClick={() => {
                            const updatedPersonalities = personalities.map(p =>
                              p.id === selectedPersonality
                                ? { ...p, description: formData.description }
                                : p
                            );
                            setPersonalities(updatedPersonalities);
                            // Speichere in Avatar Descriptions für DB
                            handleAvatarDescriptionsChange({
                              ...currentAvatarDescriptions,
                              [selectedPersonality]: {
                                name: selectedPersonalityObj.name,
                                description: formData.description,
                                avatar: selectedPersonalityObj.avatar
                              }
                            });
                          }}
                          className="flex items-center gap-2 px-4 py-2 bg-violet-600 hover:bg-violet-700 text-white rounded-lg text-sm font-semibold transition-colors"
                        >
                          <Save className="w-4 h-4" />
                          Speichern
                        </button>
                      </div>

                      {/* Avatar Upload */}
                      <div className="mb-6">
                        <label className="text-xs font-medium text-slate-600 mb-2 block">
                          Avatar
                        </label>

                        <div className="flex items-center gap-4">
                          <div className="relative group">
                            {selectedPersonalityObj.avatar ? (
                              <img 
                                src={selectedPersonalityObj.avatar}
                                alt={selectedPersonalityObj.name}
                                className="w-20 h-20 rounded-full object-cover shadow-lg"
                              />
                            ) : (
                              <div className={`w-20 h-20 rounded-full bg-gradient-to-br ${selectedPersonalityObj.gradient} shadow-lg`} />
                            )}
                            <div className="absolute inset-0 rounded-full bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                              <Upload className="w-6 h-6 text-white" />
                            </div>
                          </div>

                          <div className="flex-1">
                            <label className="flex items-center gap-2 px-4 py-2.5 bg-slate-100 hover:bg-slate-200 border border-slate-300 rounded-lg text-sm font-medium text-slate-700 cursor-pointer transition-colors">
                              <Upload className="w-4 h-4" />
                              Avatar hochladen
                              <input
                                type="file"
                                accept="image/*"
                                onChange={(e) => {
                                  if (e.target.files?.[0]) {
                                    const reader = new FileReader();
                                    reader.onloadend = () => {
                                      const updatedPersonalities = personalities.map(p =>
                                        p.id === selectedPersonality
                                          ? { ...p, avatar: reader.result }
                                          : p
                                      );
                                      setPersonalities(updatedPersonalities);
                                    };
                                    reader.readAsDataURL(e.target.files[0]);
                                  }
                                }}
                                className="hidden"
                              />
                            </label>
                            <p className="text-xs text-slate-500 mt-1.5">
                              PNG, JPG oder WEBP. Max. 2MB.
                            </p>
                          </div>

                          {selectedPersonalityObj.avatar && (
                            <button
                              onClick={() => {
                                const updatedPersonalities = personalities.map(p =>
                                  p.id === selectedPersonality
                                    ? { ...p, avatar: null }
                                    : p
                                );
                                setPersonalities(updatedPersonalities);
                              }}
                              className="px-3 py-2 bg-red-50 hover:bg-red-100 text-red-600 rounded-lg text-sm font-medium transition-colors"
                            >
                              Entfernen
                            </button>
                          )}
                        </div>
                      </div>

                      {/* Name */}
                      <div className="mb-4">
                        <label className="text-xs font-medium text-slate-600 mb-1.5 block">
                          Name
                        </label>
                        <input
                          type="text"
                          value={selectedPersonalityObj.name}
                          onChange={(e) => {
                            const updatedPersonalities = personalities.map(p =>
                              p.id === selectedPersonality
                                ? { ...p, name: e.target.value }
                                : p
                            );
                            setPersonalities(updatedPersonalities);
                          }}
                          className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-violet-500 focus:border-transparent"
                        />
                      </div>

                      {/* Beschreibung - NUR DIESES FELD */}
                      <div>
                        <label className="text-xs font-medium text-slate-600 mb-1.5 block">
                          Beschreibung
                        </label>
                        <textarea
                          value={formData.description}
                          onChange={(e) => setFormData({ description: e.target.value })}
                          rows="4"
                          placeholder="Beschreibe hier ausführlich, wie diese Persönlichkeit kommunizieren soll: Ton, Stil, Sprache (Du/Sie), Formalität, Emoji-Nutzung, Satzlänge, etc."
                          className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-violet-500 focus:border-transparent resize-none"
                        />
                        <p className="text-xs text-slate-500 mt-1.5">
                          Beispiel: "Duze den Kunden, sei freundlich und locker, verwende gelegentlich Emojis, schreibe kurze Sätze"
                        </p>
                      </div>
                    </div>

                  </div>
                </div>
        
        {/* Section 4: Auto-Send + Confidence Threshold (VEREINT) */}
        <div className="space-y-4">
          <div>
            <h3 className="text-lg font-bold text-slate-900 mb-1">
              Automatisches Versenden
            </h3>
            <p className="text-sm text-slate-500">
              Lege fest, ob der Agent Antworten selbstständig versenden darf
            </p>
          </div>
          
          {/* EINE GROSSE CARD */}
          <div className="bg-white rounded-xl border border-slate-200">
            
            {/* Toggle-Bereich oben */}
            <div className="p-6 border-b border-slate-200">
              <div className="flex items-center justify-between">
                
                {/* Links: Icon + Info */}
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 rounded-lg bg-violet-100 flex items-center justify-center">
                    <Send className="w-6 h-6 text-violet-600" />
                  </div>
                  <div>
                    <h4 className="text-base font-bold text-slate-900">
                      Auto-Send aktivieren
                    </h4>
                    <p className="text-sm text-slate-600">
                      Agent versendet Antworten automatisch basierend auf Confidence-Schwelle
                    </p>
                  </div>
                </div>
                
                {/* Rechts: Toggle */}
                <label className="relative inline-flex items-center cursor-pointer flex-shrink-0">
                  <input 
                    type="checkbox" 
                    checked={autoSendEnabled}
                    onChange={(e) => handleAutoSendToggle(e.target.checked)}
                    className="sr-only peer"
                  />
                  <div className="w-14 h-7 bg-slate-300 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-violet-100 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-6 after:w-6 after:transition-all peer-checked:bg-gradient-to-r peer-checked:from-violet-600 peer-checked:to-purple-600 shadow-inner"></div>
                </label>
                
              </div>
            </div>
            
            {/* Confidence-Bereich - nur wenn aktiviert */}
            {autoSendEnabled && (
              <div className="p-6 bg-gradient-to-br from-violet-50 via-purple-50 to-violet-50">
                
                {/* Header mit aktueller Schwelle */}
                <div className="flex items-start justify-between mb-6">
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 rounded-lg bg-violet-600 flex items-center justify-center">
                      <Shield className="w-6 h-6 text-white" />
                    </div>
                    <div>
                      <h5 className="text-base font-bold text-slate-900">Confidence-Schwelle</h5>
                      <p className="text-sm text-slate-600">Mindest-Konfidenz für automatisches Versenden</p>
                    </div>
                  </div>
                  
                  {/* Große Anzeige */}
                  <div className="text-right">
                    <div className="text-4xl font-bold bg-gradient-to-r from-violet-600 to-purple-600 bg-clip-text text-transparent">
                      {confidenceThreshold}%
                    </div>
                    <div className="text-xs text-slate-500 mt-1">
                      {getConfidenceLabel(confidenceThreshold)}
                    </div>
                  </div>
                </div>
                
                {/* Erklärung */}
                <p className="text-sm text-slate-700 mb-6">
                  Der Agent bewertet jede Antwort mit einer Konfidenz zwischen 0-100%. 
                  Liegt die Konfidenz unter deiner Schwelle, wird automatisch ein Entwurf zur manuellen Prüfung erstellt.
                </p>
                
                {/* Slider mit deutlichen Handles */}
                <div className="mb-6">
                  
                  {/* Labels */}
                  <div className="text-xs font-medium text-slate-600 mb-3 px-1">
                    <span>50%</span>
                    <span className="text-slate-400 ml-2">Unterhalb der Schwelle bleibt die Antwort als Entwurf</span>
                    <span className="float-right">100%</span>
                  </div>
                  
                  {/* Slider Container */}
                  <div className="relative h-12 flex items-center mb-3">
                    
                    {/* Background Track - Gradient */}
                    <div className="absolute inset-x-0 h-3 bg-gradient-to-r from-red-300 via-yellow-300 via-green-300 to-blue-300 rounded-full shadow-inner" />
                    
                    {/* Current Position Marker */}
                    <div 
                      className="absolute h-12 flex items-center transition-all duration-200"
                      style={{ left: `${((confidenceThreshold - 50) / 50) * 100}%` }}
                    >
                      {/* Vertical Line */}
                      <div className="absolute -translate-x-1/2 w-1.5 h-full bg-violet-600 rounded-full shadow-md" />
                      
                      {/* Handle - SEHR DEUTLICH */}
                      <div className="absolute -translate-x-1/2 group">
                        <div className="absolute inset-0 w-10 h-10 bg-violet-600 rounded-full opacity-20 animate-pulse" />
                        <div className="relative w-10 h-10 bg-white border-4 border-violet-600 rounded-full shadow-xl cursor-grab active:cursor-grabbing hover:scale-125 transition-all duration-200 flex items-center justify-center gap-0.5">
                          <div className="w-0.5 h-4 bg-violet-600 rounded-full" />
                          <div className="w-0.5 h-4 bg-violet-600 rounded-full" />
                          <div className="w-0.5 h-4 bg-violet-600 rounded-full" />
                        </div>
                        
                        {/* Tooltip */}
                        <div className="absolute -top-10 left-1/2 -translate-x-1/2 px-3 py-1 bg-violet-600 text-white text-sm font-bold rounded-lg shadow-lg whitespace-nowrap">
                          {confidenceThreshold}%
                          <div className="absolute -bottom-1 left-1/2 -translate-x-1/2 w-2 h-2 bg-violet-600 rotate-45" />
                        </div>
                      </div>
                    </div>
                    
                    {/* Input */}
                    <input
                      type="range"
                      min="50"
                      max="100"
                      step="5"
                      value={confidenceThreshold}
                      onChange={(e) => handleConfidenceChange(parseInt(e.target.value))}
                      className="absolute inset-0 w-full opacity-0 cursor-pointer z-20"
                    />
                  </div>
                  
                  {/* Percentage Labels */}
                  <div className="relative h-6">
                    {[50, 60, 70, 80, 90, 100].map((val) => (
                      <div
                        key={val}
                        className="absolute text-xs text-slate-500 -translate-x-1/2"
                        style={{ left: `${((val - 50) / 50) * 100}%` }}
                      >
                        {val}%
                      </div>
                    ))}
                    {![50, 60, 70, 80, 90, 100].includes(confidenceThreshold) && (
                      <div
                        className="absolute font-bold text-violet-600 -translate-x-1/2"
                        style={{ left: `${((confidenceThreshold - 50) / 50) * 100}%` }}
                      >
                        {confidenceThreshold}%
                      </div>
                    )}
                  </div>
                </div>
                
                {/* Info Box */}
                <div className="bg-white rounded-lg p-4 border border-slate-200 mb-6">
                  <p className="text-sm text-slate-700">
                    <span className="font-medium">Mit dieser Schwelle würden:</span>{' '}
                    Basierend auf deinen bisherigen E-Mails würden ca.{' '}
                    <span className="font-semibold text-green-600">{autoSendPercent}%</span>{' '}
                    automatisch gesendet und ca.{' '}
                    <span className="font-semibold text-blue-600">{draftsPercent}%</span>{' '}
                    als Entwurf gespeichert werden.
                  </p>
                </div>
                
                {/* Stats Grid */}
                <div className="grid grid-cols-3 gap-4 mb-6">
                  
                  <div className="p-4 bg-white rounded-lg border border-slate-200">
                    <div className="flex items-center gap-2 mb-2">
                      <CheckCircle2 className="w-5 h-5 text-green-600" />
                      <span className="text-xs font-semibold text-slate-900">Auto-Send</span>
                    </div>
                    <div className="text-3xl font-bold text-green-600 mb-1">{autoSendPercent}%</div>
                    <div className="h-2 bg-slate-100 rounded-full overflow-hidden mb-1">
                      <div className="h-full bg-green-500 rounded-full" style={{ width: `${autoSendPercent}%` }} />
                    </div>
                    <p className="text-xs text-slate-500">der Antworten</p>
                  </div>
                  
                  <div className="p-4 bg-white rounded-lg border border-slate-200">
                    <div className="flex items-center gap-2 mb-2">
                      <FileEdit className="w-5 h-5 text-blue-600" />
                      <span className="text-xs font-semibold text-slate-900">Entwürfe</span>
                    </div>
                    <div className="text-3xl font-bold text-blue-600 mb-1">{draftsPercent}%</div>
                    <div className="h-2 bg-slate-100 rounded-full overflow-hidden mb-1">
                      <div className="h-full bg-blue-500 rounded-full" style={{ width: `${draftsPercent}%` }} />
                    </div>
                    <p className="text-xs text-slate-500">zur Prüfung</p>
                  </div>
                  
                  <div className="p-4 bg-white rounded-lg border border-slate-200">
                    <div className="flex items-center gap-2 mb-2">
                      <Clock className="w-5 h-5 text-violet-600" />
                      <span className="text-xs font-semibold text-slate-900">Avg Zeit</span>
                    </div>
                    <div className="text-3xl font-bold text-violet-600 mb-1">{avgTime}</div>
                    <div className="h-2 bg-slate-100 rounded-full overflow-hidden mb-1" />
                    <p className="text-xs text-slate-500">bis zur Antwort</p>
                  </div>
                  
                </div>
                
                {/* Info */}
                <div className="p-4 bg-blue-50 rounded-lg border border-blue-200 flex items-start gap-3">
                  <Info className="w-5 h-5 text-blue-600 flex-shrink-0 mt-0.5" />
                  <div className="text-sm text-blue-800">
                    <p className="font-semibold mb-1">So funktioniert's:</p>
                    <ul className="space-y-1 text-xs">
                      <li>• <strong>≥ {confidenceThreshold}%:</strong> Antwort wird automatisch gesendet</li>
                      <li>• <strong>&lt; {confidenceThreshold}%:</strong> Entwurf wird zur Prüfung erstellt</li>
                      <li>• <strong>Empfehlung:</strong> 90% als guter Mittelweg</li>
                    </ul>
                  </div>
                </div>
                
              </div>
            )}
            
            {/* Wenn deaktiviert */}
            {!autoSendEnabled && (
              <div className="p-6 bg-slate-50 text-center">
                <p className="text-sm text-slate-600">
                  <strong>Auto-Send ist deaktiviert.</strong> Der Agent erstellt nur Entwürfe zur Prüfung.
                </p>
              </div>
            )}
            
          </div>
        </div>
        
      </div>
    </div>
  );
}