import React from 'react';

const orders = [
  { number: '#4821', date: '01.04.2026', amount: '€89.90', status: 'green' },
  { number: '#4756', date: '15.03.2026', amount: '€45.50', status: 'green' },
  { number: '#4512', date: '28.02.2026', amount: '€129.00', status: 'gray' },
];

export default function SidebarTabOrders() {
  if (orders.length === 0) {
    return (
      <div style={{ textAlign: 'center', fontSize: 12, color: '#94A3B8', padding: '6px 0' }}>
        Keine Bestellungen
      </div>
    );
  }

  return (
    <div>
      {orders.map((o, i) => (
        <div
          key={i}
          style={{
            display: 'flex', alignItems: 'center', justifyContent: 'space-between',
            padding: '7px 0',
            borderBottom: i < orders.length - 1 ? '1px solid #F1F5F9' : 'none',
          }}
        >
          <span style={{ fontSize: 12, fontWeight: 500, color: '#334155' }}>{o.number}</span>
          <span style={{ fontSize: 11, color: '#94A3B8' }}>{o.date}</span>
          <div style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
            <span style={{ fontSize: 12, color: '#1E293B' }}>{o.amount}</span>
            <span style={{
              width: 6, height: 6, borderRadius: '50%',
              background: o.status === 'green' ? '#16A34A' : '#94A3B8',
            }} />
          </div>
        </div>
      ))}
    </div>
  );
}