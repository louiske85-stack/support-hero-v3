import React, { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import { useQuery } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import {
  Search, ChevronRight, Loader2, ArrowUpDown, ArrowUp, ArrowDown, ChevronDown,
  Inbox, AlertCircle, Eye, PauseCircle, CheckCircle2, RotateCcw, XCircle, Layers,
  HelpCircle, TrendingUp, TrendingDown, Package, Archive, Handshake,
} from 'lucide-react';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import ResolvieDatePicker from '@/components/dashboard/ResolvieDatePicker';

const tabMeta = {
  all:        { icon: Layers,       description: 'Alle Rücksendungen über alle Status hinweg — vom ersten Eingang bis zur abgeschlossenen Erstattung.' },
  registered: { icon: Inbox,        description: 'Kunde hat die Retoure über das Retourenportal angemeldet. Das Label ist verschickt, Ware ist noch unterwegs.' },
  negotiation:{ icon: Handshake,    description: 'Nur bei aktiver Partial-Refund-Strategie: Dem Kunden wurde eine Teilerstattung zum Behalten angeboten. Läuft bis er akzeptiert (→ Erstattet), ablehnt (→ Erhalten-Flow) oder das Angebot abläuft (→ Auf Hold).' },
  received:   { icon: Package,      description: 'Paket ist im Lager eingetroffen und gescannt. Wartet auf die Zustandsprüfung.' },
  review:     { icon: Eye,          description: 'Ware wird gerade auf Zustand & Vollständigkeit geprüft — Basis für die Partial-Refund-Entscheidung.' },
  hold:       { icon: PauseCircle,  description: 'Pausiert, weil Infos fehlen — z.B. Foto vom Kunden, Zustandsprüfung vom Lager oder Freigabe für eine Teilerstattung.' },
  approved:   { icon: CheckCircle2, description: 'Retoure ist freigegeben. Entscheidung (volle Erstattung, Teilerstattung, Umtausch oder Gutschrift) steht, Auszahlung läuft.' },
  refunded:   { icon: RotateCcw,    description: 'Erstattung ist raus — volle Summe oder Teilbetrag laut Partial-Refund-Regel. Für den Kunden abgeschlossen.' },
  rejected:   { icon: XCircle,      description: 'Retoure abgelehnt — z.B. außerhalb der Frist, beschädigt im unzulässigen Umfang oder Nicht-Retour-Artikel.' },
  closed:     { icon: Archive,      description: 'Vorgang endgültig abgeschlossen und archiviert — keine weiteren Aktionen mehr möglich.' },
};

const kpiMeta = {
  negotiation: { icon: Handshake,    bg: 'bg-purple-50',  color: 'text-purple-600', hint: 'Partial-Refund-Angebot offen — Kunde entscheidet.' },
  received:    { icon: Package,      bg: 'bg-sky-50',     color: 'text-sky-600',    hint: 'Im Lager eingetroffen, wartet auf Prüfung.' },
  hold:        { icon: PauseCircle,  bg: 'bg-orange-50',  color: 'text-orange-600', hint: 'Wartet auf externe Info oder Entscheidung.' },
  approved:    { icon: CheckCircle2, bg: 'bg-emerald-50', color: 'text-emerald-600',hint: 'Freigegebene Retouren — Erstattung/Umtausch steht aus.' },
  refunded:    { icon: RotateCcw,    bg: 'bg-violet-50',  color: 'text-violet-600', hint: 'Bereits erstattete Retouren.' },
  closed:      { icon: Archive,      bg: 'bg-slate-50',   color: 'text-slate-600',  hint: 'Abgeschlossen und archiviert.' },
};

const img = (seed) => `https://picsum.photos/seed/${seed}/80/80`;
const daysAgo = (n) => {
  const d = new Date(); d.setDate(d.getDate() - n);
  return d.toLocaleDateString('de-DE');
};
const mockReturns = [
  { id: 1, orderNumber: '12345', date: daysAgo(0), customerName: 'Max Müller', customerEmail: 'max@email.de', status: 'approved', articleCount: 3, items: [{ name: 'Basic T-Shirt', image: img('tshirt1') }, { name: 'Chino Hose', image: img('pants1') }, { name: 'Sneaker', image: img('shoes1') }], refundAmount: '€150,00', decision: 'refund' },
  { id: 2, orderNumber: '12344', date: daysAgo(1), customerName: 'Lisa Schmidt', customerEmail: 'lisa@email.de', status: 'hold', articleCount: 1, items: [{ name: 'Winterjacke', image: img('jacket1') }], refundAmount: '€49,99', decision: null },
  { id: 3, orderNumber: '12343', date: daysAgo(2), customerName: 'Tom Weber', customerEmail: 'tom@email.de', status: 'refunded', articleCount: 2, items: [{ name: 'Hemd', image: img('shirt1') }, { name: 'Krawatte', image: img('tie1') }], refundAmount: '€89,00', decision: 'refund' },
  { id: 4, orderNumber: '12342', date: daysAgo(4), customerName: 'Anna Berg', customerEmail: 'anna@email.de', status: 'received', articleCount: 1, items: [{ name: 'Pullover', image: img('sweater1') }], refundAmount: '€29,99', decision: null },
  { id: 5, orderNumber: '12341', date: daysAgo(6), customerName: 'Peter Schulz', customerEmail: 'peter@email.de', status: 'rejected', articleCount: 1, items: [{ name: 'Socken-Set', image: img('socks1') }], refundAmount: '€0,00', decision: null },
  { id: 6, orderNumber: '12340', date: daysAgo(9), customerName: 'Sarah Klein', customerEmail: 'sarah@email.de', status: 'refunded', articleCount: 2, items: [{ name: 'Kleid', image: img('dress1') }, { name: 'Gürtel', image: img('belt1') }], refundAmount: '€129,00', decision: 'exchange' },
  { id: 7, orderNumber: '12339', date: daysAgo(12), customerName: 'Michael Braun', customerEmail: 'michael@email.de', status: 'approved', articleCount: 1, items: [{ name: 'Kappe', image: img('cap1') }], refundAmount: '€59,99', decision: 'credit' },
  { id: 8, orderNumber: '12338', date: daysAgo(18), customerName: 'Julia Fischer', customerEmail: 'julia@email.de', status: 'review', articleCount: 4, items: [{ name: 'Bluse', image: img('blouse1') }, { name: 'Rock', image: img('skirt1') }, { name: 'Ballerinas', image: img('ballet1') }, { name: 'Schal', image: img('scarf1') }], refundAmount: '€199,00', decision: null },
  { id: 9, orderNumber: '12337', date: daysAgo(24), customerName: 'Thomas Hoffmann', customerEmail: 'thomas@email.de', status: 'registered', articleCount: 2, items: [{ name: 'Mantel', image: img('coat1') }, { name: 'Handschuhe', image: img('gloves1') }], refundAmount: '€79,00', decision: null },
  { id: 10, orderNumber: '12336', date: daysAgo(40), customerName: 'Maria Wagner', customerEmail: 'maria@email.de', status: 'refunded', articleCount: 1, items: [{ name: 'Tasche', image: img('bag1') }], refundAmount: '€39,99', decision: 'keep' },
];

function ItemThumbnails({ items = [], quantity }) {
  const shown = items.slice(0, 3);
  const overflow = items.length - shown.length;
  if (shown.length === 0) {
    return <span style={{ fontSize: 12, color: '#94A3B8' }}>—</span>;
  }
  return (
    <div style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
      <div style={{ display: 'inline-flex' }}>
        {shown.map((it, i) => (
          <div key={i}
            title={it.name}
            style={{
              width: 30, height: 30, borderRadius: 6,
              background: '#F1F5F9',
              border: '2px solid #FFFFFF',
              marginLeft: i === 0 ? 0 : -8,
              overflow: 'hidden', flexShrink: 0,
              boxShadow: '0 1px 2px rgba(15,23,42,0.06)',
              position: 'relative', zIndex: shown.length - i,
            }}>
            <img src={it.image} alt={it.name}
              style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
              onError={(e) => { e.currentTarget.style.display = 'none'; }} />
          </div>
        ))}
        {overflow > 0 && (
          <div style={{
            width: 30, height: 30, borderRadius: 6,
            background: '#F8FAFC', border: '2px solid #FFFFFF',
            marginLeft: -8, flexShrink: 0,
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontSize: 11, fontWeight: 600, color: '#64748B',
            boxShadow: '0 1px 2px rgba(15,23,42,0.06)',
          }}>+{overflow}</div>
        )}
      </div>
      {quantity > 1 && items.length === 1 && (
        <span style={{ fontSize: 12, color: '#94A3B8', fontVariantNumeric: 'tabular-nums' }}>{quantity}×</span>
      )}
    </div>
  );
}

const tabs = [
  { key: 'all', label: 'Alle' },
  { key: 'registered', label: 'Angemeldet' },
  { key: 'negotiation', label: 'In Verhandlung' },
  { key: 'received', label: 'Erhalten' },
  { key: 'review', label: 'In Prüfung' },
  { key: 'hold', label: 'Auf Hold' },
  { key: 'approved', label: 'Genehmigt' },
  { key: 'refunded', label: 'Erstattet' },
  { key: 'rejected', label: 'Abgelehnt' },
  { key: 'closed', label: 'Geschlossen' },
];

const statusConfig = {
  hold:        { label: 'Auf Hold',      dot: '#F97316' },
  review:      { label: 'In Prüfung',    dot: '#3B82F6' },
  registered:  { label: 'Angemeldet',    dot: '#94A3B8' },
  negotiation: { label: 'In Verhandlung',dot: '#A855F7' },
  received:    { label: 'Erhalten',      dot: '#0EA5E9' },
  approved:    { label: 'Genehmigt',     dot: '#10B981' },
  refunded:    { label: 'Erstattet',     dot: '#6366F1' },
  rejected:    { label: 'Abgelehnt',     dot: '#EF4444' },
  closed:      { label: 'Geschlossen',   dot: '#64748B' },
};

const decisionConfig = {
  refund:   'Erstattung',
  exchange: 'Umtausch',
  credit:   'Gutschrift',
  keep:     'Behalten',
};

const PAGE_SIZE_OPTIONS = [10, 25, 50, 100];

function KpiItem({ label, value, isFirst, isLast }) {
  return (
    <div style={{
      flex: 1, minWidth: 0,
      paddingLeft: isFirst ? 0 : 24,
      paddingRight: isLast ? 0 : 24,
      borderRight: isLast ? 'none' : '1px solid #E5E7EB',
    }}>
      <div style={{ fontSize: 11, fontWeight: 500, color: '#6B7280', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: 10 }}>
        {label}
      </div>
      <div style={{ fontSize: 32, fontWeight: 600, color: '#1A1F36', lineHeight: 1, letterSpacing: '-0.02em', fontVariantNumeric: 'tabular-nums' }}>
        {value}
      </div>
    </div>
  );
}

function StatusBadge({ status }) {
  const c = statusConfig[status];
  if (!c) return null;
  return (
    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 7, fontSize: 12.5, color: '#334155', fontWeight: 500 }}>
      <span style={{ width: 6, height: 6, borderRadius: '50%', background: c.dot, flexShrink: 0 }} />
      {c.label}
    </span>
  );
}

