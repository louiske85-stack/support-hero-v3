import React, { useState, useRef, useEffect } from 'react';
import { Check } from 'lucide-react';

const SORT_OPTIONS = [
  { id: 'newest', label: 'Neueste zuerst' },
  { id: 'oldest', label: 'Älteste zuerst' },
  { id: 'activity', label: 'Letzte Aktivität' },
  { id: 'priority', label: 'Priorität' },
  { id: 'created', label: 'Erstellt am' },
  { id: 'starred', label: 'Markiert' },
];

export default function TicketSortDropdown({ activeSort, onSortChange, triggerRef }) {
  const [open, setOpen] = useState(false);
  const dropRef = useRef(null);

  useEffect(() => {
    function handleClick(e) {
      if (dropRef.current && !dropRef.current.contains(e.target) &&
          triggerRef?.current && !triggerRef.current.contains(e.target)) {
        setOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, [triggerRef]);

  return (
    <div style={{ position: 'relative' }}>
      <button
        ref={triggerRef}
        onClick={() => setOpen(p => !p)}
        style={{
          width: 32, height: 32, borderRadius: 8,
          border: '1px solid rgba(226,232,240,0.8)',
          background: '#FFFFFF', cursor: 'pointer',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          transition: 'background 100ms, border-color 100ms',
        }}
        onMouseEnter={e => { e.currentTarget.style.background = '#F8FAFC'; e.currentTarget.style.borderColor = '#CBD5E1'; }}
        onMouseLeave={e => { e.currentTarget.style.background = '#FFFFFF'; e.currentTarget.style.borderColor = 'rgba(226,232,240,0.8)'; }}
      >
        <svg width={16} height={16} viewBox="0 0 24 24" fill="none" stroke="#64748B" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round">
          <line x1="4" y1="6" x2="20" y2="6" />
          <line x1="4" y1="12" x2="16" y2="12" />
          <line x1="4" y1="18" x2="12" y2="18" />
        </svg>
      </button>

      {open && (
        <div
          ref={dropRef}
          style={{
            position: 'absolute', top: 34, right: 0, zIndex: 100,
            background: '#FFFFFF', border: '1px solid rgba(226,232,240,0.8)',
            borderRadius: 8, boxShadow: '0 4px 16px rgba(0,0,0,0.08)',
            padding: 4, minWidth: 180,
          }}
        >
          {SORT_OPTIONS.map(opt => {
            const active = activeSort === opt.id;
            return (
              <button
                key={opt.id}
                onClick={() => { onSortChange(opt.id); setOpen(false); }}
                style={{
                  display: 'flex', alignItems: 'center', width: '100%',
                  padding: '7px 10px', border: 'none', cursor: 'pointer',
                  borderRadius: 6, fontSize: 13, fontWeight: active ? 500 : 400,
                  color: active ? '#6D28D9' : '#334155',
                  background: active ? '#F5F3FF' : 'transparent',
                  transition: 'background 100ms',
                  gap: 8,
                }}
                onMouseEnter={e => { if (!active) e.currentTarget.style.background = '#F8FAFC'; }}
                onMouseLeave={e => { if (!active) e.currentTarget.style.background = 'transparent'; }}
              >
                <span style={{ flex: 1, textAlign: 'left' }}>{opt.label}</span>
                {active && <Check size={14} color="#6D28D9" strokeWidth={2} />}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}