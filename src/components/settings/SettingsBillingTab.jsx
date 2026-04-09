import React, { useState } from 'react';
import {
  CreditCard,
  Gift,
  Crown,
  BarChart3,
  Ticket,
  Users,
  Receipt,
  FileText,
  Download,
  Zap,
  Check,
  MousePointerClick,
  UserPlus,
  CheckCircle,
  Coins,
  Wallet,
  Link2,
  Copy,
  Share2,
  HelpCircle,
  Percent,
  Banknote,
} from 'lucide-react';
import { toast } from 'sonner';

// ============ USAGE BAR ============
const UsageBar = ({ label, icon, used, limit, unit = '', color = 'violet' }) => {
  const percentage = Math.min((used / limit) * 100, 100);
  const isHigh = percentage >= 80;
  
  const colors = {
    violet: { bg: 'bg-violet-100', fill: 'bg-violet-500', text: 'text-violet-600' },
    blue: { bg: 'bg-blue-100', fill: 'bg-blue-500', text: 'text-blue-600' },
    amber: { bg: 'bg-amber-100', fill: 'bg-amber-500', text: 'text-amber-600' },
    emerald: { bg: 'bg-emerald-100', fill: 'bg-emerald-500', text: 'text-emerald-600' },
  };
  const c = colors[color];
  
  return (
    <div>
      <div className="flex items-center justify-between mb-2">
        <div className="flex items-center gap-2">
          <div className={`w-6 h-6 rounded-md ${c.bg} ${c.text} flex items-center justify-center`}>
            {icon}
          </div>
          <span className="text-sm font-medium text-gray-700">{label}</span>
        </div>
        <span className={`text-sm font-semibold ${isHigh ? 'text-red-600' : 'text-gray-900'}`}>
          {used}{unit} / {limit}{unit}
        </span>
      </div>
      <div className={`h-2 rounded-full ${c.bg} overflow-hidden`}>
        <div 
          className={`h-full rounded-full transition-all ${isHigh ? 'bg-red-500' : c.fill}`}
          style={{ width: `${percentage}%` }}
        />
      </div>
    </div>
  );
};

// ============ PLAN CARD ============
const PlanCard = ({ plan, isCurrent, onSelect }) => (
  <div className={`relative p-5 rounded-xl border-2 transition-colors ${
    isCurrent 
      ? 'border-violet-500 bg-violet-50' 
      : 'border-gray-200 hover:border-gray-300'
  }`}>
    {plan.popular && (
      <div className="absolute -top-3 left-1/2 -translate-x-1/2 px-3 py-1 bg-violet-600 text-white text-xs font-semibold rounded-full">
        Beliebt
      </div>
    )}
    {isCurrent && (
      <div className="absolute top-3 right-3">
        <Check className="w-5 h-5 text-violet-600" />
      </div>
    )}
    
    <h4 className="text-lg font-bold text-gray-900 mb-1">{plan.name}</h4>
    
    <div className="flex items-baseline gap-1 mb-4">
      {plan.price !== null ? (
        <>
          <span className="text-2xl font-bold text-gray-900">€{plan.price}</span>
          <span className="text-sm text-gray-500">/Monat</span>
        </>
      ) : (
        <span className="text-lg font-semibold text-gray-900">Auf Anfrage</span>
      )}
    </div>
    
    <ul className="space-y-2 mb-5">
      {plan.features.map((feature, i) => (
        <li key={i} className="flex items-start gap-2 text-sm text-gray-600">
          <Check className="w-4 h-4 text-emerald-500 flex-shrink-0 mt-0.5" />
          {feature}
        </li>
      ))}
    </ul>
    
    <button
      onClick={onSelect}
      disabled={isCurrent}
      className={`w-full py-2 rounded-lg text-sm font-medium transition-colors ${
        isCurrent
          ? 'bg-violet-100 text-violet-700 cursor-default'
          : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
      }`}
    >
      {isCurrent ? 'Aktueller Plan' : 'Auswählen'}
    </button>
  </div>
);

