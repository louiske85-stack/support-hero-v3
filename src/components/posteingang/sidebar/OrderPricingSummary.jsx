import React from 'react';

function PriceRow({ label, value, bold, red }) {
  return (
    <div style={{ display: 'flex', justifyContent: 'space-between', padding: '4px 0' }}>
      <span style={{ fontSize: 12, color: '#64748B' }}>{label}</span>
      <span style={{
        fontSize: bold ? 13 : 12,
        fontWeight: bold ? 700 : 500,
        color: red ? '#EF4444' : '#1E293B',
      }}>{value}</span>
    </div>
  );
}

export default function OrderPricingSummary() {
  return (
    <div>
      <div style={{
        fontSize: 10, fontWeight: 600, color: '#94A3B8', textTransform: 'uppercase',
        letterSpacing: '0.05em', marginBottom: 6,
      }}>
        Bestellübersicht
      </div>
      <PriceRow label="Zwischensumme" value="72.80 EUR" />
      <PriceRow label="Rabatt" value="-10.00 EUR" red />
      <PriceRow label="Versand" value="0.00 EUR" />
      <PriceRow label="AT VAT (20%)" value="10.47 EUR" />
      <div style={{ height: 1, background: '#F1F5F9', margin: '6px 0' }} />
      <PriceRow label="Gesamt" value="62.80 EUR" bold />
    </div>
  );
}