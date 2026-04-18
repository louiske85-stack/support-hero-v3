import React, { useState, useRef, useEffect } from 'react';
import { MoreHorizontal } from 'lucide-react';

export default function SectionActionsMenu({ items }) {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    const handler = (e) => { if (ref.current && !ref.current.contains(e.target)) setOpen(false); };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  return (
    <div ref={ref} style={{ position: 'relative', display: 'flex' }}>
      <button
        onClick={(e) => { e.stopPropagation(); setOpen(o => !o); }}
        title="Aktionen"
        style={{
          width: 22, height: 22, borderRadius: 5,
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          background: open ? '#F1F5F9' : 'transparent',
          border: 'none', cursor: 'pointer', padding: 0,
        }}
      >
        <MoreHorizontal size={14} color="#64748B" strokeWidth={1.8} />
      </button>
      {open && (
        <div style={{
          position: 'absolute', right: 0, top: 28,
          background: '#FFFFFF', border: '1px solid #E2E8F0', borderRadius: 10,
          boxShadow: '0 8px 20px rgba(15,23,42,0.10), 0 2px 4px rgba(15,23,42,0.04)',
          padding: 4, minWidth: 200, zIndex: 50,
        }}>
          {items.map((it, i) => (
            <button
              key={i}
              onClick={(e) => { e.stopPropagation(); setOpen(false); it.onClick?.(); }}
              onMouseEnter={e => e.currentTarget.style.background = it.destructive ? '#FEF2F2' : '#F8FAFC'}
              onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
              style={{
                display: 'flex', alignItems: 'center', gap: 8, width: '100%',
                padding: '8px 10px', borderRadius: 6, border: 'none',
                background: 'transparent', cursor: 'pointer',
                fontSize: 13, fontWeight: 500,
                color: it.destructive ? '#DC2626' : '#1E293B',
                textAlign: 'left',
              }}
            >
              {it.icon && <it.icon size={14} strokeWidth={1.8} />}
              {it.label}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
