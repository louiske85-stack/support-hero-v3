import React, { useState, useRef, useEffect } from 'react';
import { SlidersHorizontal } from 'lucide-react';

const STATUS_OPTIONS = [
  { value: 'all', label: 'Alle' },
  { value: 'connected', label: 'Verbunden' },
  { value: 'available', label: 'Verfügbar' },
  { value: 'soon', label: 'Bald verfügbar' },
];

const SORT_OPTIONS = [
  { value: 'az', label: 'A – Z' },
  { value: 'za', label: 'Z – A' },
  { value: 'popular', label: 'Beliebtheit' },
  { value: 'recent', label: 'Zuletzt verbunden' },
];

function RadioCircle({ selected }) {
  return (
    <div style={{
      width: 16, height: 16, borderRadius: '50%', flexShrink: 0,
      border: `1.5px solid ${selected ? '#635BFF' : '#D1D5DB'}`,
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      transition: 'border-color 0.1s',
    }}>
      {selected && (
        <div style={{ width: 8, height: 8, borderRadius: '50%', background: '#635BFF' }} />
      )}
    </div>
  );
}

function RadioItem({ label, selected, onClick }) {
  const [hov, setHov] = useState(false);
  return (
    <button
      onClick={onClick}
      onMouseEnter={() => setHov(true)}
      onMouseLeave={() => setHov(false)}
      style={{
        display: 'flex', alignItems: 'center', gap: 8,
        padding: '8px 10px', borderRadius: 6, cursor: 'pointer',
        fontSize: 13, border: 'none', width: '100%', textAlign: 'left',
        color: selected ? '#635BFF' : '#425466',
        fontWeight: selected ? 500 : 400,
        background: hov ? '#F6F8FA' : 'transparent',
        transition: 'background 0.1s',
      }}
    >
      <RadioCircle selected={selected} />
      {label}
    </button>
  );
}

function GroupLabel({ text }) {
  return (
    <div style={{
      fontSize: 10, fontWeight: 600, color: '#8898AA',
      textTransform: 'uppercase', letterSpacing: '0.06em',
      padding: '8px 10px 4px',
    }}>
      {text}
    </div>
  );
}

export default function FilterDropdown({ statusFilter, sortOrder, onStatusChange, onSortChange }) {
  const [open, setOpen] = useState(false);
  const [hov, setHov] = useState(false);
  const ref = useRef(null);

  const hasActiveFilter = statusFilter !== 'all' || sortOrder !== 'az';

  useEffect(() => {
    if (!open) return;
    const handleClick = (e) => {
      if (ref.current && !ref.current.contains(e.target)) setOpen(false);
    };
    const handleKey = (e) => {
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('mousedown', handleClick);
    document.addEventListener('keydown', handleKey);
    return () => {
      document.removeEventListener('mousedown', handleClick);
      document.removeEventListener('keydown', handleKey);
    };
  }, [open]);

  return (
    <div ref={ref} style={{ position: 'relative' }}>
      <button
        onClick={() => setOpen(v => !v)}
        onMouseEnter={() => setHov(true)}
        onMouseLeave={() => setHov(false)}
        style={{
          position: 'relative',
          background: hov ? '#F6F8FA' : 'transparent',
          border: 'none', borderRadius: 6, padding: 6,
          cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center',
          transition: 'background 0.1s',
        }}
      >
        <SlidersHorizontal size={16} color="#8898AA" />
        {hasActiveFilter && (
          <div style={{
            position: 'absolute', top: 2, right: 2,
            width: 6, height: 6, borderRadius: '50%', background: '#635BFF',
          }} />
        )}
      </button>

      {open && (
        <div style={{
          position: 'absolute', top: 'calc(100% + 4px)', right: 0,
          width: 220, background: '#FFFFFF',
          border: '1px solid #E3E3E0', borderRadius: 8,
          boxShadow: '0 4px 12px rgba(0,0,0,0.08)',
          padding: 8, zIndex: 50,
        }}>
          <GroupLabel text="Status" />
          {STATUS_OPTIONS.map(opt => (
            <RadioItem
              key={opt.value}
              label={opt.label}
              selected={statusFilter === opt.value}
              onClick={() => onStatusChange(opt.value)}
            />
          ))}

          <div style={{ borderTop: '1px solid #EDEDEB', margin: '4px 0' }} />

          <GroupLabel text="Sortierung" />
          {SORT_OPTIONS.map(opt => (
            <RadioItem
              key={opt.value}
              label={opt.label}
              selected={sortOrder === opt.value}
              onClick={() => onSortChange(opt.value)}
            />
          ))}
        </div>
      )}
    </div>
  );
}