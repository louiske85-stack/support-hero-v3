import React, { useState, useMemo } from 'react';
import DatenquellenRowMenu from './DatenquellenRowMenu';
import BulkActionBar from './BulkActionBar';
import DatenquellenDeleteDialog from './DatenquellenDeleteDialog';

const card = { background: '#FFFFFF', border: '1px solid #E2E8F0', borderRadius: 12, boxShadow: '0 1px 3px rgba(0,0,0,0.04)', overflow: 'hidden' };
const headerCell = { fontSize: 12, fontWeight: 600, color: '#94A3B8', textTransform: 'uppercase', letterSpacing: '0.5px' };

function sortQuestions(list, sortOrder) {
  const sorted = [...list];
  switch (sortOrder) {
    case 'Name A-Z': return sorted.sort((a, b) => a.question.localeCompare(b.question));
    case 'Name Z-A': return sorted.sort((a, b) => b.question.localeCompare(a.question));
    default: return sorted;
  }
}

export default function DatenquellenQuestionsTable({ questions = [], search, typeFilter, sortOrder, onEditQuestion, onBulkDelete, onBulkDeactivate, onBulkActivate }) {
  const [hovRow, setHovRow] = useState(-1);
  const [checked, setChecked] = useState({});
  const [deleteOpen, setDeleteOpen] = useState(false);

  const filtered = sortQuestions(questions.filter(q => {
    const matchSearch = !search || q.question.toLowerCase().includes(search.toLowerCase()) || q.sourceName.toLowerCase().includes(search.toLowerCase());
    const matchType = typeFilter === 'Alle' || q.type === typeFilter;
    return matchSearch && matchType;
  }), sortOrder || 'Neueste zuerst');

  const selectedIds = useMemo(() => filtered.filter(q => checked[q.id]).map(q => q.id), [filtered, checked]);
  const selectedCount = selectedIds.length;
  const selectedQs = useMemo(() => filtered.filter(q => checked[q.id]), [filtered, checked]);
  const allSelectedActive = selectedQs.length > 0 && selectedQs.every(q => q.is_active !== false);
  const allSelectedInactive = selectedQs.length > 0 && selectedQs.every(q => q.is_active === false);
  const selectedStatuses = [
    ...(selectedQs.some(q => q.is_active !== false) ? ['active'] : []),
    ...(selectedQs.some(q => q.is_active === false) ? ['inactive'] : []),
  ];
  const allChecked = filtered.length > 0 && selectedCount === filtered.length;

  const toggleAll = () => {
    if (allChecked) {
      setChecked({});
    } else {
      const next = {};
      filtered.forEach(q => { next[q.id] = true; });
      setChecked(next);
    }
  };

  const toggleCheck = (id, e) => {
    e.stopPropagation();
    setChecked(prev => ({ ...prev, [id]: !prev[id] }));
  };

  return (
    <div style={{ marginTop: 12 }}>
      <div style={{ padding: '0 4px', marginBottom: 6 }}>
        <span style={{ fontSize: 13, fontWeight: 400, color: '#64748B' }}>Ergebnisse: {filtered.length}</span>
      </div>
      <BulkActionBar
        count={selectedCount}
        onDeselectAll={() => setChecked({})}
        label="Fragen"
        labelSingular="Frage"
        selectedStatuses={selectedStatuses}
        onActivate={onBulkActivate ? () => { onBulkActivate(selectedIds); setChecked({}); } : undefined}
        onDeactivate={onBulkDeactivate ? () => { onBulkDeactivate(selectedIds); setChecked({}); } : undefined}
        onDelete={onBulkDelete ? () => setDeleteOpen(true) : undefined}
      />
      {deleteOpen && (
        <DatenquellenDeleteDialog
          count={selectedCount}
          qaCount={selectedCount}
          label="Frage"
          labelPlural="Fragen"
          onConfirm={() => { onBulkDelete(selectedIds); setChecked({}); setDeleteOpen(false); }}
          onCancel={() => setDeleteOpen(false)}
        />
      )}
      <div style={card}>
        {/* Header */}
        <div style={{ display: 'flex', alignItems: 'center', background: '#F8FAFC', borderBottom: '1px solid #E2E8F0', padding: '12px 16px' }}>
          <div style={{ width: 32 }}>
            <input type="checkbox" checked={allChecked} onChange={toggleAll}
              style={{ width: 16, height: 16, accentColor: '#645CFF', borderRadius: 3, cursor: 'pointer' }} />
          </div>
          <div style={{ flex: 3, ...headerCell }}>Frage</div>
          <div style={{ width: 160, ...headerCell }}>Quelle</div>
          <div style={{ width: 120, ...headerCell }}>Aktualisiert</div>
          <div style={{ width: 40 }} />
        </div>

        {/* Rows */}
        {filtered.map((q, i) => {
          const isLast = i === filtered.length - 1;
          return (
            <div key={q.id}
              onMouseEnter={() => setHovRow(i)} onMouseLeave={() => setHovRow(-1)}
              style={{ display: 'flex', alignItems: 'center', padding: '14px 16px', borderBottom: isLast ? 'none' : '1px solid #F1F5F9', background: hovRow === i ? '#F8FAFC' : 'transparent', transition: 'background 100ms' }}>
              <div style={{ width: 32 }} onClick={e => e.stopPropagation()}>
                <input type="checkbox" checked={!!checked[q.id]} onChange={e => toggleCheck(q.id, e)}
                  style={{ width: 16, height: 16, accentColor: '#645CFF', borderRadius: 3, cursor: 'pointer' }} />
              </div>
              <div style={{ flex: 3, minWidth: 0, cursor: 'pointer' }} onClick={() => onEditQuestion(q)}>
                <div style={{ fontSize: 14, fontWeight: 500, color: '#1E293B', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{q.question}</div>
                {q.answer && (
                  <div style={{ fontSize: 13, color: '#94A3B8', marginTop: 2, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                    {q.answer.length > 80 ? q.answer.substring(0, 80) + '...' : q.answer}
                  </div>
                )}
              </div>
              <div style={{ width: 160, minWidth: 0 }}>
                <div style={{ fontSize: 13, fontWeight: 400, color: '#64748B' }}>{q.type}</div>
                <div style={{ fontSize: 13, fontWeight: 400, color: '#94A3B8', marginTop: 1, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{q.sourceName}</div>
              </div>
              <div style={{ width: 120, fontSize: 13, fontWeight: 400, color: '#94A3B8' }}>{q.date}</div>
              <DatenquellenRowMenu visible={hovRow === i} />
            </div>
          );
        })}

        {filtered.length === 0 && (
          <div style={{ padding: 40, textAlign: 'center', color: '#94A3B8', fontSize: 14 }}>
            {questions.length === 0 ? 'Noch keine Fragen extrahiert. Scanne eine Website, um Q&A-Paare zu generieren.' : 'Keine Ergebnisse.'}
          </div>
        )}
      </div>
    </div>
  );
}