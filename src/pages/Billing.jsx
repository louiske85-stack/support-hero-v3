import React, { useState } from 'react';
import {
  CreditCard,
  FileText,
  Download,
  Zap,
  Gift,
  XCircle,
  ChevronDown,
  Check,
  X,
} from 'lucide-react';

// Plans Comparison Kompakt
const PlansComparisonCompact = ({ onSelect, currentPlan }) => {
  const [expanded, setExpanded] = useState(false);
  
  const plans = [
    { 
      name: 'Free', 
      preis: 0, 
      features: ['50 Tickets/Monat', '1 Teammitglied', 'E-Mail Support'],
      popular: false,
    },
    { 
      name: 'Starter', 
      preis: 29, 
      features: ['500 Tickets/Monat', '5 Teammitglieder', 'KI-Autopilot', 'Priority Support'],
      popular: true,
    },
    { 
      name: 'Professional', 
      preis: 79, 
      features: ['Unbegrenzte Tickets', '20 Teammitglieder', 'API Zugang', 'Custom Branding'],
      popular: false,
    },
    { 
      name: 'Enterprise', 
      preis: null, 
      features: ['Alles aus Pro', 'Unbegrenzte Teammitglieder', 'Dedicated Support', 'SLA'],
      popular: false,
    },
  ];
  
  return (
    <div className="bg-white rounded-xl border border-gray-200">
      <button 
        onClick={() => setExpanded(!expanded)}
        className="w-full flex items-center justify-between px-4 py-3 hover:bg-gray-50"
      >
        <div className="flex items-center gap-3">
          <Zap className="w-4 h-4 text-violet-600" />
          <span className="text-sm font-semibold text-gray-900">Pläne vergleichen</span>
        </div>
        <ChevronDown className={`w-4 h-4 text-gray-400 transition-transform ${expanded ? 'rotate-180' : ''}`} />
      </button>
      
      {expanded && (
        <div className="px-4 pb-4 border-t border-gray-100 pt-4">
          <div className="grid grid-cols-4 gap-3">
            {plans.map((plan) => (
              <div 
                key={plan.name}
                className={`relative p-4 rounded-xl border-2 ${
                  currentPlan === plan.name 
                    ? 'border-violet-500 bg-violet-50' 
                    : 'border-gray-200 hover:border-gray-300'
                }`}
              >
                {plan.popular && (
                  <span className="absolute -top-2.5 left-1/2 -translate-x-1/2 px-2 py-0.5 bg-violet-600 text-white text-xs font-medium rounded">
                    Beliebt
                  </span>
                )}
                
                <p className="text-sm font-semibold text-gray-900">{plan.name}</p>
                <div className="flex items-baseline gap-0.5 mt-1 mb-3">
                  {plan.preis !== null ? (
                    <>
                      <span className="text-xl font-bold text-gray-900">€{plan.preis}</span>
                      <span className="text-xs text-gray-500">/Monat</span>
                    </>
                  ) : (
                    <span className="text-sm font-medium text-gray-600">Auf Anfrage</span>
                  )}
                </div>
                
                <ul className="space-y-1.5 mb-4">
                  {plan.features.slice(0, 3).map((f, i) => (
                    <li key={i} className="flex items-center gap-1.5 text-xs text-gray-600">
                      <Check className="w-3 h-3 text-emerald-500 flex-shrink-0" />
                      {f}
                    </li>
                  ))}
                  {plan.features.length > 3 && (
                    <li className="text-xs text-gray-400">+{plan.features.length - 3} mehr</li>
                  )}
                </ul>
                
                <button 
                  onClick={onSelect}
                  disabled={currentPlan === plan.name}
                  className={`w-full py-2 rounded-lg text-xs font-medium transition-colors ${
                    currentPlan === plan.name
                      ? 'bg-violet-100 text-violet-700 cursor-default'
                      : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                  }`}
                >
                  {currentPlan === plan.name ? 'Aktueller Plan' : 'Auswählen'}
                </button>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

// Plan Modal
const PlanModal = ({ onClose, currentPlan }) => {
  const [selectedPlan, setSelectedPlan] = useState(null);
  const [billingCycle, setBillingCycle] = useState('monthly');
  
  const plans = [
    { name: 'Free', monthly: 0, yearly: 0 },
    { name: 'Starter', monthly: 29, yearly: 290 },
    { name: 'Professional', monthly: 79, yearly: 790 },
    { name: 'Enterprise', monthly: null, yearly: null },
  ];
  
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      <div className="absolute inset-0 bg-black/50" onClick={onClose} />
      
      <div className="relative bg-white rounded-2xl shadow-xl w-full max-w-lg mx-4">
        <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100">
          <h2 className="text-base font-semibold text-gray-900">Plan ändern</h2>
          <button onClick={onClose} className="p-1.5 hover:bg-gray-100 rounded-lg">
            <X className="w-5 h-5 text-gray-500" />
          </button>
        </div>
        
        <div className="px-5 py-4 border-b border-gray-100">
          <div className="flex items-center justify-center gap-3">
            <button
              onClick={() => setBillingCycle('monthly')}
              className={`px-4 py-2 rounded-lg text-sm font-medium ${
                billingCycle === 'monthly' ? 'bg-violet-100 text-violet-700' : 'text-gray-600'
              }`}
            >
              Monatlich
            </button>
            <button
              onClick={() => setBillingCycle('yearly')}
              className={`px-4 py-2 rounded-lg text-sm font-medium ${
                billingCycle === 'yearly' ? 'bg-violet-100 text-violet-700' : 'text-gray-600'
              }`}
            >
              Jährlich <span className="text-emerald-600 text-xs">-17%</span>
            </button>
          </div>
        </div>
        
        <div className="p-5 space-y-3">
          {plans.map((plan) => {
            const preis = billingCycle === 'monthly' ? plan.monthly : plan.yearly;
            const isSelected = selectedPlan === plan.name;
            const isCurrent = currentPlan === plan.name;
            
            return (
              <button
                key={plan.name}
                onClick={() => !isCurrent && setSelectedPlan(plan.name)}
                disabled={isCurrent}
                className={`w-full flex items-center justify-between p-4 rounded-xl border-2 text-left transition-colors ${
                  isSelected 
                    ? 'border-violet-500 bg-violet-50' 
                    : isCurrent
                      ? 'border-gray-200 bg-gray-50 opacity-60'
                      : 'border-gray-200 hover:border-gray-300'
                }`}
              >
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-semibold text-gray-900">{plan.name}</span>
                    {isCurrent && (
                      <span className="px-1.5 py-0.5 bg-gray-200 text-gray-600 rounded text-xs">
                        Aktuell
                      </span>
                    )}
                  </div>
                </div>
                <div className="text-right">
                  {preis !== null ? (
                    <span className="text-lg font-bold text-gray-900">
                      €{preis}{billingCycle === 'yearly' ? '/Jahr' : '/Monat'}
                    </span>
                  ) : (
                    <span className="text-sm text-gray-600">Kontakt</span>
                  )}
                </div>
              </button>
            );
          })}
        </div>
        
        <div className="px-5 py-4 border-t border-gray-100 flex gap-3">
          <button
            onClick={onClose}
            className="flex-1 px-4 py-2.5 border border-gray-200 rounded-lg text-sm font-medium text-gray-700 hover:bg-gray-50"
          >
            Abbrechen
          </button>
          <button
            disabled={!selectedPlan}
            className="flex-1 px-4 py-2.5 bg-violet-600 hover:bg-violet-700 disabled:opacity-50 text-white rounded-lg text-sm font-medium"
          >
            {selectedPlan ? `Zu ${selectedPlan} wechseln` : 'Plan auswählen'}
          </button>
        </div>
      </div>
    </div>
  );
};

// Haupt-Komponente
export default function BillingPage() {
  const [showPlanModal, setShowPlanModal] = useState(false);
  
  const currentPlan = {
    name: 'Starter',
    preis: 29,
    naechsteAbrechnung: '15. Feb 2026',
    status: 'aktiv',
  };
  
  const usage = {
    tickets: { used: 23, limit: 50 },
    team: { used: 2, limit: 3 },
    zeitraum: '1. - 28. Feb',
  };
  
  const rechnungen = [
    { id: 'INV-2026-002', datum: '01.02.2026', betrag: 29.00, status: 'bezahlt' },
    { id: 'INV-2026-001', datum: '01.01.2026', betrag: 29.00, status: 'bezahlt' },
    { id: 'INV-2025-012', datum: '01.12.2025', betrag: 29.00, status: 'bezahlt' },
  ];

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white border-b border-gray-200 px-6 py-4">
        <div className="max-w-5xl mx-auto flex items-center justify-between">
          <div>
            <h1 className="text-lg font-bold text-gray-900">Abrechnung</h1>
            <p className="text-sm text-gray-500">Verwalte dein Abonnement und Rechnungen</p>
          </div>
          <button className="flex items-center gap-2 px-4 py-2 bg-violet-600 hover:bg-violet-700 text-white rounded-lg text-sm font-medium">
            <CreditCard className="w-4 h-4" />
            Zahlungsmethode
          </button>
        </div>
      </div>
      
      {/* Content */}
      <div className="max-w-5xl mx-auto px-6 py-5 space-y-5">
        
        {/* Row 1: Nutzung */}
        <div className="grid grid-cols-5 gap-4">
          {/* Nutzung */}
          <div className="col-span-3 bg-white rounded-xl border border-gray-200 p-5">
            <div className="flex items-center justify-between mb-4">
              <p className="text-sm font-semibold text-gray-900">Nutzung</p>
              <span className="text-xs text-gray-500">{usage.zeitraum}</span>
            </div>
            
            <div className="space-y-4">
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <span className="text-sm text-gray-600">Tickets</span>
                  <span className="text-sm font-semibold text-gray-900">
                    {usage.tickets.used} / {usage.tickets.limit}
                  </span>
                </div>
                <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
                  <div 
                    className="h-full bg-violet-500 rounded-full"
                    style={{ width: `${(usage.tickets.used / usage.tickets.limit) * 100}%` }}
                  />
                </div>
              </div>
              
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <span className="text-sm text-gray-600">Teammitglieder</span>
                  <span className="text-sm font-semibold text-gray-900">
                    {usage.team.used} / {usage.team.limit}
                  </span>
                </div>
                <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
                  <div 
                    className="h-full bg-emerald-500 rounded-full"
                    style={{ width: `${(usage.team.used / usage.team.limit) * 100}%` }}
                  />
                </div>
              </div>
            </div>
          </div>
          
          {/* Quick Actions */}
          <div className="col-span-2 space-y-3">
            <div className="bg-gradient-to-r from-amber-50 to-orange-50 border border-amber-200 rounded-xl p-4">
              <div className="flex items-start gap-3">
                <Zap className="w-5 h-5 text-amber-600 flex-shrink-0 mt-0.5" />
                <div>
                  <p className="text-sm font-semibold text-gray-900">Mehr Tickets benötigt?</p>
                  <p className="text-xs text-gray-600 mt-0.5">
                    Upgrade auf Professional für unbegrenzte Tickets.
                  </p>
                  <button className="text-xs text-amber-700 font-medium mt-2 hover:underline">
                    Pläne vergleichen →
                  </button>
                </div>
              </div>
            </div>
            
            <div className="bg-white border border-gray-200 rounded-xl p-4">
              <div className="flex items-start gap-3">
                <Gift className="w-5 h-5 text-violet-600 flex-shrink-0 mt-0.5" />
                <div>
                  <p className="text-sm font-semibold text-gray-900">Freunde einladen</p>
                  <p className="text-xs text-gray-600 mt-0.5">
                    Erhalte 1 Monat gratis für jede Empfehlung.
                  </p>
                  <button className="text-xs text-violet-600 font-medium mt-2 hover:underline">
                    Link kopieren →
                  </button>
                </div>
              </div>
            </div>
            
            <button className="w-full text-left px-4 py-3 bg-white border border-gray-200 rounded-xl hover:bg-gray-50">
              <div className="flex items-center gap-3">
                <XCircle className="w-4 h-4 text-gray-400" />
                <span className="text-sm text-gray-600">Abonnement kündigen</span>
              </div>
            </button>
          </div>
        </div>
        
        {/* Row 2: Pläne */}
        <PlansComparisonCompact onSelect={() => setShowPlanModal(true)} currentPlan={currentPlan.name} />
      </div>
      
      {/* Plan Modal */}
      {showPlanModal && (
        <PlanModal onClose={() => setShowPlanModal(false)} currentPlan={currentPlan.name} />
      )}
    </div>
  );
}