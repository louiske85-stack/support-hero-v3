import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import ReturnsSubTabs from '@/components/returns/ReturnsSubTabs';
import { Package, Euro, TrendingUp, TrendingDown, MoreVertical, Calendar, CalendarDays, CalendarRange, CalendarClock, ArrowRight, X, Ruler, ThumbsDown, HeartCrack, PackageX, Wrench, HelpCircle } from 'lucide-react';
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Legend,
} from 'recharts';

// ============ MOCK DATA ============
const mockAnalytics = {
  totals: {
    returns: 247,
    returnsChange: 23,
    volume: 12450.00,
    volumeChange: 12.3,
    avgPerReturn: 50.40,
    progress: 78,
  },
  status: {
    open: { count: 12, percentage: 4.9, color: 'bg-yellow-400' },
    onHold: { count: 5, percentage: 2.0, color: 'bg-orange-400' },
    approved: { count: 218, percentage: 88.3, color: 'bg-green-500' },
    rejected: { count: 12, percentage: 4.9, color: 'bg-red-500' },
  },
  decisions: [
    { name: 'Erstattet', value: 156, percentage: 63, color: '#10B981' },
    { name: 'Umtausch', value: 52, percentage: 21, color: '#8B5CF6' },
    { name: 'Gutschrift', value: 27, percentage: 11, color: '#3B82F6' },
    { name: 'Behalten', value: 12, percentage: 5, color: '#F59E0B' },
  ],
  topProducts: [
    { rank: 1, title: 'Basic T-Shirt Schwarz', sku: 'TS-BLK-001', count: 32, percentage: 13, image: 'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=80&h=80&fit=crop' },
    { rank: 2, title: 'Slim Fit Jeans Blue', sku: 'JN-BLU-032', count: 28, percentage: 11, image: 'https://images.unsplash.com/photo-1542272604-787c3835535d?w=80&h=80&fit=crop' },
    { rank: 3, title: 'Sneaker Classic White', sku: 'SN-WHT-045', count: 24, percentage: 9, image: 'https://images.unsplash.com/photo-1549298916-b41d501d3772?w=80&h=80&fit=crop' },
    { rank: 4, title: 'Hoodie Oversized Grey', sku: 'HD-GRY-012', count: 19, percentage: 8, image: 'https://images.unsplash.com/photo-1556821840-3a63f95609a7?w=80&h=80&fit=crop' },
    { rank: 5, title: 'Summer Dress Floral', sku: 'DR-FLR-089', count: 15, percentage: 6, image: 'https://images.unsplash.com/photo-1572804013309-59a88b7e92f1?w=80&h=80&fit=crop' },
  ],
  topReasons: [
    { icon: 'ruler', label: 'Passt nicht / Falsche Größe', count: 89, percentage: 36 },
    { icon: 'thumbsDown', label: 'Gefällt nicht', count: 52, percentage: 21 },
    { icon: 'heartCrack', label: 'Qualität entspricht nicht', count: 38, percentage: 15 },
    { icon: 'packageX', label: 'Falscher Artikel geliefert', count: 27, percentage: 11 },
    { icon: 'wrench', label: 'Defekt / Beschädigt', count: 24, percentage: 10 },
    { icon: 'helpCircle', label: 'Sonstiges', count: 17, percentage: 7 },
  ],
  chartData: [
    { date: '1. Jan', registrations: 8, approved: 6, rejected: 1 },
    { date: '5. Jan', registrations: 10, approved: 8, rejected: 1 },
    { date: '8. Jan', registrations: 12, approved: 10, rejected: 2 },
    { date: '12. Jan', registrations: 9, approved: 7, rejected: 1 },
    { date: '15. Jan', registrations: 15, approved: 12, rejected: 1 },
    { date: '19. Jan', registrations: 11, approved: 9, rejected: 1 },
    { date: '22. Jan', registrations: 9, approved: 8, rejected: 0 },
    { date: '26. Jan', registrations: 13, approved: 11, rejected: 2 },
    { date: '29. Jan', registrations: 11, approved: 9, rejected: 2 },
  ],
};

