import React, { useState } from 'react';

const SORT_OPTIONS = [
  { id: 'newest', label: 'Neueste zuerst' },
  { id: 'oldest', label: 'Älteste zuerst' },
];

const FILTER_GROUPS = [
  { key: 'priority', label: 'Priorität', options: ['Alle', 'Hoch', 'Mittel', 'Niedrig'] },
  { key: 'waitTime', label: 'Wartezeit', options: ['Alle', '> 24h', '> 48h', '> 1 Woche'] },
];

function Pill({ label, active, onClick }) {
  const [hov, setHov] = useState(false);
  return (
    <button
      onClick={onClick}
      onMouseEnter={() => setHov(true)}
      onMouseLeave={() => setHov(false)}
      style={{
        display: 'inline-flex', alignItems: 'center',
        padding: '5px 12px', borderRadius: 9999,
        fontSize: 11, fontWeight: 500, lineHeight: 1,
        cursor: 'pointer',
        transition: 'background 120ms, border-color 120ms, color 120ms',
        border: active ? '1px solid rgba(99,102,241,0.25)' : `1px solid ${hov ? '#CBD5E1' : '#E2E8F0'}`,
        background: active ? '#EEF2FF' : hov ? '#F8FAFC' : '#FFFFFF',
        color: active ? '#4338CA' : '#64748B',
        fontFamily: 'inherit',
      }}
    >
      {label}
    </button>
  );
}

function SectionLabel({ text }) {
  return (
    <div style={{
      fontSize: 10, fontWeight: 600, color: '#94A3B8',
      textTransform: 'uppercase', letterSpacing: '0.05em',
      marginBottom: 6,
    }}>
      {text}
    </div>
  );
}

const DIVIDER = <div style={{ height: 1, background: '#F1F5F9', margin: '10px 0' }} />;

export default function InboxFilterDropdown({ sort, onSortChange, filters, onFilterChange, onReset }) {
  const hasActiveFilter = Object.values(filters).some(v => v !== 'Alle');

  return (
    <div style={{
      position: 'absolute', top: '100%', left: 0, right: 0,
      background: '#FFFFFF',
      border: '1px solid #E2E8F0',
      borderTop: 'none',
      borderRadius: '0 0 8px 8px',
      boxShadow: '0 1px 2px rgba(15,23,42,0.04), 0 12px 32px rgba(15,23,42,0.12)',
      padding: 12,
      zIndex: 100,
    }}>
      <SectionLabel text="Sortierung" />
      <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
        {SORT_OPTIONS.map(opt => (
          <Pill key={opt.id} label={opt.label} active={sort === opt.id} onClick={() => onSortChange(opt.id)} />
        ))}
      </div>

      {FILTER_GROUPS.map(group => (
        <React.Fragment key={group.key}>
          {DIVIDER}
          <SectionLabel text={group.label} />
          <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
            {group.options.map(opt => (
              <Pill
                key={opt}
                label={opt}
                active={filters[group.key] === opt}
                onClick={() => onFilterChange(group.key, opt)}
              />
            ))}
          </div>
        </React.Fragment>
      ))}

      {hasActiveFilter && (
        <>
          {DIVIDER}
          <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
            <button
              onClick={onReset}
              style={{
                background: 'none', border: 'none', cursor: 'pointer',
                fontSize: 11, color: '#94A3B8',
                transition: 'color 120ms', padding: 0,
                fontFamily: 'inherit',
              }}
              onMouseEnter={e => (e.currentTarget.style.color = '#64748B')}
              onMouseLeave={e => (e.currentTarget.style.color = '#94A3B8')}
            >
              Filter zurücksetzen
            </button>
          </div>
        </>
      )}
    </div>
  );
}
