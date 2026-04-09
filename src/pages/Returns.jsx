import React, { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import { useQuery } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import ReturnsSubTabs from '@/components/returns/ReturnsSubTabs';
import { Input } from '@/components/ui/input';
import {
  Clock,
  PauseCircle,
  CheckCircle,
  CreditCard,
  Search,
  RefreshCw,
  ChevronRight,
  Package,
  Ticket,
  Loader2,
  ArrowUpDown,
  ArrowUp,
  ArrowDown,
} from 'lucide-react';

// ============ MOCK DATA ============
const mockReturns = [
  {
    id: 1,
    orderNumber: '12345',
    date: '22.01.2026',
    customerName: 'Max Müller',
    customerEmail: 'max@email.de',
    status: 'approved',
    articleCount: 3,
    refundAmount: '€150,00',
    decision: 'refund',
  },
  {
    id: 2,
    orderNumber: '12344',
    date: '21.01.2026',
    customerName: 'Lisa Schmidt',
    customerEmail: 'lisa@email.de',
    status: 'hold',
    articleCount: 1,
    refundAmount: '€49,99',
    decision: null,
  },
  {
    id: 3,
    orderNumber: '12343',
    date: '21.01.2026',
    customerName: 'Tom Weber',
    customerEmail: 'tom@email.de',
    status: 'refunded',
    articleCount: 2,
    refundAmount: '€89,00',
    decision: 'refund',
  },
  {
    id: 4,
    orderNumber: '12342',
    date: '20.01.2026',
    customerName: 'Anna Berg',
    customerEmail: 'anna@email.de',
    status: 'open',
    articleCount: 1,
    refundAmount: '€29,99',
    decision: null,
  },
  {
    id: 5,
    orderNumber: '12341',
    date: '20.01.2026',
    customerName: 'Peter Schulz',
    customerEmail: 'peter@email.de',
    status: 'rejected',
    articleCount: 1,
    refundAmount: '€0,00',
    decision: null,
  },
  {
    id: 6,
    orderNumber: '12340',
    date: '19.01.2026',
    customerName: 'Sarah Klein',
    customerEmail: 'sarah@email.de',
    status: 'refunded',
    articleCount: 2,
    refundAmount: '€129,00',
    decision: 'exchange',
  },
  {
    id: 7,
    orderNumber: '12339',
    date: '19.01.2026',
    customerName: 'Michael Braun',
    customerEmail: 'michael@email.de',
    status: 'approved',
    articleCount: 1,
    refundAmount: '€59,99',
    decision: 'credit',
  },
  {
    id: 8,
    orderNumber: '12338',
    date: '18.01.2026',
    customerName: 'Julia Fischer',
    customerEmail: 'julia@email.de',
    status: 'review',
    articleCount: 4,
    refundAmount: '€199,00',
    decision: null,
  },
  {
    id: 9,
    orderNumber: '12337',
    date: '18.01.2026',
    customerName: 'Thomas Hoffmann',
    customerEmail: 'thomas@email.de',
    status: 'registered',
    articleCount: 2,
    refundAmount: '€79,00',
    decision: null,
  },
  {
    id: 10,
    orderNumber: '12336',
    date: '17.01.2026',
    customerName: 'Maria Wagner',
    customerEmail: 'maria@email.de',
    status: 'refunded',
    articleCount: 1,
    refundAmount: '€39,99',
    decision: 'keep',
  },
];

const statusCounts = {
  open: 12,
  hold: 5,
  approved: 218,
  refunded: 198,
};

const tabs = [
  { key: 'all', label: 'Alle', count: 247 },
  { key: 'open', label: 'Offen', count: 12 },
  { key: 'registered', label: 'Angemeldet', count: 8 },
  { key: 'review', label: 'In Prüfung', count: 4 },
  { key: 'hold', label: 'Auf Hold', count: 5 },
  { key: 'approved', label: 'Genehmigt', count: 218 },
  { key: 'refunded', label: 'Erstattet', count: 198 },
  { key: 'rejected', label: 'Abgelehnt', count: 12 },
];

// ============ CONFIG ============
const statusConfig = {
  open: { label: 'Offen', color: 'bg-amber-100 text-amber-700', dot: 'bg-amber-500' },
  hold: { label: 'Auf Hold', color: 'bg-orange-100 text-orange-700', dot: 'bg-orange-500' },
  review: { label: 'In Prüfung', color: 'bg-blue-100 text-blue-700', dot: 'bg-blue-500' },
  registered: { label: 'Angemeldet', color: 'bg-slate-100 text-slate-700', dot: 'bg-slate-500' },
  approved: { label: 'Genehmigt', color: 'bg-green-100 text-green-700', dot: 'bg-green-500' },
  refunded: { label: 'Erstattet', color: 'bg-violet-100 text-violet-700', dot: 'bg-violet-500' },
  rejected: { label: 'Abgelehnt', color: 'bg-red-100 text-red-700', dot: 'bg-red-500' },
};

const decisionConfig = {
  refund: { label: 'Erstattung', icon: CreditCard, color: 'text-green-600' },
  exchange: { label: 'Umtausch', icon: RefreshCw, color: 'text-violet-600' },
  credit: { label: 'Gutschrift', icon: Ticket, color: 'text-blue-600' },
  keep: { label: 'Behalten', icon: Package, color: 'text-orange-600' },
};

// ============ COMPONENTS ============

function StatusCard({ icon: Icon, label, count, color, isActive, onClick }) {
  return (
    <button 
      onClick={onClick}
      className={`flex-1 bg-white rounded-xl border p-4 text-left transition-all ${
        isActive 
          ? 'border-violet-500 ring-2 ring-violet-100' 
          : 'border-gray-200 hover:border-gray-300'
      }`}
    >
      <div className="flex items-center justify-between mb-3">
        <span className="text-sm text-gray-500">{label}</span>
        <div className={`w-8 h-8 rounded-lg ${color} flex items-center justify-center`}>
          <Icon className="w-4 h-4" />
        </div>
      </div>
      <div className="text-3xl font-bold text-gray-900">{count}</div>
    </button>
  );
}

function StatusBadge({ status }) {
  const config = statusConfig[status];
  if (!config) return null;
  return (
    <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium ${config.color}`}>
      <span className={`w-1.5 h-1.5 rounded-full ${config.dot}`} />
      {config.label}
    </span>
  );
}

function DecisionBadge({ decision }) {
  if (!decision) return <span className="text-gray-400">—</span>;
  const config = decisionConfig[decision];
  if (!config) return <span className="text-gray-400">—</span>;
  const Icon = config.icon;
  return (
    <span className={`inline-flex items-center gap-1.5 text-sm ${config.color}`}>
      <Icon className="w-4 h-4" />
      {config.label}
    </span>
  );
}

// ============ MAIN PAGE ============

export default function Returns() {
  const [activeTab, setActiveTab] = useState('all');
  const [activeCard, setActiveCard] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [sortConfig, setSortConfig] = useState({ key: null, direction: 'asc' });
  const navigate = useNavigate();

  // Fetch real ReturnRequests from database
  const { data: returnRequests = [], isLoading } = useQuery({
    queryKey: ['returnRequests'],
    queryFn: () => base44.entities.ReturnRequest.list('-created_date', 100),
  });

  const handleTabChange = (key) => {
    const map = { 
      overview: 'Returns', 
      sheet: 'ReturnsPortalDashboard', 
      analytics: 'ReturnsAnalytics', 
      settings: 'ReturnsSettings' 
    };
    navigate(createPageUrl(map[key]));
  };

  // Map database status to UI status
  const mapStatus = (status) => {
    const statusMap = {
      'pending': 'open',
      'approved': 'approved',
      'rejected': 'rejected',
      'completed': 'refunded',
    };
    return statusMap[status] || 'open';
  };

  // Map chosen_option to decision
  const mapDecision = (option) => {
    const decisionMap = {
      'refund': 'refund',
      'exchange': 'exchange',
      'voucher': 'credit',
      'keep_discount': 'keep',
      'return_shipping': 'refund',
      'shop_now': null,
    };
    return decisionMap[option] || null;
  };

  // Transform database records to display format
  const transformedReturns = useMemo(() => {
    return returnRequests.map((req, index) => ({
      id: req.id,
      orderNumber: req.order_number,
      date: req.created_date ? new Date(req.created_date).toLocaleDateString('de-DE') : '-',
      customerName: req.customer_email?.split('@')[0] || 'Kunde',
      customerEmail: req.customer_email,
      status: mapStatus(req.status),
      articleCount: req.selected_items?.length || 0,
      refundAmount: `€${(req.selected_items?.reduce((sum, item) => {
        const price = parseFloat(item.price?.replace(/[^\d,.-]/g, '').replace(',', '.')) || 0;
        return sum + price;
      }, 0) || 0).toFixed(2).replace('.', ',')}`,
      decision: mapDecision(req.chosen_option),
    }));
  }, [returnRequests]);

  // Combine mock data with real data (real data first)
  const allReturns = useMemo(() => {
    return [...transformedReturns, ...mockReturns];
  }, [transformedReturns]);

  // Calculate dynamic status counts
  const dynamicStatusCounts = useMemo(() => {
    const counts = { open: 0, hold: 0, approved: 0, refunded: 0 };
    allReturns.forEach(item => {
      if (item.status === 'open' || item.status === 'registered' || item.status === 'review') counts.open++;
      else if (item.status === 'hold') counts.hold++;
      else if (item.status === 'approved') counts.approved++;
      else if (item.status === 'refunded') counts.refunded++;
    });
    return counts;
  }, [allReturns]);

  // Sort handler
  const handleSort = (key) => {
    setSortConfig((prev) => {
      if (prev.key === key) {
        return { key, direction: prev.direction === 'asc' ? 'desc' : 'asc' };
      }
      return { key, direction: 'asc' };
    });
  };

  // Sort icon component
  const SortIcon = ({ column }) => {
    if (sortConfig.key !== column) {
      return <ArrowUpDown className="w-3 h-3 ml-1 text-gray-400" />;
    }
    return sortConfig.direction === 'asc' 
      ? <ArrowUp className="w-3 h-3 ml-1 text-violet-600" />
      : <ArrowDown className="w-3 h-3 ml-1 text-violet-600" />;
  };

  // Status order for sorting
  const statusOrder = ['open', 'registered', 'review', 'hold', 'approved', 'refunded', 'rejected'];

  // Filter and sort
  const displayedReturns = useMemo(() => {
    let result = allReturns;

    // Filter by status tab
    if (activeTab !== 'all') {
      result = result.filter((item) => item.status === activeTab);
    }

    // Filter by search term
    if (searchTerm.trim()) {
      const term = searchTerm.toLowerCase();
      result = result.filter(
        (item) =>
          item.orderNumber?.toLowerCase().includes(term) ||
          item.customerName?.toLowerCase().includes(term) ||
          item.customerEmail?.toLowerCase().includes(term)
      );
    }

    // Sort
    if (sortConfig.key) {
      result = [...result].sort((a, b) => {
        let aVal, bVal;

        switch (sortConfig.key) {
          case 'id':
            aVal = typeof a.id === 'string' ? a.id : String(a.id);
            bVal = typeof b.id === 'string' ? b.id : String(b.id);
            break;
          case 'orderNumber':
            aVal = a.orderNumber || '';
            bVal = b.orderNumber || '';
            break;
          case 'date':
            // Parse German date format DD.MM.YYYY
            const parseDate = (dateStr) => {
              if (!dateStr || dateStr === '-') return new Date(0);
              const parts = dateStr.split('.');
              if (parts.length === 3) {
                return new Date(parts[2], parts[1] - 1, parts[0]);
              }
              return new Date(dateStr);
            };
            aVal = parseDate(a.date);
            bVal = parseDate(b.date);
            break;
          case 'customer':
            aVal = a.customerName?.toLowerCase() || '';
            bVal = b.customerName?.toLowerCase() || '';
            break;
          case 'status':
            aVal = statusOrder.indexOf(a.status);
            bVal = statusOrder.indexOf(b.status);
            break;
          case 'articleCount':
            aVal = a.articleCount || 0;
            bVal = b.articleCount || 0;
            break;
          case 'refundAmount':
            // Parse euro amount
            const parseAmount = (str) => {
              if (!str) return 0;
              return parseFloat(str.replace(/[€\s]/g, '').replace(',', '.')) || 0;
            };
            aVal = parseAmount(a.refundAmount);
            bVal = parseAmount(b.refundAmount);
            break;
          case 'decision':
            aVal = a.decision || 'zzz'; // null values at end
            bVal = b.decision || 'zzz';
            break;
          default:
            return 0;
        }

        if (aVal < bVal) return sortConfig.direction === 'asc' ? -1 : 1;
        if (aVal > bVal) return sortConfig.direction === 'asc' ? 1 : -1;
        return 0;
      });
    }

    return result;
  }, [activeTab, searchTerm, allReturns, sortConfig]);

  return (
    <div className="space-y-6 pb-12">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Retouren</h1>
        <p className="text-sm text-slate-500">Verwalte deine Retouren</p>
      </div>

      {/* Navigation Tabs */}
      <ReturnsSubTabs activeKey="overview" onChange={handleTabChange} />

      {/* Status Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatusCard
          icon={Clock}
          label="Offen"
          count={dynamicStatusCounts.open}
          color="bg-amber-100 text-amber-600"
          isActive={activeCard === 'open'}
          onClick={() => setActiveCard(activeCard === 'open' ? null : 'open')}
        />
        <StatusCard
          icon={PauseCircle}
          label="Auf Hold"
          count={dynamicStatusCounts.hold}
          color="bg-orange-100 text-orange-600"
          isActive={activeCard === 'hold'}
          onClick={() => setActiveCard(activeCard === 'hold' ? null : 'hold')}
        />
        <StatusCard
          icon={CheckCircle}
          label="Genehmigt"
          count={dynamicStatusCounts.approved}
          color="bg-green-100 text-green-600"
          isActive={activeCard === 'approved'}
          onClick={() => setActiveCard(activeCard === 'approved' ? null : 'approved')}
        />
        <StatusCard
          icon={CreditCard}
          label="Erstattet"
          count={dynamicStatusCounts.refunded}
          color="bg-violet-100 text-violet-600"
          isActive={activeCard === 'refunded'}
          onClick={() => setActiveCard(activeCard === 'refunded' ? null : 'refunded')}
        />
      </div>

      {/* Search & Status Tabs */}
      <div className="bg-white rounded-xl border border-gray-200 p-6">
        {/* Search */}
        <div className="relative max-w-md mb-4">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <Input
            className="pl-10"
            placeholder="Retouren durchsuchen..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>

        {/* Status Tabs */}
        <div className="flex items-center gap-1 border-b border-gray-200 mb-4 overflow-x-auto">
          {tabs.map((tab) => (
            <button
              key={tab.key}
              onClick={() => setActiveTab(tab.key)}
              className={`px-4 py-2 text-sm font-medium transition-colors relative whitespace-nowrap ${
                activeTab === tab.key
                  ? 'text-violet-600'
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              {tab.label}
              <span className="ml-1 text-xs text-gray-500">{tab.count}</span>
              {activeTab === tab.key && (
                <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-violet-600" />
              )}
            </button>
          ))}
        </div>

        {/* Loading State */}
        {isLoading && (
          <div className="flex items-center justify-center py-8">
            <Loader2 className="w-6 h-6 animate-spin text-violet-600" />
            <span className="ml-2 text-gray-500">Lade Retouren...</span>
          </div>
        )}

        {/* Table */}
        <div className="overflow-hidden rounded-lg border border-gray-200">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-gray-200 bg-gray-50">
                  <th 
                    className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer hover:bg-gray-100 select-none"
                    onClick={() => handleSort('id')}
                  >
                    <span className="inline-flex items-center">ID <SortIcon column="id" /></span>
                  </th>
                  <th 
                    className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer hover:bg-gray-100 select-none"
                    onClick={() => handleSort('orderNumber')}
                  >
                    <span className="inline-flex items-center">Bestellung <SortIcon column="orderNumber" /></span>
                  </th>
                  <th 
                    className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer hover:bg-gray-100 select-none"
                    onClick={() => handleSort('date')}
                  >
                    <span className="inline-flex items-center">Anmeldedatum <SortIcon column="date" /></span>
                  </th>
                  <th 
                    className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer hover:bg-gray-100 select-none"
                    onClick={() => handleSort('customer')}
                  >
                    <span className="inline-flex items-center">Kunde <SortIcon column="customer" /></span>
                  </th>
                  <th 
                    className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer hover:bg-gray-100 select-none"
                    onClick={() => handleSort('status')}
                  >
                    <span className="inline-flex items-center">Status <SortIcon column="status" /></span>
                  </th>
                  <th 
                    className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer hover:bg-gray-100 select-none"
                    onClick={() => handleSort('articleCount')}
                  >
                    <span className="inline-flex items-center">Artikel <SortIcon column="articleCount" /></span>
                  </th>
                  <th 
                    className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer hover:bg-gray-100 select-none"
                    onClick={() => handleSort('refundAmount')}
                  >
                    <span className="inline-flex items-center">Erstattung <SortIcon column="refundAmount" /></span>
                  </th>
                  <th 
                    className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer hover:bg-gray-100 select-none"
                    onClick={() => handleSort('decision')}
                  >
                    <span className="inline-flex items-center">Entscheidung <SortIcon column="decision" /></span>
                  </th>
                  <th className="px-4 py-3"></th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {displayedReturns.length === 0 ? (
                  <tr>
                    <td colSpan={9} className="px-4 py-12 text-center text-gray-500">
                      Keine Retouren für den gewählten Zeitraum gefunden.
                    </td>
                  </tr>
                ) : displayedReturns.map((item) => (
                  <tr 
                    key={item.id} 
                    onClick={() => navigate(createPageUrl('ReturnDetail') + `?id=${item.id}`)}
                    className="hover:bg-gray-50 cursor-pointer transition-colors"
                  >
                    <td className="px-4 py-4 text-sm font-medium text-gray-900">#{item.id}</td>
                    <td className="px-4 py-4 text-sm text-violet-600 font-medium">#{item.orderNumber}</td>
                    <td className="px-4 py-4 text-sm text-gray-500">{item.date}</td>
                    <td className="px-4 py-4">
                      <div className="text-sm font-medium text-gray-900">{item.customerName}</div>
                      <div className="text-xs text-gray-400">{item.customerEmail}</div>
                    </td>
                    <td className="px-4 py-4">
                      <StatusBadge status={item.status} />
                    </td>
                    <td className="px-4 py-4 text-sm text-gray-900">{item.articleCount}</td>
                    <td className="px-4 py-4 text-sm font-medium text-gray-900">{item.refundAmount}</td>
                    <td className="px-4 py-4">
                      <DecisionBadge decision={item.decision} />
                    </td>
                    <td className="px-4 py-4">
                      <ChevronRight className="w-4 h-4 text-gray-400" />
                    </td>
                  </tr>
                ))
                }
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Pagination */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4 px-4 py-3 bg-white rounded-xl border border-gray-200">
        <div className="text-sm text-gray-500">
          Zeige <span className="font-medium">{displayedReturns.length}</span> Retouren
        </div>
        
        <div className="flex items-center gap-2">
          <button className="px-3 py-1.5 rounded-lg border border-gray-300 text-sm text-gray-500 hover:bg-gray-50 disabled:opacity-50">
            Zurück
          </button>
          <button className="px-3 py-1.5 rounded-lg bg-violet-600 text-white text-sm font-medium">1</button>
          <button className="px-3 py-1.5 rounded-lg border border-gray-300 text-sm text-gray-700 hover:bg-gray-50">2</button>
          <button className="px-3 py-1.5 rounded-lg border border-gray-300 text-sm text-gray-700 hover:bg-gray-50">3</button>
          <span className="text-gray-400">...</span>
          <button className="px-3 py-1.5 rounded-lg border border-gray-300 text-sm text-gray-700 hover:bg-gray-50">25</button>
          <button className="px-3 py-1.5 rounded-lg border border-gray-300 text-sm text-gray-700 hover:bg-gray-50">
            Weiter
          </button>
        </div>
      </div>
    </div>
  );
}