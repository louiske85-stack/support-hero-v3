import React, { useState, useRef, useEffect } from 'react';
import { Flag, ChevronDown, Check } from 'lucide-react';

const PRIORITY_OPTIONS = [
  { id: 'low', label: 'Niedrig', farbe: '#6b7280', bg: '#f3f4f6' },
  { id: 'medium', label: 'Normal', farbe: '#3b82f6', bg: '#eff6ff' },
  { id: 'high', label: 'Hoch', farbe: '#f59e0b', bg: '#fffbeb' },
  { id: 'urgent', label: 'Dringend', farbe: '#ef4444', bg: '#fef2f2' },
];

export default function PrioritySelect({ value, onChange }) {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);
  
  useEffect(() => {
    const handler = (e) => {
      if (ref.current && !ref.current.contains(e.target)) {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);
  
  const current = PRIORITY_OPTIONS.find(o => o.id === value) || PRIORITY_OPTIONS[1];
  
  return (
    <div style={{ position: 'relative' }} ref={ref}>
      <button
        onClick={() => setOpen(!open)}
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: '6px',
          padding: '6px 10px',
          background: current.bg,
          border: 'none',
          borderRadius: '8px',
          cursor: 'pointer',
          fontSize: '12px',
          fontWeight: 500,
          color: current.farbe,
        }}
      >
        <Flag size={12} />
        {current.label}
        <ChevronDown size={12} style={{ opacity: 0.7 }} />
      </button>
      
      {open && (
        <>
          <div 
            style={{ position: 'fixed', inset: 0 }} 
            onClick={() => setOpen(false)} 
          />
          <div style={{
            position: 'absolute',
            top: 'calc(100% + 4px)',
            left: 0,
            background: 'white',
            borderRadius: '10px',
            boxShadow: '0 4px 16px rgba(0,0,0,0.12)',
            border: '1px solid #e5e7eb',
            padding: '4px 0',
            zIndex: 100,
            minWidth: '120px',
          }}>
            {PRIORITY_OPTIONS.map((opt) => (
              <button
                key={opt.id}
                onClick={() => { onChange(opt.id); setOpen(false); }}
                style={{
                  width: '100%',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px',
                  padding: '8px 12px',
                  background: 'transparent',
                  border: 'none',
                  cursor: 'pointer',
                  fontSize: '13px',
                  color: opt.farbe,
                  textAlign: 'left',
                }}
              >
                <Flag size={12} />
                {opt.label}
                {opt.id === value && (
                  <Check size={12} style={{ marginLeft: 'auto', color: '#8b5cf6' }} />
                )}
              </button>
            ))}
          </div>
        </>
      )}
    </div>
  );
}