// ============ COMPONENTS ============

function HeroKpiCard({ icon, iconBg, label, value, trend, trendLabel, progress, subtitle }) {
  const isPositive = trend > 0;
  return (
    <div className="bg-white rounded-xl border border-gray-200 p-6">
      <div className="flex items-center gap-3 mb-4">
        <div className={`w-10 h-10 rounded-lg ${iconBg} flex items-center justify-center`}>
          {icon}
        </div>
        <span className="text-sm font-medium text-gray-500">{label}</span>
      </div>
      
      <div className="text-4xl font-bold text-gray-900 mb-3">{value}</div>
      
      {progress !== undefined && (
        <div className="h-2 bg-gray-100 rounded-full mb-3">
          <div 
            className="h-2 bg-violet-500 rounded-full transition-all" 
            style={{ width: `${progress}%` }} 
          />
        </div>
      )}

      {subtitle && (
        <div className="text-sm text-gray-500 mb-2">{subtitle}</div>
      )}
      
      {trend !== undefined && (
        <div className="flex items-center gap-1 text-sm">
          {isPositive ? (
            <TrendingUp className="w-4 h-4 text-green-500" />
          ) : (
            <TrendingDown className="w-4 h-4 text-red-500" />
          )}
          <span className={isPositive ? "text-green-600 font-medium" : "text-red-600 font-medium"}>
            {isPositive ? '+' : ''}{trend}
          </span>
          <span className="text-gray-400">{trendLabel}</span>
        </div>
      )}
    </div>
  );
}

function StatusCard({ color, label, value, percentage }) {
  return (
    <div className="bg-white rounded-xl border border-gray-200 p-4">
      <div className="flex items-center gap-2 mb-2">
        <div className={`w-2 h-2 rounded-full ${color}`} />
        <span className="text-sm text-gray-500">{label}</span>
      </div>
      <div className="text-2xl font-bold text-gray-900">{value}</div>
      <div className="text-xs text-gray-400">{percentage}%</div>
    </div>
  );
}

function ChartCard({ title, children }) {
  return (
    <div className="bg-white rounded-xl border border-gray-200 p-6">
      <div className="flex items-center justify-between mb-6">
        <h3 className="font-semibold text-gray-900">{title}</h3>
        <button className="p-1.5 hover:bg-gray-100 rounded-lg transition-colors">
          <MoreVertical className="w-4 h-4 text-gray-400" />
        </button>
      </div>
      {children}
    </div>
  );
}

function RankingItem({ rank, image, title, subtitle, count, percentage, maxPercentage }) {
  return (
    <div className="flex items-center gap-4 py-3">
      <span className="text-sm font-medium text-gray-400 w-6">{rank}</span>
      {image && (
        <div className="w-10 h-10 rounded-lg bg-gray-100 overflow-hidden flex-shrink-0">
          <img src={image} alt={title} className="w-full h-full object-cover" />
        </div>
      )}
      <div className="flex-1 min-w-0">
        <div className="font-medium text-gray-900 truncate">{title}</div>
        {subtitle && <div className="text-xs text-gray-400">{subtitle}</div>}
        <div className="mt-1.5 h-1.5 bg-gray-100 rounded-full">
          <div 
            className="h-1.5 bg-violet-500 rounded-full transition-all" 
            style={{ width: `${(percentage / maxPercentage) * 100}%` }}
          />
        </div>
      </div>
      <div className="text-right flex-shrink-0">
        <div className="font-medium text-gray-900">{count}</div>
        <div className="text-xs text-gray-400">{percentage}%</div>
      </div>
    </div>
  );
}

const reasonIcons = {
  ruler: Ruler,
  thumbsDown: ThumbsDown,
  heartCrack: HeartCrack,
  packageX: PackageX,
  wrench: Wrench,
  helpCircle: HelpCircle,
};

