import React, { useState } from 'react';

const card = { background: '#FFFFFF', border: '1px solid #E2E8F0', borderRadius: 12, boxShadow: '0 1px 3px rgba(0,0,0,0.04)' };

function Toggle({ active, onToggle }) {
  return (
    <button onClick={onToggle} style={{
      width: 40, height: 22, borderRadius: 11, border: 'none', cursor: 'pointer',
      background: active ? '#645CFF' : '#CBD5E1', position: 'relative', transition: 'background 150ms',
      flexShrink: 0,
    }}>
      <span style={{
        width: 16, height: 16, borderRadius: '50%', background: '#FFF',
        position: 'absolute', top: 3,
        left: active ? 21 : 3, transition: 'left 150ms',
        boxShadow: '0 1px 2px rgba(0,0,0,0.15)',
      }} />
    </button>
  );
}

export default function WissenProdukte() {
  const [active, setActive] = useState(true);

  return (
    <div style={{ ...card, padding: 28 }}>
      {/* Icon */}
      <div style={{
        width: 40, height: 40, borderRadius: '50%', background: '#F0FDF4',
        display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: 16,
      }}>
        <img src="https://media.base44.com/images/public/69b7d671fa508b29e944fdb4/4a0016226_image.png" alt="Shopify" width="24" height="24" style={{ objectFit: 'contain' }} />
      </div>

      <div style={{ fontSize: 16, fontWeight: 600, color: '#1E293B', marginBottom: 6 }}>Shopify-Produktdatenbank</div>
      <div style={{ fontSize: 14, color: '#64748B', lineHeight: 1.5, marginBottom: 20 }}>
        Der Agent hat Echtzeitwissen über deine Produkte und kann Kunden passende Empfehlungen geben.
      </div>

      {/* Details */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 10, marginBottom: 20, paddingBottom: 20, borderBottom: '1px solid #F1F5F9' }}>
        <DetailRow label="Quelle" value="Shopify" />
        <DetailRow label="Produkte" value="47 synchronisiert" />
        <DetailRow label="Status" value={
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
            <span style={{ width: 8, height: 8, borderRadius: '50%', background: '#22C55E' }} />
            Aktiv
          </span>
        } />
      </div>

      {/* Toggle */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 20 }}>
        <span style={{ fontSize: 14, fontWeight: 500, color: '#1E293B' }}>Agent nutzt Produktdaten:</span>
        <Toggle active={active} onToggle={() => setActive(!active)} />
      </div>

      {/* Sync link */}
      <button style={{ background: 'none', border: 'none', padding: 0, fontSize: 14, fontWeight: 500, color: '#645CFF', cursor: 'pointer' }}>
        Neu synchronisieren
      </button>
    </div>
  );
}

function DetailRow({ label, value }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
      <span style={{ fontSize: 13, color: '#94A3B8', width: 80, flexShrink: 0 }}>{label}</span>
      <span style={{ fontSize: 14, color: '#334155', fontWeight: 500 }}>{value}</span>
    </div>
  );
}