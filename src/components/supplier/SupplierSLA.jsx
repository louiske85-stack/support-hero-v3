import React from 'react';

const slaViolations = [
  { id: '#DE-1052', shop: 'Klair Shop', agreed: '12 Tage', today: '19 Tage', late: '+7 Tage', carrier: 'Hermes', status: 'Keine Updates', cta: 'Eskalieren →', ctaColor: '#DF1B41' },
  { id: '#DE-1069', shop: 'Shower Store', agreed: '12 Tage', today: '16 Tage', late: '+4 Tage', carrier: 'DHL', status: 'In Transit', cta: 'Details →', ctaColor: '#635BFF' },
  { id: '#DE-1031', shop: 'Blood Pressure', agreed: '12 Tage', today: '14 Tage', late: '+2 Tage', carrier: 'DHL', status: 'Customs', cta: 'Details →', ctaColor: '#635BFF' },
];

export default function SupplierSLA() {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      {/* Summary */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))', gap: 16 }}>
        {[
          { label: 'SLA-Verstöße', value: '9', color: '#DF1B41', bg: '#FDF0F2' },
          { label: 'Ø Überfällig', value: '3.4 Tage', color: '#E5993E', bg: '#FEF7EC' },
          { label: 'Längste Verzögerung', value: '+12 Tage', color: '#DF1B41', bg: '#FDF0F2' },
        ].map((s, i) => (
          <div key={i} style={{ background: s.bg, border: `1px solid ${s.color}33`, borderRadius: 12, padding: '16px 20px' }}>
            <div style={{ fontSize: 12, color: '#697386', fontWeight: 500, marginBottom: 6 }}>{s.label}</div>
            <div style={{ fontSize: 26, fontWeight: 700, color: s.color }}>{s.value}</div>
          </div>
        ))}
      </div>

      {/* Table */}
      <div style={card}>
        <div style={{ fontSize: 15, fontWeight: 600, color: '#0A2540', marginBottom: 16 }}>SLA-Verstöße</div>
        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
          <thead>
            <tr>
              {['Order', 'Shop', 'Vereinbart', 'Heute', 'Überfällig', 'Carrier', 'Status', ''].map(h => (
                <th key={h} style={th}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {slaViolations.map((o, i) => (
              <tr key={i}>
                <td style={td}><span style={{ fontWeight: 600, color: '#0A2540' }}>{o.id}</span></td>
                <td style={td}>{o.shop}</td>
                <td style={td}>{o.agreed}</td>
                <td style={td}>{o.today}</td>
                <td style={{ ...td, color: '#DF1B41', fontWeight: 700 }}>{o.late}</td>
                <td style={td}>{o.carrier}</td>
                <td style={td}>
                  <span style={{ background: '#FEF7EC', color: '#E5993E', padding: '3px 10px', borderRadius: 20, fontSize: 12, fontWeight: 500 }}>{o.status}</span>
                </td>
                <td style={td}>
                  <button style={{ ...actionBtn, color: o.ctaColor }}>{o.cta}</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Tracking note */}
      <div style={{ background: '#F0F0EE', borderRadius: 12, padding: '16px 20px', fontSize: 13, color: '#697386', textAlign: 'center' }}>
        📡 <strong style={{ color: '#0A2540' }}>Tracking-Status</strong> — Live-Tracking-Sync aller aktiven Sendungen kommt in der nächsten Version
      </div>
    </div>
  );
}

const card = { background: '#fff', border: '1px solid #E3E3E0', borderRadius: 12, padding: '20px 24px' };
const th = { textAlign: 'left', fontSize: 11, fontWeight: 600, color: '#8898AA', textTransform: 'uppercase', letterSpacing: '0.04em', paddingBottom: 10, borderBottom: '2px solid #E3E3E0' };
const td = { padding: '11px 8px', borderBottom: '1px solid #F0F0EE', fontSize: 13, color: '#425466' };
const actionBtn = { background: 'none', border: 'none', fontSize: 13, cursor: 'pointer', fontWeight: 500, padding: 0 };