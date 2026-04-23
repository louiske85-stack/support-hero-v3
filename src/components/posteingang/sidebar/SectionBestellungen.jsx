import React, { useState, useMemo, useEffect } from 'react';
import { ChevronRight, Plus, X, Copy, Check } from 'lucide-react';
import SidebarAccordion from './SidebarAccordion';
import ShopifyBagIcon from './ShopifyBagIcon';
import OrderExpandedDetail from './OrderExpandedDetail';
import Tooltip from '@/components/shared/Tooltip';
import LinkOrderDialog from './LinkOrderDialog';
import { useToast } from '@/components/ui/use-toast';

// Deterministischer Hash → jede Kunden-Identität bekommt eine stabile, eigene Bestell-Liste.
function hash(s) {
  let h = 0;
  for (let i = 0; i < (s || '').length; i++) h = ((h << 5) - h) + s.charCodeAt(i);
  return Math.abs(h);
}

// Pool möglicher Produkte — 8 generische Artikel. Tickets mit passenden Subjects
// bekommen passende Produkte, der Rest fällt auf Standard-Cosmetic-Produkte zurück.
const PRODUCT_POOL = [
  { name: 'Hydra Serum 30ml',      variant: '30ml · Naturkosmetik', price: '52.80' },
  { name: 'Rose Toner 100ml',      variant: '100ml · Naturkosmetik', price: '20.00' },
  { name: 'Vitamin C Cream 50ml',  variant: '50ml · Naturkosmetik', price: '34.90' },
  { name: 'Arctic Pro Winterjacke', variant: 'Größe L · Navy',       price: '149.00' },
  { name: 'Blue Jacket',            variant: 'Größe M · Blau',       price: '89.00' },
  { name: 'Red Pants',              variant: 'Größe L · Rot',        price: '69.00' },
  { name: 'Anti-Aging Set',         variant: 'Komplett-Set · Premium', price: '79.50' },
  { name: 'Proben-Set',             variant: '5-teilig · Mini',       price: '10.00' },
];

// Versucht aus dem Ticket-Subject ein passendes Produkt zu finden.
function productFromSubject(subject) {
  const s = (subject || '').toLowerCase();
  if (s.includes('jacke') || s.includes('jacket')) return PRODUCT_POOL[3];
  if (s.includes('hose')) return PRODUCT_POOL[5];
  if (s.includes('cream') || s.includes('creme')) return PRODUCT_POOL[2];
  if (s.includes('serum')) return PRODUCT_POOL[0];
  if (s.includes('blau')) return PRODUCT_POOL[4];
  return null;
}

