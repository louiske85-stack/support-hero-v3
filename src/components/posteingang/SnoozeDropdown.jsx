import React, { useState, useRef, useEffect } from 'react';
import { Moon } from 'lucide-react';
import SnoozeMenuBody from './SnoozeMenuBody';

export default function SnoozeDropdown({ onSnooze, onUnsnooze, currentSnoozedUntil, align = 'right' }) {
  const [hov, setHov] = useState(false);
  const [open, setOpen] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    if (!open) return;
    const handler = (e) => {
      if (ref.current && !ref.current.contains(e.target)) setOpen(false);
    };
    const onKey = (e) => { if (e.key === 'Escape') setOpen(false); };
    document.addEventListener('mousedown', handler);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', handler);
      document.removeEventListener('keydown', onKey);
    };
  }, [open]);

  return (
    <div ref={ref} style={{ position: 'relative' }}>
      <button
        onClick={(e) => { e.stopPropagation(); setOpen(p => !p); }}
        onMouseEnter={() => setHov(true)}
        onMouseLeave={() => setHov(false)}
        title="Snooze"
        aria-label="Snooze"
        aria-haspopup="menu"
        aria-expanded={open}
        style={{
          width: 22, height: 22, borderRadius: 5,
          background: open || hov ? '#FFF7ED' : 'transparent',
          border: 'none', cursor: 'pointer',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          transition: 'background 100ms',
          padding: 0, gap: 1,
        }}
      >
        <Moon size={12} color={open || hov ? '#F97316' : '#94A3B8'} strokeWidth={1.5} />
        <span style={{ fontSize: 7, fontWeight: 600, color: open || hov ? '#F97316' : '#94A3B8', lineHeight: 1, marginTop: -4 }}>z</span>
      </button>

      {open && (
        <div
          onClick={(e) => e.stopPropagation()}
          style={{
            position: 'absolute',
            top: '100%', marginTop: 6,
            ...(align === 'left' ? { left: 0 } : { right: 0 }),
            background: '#FFFFFF',
            border: '1px solid rgba(226,232,240,0.9)',
            borderRadius: 10,
            boxShadow: '0 8px 24px rgba(15,23,42,0.08)',
            zIndex: 200,
            fontFamily: 'inherit',
          }}
        >
          <SnoozeMenuBody
            onSnooze={onSnooze}
            onUnsnooze={onUnsnooze}
            currentSnoozedUntil={currentSnoozedUntil}
            onClose={() => setOpen(false)}
          />
        </div>
      )}
    </div>
  );
}
