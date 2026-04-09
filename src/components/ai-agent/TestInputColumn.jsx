import React from "react";
import { Zap, Play, Loader2, Info } from "lucide-react";

const ScenarioPill = ({ label, onClick }) => (
  <button
    onClick={onClick}
    className="px-3 py-1.5 rounded-lg border border-slate-300 bg-white hover:bg-violet-50 hover:border-violet-300 text-sm text-slate-700 hover:text-violet-700 transition-all"
  >
    {label}
  </button>
);

const quickScenarios = [
  { id: 1, label: 'Rückgabe anfragen', query: 'Hallo, ich möchte meine Bestellung zurückgeben. Sie wurde vor 10 Tagen geliefert.' },
  { id: 2, label: 'Lieferung verspätet', query: 'Meine Bestellung ist noch nicht angekommen. Es sind schon 14 Tage vergangen.' },
  { id: 3, label: 'Erstattung verlangen', query: 'Ich möchte eine Rückerstattung für Bestellung #12345. Das Produkt ist defekt.' },
  { id: 4, label: 'Umtausch anfragen', query: 'Kann ich die Größe von M auf L umtauschen? Die Jacke ist zu klein.' },
  { id: 5, label: 'Paket vermisst', query: 'Mein Paket ist laut Tracking angekommen, aber ich habe es nicht erhalten.' },
  { id: 6, label: 'Falsche Ware', query: 'Ich habe die falsche Ware erhalten. Bestellt: Rot, Erhalten: Blau.' },
];

export default function TestInputColumn({ query, setQuery, onTest, isLoading }) {
  return (
    <div className="w-[45%] bg-white border-r border-slate-200 flex flex-col h-full">
      
      {/* Header */}
      <div className="p-6 border-b border-slate-200">
        <h3 className="text-lg font-semibold text-slate-900 mb-1">
          Kundenanfrage testen
        </h3>
        <p className="text-sm text-slate-500">
          Simuliere eine Kundenanfrage und prüfe, wie der Agent reagieren würde.
        </p>
      </div>
      
      {/* Quick Scenarios */}
      <div className="p-6 border-b border-slate-100">
        <div className="flex items-center gap-2 mb-3">
          <Zap className="w-4 h-4 text-slate-400" />
          <span className="text-sm font-medium text-slate-700">Schnell-Szenarien</span>
        </div>
        
        <div className="flex flex-wrap gap-2">
          {quickScenarios.map((scenario) => (
            <ScenarioPill 
              key={scenario.id}
              label={scenario.label}
              onClick={() => setQuery(scenario.query)}
            />
          ))}
        </div>
      </div>
      
      {/* Input Area */}
      <div className="flex-1 p-6 flex flex-col min-h-0">
        <label className="text-sm font-medium text-slate-700 mb-2">
          Deine Test-Anfrage
        </label>
        
        <textarea
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Hallo, ich möchte meine Bestellung zurückgeben. Sie wurde vor 10 Tagen geliefert."
          className="flex-1 p-4 border border-slate-300 rounded-xl resize-none focus:ring-2 focus:ring-violet-500 focus:border-violet-500 text-sm min-h-[120px]"
        />
        
        {/* Character Counter */}
        <div className="flex items-center justify-between mt-2 text-xs text-slate-400">
          <span>{query.length} Zeichen</span>
          <span>Max. 1000 Zeichen</span>
        </div>
      </div>
      
      {/* Action Button */}
      <div className="p-6 border-t border-slate-200 bg-slate-50">
        <button 
          onClick={onTest}
          disabled={!query || isLoading}
          className="w-full flex items-center justify-center gap-2 px-4 py-3 bg-violet-600 hover:bg-violet-700 disabled:bg-slate-300 disabled:cursor-not-allowed text-white rounded-xl text-sm font-medium transition-colors shadow-sm"
        >
          {isLoading ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" />
              Analysiere...
            </>
          ) : (
            <>
              <Play className="w-4 h-4" />
              Test ausführen
            </>
          )}
        </button>
        
        {/* Quick Tip */}
        <div className="mt-3 flex items-start gap-2 text-xs text-slate-500">
          <Info className="w-4 h-4 flex-shrink-0 mt-0.5" />
          <p>
            Der Agent analysiert die Anfrage und schlägt eine passende Antwort vor.
          </p>
        </div>
      </div>
      
    </div>
  );
}