import React from 'react';
import { Settings, Bot, Zap, Mail } from 'lucide-react';

// Setup Banner (dezent)
const SetupBanner = ({ progress, onContinue }) => {
  if (progress >= 100) return null;
  
  return (
    <div className="flex items-center justify-between py-3 px-4 bg-gray-50 border border-gray-200 rounded-xl mb-6">
      <div className="flex items-center gap-3">
        <Settings className="w-4 h-4 text-gray-400" />
        <span className="text-sm text-gray-600">Setup noch nicht abgeschlossen</span>
      </div>
      <div className="flex items-center gap-4">
        <div className="flex items-center gap-2">
          <div className="w-24 h-1.5 bg-gray-200 rounded-full overflow-hidden">
            <div className="h-full bg-violet-500 rounded-full" style={{ width: `${progress}%` }} />
          </div>
          <span className="text-sm font-medium text-gray-700">{progress}%</span>
        </div>
        <button 
          onClick={onContinue}
          className="px-3 py-1.5 bg-violet-600 hover:bg-violet-700 text-white rounded-lg text-sm font-medium transition-colors"
        >
          Fortsetzen →
        </button>
      </div>
    </div>
  );
};

// Agent Card (Lila Gradient)
const AgentCard = ({ name, description, stats, onSettings }) => (
  <div className="bg-gradient-to-r from-violet-600 to-violet-500 rounded-2xl p-6 mb-6 text-white">
    <div className="flex items-start justify-between">
      
      {/* Links: Avatar + Info */}
      <div className="flex items-start gap-4">
        
        {/* Avatar */}
        <div className="relative">
          <div className="w-14 h-14 rounded-full bg-white/20 backdrop-blur flex items-center justify-center">
            <Bot className="w-7 h-7 text-white" />
          </div>
          
          {/* Pulsierender grüner Punkt */}
          <span className="absolute -bottom-0.5 -left-0.5 flex h-3.5 w-3.5">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75"></span>
            <span className="relative inline-flex rounded-full h-3.5 w-3.5 bg-green-500 border-2 border-violet-600"></span>
          </span>
        </div>
        
        <div>
          <div className="flex items-center gap-2 mb-1">
            <h2 className="text-xl font-semibold">{name}</h2>
            <span className="px-2 py-0.5 bg-green-500 text-white rounded text-xs font-medium">
              Aktiv
            </span>
          </div>
          <p className="text-sm text-white/80">
            {description}
          </p>
        </div>
      </div>
      
      {/* Rechts: Konfidenz GROSS + Einstellungen */}
      <div className="flex items-center gap-6">
        <div className="text-right">
          <p className="text-white/60 text-xs uppercase tracking-wider mb-1">Konfidenz</p>
          <p className="text-4xl font-bold text-white">{stats.confidence}%</p>
        </div>
        
        <button 
          onClick={onSettings}
          className="px-4 py-2 bg-white/10 hover:bg-white/20 border border-white/30 rounded-lg text-sm font-medium flex items-center gap-2 transition-colors"
        >
          <Settings className="w-4 h-4" />
          Einstellungen
        </button>
      </div>
      
    </div>
  </div>
);

// KPI Cards (Auto-Rate + Tickets gesamt)
const KpiCards = ({ autoRate, ticketsTotal }) => (
  <div className="grid grid-cols-2 gap-4 mb-6">
    <div className="bg-white border border-gray-200 rounded-xl p-5">
      <div className="flex items-start gap-4">
        <div className="w-10 h-10 rounded-full bg-violet-100 flex items-center justify-center">
          <Zap className="w-5 h-5 text-violet-600" />
        </div>
        <div>
          <p className="text-sm text-gray-500 mb-1">Auto-Rate</p>
          <div className="flex items-baseline gap-2">
            <span className="text-3xl font-bold text-gray-900">{autoRate.value}%</span>
            <span className="text-sm text-green-600">+{autoRate.trend}%</span>
          </div>
          <p className="text-xs text-gray-400 mt-1">Automatisch versendet</p>
        </div>
      </div>
    </div>
    
    <div className="bg-white border border-gray-200 rounded-xl p-5">
      <div className="flex items-start gap-4">
        <div className="w-10 h-10 rounded-full bg-green-100 flex items-center justify-center">
          <Mail className="w-5 h-5 text-green-600" />
        </div>
        <div>
          <p className="text-sm text-gray-500 mb-1">Tickets gesamt</p>
          <div className="flex items-baseline gap-2">
            <span className="text-3xl font-bold text-gray-900">{ticketsTotal.value}</span>
            <span className="text-sm text-green-600">+{ticketsTotal.trend}%</span>
          </div>
          <p className="text-xs text-gray-400 mt-1">Gesamtleistung seit Start</p>
        </div>
      </div>
    </div>
  </div>
);

