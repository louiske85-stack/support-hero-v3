import React from "react";
import { CheckCircle2, AlertCircle, XCircle, FolderCheck, HelpCircle, Shield, ArrowRight } from "lucide-react";

const StatusCard = ({ 
  icon: Icon, 
  iconBg, 
  iconColor, 
  label, 
  value, 
  status, 
  description,
  action,
  onAction
}) => {
  const statusStyles = {
    complete: {
      border: 'border-green-200',
      badge: 'bg-green-100 text-green-700',
      badgeIcon: CheckCircle2,
      badgeText: 'Erledigt',
    },
    warning: {
      border: 'border-amber-200',
      badge: 'bg-amber-100 text-amber-700',
      badgeIcon: AlertCircle,
      badgeText: 'Achtung',
    },
    error: {
      border: 'border-red-200',
      badge: 'bg-red-100 text-red-700',
      badgeIcon: XCircle,
      badgeText: 'Fehlt',
    },
  };
  
  const style = statusStyles[status] || statusStyles.complete;
  const BadgeIcon = style.badgeIcon;
  
  return (
    <div className={`relative bg-white rounded-xl border-2 ${style.border} p-6 hover:shadow-lg transition-all`}>
      
      {/* Icon + Label */}
      <div className="flex items-start justify-between mb-4">
        <div className={`w-12 h-12 rounded-xl ${iconBg} flex items-center justify-center`}>
          <Icon className={`w-6 h-6 ${iconColor}`} />
        </div>
        
        {/* Status Badge */}
        <div className={`flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium ${style.badge}`}>
          <BadgeIcon className="w-3.5 h-3.5" />
          {style.badgeText}
        </div>
      </div>
      
      {/* Label */}
      <h3 className="font-semibold text-slate-900 mb-2">{label}</h3>
      
      {/* Value */}
      <div className="text-3xl font-bold text-slate-900 mb-3">{value}</div>
      
      {/* Description */}
      <p className="text-sm text-slate-600 mb-4">{description}</p>
      
      {/* Action Button (if needed) */}
      {action && (
        <button 
          onClick={onAction}
          className="w-full flex items-center justify-center gap-2 px-4 py-2 bg-white border border-slate-300 rounded-lg text-sm font-medium text-slate-700 hover:bg-slate-50 transition-colors"
        >
          {action}
          <ArrowRight className="w-4 h-4" />
        </button>
      )}
      
    </div>
  );
};

export default function OptimizationStatusCards({ metrics = {}, onAction }) {
  const defaultMetrics = {
    categories: {
      icon: FolderCheck,
      iconBg: 'bg-green-100',
      iconColor: 'text-green-600',
      label: 'Kategorien vollständig',
      value: '7 / 7',
      status: 'complete',
      description: 'Alle Kategorien haben mindestens ein Dokument',
    },
    questions: {
      icon: HelpCircle,
      iconBg: 'bg-green-100',
      iconColor: 'text-green-600',
      label: 'Offene Pflichtfragen',
      value: '0',
      status: 'complete',
      description: 'Keine offenen Pflichtfragen mehr vorhanden',
    },
    confidence: {
      icon: Shield,
      iconBg: 'bg-green-100',
      iconColor: 'text-green-600',
      label: 'Antwortsicherheit',
      value: 'Hoch',
      status: 'complete',
      description: 'Durchschnittliche Konfidenz über 85%',
    },
  };

  const data = { ...defaultMetrics, ...metrics };

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
      <StatusCard 
        {...data.categories} 
        onAction={() => onAction?.('datenbank')}
      />
      <StatusCard 
        {...data.questions} 
        onAction={() => onAction?.('datenbank')}
      />
      <StatusCard 
        {...data.confidence} 
        onAction={() => onAction?.('test')}
      />
    </div>
  );
}