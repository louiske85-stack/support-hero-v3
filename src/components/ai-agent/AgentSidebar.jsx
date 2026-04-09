import React, { useState } from 'react';
import { Bot, FlaskConical } from 'lucide-react';

const items = [
  { key: 'agents', label: 'Übersicht', Icon: Bot },
  { key: 'test', label: 'Tests', Icon: FlaskConical },
];

export default function AgentSidebar({ activeTab, onTabChange }) {
  return (
    <nav style={{
      width: 200, flexShrink: 0, alignSelf: 'flex-start',
      margin: 20,
      background: '#FFFFFF',
      border: '1px solid #E2E8F0',
      borderRadius: 12,
      padding: 6,
      boxShadow: '0 1px 3px rgba(0,0,0,0.04)',
    }}>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
        {items.map(it => (
          <NavItem key={it.key} icon={it.Icon} label={it.label} active={activeTab === it.key} onClick={() => onTabChange(it.key)} />
        ))}
      </div>
    </nav>
  );
}

function NavItem({ icon: Icon, label, active, onClick }) {
  const [hov, setHov] = useState(false);
  return (
    <button
      onClick={onClick}
      onMouseEnter={() => setHov(true)}
      onMouseLeave={() => setHov(false)}
      style={{
        display: 'flex', alignItems: 'center', gap: 10,
        width: '100%', padding: '10px 14px', borderRadius: 8,
        border: 'none', cursor: 'pointer', textAlign: 'left',
        background: active ? '#F1F5F9' : (hov ? '#F8FAFC' : 'transparent'),
        color: active ? '#1E293B' : '#64748B',
        fontWeight: active ? 600 : 400,
        fontSize: 14, transition: 'all 100ms',
      }}
    >
      <Icon size={18} strokeWidth={active ? 2 : 1.5} />
      {label}
    </button>
  );
}