// Heute Zusammenfassung (volle Breite, 6 Spalten)
const TodaySummaryPanel = ({ stats }) => (
  <div className="bg-white border border-gray-200 rounded-2xl p-6 mb-6">
    
    {/* Header */}
    <div className="flex items-center justify-between mb-6">
      <h3 className="text-lg font-semibold text-gray-900">Heute</h3>
      <span className="text-sm text-gray-400">Stand: vor 2 Min</span>
    </div>
    
    {/* Stats Grid - 6 Spalten */}
    <div className="grid grid-cols-6 gap-4">
      <div className="text-center p-4 bg-gray-50 rounded-xl">
        <p className="text-3xl font-bold text-gray-900">{stats.total}</p>
        <p className="text-sm text-gray-500 mt-1">E-Mails</p>
        <p className="text-xs text-gray-400">bearbeitet</p>
      </div>
      
      <div className="text-center p-4 bg-green-50 rounded-xl">
        <p className="text-3xl font-bold text-green-600">{stats.autoSend}</p>
        <p className="text-sm text-gray-500 mt-1">Auto-Send</p>
        <p className="text-xs text-green-600">{stats.autoSendPercent}%</p>
      </div>
      
      <div className="text-center p-4 bg-violet-50 rounded-xl">
        <p className="text-3xl font-bold text-violet-600">{stats.drafts}</p>
        <p className="text-sm text-gray-500 mt-1">Entwürfe</p>
        <p className="text-xs text-gray-400">zur Prüfung</p>
      </div>
      
      <div className="text-center p-4 bg-amber-50 rounded-xl">
        <p className="text-3xl font-bold text-amber-600">{stats.escalated}</p>
        <p className="text-sm text-gray-500 mt-1">Eskaliert</p>
        <p className="text-xs text-gray-400">weitergeleitet</p>
      </div>
      
      <div className="text-center p-4 bg-gray-50 rounded-xl">
        <p className="text-3xl font-bold text-gray-900">{stats.returns || 8}</p>
        <p className="text-sm text-gray-500 mt-1">Retouren</p>
        <p className="text-xs text-gray-400">bearbeitet</p>
      </div>
      
      <div className="text-center p-4 bg-gray-50 rounded-xl">
        <p className="text-3xl font-bold text-gray-900">{stats.disputes || 0}</p>
        <p className="text-sm text-gray-500 mt-1">Disputes</p>
        <p className="text-xs text-green-600">✓ keine</p>
      </div>
    </div>
  </div>
);

// Handlungsbedarf Panel (volle Breite, 3 Spalten, anklickbare Cards)
const RisksPanel = ({ risks, onAction }) => (
  <div className="bg-white border border-gray-200 rounded-xl p-5">
    <h3 className="font-semibold text-gray-900 mb-4">Handlungsbedarf</h3>
    
    <div className="grid grid-cols-3 gap-4">
      {risks.map((risk, idx) => (
        <button 
          key={idx}
          onClick={() => onAction(risk)}
          className={`p-4 rounded-xl text-left transition-all duration-200 hover:scale-105 hover:shadow-lg border border-transparent cursor-pointer ${
            risk.status === 'ok' 
              ? 'bg-green-50 hover:bg-green-100 hover:border-green-200' 
              : 'bg-gray-50 hover:bg-white hover:border-violet-200'
          }`}
        >
          <div className="flex items-center gap-3">
            <div className={`w-2 h-2 rounded-full ${
              risk.status === 'ok' ? 'bg-green-500' : 'bg-amber-500'
            }`} />
            <div>
              <p className="text-sm font-medium text-gray-900">{risk.title}</p>
              <p className="text-xs text-gray-500">{risk.description}</p>
            </div>
          </div>
          <p className={`text-sm font-medium mt-2 ${
            risk.status === 'ok' ? 'text-green-600' : 'text-violet-600'
          }`}>
            {risk.status === 'ok' ? '✓ Aktiv' : `${risk.actionLabel} →`}
          </p>
        </button>
      ))}
    </div>
  </div>
);

// Main Component
export default function AgentOverviewTab({ onNavigate }) {
  const setupProgress = 65;
  
  const agentData = {
    name: 'Lisa',
    description: 'Professionell, sachlich, freundlich.',
    stats: { autoSend: 12, confidence: 92 }
  };
  
  const kpiData = {
    autoRate: { value: 91, trend: 3 },
    ticketsTotal: { value: '2.847', trend: 12 }
  };
  
  const todayStats = {
    total: 156,
    autoSend: 142,
    autoSendPercent: 91,
    drafts: 12,
    escalated: 2,
    returns: 8,
    disputes: 0
  };
  
  const lastAction = {
    description: 'Auto-Send an kunde@mail.de',
    time: 'vor 2 Min'
  };
  
  const risks = [
    { title: '2 SOPs ohne Konfidenz', description: 'Mehr Training nötig', status: 'warning', actionLabel: 'Prüfen', target: 'optimierung' },
    { title: 'Lieferverzögerung > 7T', description: 'Keine SOP definiert', status: 'warning', actionLabel: 'Erstellen', target: 'datenbank' },
    { title: 'Eskalations-Regeln', description: 'Kritische Fälle → Mensch', status: 'ok', target: 'regeln' },
  ];
  
  const hasWarnings = risks.some(r => r.status !== 'ok');
  
  return (
    <div className="space-y-6">
      
      <SetupBanner progress={setupProgress} onContinue={() => onNavigate('datenbank')} />
      
      <AgentCard 
        {...agentData}
        onSettings={() => onNavigate('regeln')}
      />
      
      <KpiCards {...kpiData} />
      
      <TodaySummaryPanel stats={todayStats} />
      
      <RisksPanel risks={risks} onAction={(risk) => onNavigate(risk.target || 'datenbank')} />
    </div>
  );
}