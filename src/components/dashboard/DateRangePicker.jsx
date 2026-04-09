import React, { useState, useRef, useEffect } from 'react';
import { Calendar, RefreshCw, ChevronDown } from 'lucide-react';

const OPTIONS = [
  { label: '7 Tage', value: '7d' },
  { label: '30 Tage', value: '30d' },
  { label: '90 Tage', value: '90d' },
  { label: 'Dieses Jahr', value: 'this_year' },
];

export default function DateRangePicker({ value, onChange }) {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    const handler = (e) => { if (ref.current && !ref.current.contains(e.target)) setOpen(false); };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const current = OPTIONS.find(o => o.value === value) || OPTIONS[1];

  return (
    <div ref={ref} style={{ position: 'relative', display: 'flex', alignItems: 'center', gap: 4 }}>
      <button
        onClick={() => setOpen(v => !v)}
        style={{
          display: 'flex', alignItems: 'center', gap: 6,
          background: '#FFFFFF', border: '1px solid #E5E7EB', borderRadius: 8,
          padding: '5px 12px', fontSize: 13, color: '#4B5563',
          cursor: 'pointer', transition: 'background 0.1s',
        }}
        onMouseEnter={e => e.currentTarget.style.background = '#F9FAFB'}
        onMouseLeave={e => e.currentTarget.style.background = '#FFFFFF'}
      >
        <Calendar size={16} color="#6B7280" />
        <span style={{ fontSize: 13, fontWeight: 400, color: '#374151' }}>{current.label}</span>
        <ChevronDown size={12} color="#6B7280" />
      </button>
      <button
        style={{
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          width: 28, height: 28, background: '#FFFFFF', border: '1px solid #E5E7EB',
          borderRadius: '50%', cursor: 'pointer', transition: 'background 0.1s',
        }}
        onMouseEnter={e => e.currentTarget.style.background = '#F9FAFB'}
        onMouseLeave={e => e.currentTarget.style.background = '#FFFFFF'}
        title="Aktualisieren"
      >
        <RefreshCw size={13} color="#6B7280" />
      </button>

      {open && (
        <div style={{
          position: 'absolute', top: 'calc(100% + 6px)', right: 0, zIndex: 50,
          background: '#FFFFFF', border: '1px solid #E5E7EB', borderRadius: 10,
          boxShadow: '0 4px 20px rgba(0,0,0,0.08)', padding: 4, minWidth: 160,
        }}>
          {OPTIONS.map(opt => {
            const active = opt.value === value;
            return (
              <button
                key={opt.value}
                onClick={() => { onChange(opt.value); setOpen(false); }}
                style={{
                  display: 'block', width: '100%', textAlign: 'left',
                  padding: '7px 12px', borderRadius: 6, border: 'none',
                  fontSize: 13, fontWeight: active ? 500 : 400, cursor: 'pointer',
                  color: active ? '#4F46E5' : '#374151',
                  background: active ? '#EEF2FF' : 'transparent',
                  transition: 'background 0.1s',
                }}
                onMouseEnter={e => { if (!active) e.currentTarget.style.background = '#F9FAFB'; }}
                onMouseLeave={e => { if (!active) e.currentTarget.style.background = 'transparent'; }}
              >
                {opt.label}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}