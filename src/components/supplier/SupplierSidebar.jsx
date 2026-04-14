import React, { useState } from 'react';
import { LayoutDashboard, Package, MessageSquare, Settings } from 'lucide-react';

const navItems = [
  { key: 'overview',  label: 'Übersicht',    Icon: LayoutDashboard },
  { key: 'pakete',    label: 'Pakete',        Icon: Package },
  { key: 'komm',      label: 'Kommunikation', Icon: MessageSquare },
  { key: 'settings',  label: 'Einstellungen', Icon: Settings },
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
        display: 'flex', alignItems: 'center', gap: 10,
        padding: '8px 12px', border: 'none', cursor: 'pointer',
        borderRadius: 8, width: '100%', marginBottom: 2,
        fontSize: 13, fontWeight: active ? 500 : 400,
        color: active ? '#1E293B' : '#64748B',
        background: active ? '#F1F5F9' : (hov ? '#F8FAFC' : 'transparent'),
        transition: 'background 80ms',
      }}
    >
      <Icon size={18} strokeWidth={1.5} color={active ? '#1E293B' : '#94A3B8'} />
      {label}
    </button>
  );
}

export default function SupplierSidebar({ activeTab, onTabChange }) {
  return (
    <div style={{
      width: 200, flexShrink: 0, background: '#FFFFFF',
      borderRight: '1px solid #E2E8F0',
      display: 'flex', flexDirection: 'column',
      padding: '16px 12px',
    }}>
      <div style={{ display: 'flex', flexDirection: 'column' }}>
        {navItems.map(item => (
          <NavItem key={item.key} item={item} active={activeTab === item.key} onClick={() => onTabChange(item.key)} />
        ))}
      </div>
    </div>
  );
}
