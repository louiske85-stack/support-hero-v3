import React from "react";
import { TrendingUp, FileX, Lightbulb, ArrowRight } from "lucide-react";

const InsightCard = ({ 
  priority, 
  icon: Icon, 
  title, 
  description, 
  stats, 
  action,
  onAction
}) => {
  const priorityStyles = {
    high: {
      border: 'border-red-200',
      iconBg: 'bg-red-100',
      iconColor: 'text-red-600',
      badge: 'bg-red-100 text-red-700',
      badgeText: 'Hohe Priorität',
      button: 'bg-red-600 hover:bg-red-700 text-white',
      dot: 'bg-red-500',
    },
    medium: {
      border: 'border-amber-200',
      iconBg: 'bg-amber-100',
      iconColor: 'text-amber-600',
      badge: 'bg-amber-100 text-amber-700',
      badgeText: 'Mittel',
      button: 'bg-amber-600 hover:bg-amber-700 text-white',
      dot: 'bg-amber-500',
    },
    low: {
      border: 'border-blue-200',
      iconBg: 'bg-blue-100',
      iconColor: 'text-blue-600',
      badge: 'bg-blue-100 text-blue-700',
      badgeText: 'Niedrig',
      button: 'bg-blue-600 hover:bg-blue-700 text-white',
      dot: 'bg-blue-500',
    },
  };
  
  const style = priorityStyles[priority] || priorityStyles.medium;
  
  return (
    <div className={`bg-white rounded-xl border-2 ${style.border} p-6 hover:shadow-md transition-all`}>
      
      <div className="flex flex-col sm:flex-row items-start gap-4">
        
        {/* Icon */}
        <div className={`w-12 h-12 rounded-xl ${style.iconBg} flex items-center justify-center flex-shrink-0`}>
          <Icon className={`w-6 h-6 ${style.iconColor}`} />
        </div>
        
        {/* Content */}
        <div className="flex-1 min-w-0">
          
          {/* Header */}
          <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-2 mb-2">
            <h4 className="font-semibold text-slate-900">{title}</h4>
            <span className={`px-2.5 py-1 rounded-full text-xs font-semibold ${style.badge} whitespace-nowrap self-start`}>
              {style.badgeText}
            </span>
          </div>
          
          {/* Description */}
          <p className="text-sm text-slate-600 mb-4">{description}</p>
          
          {/* Stats */}
          {stats && Object.keys(stats).length > 0 && (
            <div className="flex flex-wrap items-center gap-4 mb-4">
              {Object.entries(stats).map(([key, value]) => (
                <div key={key} className="flex items-center gap-2 text-sm">
                  <div className={`w-2 h-2 rounded-full ${style.dot}`} />
                  <span className="text-slate-600">{key}:</span>
                  <span className="font-medium text-slate-900">{value}</span>
                </div>
              ))}
            </div>
          )}
          
          {/* Action */}
          {action && (
            <button 
              onClick={onAction}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-colors ${style.button}`}
            >
              {action}
              <ArrowRight className="w-4 h-4" />
            </button>
          )}
          
        </div>
        
      </div>
      
    </div>
  );
};

const defaultInsights = [
  {
    priority: 'medium',
    icon: TrendingUp,
    title: 'Mehr Training-Daten für bessere Konfidenz',
    description: '2 SOPs haben eine Konfidenz unter 70%. Füge mehr Beispiele und Kontext hinzu, um die Antwortsicherheit zu verbessern.',
    stats: { 'Betroffen': '2 SOPs', 'Aktuelle Konfidenz': '68%' },
    action: 'SOPs optimieren',
  },
  {
    priority: 'high',
    icon: FileX,
    title: "SOP für 'Lieferverzögerung > 7 Tage' fehlt noch",
    description: 'In den letzten 30 Tagen gab es 12 Anfragen zu diesem Thema ohne passende SOP. Der Agent musste eskalieren.',
    stats: { 'Betroffen': '12 Tickets', 'Eskalationsrate': '100%' },
    action: 'SOP erstellen',
  },
  {
    priority: 'low',
    icon: Lightbulb,
    title: "Kategorie 'Kommunikation' könnte unterteilt werden",
    description: "Diese Kategorie enthält 24 Dokumente. Erwäge eine Aufteilung in 'E-Mail-Vorlagen' und 'Telefonleitfäden'.",
    stats: { 'Dokumente': '24' },
    action: 'Kategorie anpassen',
  },
];

export default function OptimizationInsights({ insights = defaultInsights, onInsightAction }) {
  if (!insights || insights.length === 0) {
    return null;
  }

  // Sort by priority: high > medium > low
  const priorityOrder = { high: 0, medium: 1, low: 2 };
  const sortedInsights = [...insights].sort((a, b) => 
    (priorityOrder[a.priority] || 1) - (priorityOrder[b.priority] || 1)
  );

  return (
    <div>
      <div className="mb-6">
        <h3 className="text-lg font-semibold text-slate-900 mb-1">
          Verbesserungspotenzial
        </h3>
        <p className="text-sm text-slate-500">
          Diese Optimierungen würden deinen Agenten noch besser machen
        </p>
      </div>
      
      <div className="space-y-4">
        {sortedInsights.map((insight, idx) => (
          <InsightCard
            key={idx}
            priority={insight.priority}
            icon={insight.icon}
            title={insight.title}
            description={insight.description}
            stats={insight.stats}
            action={insight.action}
            onAction={() => onInsightAction?.(insight)}
          />
        ))}
      </div>
    </div>
  );
}