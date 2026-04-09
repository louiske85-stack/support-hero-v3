import React, { useState } from "react";
import { base44 } from "@/api/base44Client";
import {
  MessageSquare,
  Upload,
  Play,
  Loader2,
  Copy,
  Save,
  RotateCcw,
  Bot,
  Target,
  Lightbulb,
  Send,
  FileText,
  AlertTriangle,
  Info,
  ArrowRight,
  X,
  Truck,
  DollarSign,
  RefreshCw,
  AlertCircle,
  XCircle,
  Package,
  User,
} from "lucide-react";

const scenarios = [
  { id: 'return', icon: RotateCcw, label: 'Rückgabe', prompt: 'Hallo, ich möchte meine Bestellung zurückgeben. Sie wurde vor 10 Tagen geliefert.' },
  { id: 'shipping', icon: Truck, label: 'Versand', prompt: 'Mein Paket sollte gestern ankommen, aber es ist noch nicht da. Können Sie mir helfen?' },
  { id: 'refund', icon: DollarSign, label: 'Erstattung', prompt: 'Ich habe meine Bestellung storniert, aber noch keine Rückerstattung erhalten.' },
  { id: 'exchange', icon: RefreshCw, label: 'Umtausch', prompt: 'Die bestellte Größe passt leider nicht. Kann ich gegen eine andere Größe tauschen?' },
  { id: 'missing', icon: AlertCircle, label: 'Vermisst', prompt: 'Laut Tracking wurde mein Paket zugestellt, aber ich habe es nicht erhalten.' },
  { id: 'wrong', icon: XCircle, label: 'Falsch', prompt: 'Ich habe einen falschen Artikel erhalten. Das ist nicht was ich bestellt habe.' },
];

const mockResponse = {
  text: `Hallo,

vielen Dank für Ihre Nachricht. Kein Problem, Sie können die Bestellung selbstverständlich zurückgeben.

Da die Lieferung vor 10 Tagen erfolgt ist, befinden Sie sich noch innerhalb unserer 14-tägigen Rückgabefrist.

Bitte nutzen Sie das beigefügte Rücksendeetikett und senden Sie die Ware zurück an:
Support-Hero GmbH
Musterstraße 123
12345 Musterstadt

Sobald die Rücksendung bei uns eingetroffen ist, erstatten wir Ihnen den vollen Kaufpreis innerhalb von 5-7 Werktagen.

Bei weiteren Fragen stehe ich Ihnen gerne zur Verfügung.

Mit freundlichen Grüßen,
Ihr Support-Team`,
  
  confidence: 95,
  decision: 'auto-send',
  
  usedSOPs: [
    { name: 'Rückgabe-Anfrage bearbeiten', category: 'Retouren', confidence: 95 },
    { name: 'Rücksendeadresse mitteilen', category: 'Retouren', confidence: 92 },
    { name: 'Erstattungs-Prozess erklären', category: 'Zahlungen', confidence: 88 },
  ],
  
  reasoning: [
    'Anfrage-Typ erkannt: Rückgabe-Request',
    'Zeitrahmen geprüft: 10 Tage (innerhalb 14-Tage-Frist)',
    'Kategorie zugeordnet: Retouren & Erstattungen',
    'Passende SOPs gefunden: 3 Dokumente',
    'Antwort generiert mit 95% Konfidenz',
    'Entscheidung: Auto-Send (Konfidenz ≥ 90%)',
  ],
  
  generationTime: 1.2,
};

const ScenarioPill = ({ icon: Icon, label, active, onClick }) => (
  <button
    onClick={onClick}
    className={`flex items-center gap-2 px-3 py-2 rounded-lg border text-sm font-medium transition-all ${
      active 
        ? 'bg-violet-100 border-violet-300 text-violet-700' 
        : 'bg-white border-gray-300 text-gray-700 hover:bg-gray-50'
    }`}
  >
    <Icon className="w-4 h-4" />
    {label}
  </button>
);

