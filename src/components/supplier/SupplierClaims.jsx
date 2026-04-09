import React from 'react';

const claims = [
  {
    emoji: '📦',
    product: 'Duschkopf',
    order: '#DE-1055',
    shop: 'Shower Store',
    date: '02.04.2026',
    media: '2 Fotos angehängt',
    problem: 'Halterung gebrochen bei Lieferung',
    status: 'Wartet auf Supplier',
    statusColor: '#E5993E',
    statusBg: '#FEF7EC',
    cta: 'An WhatsApp senden →',
    ctaColor: '#25D366',
  },
  {
    emoji: '💊',
    product: 'Blutdruckmessgerät',
    order: '#DE-1048',
    shop: 'Blood Pressure Store',
    date: '01.04.2026',
    media: '1 Video angehängt',
    problem: 'Gerät zeigt Fehlercode E3 beim Start',
    status: 'Supplier antwortet',
    statusColor: '#367CED',
    statusBg: '#EFF4FE',
    cta: 'Draft Order erstellen →',
    ctaColor: '#635BFF',
  },
  {
    emoji: '🚿',
    product: 'Duschsystem',
    order: '#DE-1041',
    shop: 'Shower Store',
    date: '29.03.2026',
    media: '3 Fotos angehängt',
    problem: 'Falsche Farbe geliefert (Silber statt Schwarz)',
    status: 'Ersatz unterwegs',
    statusColor: '#0CBF64',
    statusBg: '#EEFBF4',
    cta: 'Tracking ansehen →',
    ctaColor: '#635BFF',
  },
];

export default function SupplierClaims() {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div style={{ fontSize: 15, fontWeight: 600, color: '#0A2540' }}>Defekte & Claims</div>
        <button style={{ background: '#635BFF', color: '#fff', border: 'none', borderRadius: 8, padding: '8px 16px', fontSize: 13, fontWeight: 600, cursor: 'pointer' }}>
          + Defekt melden
        </button>
      </div>
      {claims.map((c, i) => (
        <div key={i} style={{ background: '#fff', border: '1px solid #E3E3E0', borderRadius: 12, padding: '20px 24px', display: 'flex', gap: 16, alignItems: 'flex-start' }}>
          <div style={{ fontSize: 28 }}>{c.emoji}</div>
          <div style={{ flex: 1 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
              <div>
                <div style={{ fontSize: 15, fontWeight: 700, color: '#0A2540' }}>{c.product} — Order {c.order}</div>
                <div style={{ fontSize: 12, color: '#8898AA', marginTop: 2 }}>{c.shop} · Gemeldet: {c.date} · {c.media}</div>
              </div>
              <span style={{ background: c.statusBg, color: c.statusColor, padding: '4px 12px', borderRadius: 20, fontSize: 12, fontWeight: 600 }}>{c.status}</span>
            </div>
            <div style={{ fontSize: 13, color: '#425466', margin: '10px 0 14px' }}>Problem: {c.problem}</div>
            <button style={{ background: 'none', border: 'none', color: c.ctaColor, fontSize: 13, fontWeight: 600, cursor: 'pointer', padding: 0 }}>{c.cta}</button>
          </div>
        </div>
      ))}
    </div>
  );
}