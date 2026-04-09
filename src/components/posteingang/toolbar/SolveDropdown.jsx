import React, { useState } from 'react';
import { Archive, Mail } from 'lucide-react';

function SolveOption({ icon: Icon, title, desc, onClick }) {
  const [hov, setHov] = useState(false);
  return (
    <button
      onClick={onClick}
      onMouseEnter={() => setHov(true)}
      onMouseLeave={() => setHov(false)}
      style={{
        display: 'flex', alignItems: 'flex-start', gap: 10, width: '100%',
        padding: '10px 12px', border: 'none', cursor: 'pointer',
        background: hov ? '#F0FDF4' : 'transparent',
        textAlign: 'left', transition: 'background 80ms',
      }}
    >
      <Icon size={15} color="#16A34A" style={{ marginTop: 1, flexShrink: 0 }} />
      <div>
        <div style={{ fontSize: 13, fontWeight: 500, color: '#1E293B' }}>{title}</div>
        <div style={{ fontSize: 11, color: '#94A3B8', marginTop: 1 }}>{desc}</div>
      </div>
    </button>
  );
}

export default function SolveDropdown({ onClose }) {
  const [askSatisfaction, setAskSatisfaction] = useState(false);

  return (
    <div style={{ width: 280, padding: '4px 0' }}>
      <SolveOption
        icon={Archive}
        title="Sofort lösen"
        desc="Ticket als gelöst markieren"
        onClick={() => onClose?.()}
      />
      <SolveOption
        icon={Mail}
        title="Lösen mit Nachricht"
        desc="Abschlussnachricht senden und lösen"
        onClick={() => onClose?.()}
      />
      <div style={{ height: 1, background: '#F1F5F9', margin: '4px 0' }} />
      <label
        style={{
          display: 'flex', alignItems: 'center', gap: 8,
          padding: '8px 12px', cursor: 'pointer', fontSize: 12, color: '#64748B',
        }}
      >
        <input
          type="checkbox"
          checked={askSatisfaction}
          onChange={e => setAskSatisfaction(e.target.checked)}
          style={{ accentColor: '#16A34A', width: 14, height: 14 }}
        />
        Kundenzufriedenheit abfragen
      </label>
    </div>
  );
}