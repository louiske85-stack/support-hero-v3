import React from "react";
import { Play, Database, Settings, BookOpen } from "lucide-react";

const QuickAction = ({ icon: Icon, label, description, variant = 'secondary', onClick }) => (
  <button 
    onClick={onClick}
    className={`group text-left p-4 rounded-xl transition-all w-full ${
      variant === 'primary'
        ? 'bg-violet-600 hover:bg-violet-700 text-white shadow-lg hover:shadow-xl'
        : 'bg-white hover:bg-slate-50 border border-slate-200 hover:border-violet-300'
    }`}
  >
    <div className={`w-10 h-10 rounded-lg flex items-center justify-center mb-3 transition-transform group-hover:scale-110 ${
      variant === 'primary'
        ? 'bg-white/20'
        : 'bg-slate-100 group-hover:bg-violet-100'
    }`}>
      <Icon className={`w-5 h-5 ${
        variant === 'primary'
          ? 'text-white'
          : 'text-slate-600 group-hover:text-violet-600'
      }`} />
    </div>
    
    <h4 className={`font-semibold mb-1 ${
      variant === 'primary'
        ? 'text-white'
        : 'text-slate-900'
    }`}>
      {label}
    </h4>
    
    <p className={`text-sm ${
      variant === 'primary'
        ? 'text-violet-100'
        : 'text-slate-500'
    }`}>
      {description}
    </p>
  </button>
);

export default function OptimizationNextSteps({ onNavigate }) {
  return (
    <div className="bg-gradient-to-br from-slate-50 to-slate-100 rounded-xl border border-slate-200 p-6">
      
      <h3 className="text-lg font-semibold text-slate-900 mb-4">
        Nächste Schritte
      </h3>
      
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        
        {/* Primary Action */}
        <QuickAction
          icon={Play}
          label="Agent testen"
          description="Teste deinen Agenten"
          variant="primary"
          onClick={() => onNavigate?.('test')}
        />
        
        {/* Secondary Actions */}
        <QuickAction
          icon={Database}
          label="Datenbank ansehen"
          description="SOPs verwalten"
          onClick={() => onNavigate?.('datenbank')}
        />
        
        <QuickAction
          icon={Settings}
          label="Regeln anpassen"
          description="Verhalten steuern"
          onClick={() => onNavigate?.('regeln')}
        />
        
        <QuickAction
          icon={BookOpen}
          label="Übersicht öffnen"
          description="Status & Metriken"
          onClick={() => onNavigate?.('uebersicht')}
        />
        
      </div>
      
    </div>
  );
}