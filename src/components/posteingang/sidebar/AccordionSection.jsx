import React, { useState } from 'react';
import { ChevronDown } from 'lucide-react';

export default function AccordionSection({ title, icon: Icon, iconElement, defaultOpen = true, rightAction, children }) {
  const [open, setOpen] = useState(defaultOpen);

  return (
    <div style={{ borderBottom: '1px solid #E2E8F0' }}>
      <button
        onClick={() => setOpen(v => !v)}
        style={{
          width: '100%', display: 'flex', alignItems: 'center', gap: 6,
          padding: '10px 16px', background: 'none', border: 'none', cursor: 'pointer',
        }}
      >
        {iconElement ? iconElement : Icon ? <Icon size={14} color="#64748B" strokeWidth={1.8} /> : null}
        <span style={{
          fontSize: 11, fontWeight: 600, textTransform: 'uppercase',
          letterSpacing: '0.05em', color: '#64748B', flex: 1, textAlign: 'left',
        }}>
          {title}
        </span>
        {rightAction && (
          <span onClick={e => { e.stopPropagation(); rightAction.onClick?.(); }} style={{ display: 'flex' }}>
            {rightAction.element}
          </span>
        )}
        <ChevronDown
          size={14} color="#94A3B8" strokeWidth={1.8}
          style={{
            transition: 'transform 200ms ease',
            transform: open ? 'rotate(0deg)' : 'rotate(-90deg)',
            flexShrink: 0,
          }}
        />
      </button>
      <div style={{
        overflow: 'hidden',
        maxHeight: open ? 600 : 0,
        transition: 'max-height 250ms ease',
      }}>
        <div style={{ padding: '0 16px 12px' }}>
          {children}
        </div>
      </div>
    </div>
  );
}