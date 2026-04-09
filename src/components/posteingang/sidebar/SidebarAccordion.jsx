import React, { useState } from 'react';
import { ChevronDown } from 'lucide-react';

export default function SidebarAccordion({ title, defaultOpen = true, icon, rightAction, children }) {
  const [open, setOpen] = useState(defaultOpen);

  return (
    <div>
      <button
        onClick={() => setOpen(o => !o)}
        style={{
          display: 'flex', alignItems: 'center', width: '100%',
          padding: '10px 16px', background: 'transparent', border: 'none',
          cursor: 'pointer', gap: 6,
        }}
      >
        {icon && <span style={{ display: 'flex', flexShrink: 0 }}>{icon}</span>}
        <span style={{
          fontSize: 12, fontWeight: 600, color: '#1E293B',
          flex: 1, textAlign: 'left',
        }}>
          {title}
        </span>
        {rightAction && (
          <span onClick={e => { e.stopPropagation(); rightAction.onClick?.(); }} style={{ display: 'flex', marginRight: 4 }}>
            {rightAction.element}
          </span>
        )}
        <ChevronDown
          size={14} color="#94A3B8" strokeWidth={1.8}
          style={{
            transition: 'transform 200ms ease',
            transform: open ? 'rotate(0deg)' : 'rotate(-180deg)',
            flexShrink: 0,
          }}
        />
      </button>
      {open && (
        <div style={{ padding: '0 12px 8px 12px' }}>
          <div style={{
            background: '#FFFFFF',
            border: '1px solid #E2E8F0',
            borderRadius: 10,
            padding: '10px 12px',
          }}>
            {children}
          </div>
        </div>
      )}
    </div>
  );
}