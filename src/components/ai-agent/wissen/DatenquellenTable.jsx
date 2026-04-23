import React, { useState, useEffect, useMemo, useCallback } from 'react';
import api from '@/api/apiClient';

import DatenquellenToolbar from './DatenquellenToolbar';

import DatenquellenSourcesTable from './DatenquellenSourcesTable';
import DatenquellenQuestionsTable from './DatenquellenQuestionsTable';
import DatenquellenEditPanel from './DatenquellenEditPanel';

function formatDate(d) {
  if (!d) return '—';
  const dt = new Date(d);
  return dt.toLocaleDateString('de-DE', { day: '2-digit', month: '2-digit', year: 'numeric' });
}

function formatFileSize(bytes) {
  if (!bytes) return null;
  if (bytes >= 1024 * 1024) return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  return `${Math.round(bytes / 1024)} KB`;
}

function getSubtitle(s) {
  switch (s.type) {
    case 'websites': {
      if (!s.url) return '';
      try {
        const u = new URL(s.url);
        return `${u.protocol}//${u.hostname}${u.pathname === '/' ? '' : u.pathname}`;
      } catch { return s.url; }
    }
    case 'files': {
      const parts = [];
      if (s.file_size) parts.push(formatFileSize(s.file_size));
      if (s.page_count) parts.push(`${s.page_count} Seiten`);
      if (s.extraction_mode === 'fulltext' && s.character_count) parts.push(`${s.character_count.toLocaleString('de-DE')} Zeichen`);
      return parts.length > 0 ? parts.join(' · ') : 'PDF-Import';
    }
    case 'csv': {
      const parts = [];
      if (s.file_size) parts.push(formatFileSize(s.file_size));
      if (s.imported_row_count) parts.push(`${s.imported_row_count} Zeilen importiert`);
      return parts.length > 0 ? parts.join(' · ') : 'CSV-Import';
    }
    case 'qna': {
      const qaCount = (s.qa_pairs || []).length;
      const hasSuggestionDomain = (s.qa_pairs || []).some(q => q.source_domain === 'Vorschlag');
      if (hasSuggestionDomain) return 'Aus Vorschlag übernommen';
      if (s.created_date) {
        return `Erstellt am ${new Date(s.created_date).toLocaleDateString('de-DE', { day: '2-digit', month: '2-digit', year: 'numeric' })}`;
      }
      return 'Manuell erstellt';
    }
    case 'shopify':
      return s.url || 'Shopify-Produkte';
    default:
      return '';
  }
}

function mapSourceToRow(s) {
  const qaCount = (s.qa_pairs || []).length;
  const statusMap = { 'Aktiv': 'active', 'Inaktiv': 'inactive', 'Scannt...': 'scanning', 'Fehler': 'error' };
  const typeMap = { 'websites': 'Website', 'qna': 'Manuell', 'files': 'PDF', 'text': 'Text' };

  // Determine type label — CSV table imports show as "CSV"
  let typeLabel = typeMap[s.type] || s.type;
  if (s.import_mode === 'table' || (s.type === 'qna' && s.table_data)) typeLabel = 'CSV';

  // Determine content label
  let contentLabel;
  if (s.import_mode === 'table' && s.table_data) {
    const td = s.table_data;
    contentLabel = `${td.total_rows || (td.rows || []).length} Zeilen · ${td.total_columns || (td.columns || []).length} Spalten`;
  } else if (s.extraction_mode === 'fulltext') {
    contentLabel = `Volltext${s.page_count ? ` · ${s.page_count} Seiten` : (s.character_count ? ` · ${s.character_count.toLocaleString('de-DE')} Zeichen` : '')}`;
  } else {
    contentLabel = qaCount > 0 ? `${qaCount} Q&A-Paare` : '—';
  }

  return {
    id: s.id,
    name: s.name || '—',
    desc: getSubtitle(s),
    type: typeLabel,
    content: contentLabel,
    status: statusMap[s.status] || 'active',
    date: formatDate(s.last_scanned_at || s.created_date),
    pages: s.page_count || 0,
    questions: qaCount,
    _raw: s,
  };
}