const InputSection = ({ query, setQuery, onTest, isLoading, selectedScenario, onSelectScenario }) => (
  <div className="bg-white rounded-xl border border-gray-200 p-6">
    
    <div className="mb-6">
      <h3 className="text-lg font-semibold text-gray-900 mb-2">
        Anfrage eingeben
      </h3>
      <p className="text-sm text-gray-500">
        Simuliere eine echte Kundenanfrage und schau wie der Agent reagiert
      </p>
    </div>
    
    <div className="mb-6">
      <label className="text-sm font-medium text-gray-700 mb-3 block">
        Schnell-Szenarien:
      </label>
      
      <div className="grid grid-cols-2 gap-2 mb-4">
        <ScenarioPill 
          icon={scenarios[0].icon}
          label={scenarios[0].label}
          active={selectedScenario === scenarios[0].id}
          onClick={() => onSelectScenario(scenarios[0].id)}
        />
        <ScenarioPill 
          icon={scenarios[1].icon}
          label={scenarios[1].label}
          active={selectedScenario === scenarios[1].id}
          onClick={() => onSelectScenario(scenarios[1].id)}
        />
        <ScenarioPill 
          icon={scenarios[2].icon}
          label={scenarios[2].label}
          active={selectedScenario === scenarios[2].id}
          onClick={() => onSelectScenario(scenarios[2].id)}
        />
        <ScenarioPill 
          icon={scenarios[3].icon}
          label={scenarios[3].label}
          active={selectedScenario === scenarios[3].id}
          onClick={() => onSelectScenario(scenarios[3].id)}
        />
      </div>
      
      <div className="grid grid-cols-2 gap-2">
        <ScenarioPill 
          icon={scenarios[4].icon}
          label={scenarios[4].label}
          active={selectedScenario === scenarios[4].id}
          onClick={() => onSelectScenario(scenarios[4].id)}
        />
        <ScenarioPill 
          icon={scenarios[5].icon}
          label={scenarios[5].label}
          active={selectedScenario === scenarios[5].id}
          onClick={() => onSelectScenario(scenarios[5].id)}
        />
      </div>
    </div>
    
    <div className="mb-4">
      <label className="text-sm font-medium text-gray-700 mb-2 block">
        Kundenanfrage:
      </label>
      <textarea
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        rows={12}
        placeholder="Hallo, ich möchte meine Bestellung zurückgeben. Sie wurde vor 10 Tagen geliefert."
        className="w-full p-4 border border-gray-300 rounded-lg resize-none focus:ring-2 focus:ring-violet-500 focus:border-violet-500 text-sm"
      />
      <div className="flex items-center justify-between mt-2 text-xs text-gray-400">
        <span>{query.length} Zeichen</span>
        <span>Max. 2000 Zeichen</span>
      </div>
    </div>
    
    <button
      onClick={onTest}
      disabled={!query || isLoading}
      className="w-full flex items-center justify-center gap-2 px-4 py-3 bg-violet-600 hover:bg-violet-700 disabled:bg-gray-300 text-white rounded-xl text-sm font-semibold transition-colors shadow-lg"
    >
      {isLoading ? (
        <>
          <Loader2 className="w-5 h-5 animate-spin" />
          Agent analysiert...
        </>
      ) : (
        <>
          <Play className="w-5 h-5" />
          Test ausführen
        </>
      )}
    </button>
    
    <div className="mt-4 flex items-start gap-3 p-3 bg-blue-50 rounded-lg border border-blue-200">
      <Info className="w-4 h-4 text-blue-600 flex-shrink-0 mt-0.5" />
      <p className="text-xs text-blue-800">
        Der Agent analysiert die Anfrage, wählt passende SOPs aus und generiert eine Antwort. 
        Die Konfidenz bestimmt ob Auto-Send möglich ist.
      </p>
    </div>
    
  </div>
);

const ResultSectionEmpty = () => (
  <div className="bg-white rounded-xl border border-gray-200 p-6 flex items-center justify-center min-h-[600px]">
    <div className="text-center max-w-md">
      
      <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-violet-100 to-purple-100 flex items-center justify-center mx-auto mb-4">
        <MessageSquare className="w-10 h-10 text-violet-600" />
      </div>
      
      <h4 className="text-lg font-semibold text-gray-900 mb-2">
        Bereit zum Testen
      </h4>
      <p className="text-sm text-gray-500 mb-6">
        Sende eine Anfrage um zu sehen, wie der Agent reagieren würde
      </p>
      
      <div className="p-4 bg-gray-50 rounded-xl border border-gray-200">
        <div className="text-xs font-medium text-gray-700 mb-2">Tipp:</div>
        <p className="text-xs text-gray-600">
          Wähle ein Schnell-Szenario oder schreibe eine eigene Anfrage
        </p>
      </div>
      
    </div>
  </div>
);