// Liefert 1–3 Bestellungen für einen Kunden, deterministisch per Hash.
// Wenn das Ticket eine Bestellnummer im Subject enthält, wird die als erste Bestellung
// übernommen, damit die Sidebar den zum Ticket passenden Kontext zeigt.
function deriveOrdersForCustomer(conversation) {
  if (!conversation) return [];
  const seed = conversation.customerEmail || conversation.customerId || conversation.id || 'default';
  const h = hash(seed);
  const count = 1 + (h % 3); // 1 bis 3 Bestellungen

  // Primäre Bestellung: wenn im Subject eine Bestellnr steht (#4821), die nehmen.
  const subjectOrderMatch = (conversation.subject || '').match(/#(\d{3,})/);
  const ticketOrderId = subjectOrderMatch ? subjectOrderMatch[1] : null;
  const contextualProduct = productFromSubject(conversation.subject) || PRODUCT_POOL[h % PRODUCT_POOL.length];

  const orders = [];
  const pad = n => String(n).padStart(2, '0');
  const daysAgo = (n) => {
    const d = new Date(Date.now() - n * 86400000);
    return `${pad(d.getDate())}.${pad(d.getMonth() + 1)}.${d.getFullYear()}`;
  };
  const shortDate = (n) => {
    const d = new Date(Date.now() - n * 86400000);
    return `${pad(d.getDate())}.${pad(d.getMonth() + 1)}.`;
  };

  // Erste Bestellung: kontextuell zum Ticket.
  const primaryId = ticketOrderId || String(5000 + (h % 9000));
  const qty = 1;
  const priceNum = parseFloat(contextualProduct.price);
  const totalNum = priceNum * qty;
  const orderDaysAgo = 1 + (h % 14);
  orders.push({
    id: primaryId,
    date: daysAgo(orderDaysAgo),
    total: `${totalNum.toFixed(2)} EUR`,
    statusText: 'Bezahlt · Versendet',
    products: [{ ...contextualProduct, qty }],
    subtotal: `${totalNum.toFixed(2)} EUR`,
    discount: null,
    shipping: 'Kostenlos',
    address: `${conversation.customerName || 'Kunde'}\nMusterstraße ${10 + (h % 80)}\n${80000 + (h % 20000)} ${['München', 'Berlin', 'Hamburg', 'Köln'][h % 4]}`,
    carrier: ['DHL', 'DPD', 'Hermes', 'GLS'][h % 4],
    tracking: `DE${String(h).padStart(12, '0').slice(0, 12)}`,
    trackingUrl: `https://www.dhl.de/de/privatkunden/pakete-empfangen/sendungsverfolgung.html?piececode=DE${String(h).padStart(12, '0').slice(0, 12)}`,
    orderDate: shortDate(orderDaysAgo),
    confirmedDate: shortDate(orderDaysAgo),
    shippedDate: shortDate(Math.max(0, orderDaysAgo - 1)),
    deliveredDate: orderDaysAgo > 2 ? shortDate(Math.max(0, orderDaysAgo - 2)) : '',
  });

  // Weitere historische Bestellungen.
  for (let i = 1; i < count; i++) {
    const p = PRODUCT_POOL[(h + i * 3) % PRODUCT_POOL.length];
    const priceN = parseFloat(p.price);
    const days = 30 + ((h + i * 17) % 180);
    orders.push({
      id: String(5000 + ((h + i * 37) % 9000)),
      date: daysAgo(days),
      total: `${priceN.toFixed(2)} EUR`,
      statusText: i === 1 && (h % 5 === 0) ? 'Erstattet' : 'Bezahlt · Zugestellt',
      products: [{ ...p, qty: 1 }],
      subtotal: `${priceN.toFixed(2)} EUR`,
      discount: null,
      shipping: 'Kostenlos',
      address: `${conversation.customerName || 'Kunde'}\nMusterstraße ${10 + (h % 80)}\n${80000 + (h % 20000)} ${['München', 'Berlin', 'Hamburg', 'Köln'][h % 4]}`,
      carrier: null,
      tracking: null,
      orderDate: shortDate(days),
      confirmedDate: shortDate(days),
      shippedDate: shortDate(Math.max(0, days - 1)),
      deliveredDate: shortDate(Math.max(0, days - 3)),
    });
  }
  return orders;
}

function CopyNumber({ value }) {
  const [copied, setCopied] = useState(false);
  const handle = (e) => {
    e.stopPropagation();
    navigator.clipboard.writeText(value);
    setCopied(true);
    setTimeout(() => setCopied(false), 1400);
  };
  return (
    <button onClick={handle}
      aria-label={copied ? 'Kopiert' : 'Bestellnummer kopieren'}
      style={{
        width: 20, height: 20, borderRadius: 4,
        display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
        background: 'transparent', border: 'none', cursor: 'pointer', padding: 0,
        color: copied ? '#10B981' : '#94A3B8',
      }}
      onMouseEnter={e => e.currentTarget.style.background = '#F1F5F9'}
      onMouseLeave={e => e.currentTarget.style.background = 'transparent'}>
      {copied ? <Check size={11} strokeWidth={2.4} /> : <Copy size={11} strokeWidth={1.8} />}
    </button>
  );
}

function OrderCard({ order, expanded, onToggle, onRemove, onRefund, onCancel }) {
  const [hov, setHov] = useState(false);

  if (!expanded) {
    return (
      <div
        onMouseEnter={() => setHov(true)} onMouseLeave={() => setHov(false)}
        onClick={onToggle}
        role="button" tabIndex={0}
        onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onToggle(); } }}
        style={{
          display: 'flex', alignItems: 'center',
          background: hov ? '#F8FAFC' : 'transparent',
          borderBottom: '1px solid #F1F5F9',
          transition: 'background 120ms',
          cursor: 'pointer',
          padding: '8px 4px', gap: 6,
        }}
      >
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
              <span style={{ fontSize: 12, fontWeight: 600, color: '#1E293B' }}>#{order.id}</span>
              <CopyNumber value={order.id} />
            </span>
            <span style={{ fontSize: 12, fontWeight: 600, color: '#1E293B', fontVariantNumeric: 'tabular-nums' }}>{order.total}</span>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', marginTop: 2 }}>
            <span style={{ fontSize: 11, color: '#94A3B8' }}>{order.date}</span>
            <span style={{ fontSize: 11, color: '#94A3B8' }}>{order.statusText}</span>
          </div>
        </div>
        {hov && onRemove ? (
          <button
            onClick={(e) => { e.stopPropagation(); onRemove(); }}
            title="Bestellung entfernen"
            aria-label={`Bestellung #${order.id} entfernen`}
            style={{
              width: 20, height: 20, borderRadius: 4,
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              background: 'transparent', border: 'none', cursor: 'pointer', padding: 0,
              flexShrink: 0,
              transition: 'background 120ms, color 120ms',
              color: '#94A3B8',
            }}
            onMouseEnter={e => { e.currentTarget.style.background = '#FEF2F2'; e.currentTarget.style.color = '#EF4444'; }}
            onMouseLeave={e => { e.currentTarget.style.background = 'transparent'; e.currentTarget.style.color = '#94A3B8'; }}
          >
            <X size={12} strokeWidth={2} />
          </button>
        ) : (
          <ChevronRight size={12} color="#94A3B8" strokeWidth={1.5} style={{ flexShrink: 0, width: 20, height: 20, padding: '4px 0' }} />
        )}
      </div>
    );
  }

  return (
    <div style={{
      border: '1px solid #E2E8F0',
      borderRadius: 8,
      background: '#FFFFFF',
      overflow: 'hidden',
    }}>
      <div
        onClick={onToggle}
        role="button" tabIndex={0}
        onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onToggle(); } }}
        onMouseEnter={() => setHov(true)} onMouseLeave={() => setHov(false)}
        style={{
          width: '100%', display: 'flex', alignItems: 'center',
          padding: '10px 12px', background: 'transparent',
          cursor: 'pointer', gap: 8,
        }}
      >
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
              <span style={{ fontSize: 13, fontWeight: 600, color: '#1E293B' }}>#{order.id}</span>
              <CopyNumber value={order.id} />
            </span>
            <span style={{ fontSize: 13, fontWeight: 600, color: '#1E293B', fontVariantNumeric: 'tabular-nums' }}>{order.total}</span>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', marginTop: 3 }}>
            <span style={{ fontSize: 11, color: '#94A3B8' }}>{order.date}</span>
            <span style={{ fontSize: 11, color: '#94A3B8' }}>{order.statusText}</span>
          </div>
        </div>
        <ChevronRight
          size={13} color="#94A3B8" strokeWidth={1.5}
          style={{ transition: 'transform 200ms ease', flexShrink: 0, transform: 'rotate(90deg)' }}
        />
      </div>
      <OrderExpandedDetail order={order} onRefund={onRefund} onCancel={onCancel} />
    </div>
  );
}

