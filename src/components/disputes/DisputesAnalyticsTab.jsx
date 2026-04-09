import React, { useState } from 'react';
import { TrendingUp, TrendingDown } from 'lucide-react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  LineChart,
  Line,
  CartesianGrid,
} from 'recharts';

// ============ MOCK DATA ============
const DAILY_DATA = [
  { date: '01.01', won: 2, lost: 1, open: 3 },
  { date: '08.01', won: 3, lost: 1, open: 4 },
  { date: '15.01', won: 4, lost: 2, open: 5 },
  { date: '22.01', won: 2, lost: 1, open: 6 },
  { date: '29.01', won: 1, lost: 0, open: 5 },
];

const REASONS_DATA = [
  { grund: 'Artikel nicht erhalten', prozent: 35, anzahl: 43 },
  { grund: 'Nicht autorisierte Transaktion', prozent: 25, anzahl: 31 },
  { grund: 'Produkt entspricht nicht Beschreibung', prozent: 20, anzahl: 25 },
  { grund: 'Doppelte Abbuchung', prozent: 12, anzahl: 15 },
  { grund: 'Sonstiges', prozent: 8, anzahl: 10 },
];

const WIN_RATE_BY_REASON = [
  { reason: 'Artikel nicht erhalten', rate: 72 },
  { reason: 'Nicht autorisiert', rate: 45 },
  { reason: 'Nicht wie beschrieben', rate: 68 },
  { reason: 'Doppelte Abbuchung', rate: 89 },
  { reason: 'Sonstiges', rate: 55 },
];

const STATUS_DATA = [
  { name: 'Gewonnen', value: 12, color: '#8B5CF6' },
  { name: 'Offen', value: 8, color: '#C4B5FD' },
  { name: 'Verloren', value: 4, color: '#E5E7EB' },
];

// ============ COMPONENTS ============

const KPICard = ({ label, value, trend, trendUp }) => (
  <div className="bg-white rounded-2xl border border-gray-200 p-5">
    <p className="text-sm text-gray-500 mb-1">{label}</p>
    <div className="flex items-end justify-between">
      <span className="text-2xl font-bold text-gray-900">{value}</span>
      {trend && (
        <span className={`flex items-center gap-1 text-xs font-medium ${trendUp ? 'text-emerald-600' : 'text-red-500'}`}>
          {trendUp ? <TrendingUp className="w-3 h-3" /> : <TrendingDown className="w-3 h-3" />}
          {trend}
        </span>
      )}
    </div>
  </div>
);

const GrundZeile = ({ grund, prozent, anzahl }) => (
  <div className="flex items-center gap-4">
    <div className="flex-1">
      <div className="flex items-center justify-between mb-1">
        <span className="text-sm text-gray-700">{grund}</span>
        <span className="text-sm font-medium text-gray-900">{anzahl}</span>
      </div>
      <div className="w-full h-2 bg-gray-100 rounded-full overflow-hidden">
        <div 
          className="h-full bg-violet-500 rounded-full transition-all" 
          style={{ width: `${prozent}%` }} 
        />
      </div>
    </div>
    <span className="text-sm text-gray-500 w-12 text-right">{prozent}%</span>
  </div>
);

const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload) return null;
  return (
    <div className="bg-white border border-gray-200 rounded-xl p-3 shadow-lg">
      <p className="text-sm font-medium text-gray-900 mb-2">{label}</p>
      {payload.map((entry, i) => (
        <div key={i} className="flex items-center gap-2 text-sm">
          <div className="w-2 h-2 rounded" style={{ backgroundColor: entry.color || entry.fill }} />
          <span className="text-gray-600">{entry.name}:</span>
          <span className="font-medium text-gray-900">{entry.value}</span>
        </div>
      ))}
    </div>
  );
};