export default function DatenquellenTable({ onSelect, onAdd }) {
  const [dbSources, setDbSources] = useState([]);
  const [optimisticSources, setOptimisticSources] = useState([]);
  const [loading, setLoading] = useState(true);
  const [view, setView] = useState('sources');
  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState('Alle');
  const [statusFilter, setStatusFilter] = useState('Alle');
  const [sortOrder, setSortOrder] = useState('Neueste zuerst');
  const [editQuestion, setEditQuestion] = useState(null);

  const loadSources = useCallback(async () => {
    try {
      const data = await api.entities.KnowledgeSource.list('-created_date', 100);
      // Self-healing: fix sources stuck in Fehler with actual QA data
      for (const s of data) {
        if (s.status === 'Fehler' && (s.qa_pairs || []).length > 0) {
          s.status = 'Aktiv';
          s.error_message = '';
          api.entities.KnowledgeSource.update(s.id, { status: 'Aktiv', error_message: '' }).catch(() => {});
        }
      }
      setDbSources(data);
    } catch {
      // Auth not ready yet — ignore
    }
    setLoading(false);
  }, []);

  useEffect(() => { loadSources(); }, [loadSources]);

  // Event-Bus: optimistische Sources aus WissenAddFormWebsite / WissenAddFormPDF
  // sofort in die Liste einspeisen, auch wenn das Backend noch antwortet.
  useEffect(() => {
    const onAdded = (e) => {
      const record = e.detail;
      if (!record) return;
      setOptimisticSources((prev) => {
        if (prev.some((p) => p.id === record.id)) return prev;
        return [record, ...prev];
      });
    };
    const onReplaced = (e) => {
      const { optimisticId, realRecord } = e.detail || {};
      if (!optimisticId) return;
      // Den optimistischen Eintrag entfernen; die echte Liste wird beim
      // nächsten loadSources()-Durchlauf den realen Record mitbringen.
      setOptimisticSources((prev) => prev.filter((p) => p.id !== optimisticId));
      if (realRecord) {
        setDbSources((prev) => {
          if (prev.some((s) => s.id === realRecord.id)) return prev;
          return [realRecord, ...prev];
        });
      }
    };
    window.addEventListener('wissen:source-added', onAdded);
    window.addEventListener('wissen:source-replaced', onReplaced);
    return () => {
      window.removeEventListener('wissen:source-added', onAdded);
      window.removeEventListener('wissen:source-replaced', onReplaced);
    };
  }, []);

  const sources = useMemo(() => {
    // Optimistische oben (damit „Scannt…" sofort sichtbar ist)
    return [...optimisticSources, ...dbSources].map(mapSourceToRow);
  }, [dbSources, optimisticSources]);

  const filteredSources = useMemo(() => {
    return sources.filter(s => {
      const matchSearch = !search || s.name.toLowerCase().includes(search.toLowerCase());
      const matchType = typeFilter === 'Alle' || s.type === typeFilter;
      const matchStatus = statusFilter === 'Alle'
        || (statusFilter === 'Aktiv' && s.status === 'active')
        || (statusFilter === 'Fehler' && s.status === 'error')
        || (statusFilter === 'Deaktiviert' && s.status === 'inactive');
      return matchSearch && matchType && matchStatus;
    }).sort((a, b) => {
      switch (sortOrder) {
        case 'Name A-Z': return a.name.localeCompare(b.name);
        case 'Name Z-A': return b.name.localeCompare(a.name);
        default: return 0; // DB already sorted by created_date desc
      }
    });
  }, [sources, search, typeFilter, statusFilter, sortOrder]);

  // All Q&A pairs from all sources for the global questions view
  const allQaPairs = useMemo(() => {
    const pairs = [];
    dbSources.forEach(s => {
      if (s.qa_pairs && Array.isArray(s.qa_pairs)) {
        const typeMap = { 'websites': 'Website', 'qna': 'Manuell', 'files': 'PDF', 'text': 'Text' };
        s.qa_pairs.forEach((qa, idx) => {
          pairs.push({
            id: `${s.id}-${idx}`,
            sourceId: s.id,
            idx,
            question: qa.frage,
            answer: qa.antwort,
            is_active: qa.is_active !== false,
            type: typeMap[s.type] || s.type,
            sourceName: s.name || '—',
            date: formatDate(s.updated_date || s.last_scanned_at || s.created_date),
          });
        });
      }
    });
    return pairs;
  }, [dbSources]);

  const mutateQaPairs = async (ids, mutator) => {
    const bySource = {};
    for (const id of ids) {
      const [sid, idxStr] = [id.slice(0, id.lastIndexOf('-')), id.slice(id.lastIndexOf('-') + 1)];
      (bySource[sid] ||= []).push(Number(idxStr));
    }
    for (const [sid, idxs] of Object.entries(bySource)) {
      const src = dbSources.find(s => s.id === sid);
      if (!src) continue;
      const next = mutator(src.qa_pairs || [], new Set(idxs));
      await api.entities.KnowledgeSource.update(sid, { qa_pairs: next });
    }
    await loadSources();
  };

  const handleQaDelete = (ids) => mutateQaPairs(ids, (pairs, idxSet) => pairs.filter((_, i) => !idxSet.has(i)));
  const handleQaDeactivate = (ids) => mutateQaPairs(ids, (pairs, idxSet) => pairs.map((p, i) => idxSet.has(i) ? { ...p, is_active: false } : p));
  const handleQaActivate = (ids) => mutateQaPairs(ids, (pairs, idxSet) => pairs.map((p, i) => idxSet.has(i) ? { ...p, is_active: true } : p));

  const handleUpdateSource = async (id, updates) => {
    const row = sources.find(s => s.id === id);
    if (!row) return;
    const entityUpdates = {};
    if (updates.status === 'active') entityUpdates.status = 'Aktiv';
    else if (updates.status === 'inactive') entityUpdates.status = 'Inaktiv';
    await api.entities.KnowledgeSource.update(id, entityUpdates);
    loadSources();
  };

  const handleDeleteSources = async (ids) => {
    for (const id of ids) {
      await api.entities.KnowledgeSource.delete(id);
    }
    loadSources();
  };

  const handleRefresh = () => loadSources();

  if (loading) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', padding: 60 }}>
        <div style={{ width: 24, height: 24, border: '3px solid #E2E8F0', borderTopColor: '#645CFF', borderRadius: '50%', animation: 'spin 0.8s linear infinite' }} />
        <style>{`@keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }`}</style>
      </div>
    );
  }

  return (
    <div style={{ display: 'flex' }}>
      <div style={{ flex: 1, minWidth: 0 }}>
        <DatenquellenToolbar
          view={view} onViewChange={v => {
            setView(v);
            setSearch('');
            setEditQuestion(null);
            setTypeFilter('Alle');
            setStatusFilter('Alle');
            setSortOrder('Neueste zuerst');
          }}
          search={search} onSearchChange={setSearch} onAdd={onAdd}
          typeFilter={typeFilter} onTypeFilter={setTypeFilter}
          statusFilter={statusFilter} onStatusFilter={setStatusFilter}
          sortOrder={sortOrder} onSortOrder={setSortOrder}
        />

        {view === 'sources' && (
          <DatenquellenSourcesTable
            sources={filteredSources}
            onSelect={onSelect}
            onUpdateSource={handleUpdateSource}
            onDeleteSources={handleDeleteSources}
          />
        )}
        {view === 'questions' && (
          <DatenquellenQuestionsTable
            questions={allQaPairs}
            search={search}
            typeFilter={typeFilter}
            sortOrder={sortOrder}
            onEditQuestion={setEditQuestion}
            onBulkDelete={handleQaDelete}
            onBulkDeactivate={handleQaDeactivate}
            onBulkActivate={handleQaActivate}
          />
        )}
      </div>

      {editQuestion && <DatenquellenEditPanel question={editQuestion} onClose={() => setEditQuestion(null)} />}
    </div>
  );
}