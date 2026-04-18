import React from 'react';
import UnifiedFilterDropdown from './UnifiedFilterDropdown';

export default function DatenquellenFilterRow({ view, typeFilter, onTypeFilter, statusFilter, onStatusFilter, sortOrder, onSortOrder }) {
  const typeOptions = view === 'sources'
    ? ['Alle', 'Website', 'PDF', 'Manuell', 'CSV']
    : ['Alle', 'Website', 'PDF', 'Manuell', 'CSV'];
  const statusOptions = ['Alle', 'Aktiv', 'Fehler'];
  const sortOptions = ['Neueste zuerst', 'Älteste zuerst', 'Name A-Z', 'Name Z-A'];

  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginTop: 8 }}>
      <UnifiedFilterDropdown label="Typ" options={typeOptions} value={typeFilter} onChange={onTypeFilter} />
      <UnifiedFilterDropdown label="Status" options={statusOptions} value={statusFilter} onChange={onStatusFilter} />
      <div style={{ marginLeft: 'auto' }}>
        <UnifiedFilterDropdown label="Sortierung" options={sortOptions} value={sortOrder} onChange={onSortOrder} />
      </div>
    </div>
  );
}