import React, { useState, useEffect } from 'react';
import { Mail, Clock, TrendingUp, Download, BarChart3, Table, Calendar } from 'lucide-react';
import RetourenSheetTab from '@/components/analytics/RetourenSheetTab';
import {
  AreaChart,
  Area,
  LineChart,
  Line,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';

// Mock Data
const VOLUME_DATA = [
  { date: '1. Jan', autoSend: 18, draft: 2, manual: 1 },
  { date: '5. Jan', autoSend: 22, draft: 3, manual: 0 },
  { date: '8. Jan', autoSend: 15, draft: 1, manual: 1 },
  { date: '12. Jan', autoSend: 28, draft: 2, manual: 0 },
  { date: '15. Jan', autoSend: 32, draft: 4, manual: 2 },
  { date: '19. Jan', autoSend: 25, draft: 1, manual: 1 },
  { date: '22. Jan', autoSend: 30, draft: 2, manual: 0 },
  { date: '26. Jan', autoSend: 27, draft: 3, manual: 1 },
  { date: '29. Jan', autoSend: 22, draft: 2, manual: 1 },
];

const ACTION_DATA = [
  { name: 'Auto-Send', value: 139, percent: 89 },
  { name: 'Entwurf', value: 12, percent: 8 },
  { name: 'Manuell', value: 5, percent: 3 },
];

const TOP_SOPS = [
  { name: 'Bestellstatus-Anfrage', count: 45, percent: 100, confidence: 96 },
  { name: 'Rückgabe-Standard', count: 32, percent: 71, confidence: 94 },
  { name: 'Versandinfo', count: 28, percent: 62, confidence: 92 },
  { name: 'Produktfrage', count: 18, percent: 40, confidence: 89 },
  { name: 'Stornierung', count: 12, percent: 27, confidence: 91 },
];

const RESPONSE_TIME_DATA = [
  { date: '1. Jan', avg: 8.2 },
  { date: '8. Jan', avg: 7.8 },
  { date: '15. Jan', avg: 7.5 },
  { date: '22. Jan', avg: 7.1 },
  { date: '29. Jan', avg: 7.2 },
];

const DONUT_COLORS = ['#8B5CF6', '#10B981', '#6B7280'];

// Components
const MetricCard = ({ label, value, subtext, trend, trendPositive, dotColor }) => (
  <div className="bg-white rounded-xl border border-gray-200 p-5">
    <div className="flex items-center gap-2 mb-2">
      <div className={`w-2 h-2 rounded-full ${dotColor}`} />
      <span className="text-sm text-gray-500">{label}</span>
    </div>
    <p className="text-2xl font-bold text-gray-900">{value}</p>
    {trend && (
      <p className={`text-xs mt-1 ${trendPositive ? 'text-green-600' : 'text-gray-500'}`}>
        {trend} vs. Vorwoche
      </p>
    )}
    {subtext && !trend && (
      <p className="text-xs text-gray-400 mt-1">{subtext}</p>
    )}
  </div>
);

const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload) return null;
  return (
    <div className="bg-white border border-gray-200 rounded-lg p-3 shadow-lg">
      <p className="text-sm font-medium text-gray-900 mb-2">{label}</p>
      {payload.map((entry, i) => (
        <div key={i} className="flex items-center gap-2 text-sm">
          <div className="w-2 h-2 rounded-full" style={{ backgroundColor: entry.stroke || entry.fill }} />
          <span className="text-gray-600">{entry.name || entry.dataKey}:</span>
          <span className="font-medium text-gray-900">{entry.value}</span>
        </div>
      ))}
    </div>
  );
};