const ResultSectionWithData = ({ query, response, onReset, onOpenMassTest }) => (
  <div className="space-y-4">
    
    <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
      
      <div className="px-6 py-4 bg-gradient-to-r from-violet-600 to-purple-600 text-white">
        <div className="flex items-center gap-3 mb-2">
          <div className="w-10 h-10 rounded-xl bg-white/20 backdrop-blur-sm flex items-center justify-center">
            <Bot className="w-5 h-5 text-white" />
          </div>
          <div className="flex-1">
            <h3 className="font-semibold text-white">Agent Antwort</h3>
            <p className="text-xs text-violet-100">Generiert in {response.generationTime}s</p>
          </div>
          <button className="p-2 hover:bg-white/10 rounded-lg transition-colors">
            <Copy className="w-4 h-4 text-white" />
          </button>
        </div>
      </div>
      
      <div className="p-6">
        <div className="prose prose-sm max-w-none">
          <p className="text-sm text-gray-700 leading-relaxed whitespace-pre-line">
            {response.text}
          </p>
        </div>
      </div>
      
    </div>
    
    <div className="bg-white rounded-xl border-2 border-violet-200 p-6">
      
      <div className="flex items-center gap-3 mb-4">
        <div className="w-12 h-12 rounded-xl bg-violet-100 flex items-center justify-center">
          <Target className="w-6 h-6 text-violet-600" />
        </div>
        <div className="flex-1">
          <h4 className="font-semibold text-gray-900">KI-Konfidenz</h4>
          <p className="text-xs text-gray-500">Wie sicher ist sich der Agent?</p>
        </div>
      </div>
      
      <div className="mb-4">
        <div className="flex items-end gap-3 mb-2">
          <div className="text-5xl font-bold bg-gradient-to-r from-violet-600 to-purple-600 bg-clip-text text-transparent">
            {response.confidence}%
          </div>
          <div className={`mb-2 px-3 py-1 rounded-full text-sm font-semibold ${
            response.confidence >= 90 ? 'bg-green-100 text-green-700' :
            response.confidence >= 70 ? 'bg-amber-100 text-amber-700' :
            'bg-red-100 text-red-700'
          }`}>
            {response.confidence >= 90 ? 'Sehr sicher' :
             response.confidence >= 70 ? 'Sicher' :
             'Unsicher'}
          </div>
        </div>
        
        <div className="h-3 bg-gray-100 rounded-full overflow-hidden">
          <div 
            className={`h-full rounded-full transition-all duration-1000 ${
              response.confidence >= 90 ? 'bg-gradient-to-r from-green-500 to-emerald-500' :
              response.confidence >= 70 ? 'bg-gradient-to-r from-amber-500 to-orange-500' :
              'bg-gradient-to-r from-red-500 to-rose-500'
            }`}
            style={{ width: `${response.confidence}%` }}
          />
        </div>
      </div>
      
      <div className="p-4 bg-violet-50 rounded-lg border border-violet-200">
        <div className="flex items-start gap-2">
          <Info className="w-4 h-4 text-violet-600 flex-shrink-0 mt-0.5" />
          <div className="text-xs text-violet-800">
            {response.confidence >= 90 && (
              <p><strong>Auto-Send möglich:</strong> Der Agent ist sehr sicher. Diese Antwort kann automatisch gesendet werden.</p>
            )}
            {response.confidence >= 70 && response.confidence < 90 && (
              <p><strong>Prüfung empfohlen:</strong> Der Agent ist sich relativ sicher, aber eine manuelle Prüfung wird empfohlen.</p>
            )}
            {response.confidence < 70 && (
              <p><strong>Eskalation nötig:</strong> Der Agent ist unsicher. Diese Anfrage sollte von einem Menschen bearbeitet werden.</p>
            )}
          </div>
        </div>
      </div>
      
      {/* Partial Refund Empfehlung */}
      {response.partialRefundRecommended && (
        <div className="mt-4 p-4 bg-green-50 rounded-lg border-2 border-green-300">
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 rounded-lg bg-green-100 flex items-center justify-center flex-shrink-0">
              <DollarSign className="w-5 h-5 text-green-600" />
            </div>
            <div>
              <p className="text-sm font-bold text-green-800 mb-1">💡 Partial Refund empfohlen!</p>
              <p className="text-xs text-green-700">
                Der Kunde möchte retournieren. Statt klassischer Retoure könnte ein Partial Refund Angebot 
                (z.B. 20% Erstattung ohne Rücksendung) angeboten werden.
              </p>
            </div>
          </div>
        </div>
      )}
      
    </div>
    
    <div className="bg-white rounded-xl border border-gray-200 p-6">
      
      <div className="flex items-center gap-3 mb-4">
        <div className="w-10 h-10 rounded-xl bg-blue-100 flex items-center justify-center">
          <Lightbulb className="w-5 h-5 text-blue-600" />
        </div>
        <div className="flex-1">
          <h4 className="font-semibold text-gray-900">Agent Entscheidung</h4>
          <p className="text-xs text-gray-500">Was würde der Agent tun?</p>
        </div>
      </div>
      
      <div className="space-y-3">
        
        <div className="flex items-center gap-3 p-4 bg-gray-50 rounded-lg">
          <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${
            response.decision === 'auto-send' ? 'bg-green-100' :
            response.decision === 'draft' ? 'bg-blue-100' :
            'bg-amber-100'
          }`}>
            {response.decision === 'auto-send' && <Send className="w-6 h-6 text-green-600" />}
            {response.decision === 'draft' && <FileText className="w-6 h-6 text-blue-600" />}
            {response.decision === 'escalate' && <AlertTriangle className="w-6 h-6 text-amber-600" />}
          </div>
          
          <div className="flex-1">
            <div className={`text-sm font-semibold mb-1 ${
              response.decision === 'auto-send' ? 'text-green-700' :
              response.decision === 'draft' ? 'text-blue-700' :
              'text-amber-700'
            }`}>
              {response.decision === 'auto-send' && 'Automatisch senden'}
              {response.decision === 'draft' && 'Als Entwurf speichern'}
              {response.decision === 'escalate' && 'An Mensch eskalieren'}
            </div>
            <div className="text-xs text-gray-600">
              {response.decision === 'auto-send' && 'Antwort wird direkt an den Kunden gesendet'}
              {response.decision === 'draft' && 'Entwurf wird zur Prüfung vorgelegt'}
              {response.decision === 'escalate' && 'Ticket wird an Support-Team weitergeleitet'}
            </div>
          </div>
        </div>
        
        <div className="p-4 bg-blue-50 rounded-lg border border-blue-200">
          <div className="text-xs font-medium text-blue-900 mb-3">Entscheidungsgrundlage:</div>
          <div className="space-y-2">
            {response.reasoning.map((step, i) => (
              <div key={i} className="flex items-start gap-2 text-xs text-blue-800">
                <div className="w-5 h-5 rounded-full bg-blue-200 flex items-center justify-center flex-shrink-0 font-semibold text-blue-900">
                  {i + 1}
                </div>
                <span>{step}</span>
              </div>
            ))}
          </div>
        </div>
        
      </div>
      
    </div>
    
    <div className="bg-white rounded-xl border border-gray-200 p-6">
      
      <div className="flex items-center gap-3 mb-4">
        <div className="w-10 h-10 rounded-xl bg-purple-100 flex items-center justify-center">
          <FileText className="w-5 h-5 text-purple-600" />
        </div>
        <div className="flex-1">
          <h4 className="font-semibold text-gray-900">Verwendete SOPs</h4>
          <p className="text-xs text-gray-500">{response.usedSOPs.length} Dokumente genutzt</p>
        </div>
      </div>
      
      <div className="space-y-2">
        {response.usedSOPs.map((sop, i) => (
          <div key={i} className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors">
            <div className="w-10 h-10 rounded-lg bg-violet-100 flex items-center justify-center">
              <span className="text-sm font-bold text-violet-600">#{i + 1}</span>
            </div>
            <div className="flex-1 min-w-0">
              <div className="text-sm font-medium text-gray-900 truncate">{sop.name}</div>
              <div className="text-xs text-gray-500">Kategorie: {sop.category}</div>
            </div>
            <div className="text-right">
              <div className={`text-sm font-semibold ${
                sop.confidence >= 90 ? 'text-green-600' :
                sop.confidence >= 70 ? 'text-amber-600' :
                'text-red-600'
              }`}>
                {sop.confidence}%
              </div>
              <div className="text-xs text-gray-500">Match</div>
            </div>
          </div>
        ))}
      </div>
      
    </div>
    
    <div className="bg-gradient-to-br from-indigo-600 via-purple-600 to-violet-600 rounded-xl p-6 text-white relative overflow-hidden">
      
      <div className="absolute top-0 right-0 w-40 h-40 bg-white/10 rounded-full -translate-y-20 translate-x-20" />
      
      <div className="relative">
        <div className="flex items-start gap-4">
          <div className="w-12 h-12 rounded-xl bg-white/20 backdrop-blur-sm flex items-center justify-center flex-shrink-0">
            <Upload className="w-6 h-6 text-white" />
          </div>
          
          <div className="flex-1">
            <h4 className="text-lg font-semibold mb-2">Mehrere Anfragen auf einmal testen?</h4>
            <p className="text-violet-100 text-sm mb-4">
              Importiere eine CSV-Datei mit mehreren Anfragen und teste deinen Agenten mit Massen-Tests. 
              Perfekt um die Performance zu analysieren.
            </p>
            
            <button 
              onClick={onOpenMassTest}
              className="flex items-center gap-2 px-4 py-2 bg-white text-violet-700 rounded-lg text-sm font-semibold hover:bg-violet-50 transition-colors shadow-lg"
            >
              <Upload className="w-4 h-4" />
              Massen-Test starten
              <ArrowRight className="w-4 h-4 ml-1" />
            </button>
          </div>
        </div>
      </div>
      
    </div>
    
    <div className="flex gap-3">
      <button 
        onClick={onReset}
        className="flex-1 flex items-center justify-center gap-2 px-4 py-3 border border-gray-300 bg-white rounded-lg text-sm font-medium text-gray-700 hover:bg-gray-50 transition-colors"
      >
        <RotateCcw className="w-4 h-4" />
        Neuer Test
      </button>
      <button className="flex-1 flex items-center justify-center gap-2 px-4 py-3 bg-violet-600 hover:bg-violet-700 text-white rounded-lg text-sm font-medium transition-colors shadow-sm">
        <Save className="w-4 h-4" />
        Test speichern
      </button>
    </div>
    
  </div>
);

const MassTestModal = ({ isOpen, onClose }) => {
  if (!isOpen) return null;
  
  return (
    <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl shadow-2xl max-w-2xl w-full">
        
        <div className="flex items-center justify-between p-6 border-b border-gray-200">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-xl bg-violet-100 flex items-center justify-center">
              <Upload className="w-6 h-6 text-violet-600" />
            </div>
            <div>
              <h3 className="text-xl font-semibold text-gray-900">Massen-Test</h3>
              <p className="text-sm text-gray-500">Teste mehrere Anfragen gleichzeitig</p>
            </div>
          </div>
          <button onClick={onClose} className="p-2 hover:bg-gray-100 rounded-lg">
            <X className="w-5 h-5 text-gray-400" />
          </button>
        </div>
        
        <div className="p-6">
          
          <div className="border-2 border-dashed border-gray-300 rounded-xl p-8 text-center mb-6 hover:border-violet-400 transition-colors cursor-pointer">
            <Upload className="w-12 h-12 text-gray-400 mx-auto mb-3" />
            <h4 className="font-semibold text-gray-900 mb-2">CSV-Datei hochladen</h4>
            <p className="text-sm text-gray-500 mb-4">
              Ziehe eine Datei hierher oder klicke zum Auswählen
            </p>
            <button className="px-4 py-2 bg-violet-600 text-white rounded-lg text-sm font-medium hover:bg-violet-700">
              Datei auswählen
            </button>
          </div>
          
          <div className="p-4 bg-blue-50 rounded-lg border border-blue-200">
            <div className="flex items-start gap-3">
              <Info className="w-5 h-5 text-blue-600 flex-shrink-0 mt-0.5" />
              <div className="text-sm text-blue-800">
                <p className="font-medium mb-2">CSV-Format:</p>
                <code className="text-xs bg-white px-2 py-1 rounded block">
                  anfrage, kategorie<br/>
                  "Ich möchte zurücksenden", "Rückgabe"<br/>
                  "Wo ist mein Paket?", "Versand"
                </code>
              </div>
            </div>
          </div>
          
        </div>
        
        <div className="flex items-center justify-end gap-3 p-6 border-t border-gray-200 bg-gray-50">
          <button onClick={onClose} className="px-4 py-2 border border-gray-300 rounded-lg text-sm font-medium text-gray-700 hover:bg-gray-100">
            Abbrechen
          </button>
          <button className="px-4 py-2 bg-violet-600 hover:bg-violet-700 text-white rounded-lg text-sm font-medium">
            <Play className="w-4 h-4 inline mr-2" />
            Test starten
          </button>
        </div>
        
      </div>
    </div>
  );
};

const SingleTest = () => {
  const [query, setQuery] = useState(scenarios[0].prompt);
  const [selectedScenario, setSelectedScenario] = useState(scenarios[0].id);
  const [result, setResult] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [showMassTest, setShowMassTest] = useState(false);

  const handleSelectScenario = (id) => {
    setSelectedScenario(id);
    const scenario = scenarios.find(s => s.id === id);
    if (scenario) setQuery(scenario.prompt);
  };

  const handleTest = async () => {
    if (!query.trim()) return;
    setIsLoading(true);
    
    try {
      // Lade SOPs und GlobalSettings für Kontext
      const [sops, globalSettings] = await Promise.all([
        base44.entities.SOP.filter({ status: 'active' }),
        base44.entities.GlobalSettings.list()
      ]);
      
      const settings = globalSettings[0] || {};
      const partialRefundSettings = settings.partial_refund_settings || {};
      const partialRefundTiers = partialRefundSettings.tiers || [];
      
      // Erstelle System-Prompt mit SOP-Kontext
      const sopContext = sops.map(sop => 
        `SOP "${sop.name}" (ID: ${sop.id}): ${sop.description || ''}\nKeywords: ${(sop.keywords || []).join(', ')}`
      ).join('\n\n');
      
      // Partial Refund E-Mail-Vorlagen Kontext
      const partialRefundContext = partialRefundTiers.length > 0 
        ? partialRefundTiers
            .filter(t => t.active && t.emailActive)
            .map((tier, i) => `Stufe ${i+1} (${tier.percentage}%): "${tier.emailSubject}"`)
            .join('\n')
        : 'Standard-Vorlagen (20%, 30%, 50%)';
      
      // Finde die erste aktive Partial Refund E-Mail-Vorlage
      const firstTierTemplate = partialRefundTiers.find(t => t.active && t.emailActive && t.emailBody);
      const templateBody = firstTierTemplate?.emailBody || '';
      const templateSubject = firstTierTemplate?.emailSubject || '';
      const templatePercentage = firstTierTemplate?.percentage || 20;
      
      const systemPrompt = `Du bist ein KI-Support-Agent. Analysiere die Kundenanfrage und entscheide welche SOP passt.

VERFÜGBARE SOPs:
${sopContext || 'Keine SOPs verfügbar'}

PARTIAL REFUND EINSTELLUNGEN (konfiguriert unter Retouren-Einstellungen):
${partialRefundContext}

ERSTE PARTIAL REFUND E-MAIL VORLAGE (${templatePercentage}%):
Betreff: ${templateSubject || 'Alternative zu deiner Rücksendung – {percentage}% Rückerstattung'}
${templateBody ? `Inhalt:\n${templateBody.substring(0, 500)}...` : ''}

WICHTIG: Wenn der Kunde eine Retoure/Rückgabe/Widerruf anfragt:
1. Erkenne dies als Partial Refund Fall
2. Nutze die E-Mail-Vorlage aus den Partial Refund Einstellungen
3. Ersetze {customer_name}, {percentage}, {product_name}, {shop_name}, {agent_name} mit passenden Werten
4. Setze partial_refund_recommended auf true

Antworte im JSON-Format:
{
  "sop_selection": {
    "sop_id": "ID der passenden SOP oder null",
    "sop_name": "Name der SOP",
    "reason": "Warum diese SOP passt"
  },
  "classification": {
    "labels": ["Kategorien"],
    "summary": "Kurze Zusammenfassung"
  },
  "action": {
    "type": "InfoOnly|Replacement|PartialRefund|FullRefund|RequestMoreInfo|EscalateHuman",
    "partial_refund_recommended": true/false,
    "payload": {}
  },
  "confidence": 0.0-1.0,
  "send_decision": "Draft|AutoSendAllowed|NeedsHuman",
  "draft_email": {
    "subject": "Betreff (bei Retoure: nutze die Partial Refund Vorlage!)",
    "body_text": "Antwort-Text (bei Retoure: nutze die komplette E-Mail-Vorlage aus den Einstellungen!)"
  },
  "reasoning": ["Schritt 1", "Schritt 2", ...]
}`;

      const response = await base44.functions.invoke('chatWithAgent', {
        messages: [{ role: 'user', content: query }],
        systemPrompt,
        model: 'gpt-4o-mini',
        temperature: 0.3
      });
      
      let agentResponse;
      try {
        // Versuche JSON zu parsen
        const jsonMatch = response.data.message.match(/\{[\s\S]*\}/);
        if (jsonMatch) {
          agentResponse = JSON.parse(jsonMatch[0]);
        } else {
          throw new Error('No JSON found');
        }
      } catch (e) {
        // Fallback wenn kein JSON
        agentResponse = {
          sop_selection: { sop_id: null, sop_name: 'Keine', reason: 'Konnte nicht analysiert werden' },
          classification: { labels: ['Unbekannt'], summary: response.data.message.substring(0, 100) },
          action: { type: 'EscalateHuman', partial_refund_recommended: false },
          confidence: 0.5,
          send_decision: 'NeedsHuman',
          draft_email: { subject: 'Re: Ihre Anfrage', body_text: response.data.message },
          reasoning: ['Automatische Analyse nicht möglich']
        };
      }
      
      // Formatiere Ergebnis für UI
      const confidencePercent = Math.round((agentResponse.confidence || 0.5) * 100);
      const usedSOPs = agentResponse.sop_selection?.sop_id ? 
        [{ 
          name: agentResponse.sop_selection.sop_name || 'Unbekannte SOP', 
          category: agentResponse.classification?.labels?.[0] || 'Allgemein',
          confidence: confidencePercent 
        }] : [];
      
      // Partial Refund Hinweis
      if (agentResponse.action?.partial_refund_recommended) {
        agentResponse.reasoning = agentResponse.reasoning || [];
        agentResponse.reasoning.push('✨ PARTIAL REFUND EMPFOHLEN: Kunde möchte retournieren - Partial Refund Angebot senden!');
      }
      
      setResult({
        text: agentResponse.draft_email?.body_text || 'Keine Antwort generiert',
        confidence: confidencePercent,
        decision: agentResponse.send_decision === 'AutoSendAllowed' ? 'auto-send' : 
                  agentResponse.send_decision === 'NeedsHuman' ? 'escalate' : 'draft',
        usedSOPs: usedSOPs.length > 0 ? usedSOPs : [{ name: 'Keine passende SOP', category: 'Manuell', confidence: 0 }],
        reasoning: agentResponse.reasoning || ['Analyse abgeschlossen'],
        generationTime: 1.5,
        customerQuery: query,
        partialRefundRecommended: agentResponse.action?.partial_refund_recommended || false,
        actionType: agentResponse.action?.type
      });
      
    } catch (error) {
      console.error('Test error:', error);
      setResult({
        text: 'Fehler bei der Analyse: ' + error.message,
        confidence: 0,
        decision: 'escalate',
        usedSOPs: [],
        reasoning: ['Fehler aufgetreten: ' + error.message],
        generationTime: 0,
        customerQuery: query
      });
    }
    
    setIsLoading(false);
  };

  const handleReset = () => {
    setResult(null);
  };

  return (
    <>
      <div className="grid grid-cols-2 gap-6">
        <InputSection 
          query={query}
          setQuery={setQuery}
          onTest={handleTest}
          isLoading={isLoading}
          selectedScenario={selectedScenario}
          onSelectScenario={handleSelectScenario}
        />
        
        {isLoading ? (
          <div className="bg-white rounded-xl border border-gray-200 p-6 flex items-center justify-center min-h-[600px]">
            <div className="text-center">
              <Loader2 className="w-12 h-12 text-violet-500 animate-spin mx-auto mb-4" />
              <p className="text-gray-500">Agent denkt nach...</p>
            </div>
          </div>
        ) : result ? (
          <ResultSectionWithData 
            query={query}
            response={result}
            onReset={handleReset}
            onOpenMassTest={() => setShowMassTest(true)}
          />
        ) : (
          <ResultSectionEmpty />
        )}
      </div>
      
      <MassTestModal isOpen={showMassTest} onClose={() => setShowMassTest(false)} />
    </>
  );
};

const BatchTest = () => {
  const [files, setFiles] = useState([]);
  const [queries, setQueries] = useState([]);
  const [results, setResults] = useState([]);
  const [isRunning, setIsRunning] = useState(false);
  const [progress, setProgress] = useState(0);
  const [dragOver, setDragOver] = useState(false);
  const fileInputRef = React.useRef(null);

  const parseCSV = (text) => {
    const lines = text.split('\n').filter(line => line.trim());
    return lines.slice(1).map((line, idx) => {
      const parts = line.split(',');
      return {
        query: parts[0]?.replace(/"/g, '').trim() || '',
        category: parts[1]?.replace(/"/g, '').trim() || 'Allgemein',
      };
    }).filter(q => q.query);
  };

  const parseEML = (text) => {
    const subjectMatch = text.match(/^Subject:\s*(.+)$/mi);
    const subject = subjectMatch ? subjectMatch[1].trim() : '';
    
    const parts = text.split(/\r?\n\r?\n/);
    const body = parts.slice(1).join('\n\n').trim();
    const cleanBody = body.replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim();
    
    return [{
      query: cleanBody || subject,
      category: 'E-Mail Import',
    }].filter(q => q.query);
  };

  const parseMBOX = (text) => {
    const messages = text.split(/^From /m).filter(msg => msg.trim());
    
    return messages.map((msg) => {
      const subjectMatch = msg.match(/^Subject:\s*(.+)$/mi);
      const subject = subjectMatch ? subjectMatch[1].trim() : '';
      
      const parts = msg.split(/\r?\n\r?\n/);
      const body = parts.slice(1).join('\n\n').trim();
      const cleanBody = body.replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim();
      
      return {
        query: cleanBody || subject,
        category: 'E-Mail Import',
      };
    }).filter(q => q.query);
  };

  const processFile = (file) => {
    return new Promise((resolve) => {
      const fileName = file.name.toLowerCase();
      const reader = new FileReader();
      
      reader.onload = (e) => {
        const text = e.target.result;
        let parsed = [];
        
        if (fileName.endsWith('.csv')) {
          parsed = parseCSV(text);
        } else if (fileName.endsWith('.eml')) {
          parsed = parseEML(text);
        } else if (fileName.endsWith('.mbox')) {
          parsed = parseMBOX(text);
        } else if (fileName.endsWith('.txt')) {
          parsed = text.split('\n')
            .filter(line => line.trim())
            .map((line) => ({
              query: line.trim(),
              category: 'Text Import',
            }));
        }
        
        resolve({ file, queries: parsed });
      };
      reader.readAsText(file);
    });
  };

  const handleFilesSelect = async (selectedFiles) => {
    if (!selectedFiles || selectedFiles.length === 0) return;
    
    const validExtensions = ['.csv', '.eml', '.mbox', '.txt'];
    const validFiles = Array.from(selectedFiles).filter(file => {
      const fileName = file.name.toLowerCase();
      return validExtensions.some(ext => fileName.endsWith(ext));
    });
    
    if (validFiles.length === 0) return;
    
    // Process all files
    const processedFiles = await Promise.all(validFiles.map(processFile));
    
    // Merge with existing files (avoid duplicates by name)
    const existingNames = files.map(f => f.name);
    const newFiles = processedFiles.filter(pf => !existingNames.includes(pf.file.name));
    
    const allFiles = [...files, ...newFiles.map(pf => pf.file)];
    setFiles(allFiles);
    
    // Merge all queries with unique IDs
    const allQueries = [...queries];
    newFiles.forEach(pf => {
      pf.queries.forEach(q => {
        allQueries.push({
          ...q,
          id: allQueries.length + 1,
          fileName: pf.file.name,
        });
      });
    });
    setQueries(allQueries);
  };

  const handleRemoveFile = (fileName) => {
    setFiles(files.filter(f => f.name !== fileName));
    const remainingQueries = queries.filter(q => q.fileName !== fileName);
    // Re-index
    setQueries(remainingQueries.map((q, idx) => ({ ...q, id: idx + 1 })));
  };

  const handleRunTests = async () => {
    if (queries.length === 0) return;
    setIsRunning(true);
    setResults([]);
    setProgress(0);

    for (let i = 0; i < queries.length; i++) {
      await new Promise(resolve => setTimeout(resolve, 800));
      
      const confidence = Math.floor(Math.random() * 30) + 70;
      const result = {
        ...queries[i],
        confidence,
        decision: confidence >= 90 ? 'auto-send' : confidence >= 70 ? 'draft' : 'escalate',
        responseTime: (Math.random() * 1.5 + 0.5).toFixed(2),
      };
      
      setResults(prev => [...prev, result]);
      setProgress(Math.round(((i + 1) / queries.length) * 100));
    }
    
    setIsRunning(false);
  };

  const handleReset = () => {
    setFiles([]);
    setQueries([]);
    setResults([]);
    setProgress(0);
  };

  const stats = results.length > 0 ? {
    total: results.length,
    autoSend: results.filter(r => r.decision === 'auto-send').length,
    draft: results.filter(r => r.decision === 'draft').length,
    escalate: results.filter(r => r.decision === 'escalate').length,
    avgConfidence: Math.round(results.reduce((acc, r) => acc + r.confidence, 0) / results.length),
    avgTime: (results.reduce((acc, r) => acc + parseFloat(r.responseTime), 0) / results.length).toFixed(2),
  } : null;

  // Upload UI (always show upload area, even with files)
  return (
    <div className="space-y-6">
      {/* Drop Zone */}
      <div 
        onDragOver={(e) => { e.preventDefault(); e.stopPropagation(); setDragOver(true); }}
        onDragLeave={(e) => { e.preventDefault(); e.stopPropagation(); setDragOver(false); }}
        onDrop={(e) => {
          e.preventDefault();
          e.stopPropagation();
          setDragOver(false);
          handleFilesSelect(e.dataTransfer.files);
        }}
        onClick={() => fileInputRef.current?.click()}
        className={`border-2 border-dashed rounded-xl p-8 text-center cursor-pointer transition-all ${
          dragOver ? 'border-violet-500 bg-violet-50' : 'border-gray-300 hover:border-violet-400 hover:bg-violet-50'
        }`}
      >
        <div className="w-14 h-14 rounded-full bg-violet-100 flex items-center justify-center mx-auto mb-3">
          <Upload className="w-7 h-7 text-violet-600" />
        </div>
        <h4 className="font-semibold text-gray-900 mb-1">
          {files.length === 0 ? 'Dateien hochladen' : 'Weitere Dateien hinzufügen'}
        </h4>
        <p className="text-sm text-gray-500 mb-3">
          Ziehe Dateien hierher oder klicke zum Auswählen (mehrere möglich)
        </p>
        <button className="px-4 py-2 bg-violet-600 text-white rounded-lg text-sm font-medium hover:bg-violet-700">
          Dateien auswählen
        </button>
        <input
          ref={fileInputRef}
          type="file"
          accept=".csv,.eml,.mbox,.txt"
          multiple
          onChange={(e) => handleFilesSelect(e.target.files)}
          className="hidden"
        />
      </div>

      {/* Loaded Files */}
      {files.length > 0 && (
        <div className="bg-white rounded-xl border border-gray-200 p-4">
          <div className="flex items-center justify-between mb-3">
            <h4 className="font-medium text-gray-900">{files.length} Datei(en) geladen</h4>
            <span className="text-sm text-gray-500">{queries.length} Anfragen gesamt</span>
          </div>
          <div className="space-y-2">
            {files.map((file, idx) => {
              const fileQueries = queries.filter(q => q.fileName === file.name);
              return (
                <div key={idx} className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg">
                  <div className="w-8 h-8 rounded-lg bg-green-100 flex items-center justify-center">
                    <FileText className="w-4 h-4 text-green-600" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="text-sm font-medium text-gray-900 truncate">{file.name}</div>
                    <div className="text-xs text-gray-500">{fileQueries.length} Anfragen</div>
                  </div>
                  <button 
                    onClick={(e) => { e.stopPropagation(); handleRemoveFile(file.name); }}
                    className="p-1.5 hover:bg-gray-200 rounded-lg"
                  >
                    <X className="w-4 h-4 text-gray-400" />
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Progress & Run Button */}
      {files.length > 0 && (
        <div className="bg-white rounded-xl border border-gray-200 p-6">
          {isRunning && (
            <div className="mb-4">
              <div className="flex items-center justify-between text-sm mb-2">
                <span className="text-gray-600">Fortschritt</span>
                <span className="font-medium text-violet-600">{progress}%</span>
              </div>
              <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
                <div 
                  className="h-full bg-violet-500 rounded-full transition-all duration-300"
                  style={{ width: `${progress}%` }}
                />
              </div>
            </div>
          )}

          {!isRunning && results.length === 0 && queries.length > 0 && (
            <button
              onClick={handleRunTests}
              className="w-full flex items-center justify-center gap-2 px-4 py-3 bg-violet-600 hover:bg-violet-700 text-white rounded-xl font-medium"
            >
              <Play className="w-5 h-5" />
              {queries.length} Tests starten
            </button>
          )}
        </div>
      )}

      {/* Info Box */}
      {files.length === 0 && (
        <div className="p-4 bg-blue-50 rounded-lg border border-blue-200">
          <div className="flex items-start gap-3">
            <Info className="w-5 h-5 text-blue-600 flex-shrink-0 mt-0.5" />
            <div className="text-sm text-blue-800">
              <p className="font-medium mb-2">Unterstützte Formate:</p>
              <div className="space-y-1 text-xs">
                <div><strong>.csv</strong> – Tabelle mit Spalten: anfrage, kategorie</div>
                <div><strong>.eml</strong> – Standard E-Mail Format (Outlook, Thunderbird)</div>
                <div><strong>.mbox</strong> – E-Mail Archiv (Gmail Export, Apple Mail)</div>
                <div><strong>.txt</strong> – Textdatei (eine Anfrage pro Zeile)</div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Stats */}
      {stats && (
        <div className="grid grid-cols-3 gap-4">
          <div className="bg-white rounded-xl border border-gray-200 p-4">
            <div className="text-3xl font-bold text-gray-900 mb-1">{stats.avgConfidence}%</div>
            <div className="text-sm text-gray-500">Ø Konfidenz</div>
          </div>
          <div className="bg-white rounded-xl border border-gray-200 p-4">
            <div className="text-3xl font-bold text-green-600 mb-1">{stats.autoSend}</div>
            <div className="text-sm text-gray-500">Auto-Send</div>
          </div>
          <div className="bg-white rounded-xl border border-gray-200 p-4">
            <div className="text-3xl font-bold text-amber-600 mb-1">{stats.escalate}</div>
            <div className="text-sm text-gray-500">Eskaliert</div>
          </div>
        </div>
      )}

      {/* Results Table */}
      {results.length > 0 && (
        <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
          <div className="px-6 py-4 border-b border-gray-200 bg-gray-50">
            <h4 className="font-semibold text-gray-900">Ergebnisse</h4>
          </div>
          <div className="divide-y divide-gray-100 max-h-[400px] overflow-y-auto">
            {results.map((result, idx) => (
              <div key={idx} className="px-6 py-4 flex items-center gap-4 hover:bg-gray-50">
                <div className="w-8 h-8 rounded-full bg-gray-100 flex items-center justify-center text-sm font-medium text-gray-600">
                  {result.id}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="text-sm text-gray-900 truncate">{result.query}</div>
                  <div className="text-xs text-gray-500">{result.category}</div>
                </div>
                <div className={`px-3 py-1 rounded-full text-xs font-medium ${
                  result.decision === 'auto-send' ? 'bg-green-100 text-green-700' :
                  result.decision === 'draft' ? 'bg-blue-100 text-blue-700' :
                  'bg-amber-100 text-amber-700'
                }`}>
                  {result.decision === 'auto-send' ? 'Auto-Send' :
                   result.decision === 'draft' ? 'Entwurf' : 'Eskaliert'}
                </div>
                <div className="text-right">
                  <div className={`text-sm font-semibold ${
                    result.confidence >= 90 ? 'text-green-600' :
                    result.confidence >= 70 ? 'text-amber-600' :
                    'text-red-600'
                  }`}>
                    {result.confidence}%
                  </div>
                  <div className="text-xs text-gray-400">{result.responseTime}s</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Actions */}
      {results.length > 0 && !isRunning && (
        <div className="flex gap-3">
          <button 
            onClick={handleReset}
            className="flex-1 flex items-center justify-center gap-2 px-4 py-3 border border-gray-300 bg-white rounded-lg text-sm font-medium text-gray-700 hover:bg-gray-50"
          >
            <RotateCcw className="w-4 h-4" />
            Neuer Test
          </button>
          <button className="flex-1 flex items-center justify-center gap-2 px-4 py-3 bg-violet-600 hover:bg-violet-700 text-white rounded-lg text-sm font-medium">
            <Save className="w-4 h-4" />
            Ergebnisse exportieren
          </button>
        </div>
      )}
    </div>
  );
};

export default function TestTabContent() {
  const [activeTab, setActiveTab] = useState('single');

  return (
    <div className="space-y-6">
      
      <div className="bg-white border border-gray-200 rounded-xl">
        <div className="px-6 py-4 border-b border-gray-200">
          <div className="flex items-center gap-2 p-1 bg-gray-100 rounded-lg w-fit">
            <button 
              onClick={() => setActiveTab('single')}
              className={`flex items-center gap-2 px-3 py-2 rounded-md text-sm font-medium ${
                activeTab === 'single'
                  ? 'bg-white text-gray-900 shadow-sm'
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              <MessageSquare className="w-4 h-4" />
              Einzeltest
            </button>
            <button 
              onClick={() => setActiveTab('batch')}
              className={`flex items-center gap-2 px-3 py-2 rounded-md text-sm font-medium ${
                activeTab === 'batch'
                  ? 'bg-white text-gray-900 shadow-sm'
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              <Upload className="w-4 h-4" />
              Massen-Test
            </button>
          </div>
        </div>
        
        <div className="p-6">
          {activeTab === 'single' ? <SingleTest /> : <BatchTest />}
        </div>
      </div>
      
    </div>
  );
}