export default function Returns() {
  const [activeTab, setActiveTab] = useState('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [decisionFilter, setDecisionFilter] = useState('all');
  const [dateFilter, setDateFilter] = useState('all');
  const [sortConfig, setSortConfig] = useState({ key: null, direction: 'asc' });
  const [pageSize, setPageSize] = useState(25);
  const [page, setPage] = useState(1);
  const navigate = useNavigate();

  const { data: returnRequests = [], isLoading } = useQuery({
    queryKey: ['returnRequests'],
    queryFn: () => base44.entities.ReturnRequest.list('-created_date', 100),
  });

  const mapStatus = (s) => ({ pending: 'open', approved: 'approved', rejected: 'rejected', completed: 'refunded' }[s] || 'open');
  const mapDecision = (o) => ({ refund: 'refund', exchange: 'exchange', voucher: 'credit', keep_discount: 'keep', return_shipping: 'refund', shop_now: null }[o] || null);

  const transformedReturns = useMemo(() => returnRequests.map((req) => ({
    id: req.id,
    orderNumber: req.order_number,
    date: req.created_date ? new Date(req.created_date).toLocaleDateString('de-DE') : '-',
    customerName: req.customer_email?.split('@')[0] || 'Kunde',
    customerEmail: req.customer_email,
    status: mapStatus(req.status),
    articleCount: req.selected_items?.length || 0,
    refundAmount: `€${(req.selected_items?.reduce((sum, item) => sum + (parseFloat(item.price?.replace(/[^\d,.-]/g, '').replace(',', '.')) || 0), 0) || 0).toFixed(2).replace('.', ',')}`,
    decision: mapDecision(req.chosen_option),
  })), [returnRequests]);

  const allReturns = useMemo(() => [...transformedReturns, ...mockReturns], [transformedReturns]);

  const tabCounts = useMemo(() => {
    const counts = { all: allReturns.length };
    tabs.forEach(t => { if (t.key !== 'all') counts[t.key] = allReturns.filter(r => r.status === t.key).length; });
    return counts;
  }, [allReturns]);

  const kpis = useMemo(() => {
    const c = { negotiation: 0, received: 0, hold: 0, approved: 0, refunded: 0, closed: 0 };
    allReturns.forEach(r => {
      if (r.status === 'negotiation') c.negotiation++;
      else if (r.status === 'received') c.received++;
      else if (r.status === 'hold') c.hold++;
      else if (r.status === 'approved') c.approved++;
      else if (r.status === 'refunded') c.refunded++;
      else if (r.status === 'closed') c.closed++;
    });
    return c;
  }, [allReturns]);

  const handleSort = (key) => setSortConfig(prev => prev.key === key ? { key, direction: prev.direction === 'asc' ? 'desc' : 'asc' } : { key, direction: 'asc' });

  const SortIcon = ({ column }) => {
    if (sortConfig.key !== column) return <ArrowUpDown size={12} style={{ marginLeft: 4, color: '#94A3B8' }} />;
    const Icon = sortConfig.direction === 'asc' ? ArrowUp : ArrowDown;
    return <Icon size={12} style={{ marginLeft: 4, color: '#6366F1' }} />;
  };

  const statusOrder = ['open', 'registered', 'review', 'hold', 'approved', 'refunded', 'rejected'];

  const filteredAndSorted = useMemo(() => {
    let result = allReturns;
    if (activeTab !== 'all') result = result.filter(i => i.status === activeTab);
    if (searchTerm.trim()) {
      const t = searchTerm.toLowerCase();
      result = result.filter(i =>
        i.orderNumber?.toLowerCase().includes(t) ||
        i.customerName?.toLowerCase().includes(t) ||
        i.customerEmail?.toLowerCase().includes(t)
      );
    }
    if (decisionFilter !== 'all') {
      result = result.filter(i => i.decision === decisionFilter);
    }
    if (dateFilter !== 'all') {
      const presetDays = { today: 0, yesterday: 1, '7d': 7, '30d': 30, '90d': 90, '180d': 180, '365d': 365 };
      const days = presetDays[dateFilter];
      const parseDate = (s) => {
        if (!s || s === '-') return 0;
        const parts = s.split('.');
        return parts.length === 3 ? new Date(parts[2], parts[1] - 1, parts[0]).getTime() : new Date(s).getTime();
      };
      if (days === 0) {
        const startOfDay = new Date(); startOfDay.setHours(0, 0, 0, 0);
        result = result.filter(i => parseDate(i.date) >= startOfDay.getTime());
      } else if (days !== undefined) {
        const cutoff = Date.now() - days * 24 * 60 * 60 * 1000;
        result = result.filter(i => parseDate(i.date) >= cutoff);
      }
    }
    if (sortConfig.key) {
      result = [...result].sort((a, b) => {
        let aVal, bVal;
        switch (sortConfig.key) {
          case 'id': aVal = String(a.id); bVal = String(b.id); break;
          case 'orderNumber': aVal = a.orderNumber || ''; bVal = b.orderNumber || ''; break;
          case 'date': {
            const p = (s) => {
              if (!s || s === '-') return new Date(0);
              const parts = s.split('.');
              return parts.length === 3 ? new Date(parts[2], parts[1] - 1, parts[0]) : new Date(s);
            };
            aVal = p(a.date); bVal = p(b.date); break;
          }
          case 'customer': aVal = (a.customerName || '').toLowerCase(); bVal = (b.customerName || '').toLowerCase(); break;
          case 'status': aVal = statusOrder.indexOf(a.status); bVal = statusOrder.indexOf(b.status); break;
          case 'articleCount': aVal = a.articleCount || 0; bVal = b.articleCount || 0; break;
          case 'refundAmount': {
            const p = (s) => parseFloat((s || '').replace(/[€\s]/g, '').replace(',', '.')) || 0;
            aVal = p(a.refundAmount); bVal = p(b.refundAmount); break;
          }
          case 'decision': aVal = a.decision || 'zzz'; bVal = b.decision || 'zzz'; break;
          default: return 0;
        }
        if (aVal < bVal) return sortConfig.direction === 'asc' ? -1 : 1;
        if (aVal > bVal) return sortConfig.direction === 'asc' ? 1 : -1;
        return 0;
      });
    }
    return result;
  }, [activeTab, searchTerm, decisionFilter, dateFilter, allReturns, sortConfig]);

  const totalPages = Math.max(1, Math.ceil(filteredAndSorted.length / pageSize));
  const currentPage = Math.min(page, totalPages);
  const pageStart = (currentPage - 1) * pageSize;
  const displayedReturns = filteredAndSorted.slice(pageStart, pageStart + pageSize);

  // Reset to page 1 when filters change
  React.useEffect(() => { setPage(1); }, [activeTab, searchTerm, pageSize]);

  const thStyle = {
    padding: '10px 16px', textAlign: 'left', fontSize: 11, fontWeight: 600,
    color: '#6B7280', textTransform: 'uppercase', letterSpacing: '0.04em',
    borderBottom: '1px solid #E5E7EB',
    cursor: 'pointer', userSelect: 'none', whiteSpace: 'nowrap',
  };
  const tdStyle = {
    padding: '14px 16px', fontSize: 13, color: '#0F172A', borderBottom: '1px solid #F1F5F9',
    verticalAlign: 'middle',
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      <div>
        <h1 style={{ fontSize: 24, fontWeight: 700, color: '#1A1F36', margin: 0, letterSpacing: '-0.01em' }}>Retouren</h1>
        <p style={{ fontSize: 14, color: '#6B7280', margin: '6px 0 0', maxWidth: 640 }}>
          Jede Rücksendung vom Eingang bis zur Erstattung — filtere nach Status, um schnell das zu sehen, was gerade Handlung braucht.
        </p>
      </div>

      {/* Suchleiste + Filter */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
        <div style={{ position: 'relative', width: 320, flexShrink: 0 }}>
          <Search size={14} style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: '#94A3B8' }} />
          <input
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Nach ID, Kunde oder Bestellung suchen…"
            style={{
              width: '100%', padding: '8px 12px 8px 34px', fontSize: 13,
              border: '1px solid #E5E7EB', borderRadius: 8, background: '#FFF',
              outline: 'none', color: '#0F172A',
            }}
          />
        </div>

        <Select value={decisionFilter} onValueChange={setDecisionFilter}>
          <SelectTrigger className="h-9 w-[180px] text-sm"><SelectValue placeholder="Entscheidung" /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Alle Entscheidungen</SelectItem>
            <SelectItem value="refund">Erstattet</SelectItem>
            <SelectItem value="exchange">Umgetauscht</SelectItem>
            <SelectItem value="credit">Gutschein erstellt</SelectItem>
            <SelectItem value="keep">Behalten (Partial Refund)</SelectItem>
          </SelectContent>
        </Select>

        <ResolvieDatePicker
          value={dateFilter}
          onChange={setDateFilter}
          clearValue="all"
          clearLabel="Zeitraum"
        />

        {(searchTerm || decisionFilter !== 'all' || dateFilter !== 'all') && (
          <button
            onClick={() => { setSearchTerm(''); setDecisionFilter('all'); setDateFilter('all'); }}
            style={{
              display: 'inline-flex', alignItems: 'center', gap: 5,
              height: 36, padding: '0 12px',
              fontSize: 13, fontWeight: 500, color: '#6B7280',
              background: 'transparent', border: '1px solid #E5E7EB',
              borderRadius: 8, cursor: 'pointer', transition: 'all 120ms',
            }}
            onMouseEnter={e => { e.currentTarget.style.background = '#FEF2F2'; e.currentTarget.style.borderColor = '#FECACA'; e.currentTarget.style.color = '#DC2626'; }}
            onMouseLeave={e => { e.currentTarget.style.background = 'transparent'; e.currentTarget.style.borderColor = '#E5E7EB'; e.currentTarget.style.color = '#6B7280'; }}>
            <XCircle size={14} />
            Filter zurücksetzen
          </button>
        )}
      </div>

      {/* Kategorie-Tabs */}
      <div style={{ display: 'flex', alignItems: 'center' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 2, flexWrap: 'wrap', flex: 1, minWidth: 0 }}>
          {tabs.map(tab => {
            const active = activeTab === tab.key;
            const meta = tabMeta[tab.key] || {};
            return (
              <button key={tab.key} onClick={() => setActiveTab(tab.key)}
                title={meta.description}
                style={{
                  background: active ? '#EEF2FF' : 'transparent',
                  border: active ? '1px solid #C7D2FE' : '1px solid transparent',
                  cursor: 'pointer',
                  padding: '5px 8px', fontSize: 12.5, fontWeight: active ? 600 : 500,
                  color: active ? '#4338CA' : '#6B7280',
                  borderRadius: 7, transition: 'all 120ms',
                  display: 'inline-flex', alignItems: 'center', gap: 5,
                  whiteSpace: 'nowrap', flexShrink: 0,
                }}
                onMouseEnter={e => { if (!active) e.currentTarget.style.background = '#F8FAFC'; }}
                onMouseLeave={e => { if (!active) e.currentTarget.style.background = 'transparent'; }}>
                {tab.label}
                <span style={{
                  fontSize: 10.5, fontWeight: 600,
                  color: active ? '#6366F1' : '#9CA3AF',
                  background: active ? '#FFFFFF' : '#F1F5F9',
                  padding: '0 5px', borderRadius: 999,
                  fontVariantNumeric: 'tabular-nums', minWidth: 16, textAlign: 'center', lineHeight: '16px',
                }}>
                  {tabCounts[tab.key] || 0}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Tab-Beschreibung — erklärt den aktuell gewählten Status */}
      {tabMeta[activeTab]?.description && (
        <div style={{
          display: 'flex', alignItems: 'flex-start', gap: 8,
          padding: '10px 14px', marginTop: -8,
          background: '#F8FAFC', border: '1px solid #F1F5F9', borderRadius: 8,
          fontSize: 12.5, color: '#475569', lineHeight: 1.5,
        }}>
          {(() => { const I = tabMeta[activeTab].icon; return I ? <I size={14} strokeWidth={1.8} style={{ color: '#64748B', flexShrink: 0, marginTop: 2 }} /> : null; })()}
          <span>{tabMeta[activeTab].description}</span>
        </div>
      )}

      {/* Table */}
      <div style={{ background: '#FFF', border: '1px solid #E5E7EB', borderRadius: 12, overflow: 'hidden' }}>
        {isLoading && (
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 32, color: '#6B7280', fontSize: 13 }}>
            <Loader2 size={16} style={{ marginRight: 8 }} />
            Lade Retouren…
          </div>
        )}
        <table style={{ width: '100%', borderCollapse: 'collapse', tableLayout: 'auto' }}>
          <thead>
            <tr style={{ background: '#FAFBFC' }}>
              <th style={thStyle} onClick={() => handleSort('id')}><span style={{ display: 'inline-flex', alignItems: 'center' }}>ID <SortIcon column="id" /></span></th>
              <th style={thStyle} onClick={() => handleSort('orderNumber')}><span style={{ display: 'inline-flex', alignItems: 'center' }}>Bestellung <SortIcon column="orderNumber" /></span></th>
              <th style={thStyle} onClick={() => handleSort('date')}><span style={{ display: 'inline-flex', alignItems: 'center' }}>Datum <SortIcon column="date" /></span></th>
              <th style={thStyle} onClick={() => handleSort('customer')}><span style={{ display: 'inline-flex', alignItems: 'center' }}>Kunde <SortIcon column="customer" /></span></th>
              <th style={thStyle} onClick={() => handleSort('status')}><span style={{ display: 'inline-flex', alignItems: 'center' }}>Status <SortIcon column="status" /></span></th>
              <th style={thStyle} onClick={() => handleSort('articleCount')}><span style={{ display: 'inline-flex', alignItems: 'center' }}>Artikel <SortIcon column="articleCount" /></span></th>
              <th style={{ ...thStyle, textAlign: 'right' }} onClick={() => handleSort('refundAmount')}><span style={{ display: 'inline-flex', alignItems: 'center' }}>Erstattung <SortIcon column="refundAmount" /></span></th>
              <th style={thStyle} onClick={() => handleSort('decision')}><span style={{ display: 'inline-flex', alignItems: 'center' }}>Entscheidung <SortIcon column="decision" /></span></th>
              <th style={{ ...thStyle, cursor: 'default', width: 32 }}></th>
            </tr>
          </thead>
          <tbody>
            {displayedReturns.length === 0 ? (
              <tr><td colSpan={9} style={{ padding: 48, textAlign: 'center', color: '#94A3B8', fontSize: 13 }}>Keine Retouren gefunden.</td></tr>
            ) : displayedReturns.map((item) => (
              <tr key={item.id}
                onClick={() => navigate(createPageUrl('ReturnDetail') + `?id=${item.id}`)}
                onMouseEnter={e => e.currentTarget.style.background = '#FAFBFC'}
                onMouseLeave={e => e.currentTarget.style.background = '#FFF'}
                style={{ cursor: 'pointer', transition: 'background 100ms' }}>
                <td style={{ ...tdStyle, color: '#6B7280', fontVariantNumeric: 'tabular-nums' }}>#{item.id}</td>
                <td style={{ ...tdStyle, color: '#6366F1', fontWeight: 500, fontVariantNumeric: 'tabular-nums' }}>#{item.orderNumber}</td>
                <td style={{ ...tdStyle, color: '#6B7280', fontVariantNumeric: 'tabular-nums' }}>{item.date}</td>
                <td style={tdStyle}>
                  <div style={{ fontWeight: 500 }}>{item.customerName}</div>
                  <div style={{ fontSize: 12, color: '#9CA3AF', marginTop: 2 }}>{item.customerEmail}</div>
                </td>
                <td style={tdStyle}><StatusBadge status={item.status} /></td>
                <td style={tdStyle}>
                  <ItemThumbnails items={item.items || []} quantity={item.articleCount} />
                </td>
                <td style={{ ...tdStyle, textAlign: 'right', fontWeight: 500, fontVariantNumeric: 'tabular-nums' }}>{item.refundAmount}</td>
                <td style={tdStyle}>
                  {item.decision ? <span style={{ color: '#475569' }}>{decisionConfig[item.decision]}</span> : <span style={{ color: '#CBD5E1' }}>—</span>}
                </td>
                <td style={{ ...tdStyle, width: 32 }}><ChevronRight size={15} style={{ color: '#CBD5E1' }} /></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Footer: page size + pagination */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 16, flexWrap: 'wrap' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <span style={{ fontSize: 12.5, color: '#6B7280' }}>Zeige</span>
          <Select value={String(pageSize)} onValueChange={(v) => setPageSize(Number(v))}>
            <SelectTrigger className="h-8 w-[80px] text-xs tabular-nums">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {PAGE_SIZE_OPTIONS.map(n => <SelectItem key={n} value={String(n)}>{n}</SelectItem>)}
            </SelectContent>
          </Select>
          <span style={{ fontSize: 12.5, color: '#6B7280', fontVariantNumeric: 'tabular-nums' }}>
            {filteredAndSorted.length === 0 ? 0 : pageStart + 1}–{Math.min(pageStart + pageSize, filteredAndSorted.length)} von {filteredAndSorted.length}
          </span>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
          <PagBtn disabled={currentPage === 1} onClick={() => setPage(p => Math.max(1, p - 1))}>Zurück</PagBtn>
          {buildPageList(currentPage, totalPages).map((p, i) =>
            p === '…'
              ? <span key={`e${i}`} style={{ color: '#CBD5E1', padding: '0 4px', fontSize: 13 }}>…</span>
              : <PagBtn key={p} active={p === currentPage} onClick={() => setPage(p)}>{p}</PagBtn>
          )}
          <PagBtn disabled={currentPage === totalPages} onClick={() => setPage(p => Math.min(totalPages, p + 1))}>Weiter</PagBtn>
        </div>
      </div>
    </div>
  );
}

function buildPageList(current, total) {
  if (total <= 7) return Array.from({ length: total }, (_, i) => i + 1);
  const pages = new Set([1, total, current, current - 1, current + 1]);
  const list = [...pages].filter(p => p >= 1 && p <= total).sort((a, b) => a - b);
  const result = [];
  list.forEach((p, i) => {
    if (i > 0 && p - list[i - 1] > 1) result.push('…');
    result.push(p);
  });
  return result;
}

function PagBtn({ children, active, disabled, onClick }) {
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      style={{
        padding: '6px 12px', fontSize: 12.5, fontWeight: active ? 600 : 500,
        border: active ? 'none' : '1px solid #E5E7EB',
        background: active ? '#6366F1' : '#FFF',
        color: active ? '#FFF' : disabled ? '#CBD5E1' : '#475569',
        borderRadius: 7, cursor: disabled ? 'not-allowed' : 'pointer',
        fontVariantNumeric: 'tabular-nums',
        opacity: disabled ? 0.6 : 1,
      }}>{children}</button>
  );
}
