import React from 'react';
import pl from '@/lib/pluralize';

export default function BulkActionBar({ count, onDeselectAll, label = 'Quellen', labelSingular, selectedStatuses, onActivate, onDeactivate, onDelete }) {
  if (count === 0) return null;

  const hasActive = selectedStatuses && selectedStatuses.includes('active');
  const hasInactive = selectedStatuses && selectedStatuses.includes('inactive');

  return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '10px 16px', background: '#F8FAFC', border: '1px solid #E2E8F0', borderRadius: 8, marginBottom: 8 }}>
      <span style={{ fontSize: 13, fontWeight: 500, color: '#1E293B' }}>{pl(count, labelSingular || label.replace(/n$/, '').replace(/en$/, 'e'), label)} ausgewählt</span>
      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
        {hasInactive && onActivate && (
          <button onClick={onActivate} style={{ padding: '6px 14px', fontSize: 13, fontWeight: 500, color: '#334155', background: '#FFF', border: '1px solid #E2E8F0', borderRadius: 8, cursor: 'pointer' }}>Aktivieren</button>
        )}
        {hasActive && onDeactivate && (
          <button onClick={onDeactivate} style={{ padding: '6px 14px', fontSize: 13, fontWeight: 500, color: '#334155', background: '#FFF', border: '1px solid #E2E8F0', borderRadius: 8, cursor: 'pointer' }}>Deaktivieren</button>
        )}
        {onDelete && (
          <button onClick={onDelete} style={{ padding: '6px 14px', fontSize: 13, fontWeight: 500, color: '#FFF', background: '#EF4444', border: 'none', borderRadius: 8, cursor: 'pointer' }}>Löschen</button>
        )}
        <button onClick={onDeselectAll} style={{ fontSize: 13, fontWeight: 500, color: '#645CFF', background: 'none', border: 'none', cursor: 'pointer', marginLeft: 4 }}>Alle abwählen</button>
      </div>
    </div>
  );
}