import React, { useState } from 'react';
import { ShoppingBag, Search } from 'lucide-react';

const card = { background: '#FFFFFF', border: '1px solid #E2E8F0', borderRadius: 12, boxShadow: '0 1px 3px rgba(0,0,0,0.04)' };

const products = [
  { name: 'Premium Hautcreme 50ml', price: '€49,90', status: 'Aktiv', statusColor: '#22C55E', stock: '234' },
  { name: 'Vitamin C Serum 30ml', price: '€34,90', status: 'Aktiv', statusColor: '#22C55E', stock: '89' },
  { name: 'Nachtpflege-Set', price: '€79,90', status: 'Entwurf', statusColor: '#CBD5E1', stock: '0' },
];

const cols = [
  { label: 'PRODUKT', flex: 3 },
  { label: 'PREIS', flex: 1 },
  { label: 'STATUS', flex: 1.2 },
  { label: 'LAGER', flex: 0.8 },
];

function GhostBtn({ children }) {
  const [h, setH] = useState(false);
  return (
    <button onMouseEnter={() => setH(true)} onMouseLeave={() => setH(false)} style={{
      border: '1px solid #E2E8F0', borderRadius: 6, padding: '6px 12px',
      fontSize: 13, fontWeight: 500, color: '#64748B',
      background: h ? '#F8FAFC' : '#FFF', cursor: 'pointer', transition: 'background 100ms',
    }}>{children}</button>
  );
}

export default function WissenProduktePage() {
  const [search, setSearch] = useState('');
  const filtered = products.filter(p => p.name.toLowerCase().includes(search.toLowerCase()));

  return (
    <div>


      {/* Shopify connection card */}
      <div style={{ ...card, padding: '18px 22px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 24 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
          <ShoppingBag size={20} style={{ color: '#64748B', flexShrink: 0 }} />
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <span style={{ fontSize: 15, fontWeight: 600, color: '#1E293B' }}>Shopify</span>
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5, fontSize: 13, color: '#64748B' }}>
                <span style={{ width: 8, height: 8, borderRadius: '50%', background: '#22C55E' }} />
                Verbunden
              </span>
            </div>
            <div style={{ fontSize: 13, color: '#94A3B8', marginTop: 2 }}>142 Produkte synchronisiert · Letzte Sync: Heute, 08:00</div>
          </div>
        </div>
        <GhostBtn>Sync starten</GhostBtn>
      </div>

      {/* Product table */}
      <div style={{ ...card, overflow: 'hidden' }}>
        {/* Search */}
        <div style={{ padding: '10px 16px', borderBottom: '1px solid #F1F5F9', display: 'flex', alignItems: 'center', gap: 8 }}>
          <Search size={15} style={{ color: '#94A3B8', flexShrink: 0 }} />
          <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Produkt suchen..."
            style={{ border: 'none', outline: 'none', flex: 1, fontSize: 14, color: '#1E293B', background: 'transparent' }}
          />
        </div>

        {/* Header */}
        <div style={{ display: 'flex', padding: '12px 16px', borderBottom: '1px solid #F1F5F9' }}>
          {cols.map((c, i) => (
            <div key={i} style={{ flex: c.flex, fontSize: 11, fontWeight: 600, color: '#94A3B8', textTransform: 'uppercase', letterSpacing: '0.5px' }}>{c.label}</div>
          ))}
        </div>

        {/* Rows */}
        {filtered.map((row, i) => (
          <div key={i} style={{
            display: 'flex', padding: '12px 16px', alignItems: 'center',
            borderBottom: i < filtered.length - 1 ? '1px solid #F1F5F9' : 'none',
            cursor: 'pointer', transition: 'background 80ms',
          }}
            onMouseEnter={e => e.currentTarget.style.background = '#F8FAFC'}
            onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
          >
            <div style={{ flex: 3, fontSize: 14, fontWeight: 500, color: '#1E293B' }}>{row.name}</div>
            <div style={{ flex: 1, fontSize: 13, color: '#334155' }}>{row.price}</div>
            <div style={{ flex: 1.2, display: 'flex', alignItems: 'center', gap: 6, fontSize: 13, color: '#64748B' }}>
              <span style={{ width: 8, height: 8, borderRadius: '50%', background: row.statusColor, flexShrink: 0 }} />
              {row.status}
            </div>
            <div style={{ flex: 0.8, fontSize: 13, color: '#94A3B8' }}>{row.stock}</div>
          </div>
        ))}
      </div>
    </div>
  );
}