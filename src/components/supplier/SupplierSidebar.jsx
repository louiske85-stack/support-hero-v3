import React, { useState } from 'react';
import { LayoutDashboard, Package, Settings, Brain, Workflow } from 'lucide-react';
import { useSupplier } from './supplierContext';

const ALL_NAV = [
  { key: 'overview',  label: 'Übersicht',     Icon: LayoutDashboard, personas: ['brand', 'dropship'] },
  { key: 'actions',   label: 'Brain-Board',   Icon: Brain,           personas: ['dropship'] },
  { key: 'pakete',    label: 'Pakete',        Icon: Package,         personas: ['brand', 'dropship'] },
  { key: 'automate',  label: 'Flows',         Icon: Workflow,        personas: ['brand', 'dropship'] },
  { key: 'settings',  label: 'Einstellungen', Icon: Settings,        personas: ['brand', 'dropship'] },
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
  const { persona, personaSelected } = useSupplier();
  const items = ALL_NAV.filter(n => {
    if (!personaSelected) return n.key === 'settings';
    return n.personas.includes(persona);
  });
  return (
    <div style={{
      width: 200, flexShrink: 0, background: '#FFFFFF',
      borderRight: '1px solid #E2E8F0',
      display: 'flex', flexDirection: 'column',
      padding: '16px 12px',
    }}>
      <div style={{ display: 'flex', flexDirection: 'column' }}>
        {items.map(item => (
          <NavItem key={item.key} item={item} active={activeTab === item.key} onClick={() => onTabChange(item.key)} />
        ))}
      </div>
    </div>
  );
}
