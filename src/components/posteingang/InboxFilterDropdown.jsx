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
        cursor: 'pointer', transition: 'all 0.15s',
        border: active ? '1px solid #1E293B' : `1px solid ${hov ? '#CBD5E1' : '#E2E8F0'}`,
        background: active ? '#1E293B' : hov ? '#F8FAFC' : 'transparent',
        color: active ? '#FFFFFF' : '#64748B',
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
      textTransform: 'uppercase', letterSpacing: 0.5,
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
      boxShadow: '0 4px 12px rgba(0,0,0,0.08)',
      padding: 12,
      zIndex: 100,
    }}>
      {/* Sort row */}
      <SectionLabel text="Sortierung" />
      <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
        {SORT_OPTIONS.map(opt => (
          <Pill
            key={opt.id}
            label={opt.label}
            active={sort === opt.id}
            onClick={() => onSortChange(opt.id)}
          />
        ))}
      </div>

      {/* Filter rows */}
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

      {/* Reset link */}
      {hasActiveFilter && (
        <>
          {DIVIDER}
          <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
            <ResetLink onClick={onReset} />
          </div>
        </>
      )}
    </div>
  );
}

function ResetLink({ onClick }) {
  const [hov, setHov] = useState(false);
  return (
    <button
      onClick={onClick}
      onMouseEnter={() => setHov(true)}
      onMouseLeave={() => setHov(false)}
      style={{
        background: 'none', border: 'none', cursor: 'pointer',
        fontSize: 11, color: hov ? '#64748B' : '#94A3B8',
        transition: 'color 0.15s', padding: 0,
      }}
    >
      Filter zurücksetzen
    </button>
  );
}