export default function SectionBestellungen({ conversation }) {
  const derived = useMemo(() => deriveOrdersForCustomer(conversation), [conversation?.customerEmail, conversation?.customerId, conversation?.id, conversation?.subject]);
  const [orders, setOrders] = useState(derived);
  const [expandedId, setExpandedId] = useState(derived[0]?.id || null);
  const [showLinkDialog, setShowLinkDialog] = useState(false);

  // Beim Ticket-Wechsel neue Bestellungen laden (Fix K4, K5).
  useEffect(() => {
    setOrders(derived);
    setExpandedId(derived[0]?.id || null);
  }, [derived]);

  const toggle = (id) => setExpandedId(prev => prev === id ? null : id);
  const toastCtx = useToast?.();
  const toast = toastCtx?.toast || (() => { /* graceful no-op */ });

  const handleRemove = (orderId) => {
    const removed = orders.find(o => o.id === orderId);
    setOrders(prev => prev.filter(o => o.id !== orderId));
    if (expandedId === orderId) setExpandedId(null);
    toast({
      title: 'Bestellung entfernt',
      description: `#${orderId} ist nicht mehr mit diesem Ticket verknüpft.`,
      action: removed ? {
        label: 'Rückgängig',
        onClick: () => setOrders(prev => [removed, ...prev]),
      } : undefined,
    });
  };

  // Fix K11: Erstatten mit Undo-Toast statt fake Success.
  const handleRefund = (order) => {
    const prevStatus = order.statusText;
    setOrders(prev => prev.map(o => o.id === order.id ? { ...o, statusText: 'Erstattung eingereicht' } : o));
    toast({
      title: `Erstattung für #${order.id} eingereicht`,
      description: `${order.total} wird auf das Originalzahlungsmittel zurückgebucht.`,
      action: {
        label: 'Rückgängig',
        onClick: () => setOrders(prev => prev.map(o => o.id === order.id ? { ...o, statusText: prevStatus } : o)),
      },
    });
  };

  const handleCancel = (order) => {
    const prevStatus = order.statusText;
    setOrders(prev => prev.map(o => o.id === order.id ? { ...o, statusText: 'Storniert' } : o));
    toast({
      title: `Bestellung #${order.id} storniert`,
      description: `Der Versandauftrag wurde zurückgezogen.`,
      action: {
        label: 'Rückgängig',
        onClick: () => setOrders(prev => prev.map(o => o.id === order.id ? { ...o, statusText: prevStatus } : o)),
      },
    });
  };

  const handleLink = (order) => {
    const newOrder = {
      id: String(order.id).replace(/\D/g, '') || String(Date.now()),
      date: order.date || new Date().toLocaleDateString('de-DE'),
      total: order.total || '—',
      statusText: 'Verknüpft',
      products: [],
      subtotal: order.total || '—', discount: null, shipping: '—',
      address: '', carrier: null, tracking: null,
    };
    if (orders.some(o => o.id === newOrder.id)) {
      toast({ title: 'Bereits verknüpft', description: `#${newOrder.id} ist schon zugeordnet.` });
      return;
    }
    setOrders(prev => [newOrder, ...prev]);
    setExpandedId(newOrder.id);
    toast({ title: 'Bestellung verknüpft', description: `${order.number} wurde dem Ticket zugeordnet.` });
  };

  return (
    <>
    <SidebarAccordion
      title={<>Bestellungen {orders.length > 0 && <span style={{ fontSize: 12, color: '#94A3B8', fontWeight: 400 }}>({orders.length})</span>}</>}
      icon={<ShopifyBagIcon size={14} color="#94A3B8" />}
      rightAction={{
        element: (
          <Tooltip label="Bestellung verknüpfen">
            <button
              onClick={() => setShowLinkDialog(true)}
              aria-label="Bestellung verknüpfen"
              onMouseEnter={e => e.currentTarget.style.background = '#F1F5F9'}
              onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
              style={{
                width: 22, height: 22, borderRadius: 5,
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                background: 'transparent', border: 'none', cursor: 'pointer', padding: 0,
              }}
            >
              <Plus size={14} color="#64748B" strokeWidth={2} />
            </button>
          </Tooltip>
        ),
      }}
    >
      <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
        {orders.length === 0 && (
          <div style={{ fontSize: 12, color: '#94A3B8', padding: '8px 4px' }}>Keine Bestellungen verknüpft.</div>
        )}
        {orders.map(order => (
          <OrderCard
            key={order.id} order={order}
            expanded={expandedId === order.id}
            onToggle={() => toggle(order.id)}
            onRemove={() => handleRemove(order.id)}
            onRefund={() => handleRefund(order)}
            onCancel={() => handleCancel(order)}
          />
        ))}
      </div>
    </SidebarAccordion>
    {showLinkDialog && (
      <LinkOrderDialog
        onClose={() => setShowLinkDialog(false)}
        onLink={handleLink}
      />
    )}
    </>
  );
}