// ============ STAT CARD ============
const StatCard = ({ label, value, icon, color = 'violet', trend, action }) => {
  const colors = {
    violet: { bg: 'bg-violet-100', text: 'text-violet-600' },
    blue: { bg: 'bg-blue-100', text: 'text-blue-600' },
    emerald: { bg: 'bg-emerald-100', text: 'text-emerald-600' },
    amber: { bg: 'bg-amber-100', text: 'text-amber-600' },
  };
  const c = colors[color];
  
  return (
    <div className="bg-white rounded-2xl border border-gray-200 p-5">
      <div className="flex items-center justify-between mb-3">
        <div className={`w-10 h-10 rounded-xl ${c.bg} ${c.text} flex items-center justify-center`}>
          {icon}
        </div>
        {trend && (
          <span className="text-xs font-medium text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded">
            {trend}
          </span>
        )}
      </div>
      <p className="text-2xl font-bold text-gray-900">{value}</p>
      <div className="flex items-center justify-between mt-1">
        <p className="text-sm text-gray-500">{label}</p>
        {action}
      </div>
    </div>
  );
};

// ============ ABONNEMENT TAB ============
const AbonnementTab = () => {
  const [currentPlan] = useState('starter');
  const [showAllInvoices, setShowAllInvoices] = useState(false);
  
  const usage = {
    tickets: { used: 23, limit: 50 },
    teamMembers: { used: 2, limit: 3 },
  };
  
  const plans = [
    {
      id: 'free',
      name: 'Free',
      price: 0,
      popular: false,
      features: ['50 Tickets/Monat', '1 Teammitglied', 'E-Mail Support'],
    },
    {
      id: 'starter',
      name: 'Starter',
      price: 29,
      popular: true,
      features: ['500 Tickets/Monat', '5 Teammitglieder', 'KI-Autopilot', 'Priority Support'],
    },
    {
      id: 'pro',
      name: 'Professional',
      price: 79,
      popular: false,
      features: ['Unbegrenzte Tickets', '20 Teammitglieder', 'API Zugang', 'Custom Branding'],
    },
    {
      id: 'enterprise',
      name: 'Enterprise',
      price: null,
      popular: false,
      features: ['Alles aus Pro', 'Unbegrenzte Teammitglieder', 'Dedicated Support', 'SLA'],
    },
  ];

  return (
    <div className="space-y-6 w-full">
      
      {/* Row 1: Aktueller Plan + Usage */}
      <div className="grid grid-cols-2 gap-6 w-full">
        
        {/* Aktueller Plan Card */}
        <div className="bg-gradient-to-br from-violet-600 to-violet-800 rounded-2xl p-5 text-white relative overflow-hidden">
          <div className="absolute top-0 right-0 w-24 h-24 bg-white/10 rounded-full -translate-y-1/2 translate-x-1/2" />
          
          <div className="relative">
            <div className="flex items-center gap-2 mb-3">
              <Crown className="w-4 h-4" />
              <span className="text-xs font-medium text-white/80">Aktueller Plan</span>
            </div>
            
            <h2 className="text-xl font-bold mb-0.5">Starter</h2>
            <div className="flex items-baseline gap-1 mb-3">
              <span className="text-2xl font-bold">€29</span>
              <span className="text-sm text-white/70">/Monat</span>
            </div>
            
            <div className="flex items-center gap-2 mb-3">
              <span className="px-2 py-0.5 bg-white/20 rounded text-xs font-medium">Aktiv</span>
              <span className="text-xs text-white/70">Nächste Abrechnung: 15. Feb 2026</span>
            </div>
            
            <button className="w-full py-2 bg-white text-violet-700 rounded-lg text-sm font-semibold hover:bg-white/90 transition-colors">
              Plan upgraden
            </button>
          </div>
        </div>
        
        {/* Usage Card - Vereinfacht */}
        <div className="bg-white rounded-2xl border border-gray-200 p-6">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-10 h-10 rounded-xl bg-violet-100 flex items-center justify-center">
              <BarChart3 className="w-5 h-5 text-violet-600" />
            </div>
            <div>
              <h3 className="text-base font-bold text-gray-900">Nutzung diesen Monat</h3>
              <p className="text-sm text-gray-500">Abrechnungszeitraum: 1. - 28. Feb</p>
            </div>
          </div>
          
          <div className="space-y-5">
            <UsageBar label="Tickets" icon={<Ticket className="w-4 h-4" />} used={usage.tickets.used} limit={usage.tickets.limit} color="violet" />
            <UsageBar label="Teammitglieder" icon={<Users className="w-4 h-4" />} used={usage.teamMembers.used} limit={usage.teamMembers.limit} color="emerald" />
          </div>
        </div>
      </div>
      
      {/* Row 2: Rechnungen (volle Breite) */}
      <div className="bg-white rounded-2xl border border-gray-200 p-6 w-full">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-blue-100 flex items-center justify-center">
              <Receipt className="w-5 h-5 text-blue-600" />
            </div>
            <h3 className="text-base font-bold text-gray-900">Rechnungen</h3>
          </div>
          <button 
            onClick={() => setShowAllInvoices(!showAllInvoices)}
            className="text-sm text-violet-600 hover:text-violet-700 font-medium"
          >
            {showAllInvoices ? 'Weniger anzeigen ←' : 'Alle anzeigen →'}
          </button>
        </div>
        
        <div className="space-y-3">
          {(showAllInvoices ? [
            { id: 'INV-2026-002', date: '01.02.2026', amount: '€29,00', status: 'bezahlt' },
            { id: 'INV-2026-001', date: '01.01.2026', amount: '€29,00', status: 'bezahlt' },
            { id: 'INV-2025-012', date: '01.12.2025', amount: '€29,00', status: 'bezahlt' },
            { id: 'INV-2025-011', date: '01.11.2025', amount: '€29,00', status: 'bezahlt' },
            { id: 'INV-2025-010', date: '01.10.2025', amount: '€29,00', status: 'bezahlt' },
            { id: 'INV-2025-009', date: '01.09.2025', amount: '€29,00', status: 'bezahlt' },
            { id: 'INV-2025-008', date: '01.08.2025', amount: '€29,00', status: 'bezahlt' },
            { id: 'INV-2025-007', date: '01.07.2025', amount: '€29,00', status: 'bezahlt' },
            { id: 'INV-2025-006', date: '01.06.2025', amount: '€29,00', status: 'bezahlt' },
          ] : [
            { id: 'INV-2026-002', date: '01.02.2026', amount: '€29,00', status: 'bezahlt' },
            { id: 'INV-2026-001', date: '01.01.2026', amount: '€29,00', status: 'bezahlt' },
            { id: 'INV-2025-012', date: '01.12.2025', amount: '€29,00', status: 'bezahlt' },
          ]).map((invoice) => (
            <div key={invoice.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-xl hover:bg-gray-100 transition-colors cursor-pointer">
              <div className="flex items-center gap-3">
                <FileText className="w-4 h-4 text-gray-400" />
                <div>
                  <p className="text-sm font-medium text-gray-900">{invoice.id}</p>
                  <p className="text-xs text-gray-500">{invoice.date}</p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <span className="text-sm font-semibold text-gray-900">{invoice.amount}</span>
                <span className="px-2 py-0.5 bg-emerald-100 text-emerald-700 rounded text-xs font-medium">{invoice.status}</span>
                <Download className="w-4 h-4 text-gray-400" />
              </div>
            </div>
          ))}
        </div>
      </div>
      

    </div>
  );
};

// ============ PARTNER-PROGRAMM TAB ============
const PartnerProgrammTab = () => {
  const [copied, setCopied] = useState(false);
  
  const affiliateLink = 'https://supporthero.app/?ref=MAX2026';
  const referralCode = 'MAX2026';
  
  const stats = {
    klicks: 142,
    registrierungen: 23,
    conversions: 8,
    provision: 89.50,
    auszahlbar: 45.00,
  };
  
  const referrals = [
    { id: 1, email: 'anna@example.com', status: 'aktiv', plan: 'Starter', provision: '€8,70', datum: '28.01.2026' },
    { id: 2, email: 'tom@company.de', status: 'aktiv', plan: 'Pro', provision: '€23,70', datum: '15.01.2026' },
    { id: 3, email: 'lisa@shop.com', status: 'trial', plan: 'Free', provision: '—', datum: '02.02.2026' },
  ];
  
  const handleCopy = () => {
    navigator.clipboard.writeText(affiliateLink);
    setCopied(true);
    toast.success('Link kopiert!');
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="space-y-6 w-full">
      
      {/* Stats Row */}
      <div className="grid grid-cols-5 gap-4 w-full">
        <StatCard label="Klicks" value={stats.klicks} icon={<MousePointerClick className="w-5 h-5" />} color="blue" trend="+12%" />
        <StatCard label="Registrierungen" value={stats.registrierungen} icon={<UserPlus className="w-5 h-5" />} color="violet" trend="+5%" />
        <StatCard label="Conversions" value={stats.conversions} icon={<CheckCircle className="w-5 h-5" />} color="emerald" trend="+2" />
        <StatCard label="Verdiente Provision" value={`€${stats.provision.toFixed(2)}`} icon={<Coins className="w-5 h-5" />} color="amber" />
        <StatCard label="Auszahlbar" value={`€${stats.auszahlbar.toFixed(2)}`} icon={<Wallet className="w-5 h-5" />} color="emerald" />
      </div>
      
      {/* Affiliate Link Card */}
      <div className="bg-gradient-to-r from-violet-600 to-indigo-600 rounded-2xl p-6 text-white relative overflow-hidden">
        <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 rounded-full -translate-y-1/2 translate-x-1/4" />
        <div className="absolute bottom-0 left-1/3 w-32 h-32 bg-white/5 rounded-full translate-y-1/2" />
        
        <div className="relative">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-12 h-12 rounded-xl bg-white/20 flex items-center justify-center">
              <Link2 className="w-6 h-6" />
            </div>
            <div>
              <h3 className="text-lg font-bold">Dein Affiliate-Link</h3>
              <p className="text-sm text-white/70">Teile diesen Link und verdiene 30% Provision</p>
            </div>
          </div>
          
          <div className="flex gap-3 mb-4">
            <div className="flex-1 bg-white/10 backdrop-blur rounded-xl px-4 py-3 flex items-center">
              <span className="text-sm font-mono truncate">{affiliateLink}</span>
            </div>
            <button onClick={handleCopy} className="flex items-center gap-2 px-5 py-3 bg-white text-violet-700 rounded-xl font-semibold hover:bg-white/90 transition-colors">
              {copied ? <><Check className="w-4 h-4" />Kopiert!</> : <><Copy className="w-4 h-4" />Kopieren</>}
            </button>
          </div>
          
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2">
              <span className="text-sm text-white/70">Dein Code:</span>
              <span className="px-3 py-1 bg-white/20 rounded-lg text-sm font-bold">{referralCode}</span>
            </div>
            <div className="h-4 w-px bg-white/20" />
            <button className="text-sm text-white/80 hover:text-white flex items-center gap-1">
              <Share2 className="w-4 h-4" />Teilen
            </button>
          </div>
        </div>
      </div>
      
      {/* Row: So funktioniert's + Referrals */}
      <div className="grid grid-cols-3 gap-6 w-full">
        
        {/* So funktioniert's */}
        <div className="col-span-1 bg-white rounded-2xl border border-gray-200 p-6">
          <div className="flex items-center gap-3 mb-5">
            <div className="w-10 h-10 rounded-xl bg-blue-100 flex items-center justify-center">
              <HelpCircle className="w-5 h-5 text-blue-600" />
            </div>
            <h3 className="text-base font-bold text-gray-900">So funktioniert's</h3>
          </div>
          
          <div className="space-y-4">
            {[
              { step: 1, title: 'Teile deinen Link', desc: 'Sende deinen Affiliate-Link an potenzielle Kunden' },
              { step: 2, title: 'Kunde registriert sich', desc: 'Dein Referral wird automatisch getrackt' },
              { step: 3, title: 'Verdiene Provision', desc: '30% für 12 Monate auf alle Zahlungen' },
              { step: 4, title: 'Auszahlung', desc: 'Ab €50 monatlich auf dein Konto' },
            ].map((item) => (
              <div key={item.step} className="flex gap-3">
                <div className="w-8 h-8 rounded-full bg-violet-100 text-violet-700 flex items-center justify-center text-sm font-bold flex-shrink-0">
                  {item.step}
                </div>
                <div>
                  <p className="text-sm font-semibold text-gray-900">{item.title}</p>
                  <p className="text-xs text-gray-500">{item.desc}</p>
                </div>
              </div>
            ))}
          </div>
          
          <div className="mt-6 p-4 bg-emerald-50 rounded-xl border border-emerald-200">
            <div className="flex items-center gap-2 text-emerald-700 mb-2">
              <Percent className="w-4 h-4" />
              <span className="text-sm font-semibold">30% Provision</span>
            </div>
            <p className="text-xs text-emerald-600">Du erhältst 30% der monatlichen Zahlung deiner Referrals für 12 Monate.</p>
          </div>
        </div>
        
        {/* Referrals Liste */}
        <div className="col-span-2 bg-white rounded-2xl border border-gray-200 p-6">
          <div className="flex items-center justify-between mb-5">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-violet-100 flex items-center justify-center">
                <Users className="w-5 h-5 text-violet-600" />
              </div>
              <div>
                <h3 className="text-base font-bold text-gray-900">Deine Referrals</h3>
                <p className="text-sm text-gray-500">{referrals.length} Personen haben sich über dich registriert</p>
              </div>
            </div>
            <button className="text-sm text-violet-600 hover:text-violet-700 font-medium">Alle anzeigen →</button>
          </div>
          
          <div className="overflow-hidden rounded-xl border border-gray-200">
            <table className="w-full">
              <thead className="bg-gray-50">
                <tr>
                  <th className="text-left text-xs font-semibold text-gray-500 uppercase px-4 py-3">Referral</th>
                  <th className="text-left text-xs font-semibold text-gray-500 uppercase px-4 py-3">Status</th>
                  <th className="text-left text-xs font-semibold text-gray-500 uppercase px-4 py-3">Plan</th>
                  <th className="text-left text-xs font-semibold text-gray-500 uppercase px-4 py-3">Provision</th>
                  <th className="text-left text-xs font-semibold text-gray-500 uppercase px-4 py-3">Datum</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {referrals.map((ref) => (
                  <tr key={ref.id} className="hover:bg-gray-50">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-lg bg-gray-200 flex items-center justify-center text-xs font-semibold text-gray-600">
                          {ref.email.charAt(0).toUpperCase()}
                        </div>
                        <span className="text-sm font-medium text-gray-900">{ref.email}</span>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <span className={`px-2 py-1 rounded text-xs font-medium ${ref.status === 'aktiv' ? 'bg-emerald-100 text-emerald-700' : 'bg-amber-100 text-amber-700'}`}>
                        {ref.status === 'aktiv' ? 'Aktiv' : 'Trial'}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-sm text-gray-600">{ref.plan}</td>
                    <td className="px-4 py-3 text-sm font-semibold text-gray-900">{ref.provision}</td>
                    <td className="px-4 py-3 text-sm text-gray-500">{ref.datum}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
      
      {/* Auszahlungen Card */}
      <div className="bg-white rounded-2xl border border-gray-200 p-6 w-full">
        <div className="flex items-center justify-between mb-5">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-emerald-100 flex items-center justify-center">
              <Banknote className="w-5 h-5 text-emerald-600" />
            </div>
            <div>
              <h3 className="text-base font-bold text-gray-900">Auszahlungen</h3>
              <p className="text-sm text-gray-500">Dein Auszahlungsverlauf</p>
            </div>
          </div>
          <button className="flex items-center gap-2 px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-sm font-medium transition-colors">
            <Wallet className="w-4 h-4" />
            Auszahlung beantragen
          </button>
        </div>
        
        <div className="grid grid-cols-3 gap-4 w-full">
          {[
            { id: 1, datum: '15.01.2026', betrag: '€45,00', status: 'ausgezahlt', konto: '•••• 4242' },
            { id: 2, datum: '15.12.2025', betrag: '€52,30', status: 'ausgezahlt', konto: '•••• 4242' },
            { id: 3, datum: '15.11.2025', betrag: '€38,50', status: 'ausgezahlt', konto: '•••• 4242' },
          ].map((payout) => (
            <div key={payout.id} className="p-4 bg-gray-50 rounded-xl">
              <div className="flex items-center justify-between mb-2">
                <span className="text-lg font-bold text-gray-900">{payout.betrag}</span>
                <span className="px-2 py-0.5 bg-emerald-100 text-emerald-700 rounded text-xs font-medium">{payout.status}</span>
              </div>
              <p className="text-sm text-gray-500">{payout.datum}</p>
              <p className="text-xs text-gray-400">An Konto {payout.konto}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

// ============ MAIN COMPONENT ============
export default function SettingsBillingTab() {
  const [activeTab, setActiveTab] = useState('abonnement');

  return (
    <div className="space-y-6 w-full">
      
      {/* Tabs */}
      <div className="flex items-center gap-1 bg-gray-100 rounded-xl p-1 w-fit">
        {[
          { id: 'abonnement', label: 'Abonnement', icon: CreditCard },
          { id: 'partner', label: 'Partner-Programm', icon: Gift },
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`flex items-center gap-2 px-5 py-2.5 rounded-lg text-sm font-medium transition-colors ${
              activeTab === tab.id
                ? 'bg-white shadow-sm text-gray-900'
                : 'text-gray-500 hover:text-gray-700'
            }`}
          >
            <tab.icon className="w-4 h-4" />
            {tab.label}
          </button>
        ))}
      </div>
      
      {/* Content */}
      {activeTab === 'abonnement' ? <AbonnementTab /> : <PartnerProgrammTab />}
      
    </div>
  );
}