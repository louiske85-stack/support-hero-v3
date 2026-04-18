import React, { useState } from 'react';
import { ChevronRight, Link2, Trash2, Plus, X, Copy, Check } from 'lucide-react';
import SidebarAccordion from './SidebarAccordion';
import ShopifyBagIcon from './ShopifyBagIcon';
import OrderExpandedDetail from './OrderExpandedDetail';
import Tooltip from '@/components/shared/Tooltip';
import LinkOrderDialog from './LinkOrderDialog';
import { useToast } from '@/components/ui/use-toast';

const DEMO_ORDERS = [
  {
    id: '52425', date: '07.11.2025', total: '62.80 EUR',
    statusText: 'Bezahlt · Versendet',
    products: [
      { name: 'Hydra Serum 30ml', variant: '30ml · Naturkosmetik', qty: 1, price: '52.80' },
      { name: 'Rose Toner 100ml', variant: '100ml · Naturkosmetik', qty: 1, price: '20.00' },
    ],
    subtotal: '72.80 EUR', discount: '-10.00 EUR', shipping: 'Kostenlos',
    address: 'Lisa Müller\nMusterstraße 12\n1010 Wien',
    carrier: 'DHL', tracking: 'DE202410789012',
  },
  {
    id: '51998', date: '22.10.2025', total: '34.90 EUR',
    statusText: 'Bezahlt · Zugestellt',
    products: [
      { name: 'Vitamin C Cream 50ml', variant: '50ml · Naturkosmetik', qty: 1, price: '34.90' },
    ],
    subtotal: '34.90 EUR', discount: null, shipping: 'Kostenlos',
    address: 'Lisa Müller\nMusterstraße 12\n1010 Wien',
    carrier: 'DPD', tracking: 'AT12345678',
  },
  {
    id: '51203', date: '15.09.2025', total: '89.50 EUR',
    statusText: 'Erstattet',
    products: [
      { name: 'Anti-Aging Set', variant: 'Komplett-Set · Premium', qty: 1, price: '79.50' },
      { name: 'Proben-Set', variant: '5-teilig · Mini', qty: 1, price: '10.00' },
    ],
    subtotal: '89.50 EUR', discount: null, shipping: 'Kostenlos',
    address: 'Lisa Müller\nMusterstraße 12\n1010 Wien',
    carrier: null, tracking: null,
  },
];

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

function OrderCard({ order, expanded, onToggle, onRemove }) {
  const [hov, setHov] = useState(false);

  if (!expanded) {
    return (
      <div
        onMouseEnter={() => setHov(true)} onMouseLeave={() => setHov(false)}
        onClick={onToggle}
        role="button" tabIndex={0}
        onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onToggle(); } }}
        style={{
          position: 'relative',
          display: 'flex', alignItems: 'center',
          background: hov ? '#F8FAFC' : 'transparent',
          borderBottom: '1px solid #F1F5F9',
          transition: 'background 0.1s',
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
            <span style={{ fontSize: 12, fontWeight: 600, color: '#1E293B' }}>{order.total}</span>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', marginTop: 2 }}>
            <span style={{ fontSize: 11, color: '#94A3B8' }}>{order.date}</span>
            <span style={{ fontSize: 11, color: '#94A3B8' }}>{order.statusText}</span>
          </div>
        </div>
        <ChevronRight size={12} color="#94A3B8" strokeWidth={1.5} style={{ flexShrink: 0 }} />
        {hov && onRemove && (
          <button
            onClick={(e) => { e.stopPropagation(); if (confirm(`Bestellung #${order.id} aus diesem Ticket entfernen?`)) onRemove(); }}
            title="Bestellung entfernen"
            style={{
              position: 'absolute', right: 4, top: '50%', transform: 'translateY(-50%)',
              width: 22, height: 22, borderRadius: 5,
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              background: '#FFF', border: '1px solid #E2E8F0', cursor: 'pointer',
              padding: 0,
            }}
            onMouseEnter={e => { e.currentTarget.style.background = '#FEF2F2'; e.currentTarget.style.borderColor = '#FECACA'; }}
            onMouseLeave={e => { e.currentTarget.style.background = '#FFF'; e.currentTarget.style.borderColor = '#E2E8F0'; }}
          >
            <X size={12} color="#94A3B8" strokeWidth={2} />
          </button>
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
      boxShadow: '0 1px 3px rgba(0,0,0,0.04)',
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
            <span style={{ fontSize: 13, fontWeight: 600, color: '#1E293B' }}>{order.total}</span>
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
      <OrderExpandedDetail order={order} />
    </div>
  );
}

export default function SectionBestellungen() {
  const [orders, setOrders] = useState(DEMO_ORDERS);
  const [expandedId, setExpandedId] = useState(DEMO_ORDERS[0].id);
  const [showLinkDialog, setShowLinkDialog] = useState(false);
  const toggle = (id) => setExpandedId(prev => prev === id ? null : id);
  const toastCtx = useToast?.();
  const toast = toastCtx?.toast || ((opts) => console.log('toast:', opts));

  const handleRemove = (orderId) => {
    setOrders(prev => prev.filter(o => o.id !== orderId));
    if (expandedId === orderId) setExpandedId(null);
    toast({ title: 'Bestellung entfernt', description: `#${orderId} ist nicht mehr mit diesem Ticket verknüpft.` });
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
      title={<>Bestellungen <span style={{ fontSize: 12, color: '#94A3B8', fontWeight: 400 }}>({orders.length})</span></>}
      icon={<ShopifyBagIcon size={14} color="#94A3B8" />}
      rightAction={{
        element: (
          <Tooltip label="Bestellung verknüpfen">
            <button
              onClick={() => setShowLinkDialog(true)}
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