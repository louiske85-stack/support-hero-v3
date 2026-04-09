import React from 'react';
import { 
  Ruler, AlertCircle, Eye, Truck, HelpCircle, 
  TrendingDown, Target 
} from 'lucide-react';

const InsightItem = ({ severity, title, description, impact }) => {
  const colors = {
    kritisch: 'border-red-200 bg-red-50',
    hoch: 'border-amber-200 bg-amber-50',
    mittel: 'border-yellow-200 bg-yellow-50',
  };
  const dots = {
    kritisch: 'bg-red-500',
    hoch: 'bg-amber-500',
    mittel: 'bg-yellow-500',
  };
  
  return (
    <div className={`p-4 rounded-xl border ${colors[severity]}`}>
      <div className="flex items-start gap-3">
        <span className={`w-2 h-2 rounded-full ${dots[severity]} mt-1.5 flex-shrink-0`} />
        <div>
          <p className="text-sm font-semibold text-gray-900">{title}</p>
          <p className="text-xs text-gray-600 mt-1">{description}</p>
          <p className="text-xs font-medium text-red-600 mt-2">{impact}</p>
        </div>
      </div>
    </div>
  );
};

const ActionRecommendation = ({ priority, title, description, expectedImpact, effort }) => (
  <div className="p-4 bg-gray-50 rounded-xl">
    <div className="flex items-start gap-3">
      <div className="w-7 h-7 rounded-full bg-violet-600 flex items-center justify-center flex-shrink-0">
        <span className="text-xs font-bold text-white">{priority}</span>
      </div>
      <div className="flex-1">
        <p className="text-sm font-semibold text-gray-900">{title}</p>
        <p className="text-xs text-gray-600 mt-1">{description}</p>
        <div className="flex items-center gap-4 mt-2 flex-wrap">
          <span className="text-xs text-emerald-600 font-medium">✓ {expectedImpact}</span>
          <span className="text-xs text-gray-500">Aufwand: {effort}</span>
        </div>
      </div>
    </div>
  </div>
);

