import React from 'react';

const exceptions = [
  {
    type: 'Pickup erforderlich',
    orders: '#DE-1070, #DE-1083, #DE-1091',
    desc: 'Pakete liegen bei DHL-Station. Frist: 2–4 Tage. Danach Rücksendung ans Warehouse.',
    cta: '3 Kunden automatisch benachrichtigen →',
    badge: 'Frist läuft',
    badgeColor: '#DF1B41',
    badgeBg: '#FDF0F2',
  },
  {
    type: 'Adressproblem',
    orders: '#DE-1044, #DE-1078',
    desc: 'Zustellung fehlgeschlagen. Supplier wartet auf korrigierte Adresse + Telefonnummer.',
    cta: 'Kunden nach Adresse fragen →',
    badge: 'Aktion nötig',
    badgeColor: '#E5993E',
    badgeBg: '#FEF7EC',
  },
  {
    type: 'Rücksendungs-Risiko',
    orders: '#DE-1022, #DE-1038',
    desc: 'Pakete in lokalem Warehouse. Deadline für Re-Delivery: 3 Tage. Sonst: Vernichtung.',
    cta: 'Re-Delivery beauftragen →',
    badge: '3 Tage',
    badgeColor: '#367CED',
    badgeBg: '#EFF4FE',
  },
];

export default function SupplierExceptions() {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      <div style={{ fontSize: 15, fontWeight: 600, color: '#0A2540' }}>Ausnahmen — Sofort handeln</div>
      {exceptions.map((ex, i) => (
        <div key={i} style={{ background: '#fff', border: '1px solid #E3E3E0', borderRadius: 12, padding: '20px 24px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 8 }}>
            <div>
              <div style={{ fontSize: 15, fontWeight: 700, color: '#0A2540' }}>{ex.type}</div>
              <div style={{ fontSize: 12, color: '#8898AA', marginTop: 2, fontFamily: 'monospace' }}>{ex.orders}</div>
            </div>
            <span style={{ background: ex.badgeBg, color: ex.badgeColor, padding: '4px 12px', borderRadius: 20, fontSize: 12, fontWeight: 600 }}>{ex.badge}</span>
          </div>
          <div style={{ fontSize: 13, color: '#425466', marginBottom: 16 }}>{ex.desc}</div>
          <button style={{ background: '#635BFF', color: '#fff', border: 'none', borderRadius: 8, padding: '9px 18px', fontSize: 13, fontWeight: 600, cursor: 'pointer' }}>
            {ex.cta}
          </button>
        </div>
      ))}
    </div>
  );
}