// Zeitraum Filter Component
const ZeitraumFilter = ({ zeitraum, setZeitraum }) => {
  const options = [
    { id: 'heute', label: 'Heute' },
    { id: 'gestern', label: 'Gestern' },
    { id: 'letzte_7_tage', label: 'Letzte 7 Tage' },
    { id: 'letzte_30_tage', label: 'Letzte 30 Tage' },
    { id: 'dieser_monat', label: 'Dieser Monat' },
    { id: 'letzter_monat', label: 'Letzter Monat' },
    { id: 'dieses_jahr', label: 'Dieses Jahr' },
    { id: 'custom', label: 'Benutzerdefiniert' },
  ];

  return (
    <div className="bg-white rounded-xl border border-gray-200 p-4 mb-6">
      <div className="flex items-center gap-2 flex-wrap">
        {options.map((option) => (
          <button
            key={option.id}
            onClick={() => setZeitraum(option.id)}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
              zeitraum === option.id
                ? 'bg-violet-600 text-white'
                : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
            }`}
          >
            <Calendar className="w-4 h-4" />
            {option.label}
          </button>
        ))}
      </div>
    </div>
  );
};

export default function AnalyticsPage() {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [zeitraum, setZeitraum] = useState('dieser_monat');
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => setIsVisible(true), 100);
    return () => clearTimeout(timer);
  }, []);

  const handleExport = () => {
    const data = {
      emailsProcessed: 156,
      timeSaved: '12.5h',
      autoSendRate: '89%',
      avgConfidence: '94%',
    };
    const csv = Object.entries(data).map(([k, v]) => `${k},${v}`).join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'analytics-export.csv';
    a.click();
  };

  return (
    <div className="min-h-screen bg-white">
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">
            {activeTab === 'dashboard' ? 'Analytics' : 'Retouren-Sheet'}
          </h1>
          <p className="text-sm text-slate-500">
            {activeTab === 'dashboard' 
              ? 'Performance und Insights deines KI-Agents' 
              : 'Übersicht aller Retouren und Erstattungen'}
          </p>
        </div>
        
        {activeTab === 'dashboard' && (
          <button 
            onClick={handleExport}
            className="flex items-center gap-2 px-4 py-2 bg-violet-600 hover:bg-violet-700 text-white rounded-lg text-sm font-medium transition-colors"
          >
            <Download className="w-4 h-4" />
            Exportieren
          </button>
        )}
      </div>

      {/* Tab Navigation */}
      <div className="flex gap-2 border-b border-slate-200 mb-6">
        <button
          onClick={() => setActiveTab('dashboard')}
          className={`flex items-center gap-2 px-4 py-3 font-medium transition-all border-b-2 ${
            activeTab === 'dashboard'
              ? 'border-violet-600 text-violet-600'
              : 'border-transparent text-slate-600 hover:text-slate-900'
          }`}
        >
          <BarChart3 className="w-4 h-4" />
          Dashboard
        </button>
        <button
          onClick={() => setActiveTab('sheet')}
          className={`flex items-center gap-2 px-4 py-3 font-medium transition-all border-b-2 ${
            activeTab === 'sheet'
              ? 'border-violet-600 text-violet-600'
              : 'border-transparent text-slate-600 hover:text-slate-900'
          }`}
        >
          <Table className="w-4 h-4" />
          Retouren-Sheet
        </button>
      </div>

      {activeTab === 'sheet' ? (
        <RetourenSheetTab />
      ) : (
      <div>
          {/* Zeitraum Filter */}
          <ZeitraumFilter zeitraum={zeitraum} setZeitraum={setZeitraum} />
          
          {/* Hero KPIs */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
        <div className={`bg-white rounded-2xl border border-gray-200 p-6 transition-all duration-500 ${isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'}`}>
          <div className="flex items-start justify-between">
            <div>
              <p className="text-sm text-gray-500 mb-1">E-Mails bearbeitet</p>
              <p className="text-4xl font-bold text-gray-900 tabular-nums">156</p>
              <div className="flex items-center gap-1 mt-2 text-sm text-green-600">
                <TrendingUp className="w-4 h-4" />
                <span>+23 vs. letzter Monat</span>
              </div>
            </div>
            <div className="w-12 h-12 rounded-xl bg-violet-100 flex items-center justify-center">
              <Mail className="w-6 h-6 text-violet-600" />
            </div>
          </div>
        </div>
        
        <div className={`bg-white rounded-2xl border border-gray-200 p-6 transition-all duration-500 delay-100 ${isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'}`}>
          <div className="flex items-start justify-between">
            <div>
              <p className="text-sm text-gray-500 mb-1">Zeit gespart</p>
              <p className="text-4xl font-bold text-gray-900 tabular-nums">
                12.5<span className="text-2xl text-gray-400 ml-1">h</span>
              </p>
              <div className="flex items-center gap-1 mt-2 text-sm text-green-600">
                <TrendingUp className="w-4 h-4" />
                <span>+2.3h vs. Vorwoche</span>
              </div>
            </div>
            <div className="w-12 h-12 rounded-xl bg-green-100 flex items-center justify-center">
              <Clock className="w-6 h-6 text-green-600" />
            </div>
          </div>
        </div>
      </div>

      {/* Metric Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <MetricCard label="Auto-Send Rate" value="89%" trend="+5%" trendPositive dotColor="bg-violet-500" />
        <MetricCard label="Entwurf" value="8%" subtext="12 E-Mails" dotColor="bg-amber-500" />
        <MetricCard label="Manuell" value="3%" subtext="5 E-Mails" dotColor="bg-gray-400" />
        <MetricCard label="Ø Konfidenz" value="94%" trend="+2%" trendPositive dotColor="bg-green-500" />
      </div>

      {/* Charts Row 1 */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
        {/* Volume Chart */}
        <div className="bg-white rounded-2xl border border-gray-200 p-6">
          <div className="mb-6">
            <h3 className="font-semibold text-gray-900">E-Mail-Volumen</h3>
            <p className="text-sm text-gray-500">Verarbeitung über Zeit</p>
          </div>
          
          <div className="h-56">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={VOLUME_DATA}>
                <defs>
                  <linearGradient id="colorAutoSend" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#8B5CF6" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="#8B5CF6" stopOpacity={0}/>
                  </linearGradient>
                  <linearGradient id="colorDraft" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#10B981" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="#10B981" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <XAxis dataKey="date" axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#9CA3AF' }} />
                <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#9CA3AF' }} />
                <Tooltip content={<CustomTooltip />} />
                <Area type="monotone" dataKey="autoSend" name="Auto-Send" stroke="#8B5CF6" strokeWidth={2} fill="url(#colorAutoSend)" animationDuration={1500} />
                <Area type="monotone" dataKey="draft" name="Entwurf" stroke="#10B981" strokeWidth={2} fill="url(#colorDraft)" animationDuration={1500} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
          
          <div className="flex items-center gap-6 mt-4 pt-4 border-t border-gray-100">
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 rounded-full bg-violet-500" />
              <span className="text-sm text-gray-600">Auto-Send</span>
              <span className="text-sm font-medium text-gray-900">139</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 rounded-full bg-green-500" />
              <span className="text-sm text-gray-600">Entwurf</span>
              <span className="text-sm font-medium text-gray-900">12</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 rounded-full bg-gray-400" />
              <span className="text-sm text-gray-600">Manuell</span>
              <span className="text-sm font-medium text-gray-900">5</span>
            </div>
          </div>
        </div>

        {/* Donut Chart */}
        <div className="bg-white rounded-2xl border border-gray-200 p-6">
          <div className="mb-6">
            <h3 className="font-semibold text-gray-900">Aktionsverteilung</h3>
            <p className="text-sm text-gray-500">Wie E-Mails verarbeitet wurden</p>
          </div>
          
          <div className="flex items-center gap-8">
            <div className="relative w-40 h-40">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={ACTION_DATA}
                    cx="50%"
                    cy="50%"
                    innerRadius={50}
                    outerRadius={70}
                    paddingAngle={2}
                    dataKey="value"
                    animationDuration={1500}
                  >
                    {ACTION_DATA.map((_, index) => (
                      <Cell key={index} fill={DONUT_COLORS[index]} />
                    ))}
                  </Pie>
                </PieChart>
              </ResponsiveContainer>
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <span className="text-2xl font-bold text-gray-900">156</span>
                <span className="text-xs text-gray-500">Gesamt</span>
              </div>
            </div>
            
            <div className="space-y-3 flex-1">
              {ACTION_DATA.map((item, i) => (
                <div key={item.name} className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className="w-3 h-3 rounded-full" style={{ backgroundColor: DONUT_COLORS[i] }} />
                    <span className="text-sm text-gray-600">{item.name}</span>
                  </div>
                  <div className="text-right">
                    <span className="text-sm font-medium text-gray-900">{item.value}</span>
                    <span className="text-xs text-gray-400 ml-2">{item.percent}%</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Charts Row 2 */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Top SOPs */}
        <div className="bg-white rounded-2xl border border-gray-200 p-6">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h3 className="font-semibold text-gray-900">Top SOPs</h3>
              <p className="text-sm text-gray-500">Meistgenutzte Prozesse</p>
            </div>
            <span className="text-sm text-gray-400">{TOP_SOPS.length} aktiv</span>
          </div>
          
          <div className="space-y-4">
            {TOP_SOPS.map((sop, index) => (
              <div key={sop.name} className="flex items-center gap-4">
                <div className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-medium ${
                  index === 0 ? 'bg-violet-100 text-violet-700' : 'bg-gray-100 text-gray-500'
                }`}>
                  {index + 1}
                </div>
                
                <div className="flex-1">
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-sm text-gray-900">{sop.name}</span>
                    <span className="text-sm font-medium text-gray-900">{sop.count}</span>
                  </div>
                  <div className="h-1.5 bg-gray-100 rounded-full overflow-hidden">
                    <div 
                      className="h-full bg-violet-500 rounded-full transition-all duration-1000 ease-out"
                      style={{ 
                        width: isVisible ? `${sop.percent}%` : '0%',
                        transitionDelay: `${index * 100}ms`
                      }}
                    />
                  </div>
                </div>
                
                <div className="text-right w-16">
                  <span className="text-xs text-gray-400">Konfidenz</span>
                  <p className="text-sm font-medium text-green-600">{sop.confidence}%</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Response Time */}
        <div className="bg-white rounded-2xl border border-gray-200 p-6">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h3 className="font-semibold text-gray-900">Bearbeitungszeit</h3>
              <p className="text-sm text-gray-500">Durchschnittliche Antwortzeit</p>
            </div>
            <div className="text-right">
              <span className="text-2xl font-bold text-gray-900">7.2s</span>
              <p className="text-xs text-green-600">-0.8s vs. Vorwoche</p>
            </div>
          </div>
          
          <div className="h-40">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={RESPONSE_TIME_DATA}>
                <XAxis dataKey="date" axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#9CA3AF' }} />
                <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#9CA3AF' }} unit="s" domain={[0, 10]} />
                <Tooltip content={<CustomTooltip />} />
                <Line 
                  type="monotone" 
                  dataKey="avg" 
                  name="Durchschnitt"
                  stroke="#8B5CF6" 
                  strokeWidth={2}
                  dot={{ fill: '#8B5CF6', strokeWidth: 0, r: 4 }}
                  activeDot={{ r: 6, fill: '#8B5CF6' }}
                  animationDuration={1500}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
        </div>
      </div>
      )}
    </div>
  );
}