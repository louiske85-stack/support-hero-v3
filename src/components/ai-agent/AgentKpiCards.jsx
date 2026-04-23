import React from "react";
import { Clock, Coins, TrendingUp, TrendingDown, Minus } from "lucide-react";

function EmptyValue() {
  return <span className="text-3xl font-bold text-slate-300">—</span>;
}

function TimeSavedCard({ hours, trend }) {
  const hasData = typeof hours === 'number';
  return (
    <div className="bg-white rounded-xl border border-slate-200 p-6 hover:shadow-lg transition-all">
      <div className="flex items-center gap-3 mb-4">
        <div className="w-12 h-12 rounded-xl bg-green-100 flex items-center justify-center">
          <Clock className="w-6 h-6 text-green-600" />
        </div>
        <div>
          <span className="text-sm text-slate-500">Zeit gespart</span>
          <div className="flex items-baseline gap-2">
            {hasData
              ? <span className="text-3xl font-bold text-slate-900">{hours}h</span>
              : <EmptyValue />}
            {trend && hasData && <span className="text-sm text-green-600 font-medium">{trend}</span>}
          </div>
        </div>
      </div>
      <p className="text-xs text-slate-500">
        {hasData
          ? 'Gesparte Arbeitszeit durch automatische Antworten diesen Monat'
          : 'Noch keine Daten. Erste automatisierte Antworten werden hier gezählt.'}
      </p>
    </div>
  );
}

function MoneySavedCard({ amount, trend }) {
  const hasData = typeof amount === 'number';
  return (
    <div className="bg-white rounded-xl border border-slate-200 p-6 hover:shadow-lg transition-all">
      <div className="flex items-center gap-3 mb-4">
        <div className="w-12 h-12 rounded-xl bg-violet-100 flex items-center justify-center">
          <Coins className="w-6 h-6 text-violet-600" />
        </div>
        <div>
          <span className="text-sm text-slate-500">Geld gespart</span>
          <div className="flex items-baseline gap-2">
            {hasData
              ? <span className="text-3xl font-bold text-slate-900">€{amount.toLocaleString('de-DE')}</span>
              : <EmptyValue />}
            {trend && hasData && <span className="text-sm text-green-600 font-medium">{trend}</span>}
          </div>
        </div>
      </div>
      <p className="text-xs text-slate-500">
        {hasData
          ? 'Eingesparte Personalkosten durch KI-Automatisierung'
          : 'Noch keine Daten verfügbar.'}
      </p>
    </div>
  );
}

function CompareTile({ label, value, delta, icon: Icon, tone }) {
  const toneCls = tone === 'down' ? 'text-red-500' : tone === 'up' ? 'text-green-600' : 'text-slate-400';
  return (
    <div className="p-4 bg-slate-50 rounded-xl">
      <p className="text-sm text-slate-500 mb-1">{label}</p>
      <p className="text-2xl font-bold text-slate-900">{value ?? '—'}</p>
      {delta != null && (
        <p className={`text-sm ${toneCls} flex items-center gap-1 mt-1`}>
          <Icon className="w-3 h-3" /> {delta}
        </p>
      )}
    </div>
  );
}

export function WeekComparisonCard({ data }) {
  const d = data || {};
  return (
    <div className="bg-white rounded-xl border border-slate-200 p-6 hover:shadow-lg transition-all h-full">
      <div className="flex items-center justify-between mb-4">
        <h3 className="font-semibold text-slate-900">Diese Woche</h3>
        <span className="text-sm text-slate-400">vs. letzte Woche</span>
      </div>
      <div className="grid grid-cols-2 gap-4">
        <CompareTile label="E-Mails"   value={d.emails} delta={d.emailsDelta}   icon={TrendingUp} tone="up" />
        <CompareTile label="Retouren"  value={d.returns} delta={d.returnsDelta} icon={TrendingDown} tone="down" />
        <CompareTile label="Disputes"  value={d.disputes} delta={d.disputesDelta} icon={Minus} tone="neutral" />
        <CompareTile label="Auto-Rate" value={d.autoRate != null ? `${d.autoRate}%` : null} delta={d.autoRateDelta} icon={TrendingUp} tone="up" />
      </div>
      {!data && (
        <div className="mt-4 text-xs text-slate-400 text-center">
          Noch keine Vergleichsdaten — Kennzahlen erscheinen nach einer vollen Woche.
        </div>
      )}
    </div>
  );
}

export default function AgentKpiCards({ data }) {
  const { timeSaved, moneySaved, timeSavedTrend, moneySavedTrend } = data || {};
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
      <TimeSavedCard hours={timeSaved} trend={timeSavedTrend} />
      <MoneySavedCard amount={moneySaved} trend={moneySavedTrend} />
    </div>
  );
}