export default function ReturnsInsightsTab() {
  const kategorien = [
    { kategorie: 'Größe/Passform', prozent: 38, anzahl: 156, trend: 'steigend', icon: Ruler, color: 'violet' },
    { kategorie: 'Qualität/Defekt', prozent: 24, anzahl: 98, trend: 'stabil', icon: AlertCircle, color: 'red' },
    { kategorie: 'Erwartung', prozent: 18, anzahl: 74, trend: 'fallend', icon: Eye, color: 'amber' },
    { kategorie: 'Versandfehler', prozent: 12, anzahl: 49, trend: 'stabil', icon: Truck, color: 'blue' },
    { kategorie: 'Sonstiges', prozent: 8, anzahl: 33, trend: 'stabil', icon: HelpCircle, color: 'gray' },
  ];

  const colorMap = {
    violet: { bg: 'bg-violet-100', text: 'text-violet-600' },
    red: { bg: 'bg-red-100', text: 'text-red-600' },
    amber: { bg: 'bg-amber-100', text: 'text-amber-600' },
    blue: { bg: 'bg-blue-100', text: 'text-blue-600' },
    gray: { bg: 'bg-gray-100', text: 'text-gray-600' },
  };

  return (
    <div className="space-y-6">
      {/* Zusammenfassung */}
      <div className="bg-white rounded-2xl border border-gray-200 p-6">
        <h2 className="text-lg font-bold text-gray-900 mb-6">Zusammenfassung der Rückgabegründe</h2>
        
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
          {kategorien.map((kat) => {
            const c = colorMap[kat.color];
            return (
              <div key={kat.kategorie} className="text-center">
                <div className={`w-14 h-14 rounded-2xl ${c.bg} flex items-center justify-center mx-auto mb-3`}>
                  <kat.icon className={`w-7 h-7 ${c.text}`} />
                </div>
                <p className="text-2xl font-bold text-gray-900">{kat.prozent}%</p>
                <p className="text-sm text-gray-600 mb-2">{kat.kategorie}</p>
                <p className="text-xs text-gray-500">{kat.anzahl} Retouren</p>
                <p className={`text-xs font-medium mt-1 ${
                  kat.trend === 'steigend' ? 'text-red-600' : kat.trend === 'fallend' ? 'text-emerald-600' : 'text-gray-500'
                }`}>
                  {kat.trend === 'steigend' ? '↑' : kat.trend === 'fallend' ? '↓' : '→'} {kat.trend}
                </p>
              </div>
            );
          })}
        </div>
      </div>
      
      {/* Kritische Erkenntnisse */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Was läuft schief? */}
        <div className="bg-white rounded-2xl border border-gray-200 p-6">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-10 h-10 rounded-xl bg-red-100 flex items-center justify-center">
              <TrendingDown className="w-5 h-5 text-red-600" />
            </div>
            <h3 className="text-base font-bold text-gray-900">Kritische Probleme</h3>
          </div>
          
          <div className="space-y-4">
            <InsightItem 
              severity="kritisch"
              title="Größentabellen ungenau"
              description="38% aller Retouren sind größenbedingt. XL-Größen fallen durchschnittlich 1 Größe kleiner aus."
              impact="-€3,420 Wertverlust/Monat"
            />
            <InsightItem 
              severity="hoch"
              title="Qualitätsprobleme bei Jacken"
              description="Winterjacke Navy hat 42% Defektquote beim Reißverschluss. Lieferanten-Charge betroffen."
              impact="-€1,799 Wertverlust/Monat"
            />
            <InsightItem 
              severity="mittel"
              title="Farbdarstellung"
              description="25% beklagen, dass Farben anders aussehen als auf den Produktbildern."
              impact="-€890 Wertverlust/Monat"
            />
          </div>
        </div>
        
        {/* Empfohlene Maßnahmen */}
        <div className="bg-white rounded-2xl border border-gray-200 p-6">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-10 h-10 rounded-xl bg-emerald-100 flex items-center justify-center">
              <Target className="w-5 h-5 text-emerald-600" />
            </div>
            <h3 className="text-base font-bold text-gray-900">Empfohlene Maßnahmen</h3>
          </div>
          
          <div className="space-y-3">
            <ActionRecommendation 
              priority={1}
              title="Größentabellen überarbeiten"
              description="Alle T-Shirt Größen neu vermessen und Tabelle aktualisieren. Hinweis 'fällt klein aus' hinzufügen."
              expectedImpact="Reduziert Größen-Retouren um ~40%"
              effort="Niedrig"
            />
            <ActionRecommendation 
              priority={2}
              title="Lieferanten-QA verstärken"
              description="Qualitätskontrolle für Winterjacken-Charge einführen. Reißverschluss-Check bei Wareneingang."
              expectedImpact="Eliminiert Defekt-Retouren"
              effort="Mittel"
            />
            <ActionRecommendation 
              priority={3}
              title="Produktbilder verbessern"
              description="Neue Fotos mit korrekter Farbkalibrierung. Mehrere Lichtverhältnisse zeigen."
              expectedImpact="Reduziert Erwartungs-Retouren um ~25%"
              effort="Mittel"
            />
          </div>
        </div>
      </div>
      
      {/* Potential */}
      <div className="bg-gradient-to-r from-violet-500 to-purple-600 rounded-2xl p-6 text-white">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div>
            <h3 className="text-lg font-bold mb-2">Einsparpotential bei Umsetzung</h3>
            <p className="text-white/80 text-sm">
              Durch Umsetzung der Top 3 Empfehlungen können Sie Ihre Retourenquote um bis zu 35% senken.
            </p>
          </div>
          <div className="text-right">
            <p className="text-4xl font-bold">€6,109</p>
            <p className="text-white/80 text-sm">Einsparung pro Monat</p>
          </div>
        </div>
      </div>
    </div>
  );
}