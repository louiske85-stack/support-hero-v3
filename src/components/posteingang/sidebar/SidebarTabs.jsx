import React, { useState } from 'react';
import SidebarTabOrders from './SidebarTabOrders';
import SidebarTabTimeline from './SidebarTabTimeline';
import SidebarTabNotes from './SidebarTabNotes';

const tabs = [
  { key: 'orders', label: 'Bestellungen' },
  { key: 'timeline', label: 'Verlauf' },
  { key: 'notes', label: 'Notizen' },
];

export default function SidebarTabs() {
  const [active, setActive] = useState('orders');

  return (
    <div style={{ display: 'flex', flexDirection: 'column', flex: 1, minHeight: 0 }}>
      {/* Tab bar */}
      <div style={{
        display: 'flex', borderBottom: '1px solid #E2E8F0', padding: '0 16px', flexShrink: 0,
      }}>
        {tabs.map(t => (
          <button
            key={t.key}
            onClick={() => setActive(t.key)}
            style={{
              background: 'none', border: 'none', cursor: 'pointer',
              padding: '8px 12px', fontSize: 12,
              fontWeight: active === t.key ? 600 : 400,
              color: active === t.key ? '#1E293B' : '#94A3B8',
              borderBottom: active === t.key ? '2px solid #334155' : '2px solid transparent',
              marginBottom: -1,
              transition: 'color 100ms',
            }}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* Tab content — scrollable */}
      <div style={{ flex: 1, overflowY: 'auto', padding: '12px 16px' }}>
        {active === 'orders' && <SidebarTabOrders />}
        {active === 'timeline' && <SidebarTabTimeline />}
        {active === 'notes' && <SidebarTabNotes />}
      </div>
    </div>
  );
}