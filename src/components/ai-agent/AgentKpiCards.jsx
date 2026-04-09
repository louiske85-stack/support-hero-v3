import React from "react";
import { Clock, Coins, TrendingUp, TrendingDown, Minus } from "lucide-react";

function TimeSavedCard({ hours = 47, trend = "+12%" }) {
  return (
    <div className="bg-white rounded-xl border border-slate-200 p-6 hover:shadow-lg transition-all">
      <div className="flex items-center gap-3 mb-4">
        <div className="w-12 h-12 rounded-xl bg-green-100 flex items-center justify-center">
          <Clock className="w-6 h-6 text-green-600" />
        </div>
        <div>
          <span className="text-sm text-slate-500">Zeit gespart</span>
          <div className="flex items-baseline gap-2">
            <span className="text-3xl font-bold text-slate-900">{hours}h</span>
            <span className="text-sm text-green-600 font-medium">{trend}</span>
          </div>
        </div>
      </div>
      <p className="text-xs text-slate-500">Gesparte Arbeitszeit durch automatische Antworten diesen Monat</p>
    </div>
  );
}

function MoneySavedCard({ amount = 1420, trend = "+8%" }) {
  return (
    <div className="bg-white rounded-xl border border-slate-200 p-6 hover:shadow-lg transition-all">
      <div className="flex items-center gap-3 mb-4">
        <div className="w-12 h-12 rounded-xl bg-violet-100 flex items-center justify-center">
          <Coins className="w-6 h-6 text-violet-600" />
        </div>
        <div>
          <span className="text-sm text-slate-500">Geld gespart</span>
          <div className="flex items-baseline gap-2">
            <span className="text-3xl font-bold text-slate-900">€{amount.toLocaleString('de-DE')}</span>
            <span className="text-sm text-green-600 font-medium">{trend}</span>
          </div>
        </div>
      </div>
      <p className="text-xs text-slate-500">Eingesparte Personalkosten durch KI-Automatisierung</p>
    </div>
  );
}

export function WeekComparisonCard() {
  return (
    <div className="bg-white rounded-xl border border-slate-200 p-6 hover:shadow-lg transition-all h-full">
      <div className="flex items-center justify-between mb-4">
        <h3 className="font-semibold text-slate-900">Diese Woche</h3>
        <span className="text-sm text-slate-400">vs. letzte Woche</span>
      </div>
      
      <div className="grid grid-cols-2 gap-4">
        {/* E-Mails */}
        <div className="p-4 bg-slate-50 rounded-xl">
          <p className="text-sm text-slate-500 mb-1">E-Mails</p>
          <p className="text-2xl font-bold text-slate-900">156</p>
          <p className="text-sm text-green-600 flex items-center gap-1 mt-1">
            <TrendingUp className="w-3 h-3" /> +23
          </p>
        </div>
        
        {/* Retouren */}
        <div className="p-4 bg-slate-50 rounded-xl">
          <p className="text-sm text-slate-500 mb-1">Retouren</p>
          <p className="text-2xl font-bold text-slate-900">12</p>
          <p className="text-sm text-red-500 flex items-center gap-1 mt-1">
            <TrendingDown className="w-3 h-3" /> -3
          </p>
        </div>
        
        {/* Disputes */}
        <div className="p-4 bg-slate-50 rounded-xl">
          <p className="text-sm text-slate-500 mb-1">Disputes</p>
          <p className="text-2xl font-bold text-slate-900">3</p>
          <p className="text-sm text-slate-400 flex items-center gap-1 mt-1">
            <Minus className="w-3 h-3" /> ±0
          </p>
        </div>
        
        {/* Auto-Rate */}
        <div className="p-4 bg-slate-50 rounded-xl">
          <p className="text-sm text-slate-500 mb-1">Auto-Rate</p>
          <p className="text-2xl font-bold text-slate-900">89%</p>
          <p className="text-sm text-green-600 flex items-center gap-1 mt-1">
            <TrendingUp className="w-3 h-3" /> +5%
          </p>
        </div>
      </div>
    </div>
  );
}

export default function AgentKpiCards({ data = {}, onReviewAction }) {
  const { timeSaved = 47, moneySaved = 1420 } = data;
  
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
      <TimeSavedCard hours={timeSaved} />
      <MoneySavedCard amount={moneySaved} />
    </div>
  );
}