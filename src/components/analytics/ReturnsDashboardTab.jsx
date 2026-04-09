import React from 'react';
import { RotateCcw, Euro, CheckCircle, Clock, AlertTriangle } from 'lucide-react';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from 'recharts';
import ReturnsStatCard from './ReturnsStatCard';

const GRUENDE_DATA = [
  { name: 'Größe/Passform', value: 38, color: '#8B5CF6' },
  { name: 'Qualität/Defekt', value: 24, color: '#EF4444' },
  { name: 'Erwartung', value: 18, color: '#F59E0B' },
  { name: 'Versandfehler', value: 12, color: '#3B82F6' },
  { name: 'Sonstiges', value: 8, color: '#6B7280' },
];

const ActionItem = ({ title, problem, action, priority }) => (
  <div className="bg-white rounded-xl p-4 border border-amber-100">
    <div className="flex items-center gap-2 mb-2">
      <span className={`w-2 h-2 rounded-full ${priority === 'hoch' ? 'bg-red-500' : 'bg-amber-500'}`} />
      <span className="text-sm font-semibold text-gray-900">{title}</span>
    </div>
    <p className="text-xs text-gray-600 mb-2">{problem}</p>
    <p className="text-xs text-violet-600 font-medium">→ {action}</p>
  </div>
);

const CustomTooltip = ({ active, payload }) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="bg-white border border-gray-200 rounded-lg p-2 shadow-lg">
      <p className="text-sm font-medium">{payload[0].name}: {payload[0].value}%</p>
    </div>
  );
};

export default function ReturnsDashboardTab({ stats, produktAnalyse }) {
  return (
    <div className="space-y-6">
      {/* Stats Row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <ReturnsStatCard label="Retouren" value={stats.retouren} icon={RotateCcw} color="violet" />
        <ReturnsStatCard label="Volumen" value={`${stats.volumen.toFixed(2)} €`} icon={Euro} color="blue" />
        <ReturnsStatCard label="Genehmigt" value={`${stats.genehmigt}%`} icon={CheckCircle} color="emerald" />
        <ReturnsStatCard label="Ø Bearbeitung" value={`${stats.bearbeitungszeit} Tage`} icon={Clock} color="amber" />
      </div>

      {/* Row 2: Gründe + Top Produkte */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Rückgabegründe Chart */}
        <div className="bg-white rounded-2xl border border-gray-200 p-6">
          <h3 className="text-base font-bold text-gray-900 mb-4">Rückgabegründe</h3>
          <div className="flex items-center gap-6">
            <div className="w-40 h-40">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={GRUENDE_DATA}
                    cx="50%"
                    cy="50%"
                    innerRadius={40}
                    outerRadius={60}
                    paddingAngle={2}
                    dataKey="value"
                  >
                    {GRUENDE_DATA.map((entry, index) => (
                      <Cell key={index} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip content={<CustomTooltip />} />
                </PieChart>
              </ResponsiveContainer>
            </div>
            <div className="flex-1 space-y-2">
              {GRUENDE_DATA.map((item) => (
                <div key={item.name} className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className="w-3 h-3 rounded-full" style={{ backgroundColor: item.color }} />
                    <span className="text-sm text-gray-600">{item.name}</span>
                  </div>
                  <span className="text-sm font-medium text-gray-900">{item.value}%</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Top Retour-Produkte */}
        <div className="bg-white rounded-2xl border border-gray-200 p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-base font-bold text-gray-900">Höchste Retourenquote</h3>
            <span className="text-xs text-gray-500">Letzte 30 Tage</span>
          </div>
          <div className="space-y-3">
            {produktAnalyse.slice(0, 5).map((p, i) => (
              <div key={p.sku} className="flex items-center gap-3">
                <span className="w-6 h-6 rounded-full bg-gray-100 flex items-center justify-center text-xs font-medium text-gray-600">
                  {i + 1}
                </span>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-gray-900 truncate">{p.name}</p>
                  <p className="text-xs text-gray-500">{p.hauptgruende[0]?.grund}</p>
                </div>
                <div className="text-right">
                  <p className={`text-sm font-bold ${p.retourenQuote > 15 ? 'text-red-600' : p.retourenQuote > 10 ? 'text-amber-600' : 'text-gray-900'}`}>
                    {p.retourenQuote}%
                  </p>
                  <p className="text-xs text-gray-500">{p.retourniert} von {p.verkauft}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Row 3: Handlungsbedarf */}
      <div className="bg-gradient-to-r from-amber-50 to-orange-50 rounded-2xl border border-amber-200 p-6">
        <div className="flex items-start gap-4">
          <div className="w-12 h-12 rounded-xl bg-amber-100 flex items-center justify-center flex-shrink-0">
            <AlertTriangle className="w-6 h-6 text-amber-600" />
          </div>
          <div className="flex-1">
            <h3 className="text-base font-bold text-gray-900 mb-4">Sofortiger Handlungsbedarf</h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <ActionItem
                title="Basic T-Shirt XL"
                problem="56% retournieren wegen Größe"
                action="Größentabelle korrigieren"
                priority="hoch"
              />
              <ActionItem
                title="Winterjacke Navy"
                problem="42% Defekte (Reißverschluss)"
                action="Lieferanten-Charge prüfen"
                priority="hoch"
              />
              <ActionItem
                title="Sneaker Classic"
                problem="Steigende Retourenquote (+5%)"
                action="Kundenfeedback analysieren"
                priority="mittel"
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}