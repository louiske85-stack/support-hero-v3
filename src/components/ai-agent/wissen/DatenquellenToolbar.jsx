import React, { useState } from 'react';
import { Search } from 'lucide-react';
import UnifiedFilterDropdown from './UnifiedFilterDropdown';

export default function DatenquellenToolbar({
  view, onViewChange, search, onSearchChange, onAdd,
  typeFilter, onTypeFilter, statusFilter, onStatusFilter, sortOrder, onSortOrder,
}) {
  const placeholder = view === 'sources' ? 'Quellen suchen...' : 'Fragen suchen...';
  const typeOptions = ['Alle', 'Website', 'PDF', 'Manuell', 'CSV'];
  const statusOptions = ['Alle', 'Aktiv', 'Fehler'];
  const sortOptions = ['Neueste zuerst', 'Älteste zuerst', 'Name A-Z', 'Name Z-A'];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
      {/* Row 1: Segmented toggle + Add button */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
        <div style={{ display: 'inline-flex', border: '1px solid #E2E8F0', borderRadius: 6, overflow: 'hidden', flexShrink: 0 }}>
          <ToggleBtn label="Quellen" active={view === 'sources'} onClick={() => onViewChange('sources')} />
          <ToggleBtn label="Fragen & Antworten" active={view === 'questions'} onClick={() => onViewChange('questions')} />
        </div>
        {onAdd && (
          <button
            onClick={onAdd}
            style={{
              display: 'inline-flex', alignItems: 'center', gap: 6, marginLeft: 'auto',
              background: '#645CFF', color: '#FFF', border: 'none', borderRadius: 6,
              padding: '8px 16px', fontSize: 14, fontWeight: 500, cursor: 'pointer',
              whiteSpace: 'nowrap', flexShrink: 0,
            }}
          >
            + Quelle hinzufügen
          </button>
        )}
      </div>

      {/* Row 2: Search + Filters + Sort — single line like the reference image */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
        {/* Search — fixed width like products tab */}
        <div style={{ position: 'relative', width: 240, flexShrink: 0 }}>
          <Search size={14} style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: '#94A3B8' }} />
          <input
            value={search}
            onChange={e => onSearchChange(e.target.value)}
            placeholder={placeholder}
            style={{
              width: '100%', padding: '8px 12px 8px 34px', fontSize: 13,
              border: '1px solid #E2E8F0', borderRadius: 8, outline: 'none',
              color: '#334155', background: '#FFF',
            }}
          />
        </div>

        {/* Filter dropdowns */}
        <UnifiedFilterDropdown label="Typ" options={typeOptions} value={typeFilter} onChange={onTypeFilter} />
        <UnifiedFilterDropdown label="Status" options={statusOptions} value={statusFilter} onChange={onStatusFilter} />
        <UnifiedFilterDropdown label="Sortierung" options={sortOptions} value={sortOrder} onChange={onSortOrder} />
      </div>
    </div>
  );
}

function ToggleBtn({ label, active, onClick }) {
  return (
    <button onClick={onClick} style={{
      padding: '0 14px', height: 32, fontSize: 13, border: 'none', cursor: 'pointer',
      borderRadius: 0, transition: 'all 100ms', fontWeight: 500,
      color: active ? '#FFFFFF' : '#64748B',
      background: active ? '#645CFF' : '#FFFFFF',
    }}>
      {label}
    </button>
  );
}