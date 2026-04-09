import React, { useState } from 'react';
import { LayoutDashboard, Package, MessageSquare, Settings } from 'lucide-react';

const navItems = [
  { key: 'overview',  label: 'Übersicht',    Icon: LayoutDashboard },
  { key: 'pakete',    label: 'Pakete',        Icon: Package,         badge: '9',  badgeColor: '#EF4444' },
  { key: 'komm',      label: 'Kommunikation', Icon: MessageSquare,   badge: '5',  badgeColor: '#F59E0B' },
  { key: 'settings',  label: 'Einstellungen', Icon: Settings },
];

function NavItem({ item, active, onClick }) {
  const [hov, setHov] = useState(false);
  const { Icon, label, badge, badgeColor } = item;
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
        textAlign: 'left',
      }}
    >
      <Icon size={18} strokeWidth={1.5} color={active ? '#1E293B' : '#94A3B8'} />
      <span style={{ flex: 1 }}>{label}</span>
      {badge && (
        <span style={{
          fontSize: 11, fontWeight: 600, background: badgeColor + '20',
          color: badgeColor, borderRadius: 6, padding: '1px 6px',
        }}>{badge}</span>
      )}
    </button>
  );
}

function ToggleSwitch({ active, onToggle }) {
  return (
    <button
      onClick={onToggle}
      style={{
        width: 32, height: 18, borderRadius: 9, border: 'none', cursor: 'pointer',
        background: active ? '#645CFF' : '#CBD5E1',
        position: 'relative', transition: 'background 150ms', flexShrink: 0,
      }}
    >
      <span style={{
        position: 'absolute', top: 2, left: active ? 16 : 2,
        width: 14, height: 14, borderRadius: '50%', background: '#FFF',
        boxShadow: '0 1px 2px rgba(0,0,0,0.15)', transition: 'left 150ms',
      }} />
    </button>
  );
}

export default function SupplierSidebar({ activeTab, onTabChange, supplierActive, onToggle }) {
  return (
    <div style={{
      width: 200, flexShrink: 0, background: '#FFFFFF',
      borderRight: '1px solid #E2E8F0',
      display: 'flex', flexDirection: 'column',
      padding: '16px 12px',
    }}>
      {/* Header */}
      <div style={{ marginBottom: 14, padding: '0 4px' }}>
        <div style={{ fontSize: 13, fontWeight: 600, color: '#1E293B', marginBottom: 8 }}>Supplier</div>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
            <span style={{ width: 6, height: 6, borderRadius: '50%', background: supplierActive ? '#22C55E' : '#CBD5E1' }} />
            <span style={{ fontSize: 12, color: supplierActive ? '#22C55E' : '#94A3B8' }}>
              {supplierActive ? 'Aktiv' : 'Inaktiv'}
            </span>
          </div>
          <ToggleSwitch active={supplierActive} onToggle={onToggle} />
        </div>
      </div>

      <div style={{ height: 1, background: '#E2E8F0', margin: '0 0 10px' }} />

      {/* Nav */}
      <div style={{ display: 'flex', flexDirection: 'column' }}>
        {navItems.map(item => (
          <NavItem key={item.key} item={item} active={activeTab === item.key} onClick={() => onTabChange(item.key)} />
        ))}
      </div>
    </div>
  );
}