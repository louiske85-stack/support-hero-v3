import React, { useState, useMemo } from 'react';
import DatenquellenRowMenu from './DatenquellenRowMenu';
import BulkActionBar from './BulkActionBar';
import DatenquellenDeleteDialog from './DatenquellenDeleteDialog';
import pl from '@/lib/pluralize';

const card = { background: '#FFFFFF', border: '1px solid #E2E8F0', borderRadius: 12, boxShadow: '0 1px 3px rgba(0,0,0,0.04)', overflow: 'hidden' };
const headerCell = { fontSize: 12, fontWeight: 600, color: '#94A3B8', textTransform: 'uppercase', letterSpacing: '0.05em' };

export default function DatenquellenSourcesTable({ sources, onSelect, onUpdateSource, onDeleteSources }) {
  const [hovRow, setHovRow] = useState(-1);
  const [checked, setChecked] = useState({});
  const [deleteTarget, setDeleteTarget] = useState(null); // 'bulk' or source id

  const selectedCount = useMemo(() => sources.filter(s => checked[s.id]).length, [sources, checked]);
  const allChecked = sources.length > 0 && selectedCount === sources.length;

  const selectedStatuses = useMemo(() => {
    const statuses = new Set();
    sources.forEach(s => { if (checked[s.id]) statuses.add(s.status === 'inactive' ? 'inactive' : 'active'); });
    return [...statuses];
  }, [sources, checked]);

  const toggleCheck = (id, e) => {
    e.stopPropagation();
    setChecked(prev => ({ ...prev, [id]: !prev[id] }));
  };

  const toggleAll = () => {
    if (allChecked) {
      setChecked({});
    } else {
      const next = {};
      sources.forEach(s => { next[s.id] = true; });
      setChecked(next);
    }
  };

  const handleBulkStatus = (newStatus) => {
    const ids = sources.filter(s => checked[s.id]).map(s => s.id);
    ids.forEach(id => onUpdateSource(id, { status: newStatus }));
    setChecked({});
  };

  const handleBulkDelete = () => setDeleteTarget('bulk');

  const confirmDelete = () => {
    if (deleteTarget === 'bulk') {
      const ids = sources.filter(s => checked[s.id]).map(s => s.id);
      onDeleteSources(ids);
      setChecked({});
    } else {
      onDeleteSources([deleteTarget]);
    }
    setDeleteTarget(null);
  };

  const deleteCount = deleteTarget === 'bulk' ? selectedCount : 1;
  const deleteQaCount = (() => {
    if (!deleteTarget) return 0;
    const targets = deleteTarget === 'bulk'
      ? sources.filter(s => checked[s.id])
      : sources.filter(s => s.id === deleteTarget);
    return targets.reduce((sum, s) => sum + (s.questions || 0), 0);
  })();

  return (
    <div style={{ marginTop: 8 }}>
      <BulkActionBar
        count={selectedCount}
        onDeselectAll={() => setChecked({})}
        label="Quellen"
        labelSingular="Quelle"
        selectedStatuses={selectedStatuses}
        onActivate={() => handleBulkStatus('active')}
        onDeactivate={() => handleBulkStatus('inactive')}
        onDelete={handleBulkDelete}
      />
      <div style={card}>
        {/* Header */}
        <div style={{ display: 'flex', alignItems: 'center', background: '#F8FAFC', borderBottom: '1px solid #E2E8F0', padding: '12px 16px' }}>
          <div style={{ width: 40, flexShrink: 0 }}>
            <input type="checkbox" checked={allChecked} onChange={toggleAll}
              style={{ width: 16, height: 16, accentColor: '#645CFF', borderRadius: 3, cursor: 'pointer' }} />
          </div>
          <div style={{ flex: 1, minWidth: 300, ...headerCell }}>Name</div>
          <div style={{ width: 100, flexShrink: 0, ...headerCell }}>Typ</div>
          <div style={{ width: 140, flexShrink: 0, ...headerCell }}>Inhalt</div>
          <div style={{ width: 100, flexShrink: 0, ...headerCell }}>Status</div>
          <div style={{ width: 120, flexShrink: 0, ...headerCell }}>Aktualisiert</div>
          <div style={{ width: 48, flexShrink: 0 }} />
        </div>

        {/* Rows */}
        {sources.map((s, i) => {
          const isError = s.status === 'error';
          const isInactive = s.status === 'inactive';
          const isScanning = s.status === 'scanning';
          const isLast = i === sources.length - 1;
          const statusColor = isScanning ? '#645CFF' : isError ? '#F59E0B' : isInactive ? '#94A3B8' : '#22C55E';
          const statusText = isScanning ? 'Scannt …' : isError ? 'Fehler' : isInactive ? 'Deaktiviert' : 'Aktiv';

          return (
            <div key={s.id}
              onClick={() => onSelect(s)}
              onMouseEnter={() => setHovRow(i)} onMouseLeave={() => setHovRow(-1)}
              style={{ display: 'flex', alignItems: 'center', padding: '12px 16px', minHeight: 56, borderBottom: isLast ? 'none' : '1px solid #F1F5F9', background: isInactive ? '#F8FAFC' : (hovRow === i ? '#F8FAFC' : 'transparent'), transition: 'background 100ms', cursor: 'pointer' }}>
              {/* Checkbox */}
              <div style={{ width: 40, flexShrink: 0, opacity: 1 }} onClick={e => e.stopPropagation()}>
                <input type="checkbox" checked={!!checked[s.id]} onChange={e => toggleCheck(s.id, e)}
                  style={{ width: 16, height: 16, accentColor: '#645CFF', borderRadius: 3, cursor: 'pointer' }} />
              </div>
              {/* Name */}
              <div style={{ flex: 1, minWidth: 300 }}>
                <div title={s.name} style={{ fontSize: 14, fontWeight: 500, color: isInactive ? '#94A3B8' : '#1E293B', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{s.name}</div>
                {(s.desc || isError) && (
                  <div title={s.desc} style={{ fontSize: 12, fontWeight: 400, color: isInactive ? '#CBD5E1' : '#64748B', marginTop: 2, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                    {s.desc}
                    {isError && <span onClick={e => e.stopPropagation()} style={{ color: '#645CFF', marginLeft: 8, cursor: 'pointer' }}>Neu versuchen</span>}
                  </div>
                )}
              </div>
              {/* Typ */}
              <div style={{ width: 100, flexShrink: 0, fontSize: 13, fontWeight: 400, color: isInactive ? '#CBD5E1' : '#64748B' }}>{s.type}</div>
              {/* Inhalt */}
              <div style={{ width: 140, flexShrink: 0, fontSize: 13, fontWeight: 400, color: isInactive ? '#CBD5E1' : '#64748B' }}>{s.content}</div>
              {/* Status */}
              <div style={{ width: 100, flexShrink: 0, display: 'flex', alignItems: 'center', gap: 6 }}>
                <span style={{
                  width: 8, height: 8, borderRadius: '50%', background: statusColor, flexShrink: 0,
                  ...(isScanning ? { animation: 'pulseDot 1.4s ease-in-out infinite' } : {}),
                }} />
                <span style={{ fontSize: 13, fontWeight: isScanning ? 500 : 400, color: isScanning ? '#645CFF' : isError ? '#F59E0B' : isInactive ? '#94A3B8' : '#334155' }}>{statusText}</span>
                {isScanning && <style>{`@keyframes pulseDot{0%,100%{opacity:1}50%{opacity:0.35}}`}</style>}
              </div>
              {/* Aktualisiert */}
              <div style={{ width: 120, flexShrink: 0, fontSize: 13, fontWeight: 400, color: isInactive ? '#CBD5E1' : '#94A3B8' }}>{s.date}</div>
              {/* Menu */}
              <div>
                <DatenquellenRowMenu
                  visible={hovRow === i}
                  status={s.status === 'inactive' ? 'inactive' : 'active'}
                  onEdit={() => onSelect(s)}
                  onToggleStatus={() => onUpdateSource(s.id, { status: s.status === 'inactive' ? 'active' : 'inactive' })}
                  onDelete={() => setDeleteTarget(s.id)}
                />
              </div>
            </div>
          );
        })}

        {sources.length === 0 && (
          <div style={{ padding: 40, textAlign: 'center', color: '#94A3B8', fontSize: 14 }}>Keine Ergebnisse.</div>
        )}
      </div>

      {deleteTarget && (
        <DatenquellenDeleteDialog count={deleteCount} qaCount={deleteQaCount} onConfirm={confirmDelete} onCancel={() => setDeleteTarget(null)} />
      )}
    </div>
  );
}