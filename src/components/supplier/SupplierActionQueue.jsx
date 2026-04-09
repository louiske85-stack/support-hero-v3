import React from 'react';

const actions = [
  { order: '#DE-1070', type: 'Pickup Required', waiting: 'Kunden-Abholung', since: '2 Tage', deadline: '2 Tage', cta: 'Erinnern →', deadlineColor: '#DF1B41' },
  { order: '#DE-1044', type: 'Adresskorrektur', waiting: 'Kunden-Antwort', since: '3 Tage', deadline: '1 Tag', cta: 'Nachfassen →', deadlineColor: '#DF1B41' },
  { order: '#DE-1055', type: 'Defekt — Ersatz', waiting: 'Supplier-Freigabe', since: '4 Tage', deadline: '5 Tage', cta: 'WhatsApp →', deadlineColor: '#E5993E' },
  { order: '#DE-1048', type: 'Defekt — Refund', waiting: 'Supplier-Antwort', since: '5 Tage', deadline: '3 Tage', cta: 'WhatsApp →', deadlineColor: '#DF1B41' },
];

export default function SupplierActionQueue() {
  return (
    <div style={card}>
      <div style={{ fontSize: 15, fontWeight: 600, color: '#0A2540', marginBottom: 4 }}>Action Queue</div>
      <div style={{ fontSize: 13, color: '#697386', marginBottom: 20 }}>12 offene Aktionen</div>
      <table style={{ width: '100%', borderCollapse: 'collapse' }}>
        <thead>
          <tr>
            {['Order', 'Typ', 'Wartet auf', 'Seit', 'Frist', 'Aktion'].map(h => (
              <th key={h} style={th}>{h}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {actions.map((a, i) => (
            <tr key={i}>
              <td style={td}><span style={{ fontWeight: 600, color: '#0A2540' }}>{a.order}</span></td>
              <td style={td}>{a.type}</td>
              <td style={td}>{a.waiting}</td>
              <td style={{ ...td, color: '#697386' }}>{a.since}</td>
              <td style={{ ...td, color: a.deadlineColor, fontWeight: 600 }}>{a.deadline}</td>
              <td style={td}>
                <button style={{ background: '#635BFF', color: '#fff', border: 'none', borderRadius: 7, padding: '5px 12px', fontSize: 12, fontWeight: 600, cursor: 'pointer' }}>{a.cta}</button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

const card = { background: '#fff', border: '1px solid #E3E3E0', borderRadius: 12, padding: '20px 24px' };
const th = { textAlign: 'left', fontSize: 11, fontWeight: 600, color: '#8898AA', textTransform: 'uppercase', letterSpacing: '0.04em', paddingBottom: 10, borderBottom: '2px solid #E3E3E0' };
const td = { padding: '11px 8px', borderBottom: '1px solid #F0F0EE', fontSize: 13, color: '#425466' };