function ReasonItem({ icon, label, count, percentage, maxPercentage }) {
  const IconComponent = reasonIcons[icon] || HelpCircle;
  return (
    <div className="py-3">
      <div className="flex items-center justify-between mb-1.5">
        <div className="flex items-center gap-2">
          <IconComponent className="w-4 h-4 text-violet-500" />
          <span className="text-sm font-medium text-gray-700">{label}</span>
        </div>
        <div className="flex items-center gap-3">
          <span className="text-sm font-medium text-gray-900">{count}</span>
          <span className="text-xs text-gray-400 w-10 text-right">{percentage}%</span>
        </div>
      </div>
      <div className="h-1.5 bg-gray-100 rounded-full">
        <div 
          className="h-1.5 bg-violet-500 rounded-full transition-all" 
          style={{ width: `${percentage}%` }}
        />
      </div>
    </div>
  );
}

// Custom tooltip for charts
function CustomTooltip({ active, payload, label }) {
  if (active && payload && payload.length) {
    return (
      <div className="bg-white border border-gray-200 rounded-lg shadow-lg p-3">
        <p className="text-sm font-medium text-gray-900 mb-1">{label}</p>
        {payload.map((entry, index) => (
          <p key={index} className="text-xs" style={{ color: entry.color }}>
            {entry.name}: {entry.value}
          </p>
        ))}
      </div>
    );
  }
  return null;
}

// ============ MAIN PAGE ============

