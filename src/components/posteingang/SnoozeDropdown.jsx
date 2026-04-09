import React, { useState, useRef, useEffect } from 'react';
import { Moon } from 'lucide-react';

const SNOOZE_OPTIONS = [
  { label: '1 Stunde', ms: 60 * 60 * 1000 },
  { label: '4 Stunden', ms: 4 * 60 * 60 * 1000 },
  { label: 'Morgen', ms: 24 * 60 * 60 * 1000 },
  { label: 'Nächste Woche', ms: 7 * 24 * 60 * 60 * 1000 },
];

export default function SnoozeDropdown({ onSnooze }) {
  const [hov, setHov] = useState(false);
  const [open, setOpen] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    if (!open) return;
    const handler = (e) => {
      if (ref.current && !ref.current.contains(e.target)) setOpen(false);
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, [open]);

  return (
    <div ref={ref} style={{ position: 'relative' }}>
      <button
        onClick={(e) => { e.stopPropagation(); setOpen(p => !p); }}
        onMouseEnter={() => setHov(true)}
        onMouseLeave={() => setHov(false)}
        style={{
          width: 22, height: 22, borderRadius: 5,
          background: open ? '#FFF7ED' : hov ? '#FFF7ED' : 'transparent',
          border: 'none', cursor: 'pointer',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          transition: 'background 100ms',
          padding: 0, gap: 1,
        }}
      >
        <Moon size={12} color='#F97316' strokeWidth={1.5} />
        <span style={{ fontSize: 7, fontWeight: 700, color: '#F97316', lineHeight: 1, marginTop: -4 }}>z</span>
      </button>

      {open && (
        <div
          style={{
            position: 'absolute', bottom: '100%', right: 0, marginBottom: 6,
            background: '#FFFFFF', border: '1px solid #E2E8F0', borderRadius: 8,
            boxShadow: '0 4px 16px rgba(0,0,0,0.1)', padding: '4px 0',
            minWidth: 150, zIndex: 200,
          }}
        >
          <div style={{ padding: '4px 10px 6px', fontSize: 11, fontWeight: 600, color: '#94A3B8', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
            Snooze
          </div>
          {SNOOZE_OPTIONS.map(opt => (
            <SnoozeOption
              key={opt.label}
              label={opt.label}
              onClick={() => {
                onSnooze?.(opt.ms);
                setOpen(false);
              }}
            />
          ))}
        </div>
      )}
    </div>
  );
}

function SnoozeOption({ label, onClick }) {
  const [hov, setHov] = useState(false);
  return (
    <button
      onClick={(e) => { e.stopPropagation(); onClick(); }}
      onMouseEnter={() => setHov(true)}
      onMouseLeave={() => setHov(false)}
      style={{
        display: 'flex', alignItems: 'center', gap: 8,
        width: '100%', textAlign: 'left',
        padding: '7px 12px', border: 'none', cursor: 'pointer',
        fontSize: 13, color: '#334155', fontWeight: 400,
        background: hov ? '#FFFBEB' : 'transparent',
        transition: 'background 80ms',
      }}
    >
      <Moon size={12} color="#CA8A04" strokeWidth={1.8} />
      {label}
    </button>
  );
}