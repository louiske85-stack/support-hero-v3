import React, { useState } from 'react';
import { LayoutDashboard, BookOpen, Settings, MessageSquare } from 'lucide-react';

const navItems = [
  { key: 'overview', label: 'Übersicht', Icon: LayoutDashboard },
  { key: 'knowledge', label: 'Wissen', Icon: BookOpen },
  { key: 'settings', label: 'Einstellungen', Icon: Settings },
  { key: 'test', label: 'Test', Icon: MessageSquare },
];

function NavItem({ item, active, onClick }) {
  const [hov, setHov] = useState(false);
  const { Icon, label } = item;
  return (
    <button
      onClick={onClick}
      onMouseEnter={() => setHov(true)}
      onMouseLeave={() => setHov(false)}
      style={{
        display: 'flex', alignItems: 'center', gap: 12,
        padding: '9px 12px', border: 'none', cursor: 'pointer',
        borderRadius: 8, width: '100%', marginBottom: 2,
        fontSize: 14, fontWeight: active ? 600 : 500,
        color: active ? '#0F172A' : '#475569',
        background: active ? '#F1F5F9' : (hov ? '#F8FAFC' : 'transparent'),
        transition: 'background 80ms',
      }}
    >
      <Icon size={17} strokeWidth={1.7} style={{ color: active ? '#0F172A' : '#64748B', flexShrink: 0 }} />
      <span style={{ flex: 1, textAlign: 'left' }}>{label}</span>
    </button>
  );
}

export default function AgentHubSidebar({ activeTab, onTabChange }) {
  return (
    <div style={{
      width: 240, flexShrink: 0, background: '#FFFFFF',
      borderRight: '1px solid #E2E8F0',
      display: 'flex', flexDirection: 'column',
    }}>
      <div style={{
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        padding: '18px 18px 14px',
        borderBottom: '1px solid #F1F5F9',
      }}>
        <span style={{ fontSize: 15, fontWeight: 600, color: '#0F172A', letterSpacing: '-0.01em' }}>
          AI Agent
        </span>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', padding: '12px 10px' }}>
        {navItems.map(item => (
          <NavItem key={item.key} item={item} active={activeTab === item.key} onClick={() => onTabChange(item.key)} />
        ))}
      </div>
    </div>
  );
}