export default function ReturnsAnalytics() {
  const [dateRange, setDateRange] = useState('dieserMonat');
  const [customStartDate, setCustomStartDate] = useState('');
  const [customEndDate, setCustomEndDate] = useState('');
  const navigate = useNavigate();
  
  const handleTabChange = (key) => {
    const map = { overview: 'Returns', sheet: 'ReturnsPortalDashboard', analytics: 'ReturnsAnalytics', settings: 'ReturnsSettings' };
    navigate(createPageUrl(map[key]));
  };

  const data = mockAnalytics;
  const maxProductPercentage = Math.max(...data.topProducts.map(p => p.percentage));
  const maxReasonPercentage = Math.max(...data.topReasons.map(r => r.percentage));

  return (
    <div className="space-y-6 pb-12">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Analytics</h1>
        <p className="text-sm text-slate-500">Retouren-Performance im Überblick</p>
      </div>

      {/* Tabs */}
      <ReturnsSubTabs activeKey="analytics" onChange={handleTabChange} />

      {/* Zeitfilter */}
      <div className="bg-white border border-gray-200 rounded-xl px-6 py-4">
        <div className="flex flex-wrap items-center gap-2">
          
          {/* Gruppe 1: Aktuell */}
          <div className="flex items-center gap-2 pr-3 border-r border-gray-300">
            <button
              onClick={() => setDateRange('heute')}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                dateRange === 'heute'
                  ? 'bg-violet-600 text-white shadow-md'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              <Calendar className="w-4 h-4" />
              Heute
            </button>
            
            <button
              onClick={() => setDateRange('gestern')}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                dateRange === 'gestern'
                  ? 'bg-violet-600 text-white shadow-md'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              <Calendar className="w-4 h-4" />
              Gestern
            </button>
          </div>
          
          {/* Gruppe 2: Zeiträume */}
          <div className="flex items-center gap-2 pr-3 border-r border-gray-300">
            <button
              onClick={() => setDateRange('letzte7')}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                dateRange === 'letzte7'
                  ? 'bg-violet-600 text-white shadow-md'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              <CalendarDays className="w-4 h-4" />
              Letzte 7 Tage
            </button>
            
            <button
              onClick={() => setDateRange('letzte30')}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                dateRange === 'letzte30'
                  ? 'bg-violet-600 text-white shadow-md'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              <CalendarDays className="w-4 h-4" />
              Letzte 30 Tage
            </button>
          </div>
          
          {/* Gruppe 3: Monate & Jahr */}
          <div className="flex items-center gap-2 pr-3 border-r border-gray-300">
            <button
              onClick={() => setDateRange('dieserMonat')}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                dateRange === 'dieserMonat'
                  ? 'bg-violet-600 text-white shadow-md'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              <CalendarRange className="w-4 h-4" />
              Dieser Monat
            </button>
            
            <button
              onClick={() => setDateRange('letzterMonat')}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                dateRange === 'letzterMonat'
                  ? 'bg-violet-600 text-white shadow-md'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              <CalendarRange className="w-4 h-4" />
              Letzter Monat
            </button>
            
            <button
              onClick={() => setDateRange('diesesJahr')}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                dateRange === 'diesesJahr'
                  ? 'bg-violet-600 text-white shadow-md'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              <CalendarRange className="w-4 h-4" />
              Dieses Jahr
            </button>
          </div>
          
          {/* Gruppe 4: Custom */}
          <button
            onClick={() => setDateRange('custom')}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all ${
              dateRange === 'custom'
                ? 'bg-violet-600 text-white shadow-md'
                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
            }`}
          >
            <CalendarClock className="w-4 h-4" />
            Benutzerdefiniert
          </button>
          
        </div>
        
        {/* Custom Date Picker */}
        {dateRange === 'custom' && (
          <div className="mt-3 flex items-center gap-3 p-3 bg-gray-50 rounded-lg border border-gray-200">
            <div className="flex items-center gap-2">
              <label className="text-xs font-medium text-gray-600">Von</label>
              <input
                type="date"
                value={customStartDate}
                onChange={(e) => setCustomStartDate(e.target.value)}
                className="px-3 py-1.5 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-violet-500"
              />
            </div>
            
            <ArrowRight className="w-4 h-4 text-gray-400" />
            
            <div className="flex items-center gap-2">
              <label className="text-xs font-medium text-gray-600">Bis</label>
              <input
                type="date"
                value={customEndDate}
                onChange={(e) => setCustomEndDate(e.target.value)}
                className="px-3 py-1.5 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-violet-500"
              />
            </div>
            
            <button
              onClick={() => setDateRange('dieserMonat')}
              className="ml-auto p-1.5 hover:bg-gray-200 rounded-lg transition-colors"
            >
              <X className="w-4 h-4 text-gray-600" />
            </button>
          </div>
        )}
      </div>

      {/* Hero KPIs */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <HeroKpiCard
          icon={<Package className="w-5 h-5 text-violet-600" />}
          iconBg="bg-violet-100"
          label="Retouren Gesamt"
          value={data.totals.returns}
          progress={data.totals.progress}
          trend={data.totals.returnsChange}
          trendLabel="vs. letzter Monat"
        />
        <HeroKpiCard
          icon={<Euro className="w-5 h-5 text-emerald-600" />}
          iconBg="bg-emerald-100"
          label="Erstattungsvolumen"
          value={`€${data.totals.volume.toLocaleString('de-DE', { minimumFractionDigits: 2 })}`}
          trend={data.totals.volumeChange}
          trendLabel="% vs. Vormonat"
          subtitle={`Ø €${data.totals.avgPerReturn.toFixed(2)} pro Retoure`}
        />
      </div>

      {/* Status Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatusCard
          color={data.status.open.color}
          label="Offen"
          value={data.status.open.count}
          percentage={data.status.open.percentage}
        />
        <StatusCard
          color={data.status.onHold.color}
          label="Auf Hold"
          value={data.status.onHold.count}
          percentage={data.status.onHold.percentage}
        />
        <StatusCard
          color={data.status.approved.color}
          label="Genehmigt"
          value={data.status.approved.count}
          percentage={data.status.approved.percentage}
        />
        <StatusCard
          color={data.status.rejected.color}
          label="Abgelehnt"
          value={data.status.rejected.count}
          percentage={data.status.rejected.percentage}
        />
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Area Chart - Verlauf */}
        <ChartCard title="Retouren-Verlauf">
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={data.chartData}>
                <defs>
                  <linearGradient id="colorRegistrations" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#8B5CF6" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="#8B5CF6" stopOpacity={0}/>
                  </linearGradient>
                  <linearGradient id="colorApproved" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#10B981" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="#10B981" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                <XAxis 
                  dataKey="date" 
                  axisLine={false} 
                  tickLine={false}
                  tick={{ fontSize: 12, fill: '#94a3b8' }}
                />
                <YAxis 
                  axisLine={false} 
                  tickLine={false}
                  tick={{ fontSize: 12, fill: '#94a3b8' }}
                />
                <Tooltip content={<CustomTooltip />} />
                <Area
                  type="monotone"
                  dataKey="registrations"
                  name="Anmeldungen"
                  stroke="#8B5CF6"
                  strokeWidth={2}
                  fillOpacity={1}
                  fill="url(#colorRegistrations)"
                />
                <Area
                  type="monotone"
                  dataKey="approved"
                  name="Genehmigt"
                  stroke="#10B981"
                  strokeWidth={2}
                  fillOpacity={1}
                  fill="url(#colorApproved)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
          <div className="flex items-center gap-6 mt-4 justify-center">
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 rounded-full bg-violet-500" />
              <span className="text-xs text-gray-500">Anmeldungen</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 rounded-full bg-emerald-500" />
              <span className="text-xs text-gray-500">Genehmigt</span>
            </div>
          </div>
        </ChartCard>

        {/* Donut Chart - Entscheidungen */}
        <ChartCard title="Entscheidungen">
          <div className="flex items-center gap-6">
            <div className="h-52 w-52 flex-shrink-0">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={data.decisions}
                    cx="50%"
                    cy="50%"
                    innerRadius={55}
                    outerRadius={80}
                    paddingAngle={2}
                    dataKey="value"
                  >
                    {data.decisions.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                </PieChart>
              </ResponsiveContainer>
              {/* Center label */}
              <div className="relative -mt-[132px] flex flex-col items-center justify-center h-[80px] pointer-events-none">
                <div className="text-2xl font-bold text-gray-900">247</div>
                <div className="text-xs text-gray-400">Gesamt</div>
              </div>
            </div>
            <div className="flex-1 space-y-3">
              {data.decisions.map((item) => (
                <div key={item.name} className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className="w-3 h-3 rounded-full" style={{ backgroundColor: item.color }} />
                    <span className="text-sm text-gray-700">{item.name}</span>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="text-sm font-medium text-gray-900">{item.value}</span>
                    <span className="text-xs text-gray-400 w-10 text-right">{item.percentage}%</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </ChartCard>
      </div>

      {/* Top Lists */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Top Products */}
        <div className="bg-white rounded-xl border border-gray-200 p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-semibold text-gray-900">Top retournierte Produkte</h3>
            <button className="text-sm text-violet-600 hover:text-violet-700 font-medium">
              Alle anzeigen →
            </button>
          </div>
          <div className="divide-y divide-gray-100">
            {data.topProducts.map((product) => (
              <RankingItem
                key={product.rank}
                rank={product.rank}
                image={product.image}
                title={product.title}
                subtitle={`SKU: ${product.sku}`}
                count={product.count}
                percentage={product.percentage}
                maxPercentage={maxProductPercentage}
              />
            ))}
          </div>
        </div>

        {/* Top Reasons */}
        <div className="bg-white rounded-xl border border-gray-200 p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-semibold text-gray-900">Top Retouren-Gründe</h3>
            <button className="text-sm text-violet-600 hover:text-violet-700 font-medium">
              Alle anzeigen →
            </button>
          </div>
          <div className="divide-y divide-gray-100">
            {data.topReasons.map((reason, index) => (
              <ReasonItem
                key={index}
                icon={reason.icon}
                label={reason.label}
                count={reason.count}
                percentage={reason.percentage}
                maxPercentage={maxReasonPercentage}
              />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}