export default function DisputesAnalyticsTab() {
  const [timeRange, setTimeRange] = useState('30T');

  return (
    <div className="space-y-6">
      
      {/* KPI Cards */}
      <div className="grid grid-cols-4 gap-4">
        <KPICard label="Gesamt Disputes" value="124" trend="+12%" trendUp={false} />
        <KPICard label="Gewinnrate" value="68%" trend="+5%" trendUp={true} />
        <KPICard label="Ø Bearbeitungszeit" value="4.2 Tage" />
        <KPICard label="Wiedergewonnener Umsatz" value="8.450 €" trend="+18%" trendUp={true} />
      </div>
      
      {/* Charts Row */}
      <div className="grid grid-cols-2 gap-6">
        
        {/* Disputes über Zeit */}
        <div className="bg-white rounded-2xl border border-gray-200 p-6">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-sm font-bold text-gray-900">Disputes über Zeit</h3>
            <div className="flex items-center gap-1 p-1 bg-gray-100 rounded-lg">
              {['7T', '14T', '30T'].map((r) => (
                <button 
                  key={r} 
                  onClick={() => setTimeRange(r)} 
                  className={`px-3 py-1 rounded-md text-xs font-medium transition-all ${timeRange === r ? 'bg-white text-gray-900 shadow-sm' : 'text-gray-500'}`}
                >
                  {r}
                </button>
              ))}
            </div>
          </div>
          <div className="h-56">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={DAILY_DATA}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f3f4f6" />
                <XAxis dataKey="date" axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#9CA3AF' }} />
                <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#9CA3AF' }} />
                <Tooltip content={<CustomTooltip />} />
                <Line type="monotone" dataKey="won" name="Gewonnen" stroke="#8B5CF6" strokeWidth={2} dot={{ fill: '#8B5CF6', r: 4 }} />
                <Line type="monotone" dataKey="lost" name="Verloren" stroke="#E5E7EB" strokeWidth={2} dot={{ fill: '#E5E7EB', r: 4 }} />
                <Line type="monotone" dataKey="open" name="Offen" stroke="#C4B5FD" strokeWidth={2} dot={{ fill: '#C4B5FD', r: 4 }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
          <div className="flex items-center gap-6 mt-4 pt-4 border-t border-gray-100">
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 rounded-full bg-violet-500" />
              <span className="text-xs text-gray-600">Gewonnen</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 rounded-full bg-gray-300" />
              <span className="text-xs text-gray-600">Verloren</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 rounded-full bg-violet-300" />
              <span className="text-xs text-gray-600">Offen</span>
            </div>
          </div>
        </div>
        
        {/* Status-Verteilung */}
        <div className="bg-white rounded-2xl border border-gray-200 p-6">
          <h3 className="text-sm font-bold text-gray-900 mb-6">Status-Verteilung</h3>
          <div className="flex items-center gap-8">
            <div className="relative w-40 h-40">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie 
                    data={STATUS_DATA} 
                    cx="50%" 
                    cy="50%" 
                    innerRadius={50} 
                    outerRadius={70} 
                    paddingAngle={2} 
                    dataKey="value"
                  >
                    {STATUS_DATA.map((entry, i) => (
                      <Cell key={i} fill={entry.color} />
                    ))}
                  </Pie>
                </PieChart>
              </ResponsiveContainer>
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <span className="text-2xl font-bold text-gray-900">24</span>
                <span className="text-xs text-gray-500">Gesamt</span>
              </div>
            </div>
            <div className="space-y-4">
              {STATUS_DATA.map((item) => (
                <div key={item.name} className="flex items-center gap-3">
                  <div className="w-3 h-3 rounded-full" style={{ backgroundColor: item.color }} />
                  <span className="text-sm text-gray-600 w-20">{item.name}</span>
                  <span className="text-sm font-semibold text-gray-900">{item.value}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
        
      </div>
      
      {/* Dispute-Gründe */}
      <div className="bg-white rounded-2xl border border-gray-200 p-6">
        <h3 className="text-sm font-bold text-gray-900 mb-6">Häufigste Dispute-Gründe</h3>
        <div className="space-y-4">
          {REASONS_DATA.map((item) => (
            <GrundZeile key={item.grund} grund={item.grund} prozent={item.prozent} anzahl={item.anzahl} />
          ))}
        </div>
      </div>
      
      {/* Gewinnrate nach Grund */}
      <div className="bg-white rounded-2xl border border-gray-200 p-6">
        <h3 className="text-sm font-bold text-gray-900 mb-6">Gewinnrate nach Dispute-Grund</h3>
        <div className="h-64">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={WIN_RATE_BY_REASON} layout="vertical">
              <CartesianGrid strokeDasharray="3 3" stroke="#f3f4f6" horizontal={true} vertical={false} />
              <XAxis type="number" domain={[0, 100]} axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#9CA3AF' }} tickFormatter={(v) => `${v}%`} />
              <YAxis type="category" dataKey="reason" axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#374151' }} width={150} />
              <Tooltip content={<CustomTooltip />} formatter={(value) => [`${value}%`, 'Gewinnrate']} />
              <Bar dataKey="rate" name="Gewinnrate" fill="#8B5CF6" radius={[0, 4, 4, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
      
    </div>
  );
}