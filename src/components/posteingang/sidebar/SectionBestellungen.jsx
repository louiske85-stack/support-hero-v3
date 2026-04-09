import React, { useState } from 'react';
import { ChevronRight } from 'lucide-react';
import SidebarAccordion from './SidebarAccordion';
import ShopifyBagIcon from './ShopifyBagIcon';
import OrderExpandedDetail from './OrderExpandedDetail';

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

function OrderCard({ order, expanded, onToggle }) {
  const [hov, setHov] = useState(false);

  if (!expanded) {
    return (
      <button
        onClick={onToggle}
        onMouseEnter={() => setHov(true)} onMouseLeave={() => setHov(false)}
        style={{
          width: '100%', display: 'flex', alignItems: 'center',
          padding: '8px 4px', background: hov ? '#F8FAFC' : 'transparent',
          border: 'none', borderBottom: '1px solid #F1F5F9',
          cursor: 'pointer', gap: 6, transition: 'background 0.1s',
        }}
      >
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
            <span style={{ fontSize: 12, fontWeight: 600, color: '#1E293B' }}>#{order.id}</span>
            <span style={{ fontSize: 12, fontWeight: 600, color: '#1E293B' }}>{order.total}</span>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', marginTop: 2 }}>
            <span style={{ fontSize: 11, color: '#94A3B8' }}>{order.date}</span>
            <span style={{ fontSize: 11, color: '#94A3B8' }}>{order.statusText}</span>
          </div>
        </div>
        <ChevronRight size={12} color="#94A3B8" strokeWidth={1.5} style={{ flexShrink: 0 }} />
      </button>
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
      <button
        onClick={onToggle}
        onMouseEnter={() => setHov(true)} onMouseLeave={() => setHov(false)}
        style={{
          width: '100%', display: 'flex', alignItems: 'center',
          padding: '10px 12px', background: 'transparent',
          border: 'none', cursor: 'pointer', gap: 8,
        }}
      >
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
            <span style={{ fontSize: 13, fontWeight: 600, color: '#1E293B' }}>#{order.id}</span>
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
      </button>
      <OrderExpandedDetail order={order} />
    </div>
  );
}

export default function SectionBestellungen() {
  const [expandedId, setExpandedId] = useState(DEMO_ORDERS[0].id);
  const toggle = (id) => setExpandedId(prev => prev === id ? null : id);

  return (
    <SidebarAccordion title={<>Bestellungen <span style={{ fontSize: 12, color: '#94A3B8', fontWeight: 400 }}>({DEMO_ORDERS.length})</span></>} icon={<ShopifyBagIcon size={14} color="#94A3B8" />}>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
        {DEMO_ORDERS.map(order => (
          <OrderCard
            key={order.id} order={order}
            expanded={expandedId === order.id}
            onToggle={() => toggle(order.id)}
          />
        ))}
      </div>
    </SidebarAccordion>
  );
}