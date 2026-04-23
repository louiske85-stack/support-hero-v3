import React from "react";
import { Card, CardContent } from "@/components/ui/card";
import { AlertCircle, CheckCircle } from "lucide-react";

const RiskCard = ({ severity, title, description, action, status, onAction }) => {
  const severityStyles = {
    high: {
      border: 'border-red-200',
      bg: 'bg-red-50',
      iconColor: 'text-red-600',
      button: 'bg-red-600 hover:bg-red-700 text-white',
    },
    medium: {
      border: 'border-amber-200',
      bg: 'bg-amber-50',
      iconColor: 'text-amber-600',
      button: 'bg-amber-600 hover:bg-amber-700 text-white',
    },
    low: {
      border: 'border-blue-200',
      bg: 'bg-blue-50',
      iconColor: 'text-blue-600',
      button: 'bg-blue-600 hover:bg-blue-700 text-white',
    },
  };
  
  const style = severityStyles[severity] || severityStyles.medium;
  
  return (
    <div className={`rounded-xl border-2 ${style.border} ${style.bg} p-4`}>
      <div className="flex items-start gap-3 mb-3">
        <AlertCircle className={`w-5 h-5 ${style.iconColor} flex-shrink-0 mt-0.5`} />
        <div className="flex-1">
          <h4 className="font-medium text-slate-900 mb-1">{title}</h4>
          <p className="text-xs text-slate-600">{description}</p>
        </div>
      </div>
      
      {action && !status && (
        <button 
          onClick={onAction}
          className={`w-full px-3 py-2 rounded-lg text-xs font-medium transition-colors ${style.button}`}
        >
          {action}
        </button>
      )}
      
      {status && (
        <div className="text-xs text-green-600 flex items-center gap-1">
          <CheckCircle className="w-3 h-3" />
          {status}
        </div>
      )}
    </div>
  );
};

export default function AgentRisksPanel({ risks, onRiskAction }) {
  const list = Array.isArray(risks) ? risks : [];
  const isEmpty = list.length === 0;

  return (
    <Card className="border-slate-200 shadow-sm rounded-xl h-full">
      <CardContent className="p-6">
        <div className="flex items-center gap-2 mb-6">
          <AlertCircle className="w-5 h-5 text-slate-400" />
          <h3 className="font-semibold text-slate-900">Risiken & Lücken</h3>
        </div>

        {isEmpty ? (
          <div className="py-10 text-center">
            <CheckCircle className="w-8 h-8 text-green-400 mx-auto mb-3" />
            <p className="text-sm text-slate-500">Keine Risiken erkannt</p>
            <p className="text-xs text-slate-400 mt-1">
              Die Analyse meldet hier offene SOP-Lücken, schwache Konfidenz und ungeklärte Kategorien.
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {list.map((risk, idx) => (
              <RiskCard
                key={idx}
                severity={risk.severity}
                title={risk.title}
                description={risk.description}
                action={risk.action}
                status={risk.status}
                onAction={() => onRiskAction?.(risk)}
              />
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}