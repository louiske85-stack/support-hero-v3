import React, { useState } from 'react';
import { RotateCcw, Ticket, PackageX, Search } from 'lucide-react';

function ActionBtn({ icon: Icon, label }) {
  const [hov, setHov] = useState(false);
  return (
    <button
      onMouseEnter={() => setHov(true)}
      onMouseLeave={() => setHov(false)}
      style={{
        display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 5,
        padding: '6px 0', borderRadius: 6,
        border: '1px solid #E2E8F0', cursor: 'pointer',
        background: hov ? '#F8FAFC' : '#FFFFFF',
        color: '#334155', fontSize: 11, fontWeight: 500,
        transition: 'background 80ms', width: '100%',
      }}
    >
      <Icon size={13} strokeWidth={1.8} />
      {label}
    </button>
  );
}

const actions = [
  { icon: RotateCcw, label: 'Erstattung' },
  { icon: Ticket, label: 'Gutschein' },
  { icon: PackageX, label: 'Retoure' },
  { icon: Search, label: 'Bestellung' },
];

export default function SidebarQuickActions() {
  return (
    <div style={{ padding: '0 16px' }}>
      <div style={{ fontSize: 10, fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em', color: '#94A3B8', marginBottom: 8 }}>
        Aktionen
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 6 }}>
        {actions.map(a => <ActionBtn key={a.label} icon={a.icon} label={a.label} />)}
      </div>
    </div>
  );
}