import React, { useState } from 'react';

export default function AgentIslandTabs({ activeTab, onTabChange }) {
  const tabs = [
    { key: 'agents', label: 'AI Agent' },
    { key: 'test', label: 'Test' },
  ];

  return (
    <div style={{
      display: 'inline-flex', alignItems: 'center', gap: 2,
      background: '#F1F5F9', borderRadius: 10, padding: 4, marginBottom: 24,
    }}>
      {tabs.map(tab => {
        const isActive = activeTab === tab.key;
        return (
          <TabBtn key={tab.key} label={tab.label} active={isActive} onClick={() => onTabChange(tab.key)} />
        );
      })}
    </div>
  );
}

function TabBtn({ label, active, onClick }) {
  const [hov, setHov] = useState(false);
  return (
    <button
      onClick={onClick}
      onMouseEnter={() => setHov(true)}
      onMouseLeave={() => setHov(false)}
      style={{
        padding: '7px 18px', borderRadius: 8, border: active ? '1px solid #E2E8F0' : '1px solid transparent',
        background: active ? '#FFFFFF' : (hov ? '#F8FAFC' : 'transparent'),
        boxShadow: active ? '0 1px 2px rgba(0,0,0,0.05)' : 'none',
        fontSize: 14, fontWeight: active ? 600 : 400,
        color: active ? '#1E293B' : '#64748B',
        cursor: 'pointer', transition: 'all 120ms',
      }}
    >
      {label}
    </button>
  );
}