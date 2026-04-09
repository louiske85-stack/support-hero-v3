import React, { useState } from 'react';

const PRIORITIES = [
  { id: 'high', label: 'Hoch', color: '#EF4444' },
  { id: 'medium', label: 'Mittel', color: '#F97316' },
  { id: 'low', label: 'Niedrig', color: '#94A3B8' },
];

export default function PriorityDropdown({ onClose }) {
  return (
    <div style={{ width: 160, padding: '4px 0' }}>
      <div style={{ padding: '5px 12px', fontSize: 11, fontWeight: 600, color: '#94A3B8', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
        Priorität
      </div>
      {PRIORITIES.map(p => {
        const [hov, setHov] = useState(false);
        return (
          <button
            key={p.id}
            onClick={() => onClose?.()}
            onMouseEnter={() => setHov(true)}
            onMouseLeave={() => setHov(false)}
            style={{
              display: 'flex', alignItems: 'center', gap: 8, width: '100%',
              padding: '7px 12px', border: 'none', cursor: 'pointer',
              fontSize: 13, color: '#334155', background: hov ? '#F8FAFC' : 'transparent',
              textAlign: 'left', transition: 'background 80ms',
            }}
          >
            <div style={{
              width: 8, height: 8, borderRadius: '50%', background: p.color, flexShrink: 0,
            }} />
            {p.label}
          </button>
        );
      })}
    </div>
  );
}