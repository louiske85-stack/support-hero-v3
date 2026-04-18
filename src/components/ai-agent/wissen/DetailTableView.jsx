import React, { useState, useMemo } from 'react';
import { Search, Download, RefreshCw, FileSpreadsheet, Calendar, Layers, ChevronUp, ChevronDown } from 'lucide-react';

const card = { background: '#FFF', border: '1px solid #E2E8F0', borderRadius: 12, boxShadow: '0 1px 3px rgba(0,0,0,0.04)', overflow: 'hidden' };
const PAGE_SIZE = 50;

function formatDate(d) {
  if (!d) return '—';
  return new Date(d).toLocaleDateString('de-DE', { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' });
}

function MetaItem({ icon, label, value }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 13, color: '#64748B' }}>
      {icon}
      <span style={{ color: '#94A3B8' }}>{label}:</span>
      <span style={{ fontWeight: 500, color: '#334155' }}>{value}</span>
    </div>
  );
}

export default function DetailTableView({ source, onConvertToQa }) {
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(0);
  const [sortCol, setSortCol] = useState(null);
  const [sortDir, setSortDir] = useState('asc');

  const tableData = source.table_data || {};
  const columns = tableData.columns || [];
  const allRows = tableData.rows || [];
  const totalRows = tableData.total_rows || allRows.length;
  const totalColumns = tableData.total_columns || columns.length;

  // Filter rows by search
  const filtered = useMemo(() => {
    if (!search || search.length < 2) return allRows;
    const lower = search.toLowerCase();
    return allRows.filter(row => columns.some(col => (row[col] || '').toString().toLowerCase().includes(lower)));
  }, [allRows, columns, search]);

  // Sort
  const sorted = useMemo(() => {
    if (!sortCol) return filtered;
    return [...filtered].sort((a, b) => {
      const va = (a[sortCol] || '').toString();
      const vb = (b[sortCol] || '').toString();
      const numA = Number(va.replace(',', '.'));
      const numB = Number(vb.replace(',', '.'));
      if (!isNaN(numA) && !isNaN(numB)) return sortDir === 'asc' ? numA - numB : numB - numA;
      return sortDir === 'asc' ? va.localeCompare(vb, 'de') : vb.localeCompare(va, 'de');
    });
  }, [filtered, sortCol, sortDir]);

  // Pagination
  const totalPages = Math.max(1, Math.ceil(sorted.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages - 1);
  const pageRows = sorted.slice(safePage * PAGE_SIZE, (safePage + 1) * PAGE_SIZE);

  const handleSort = (col) => {
    if (sortCol === col) {
      setSortDir(prev => prev === 'asc' ? 'desc' : 'asc');
    } else {
      setSortCol(col);
      setSortDir('asc');
    }
  };

  const handleDownload = () => {
    if (!columns.length || !allRows.length) return;
    const csvLines = [columns.join(';')];
    allRows.forEach(row => {
      csvLines.push(columns.map(c => {
        const v = (row[c] || '').toString();
        return v.includes(';') || v.includes('"') || v.includes('\n') ? `"${v.replace(/"/g, '""')}"` : v;
      }).join(';'));
    });
    const blob = new Blob([csvLines.join('\n')], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${source.name || 'export'}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div>
      {/* Metadata card */}
      <div style={{ ...card, padding: '16px 24px', marginBottom: 16 }}>
        <div style={{ display: 'flex', gap: 24, flexWrap: 'wrap', alignItems: 'center' }}>
          <MetaItem icon={<FileSpreadsheet size={14} color="#94A3B8" />} label="Typ" value="CSV · Tabelle" />
          <MetaItem icon={<Layers size={14} color="#94A3B8" />} label="Zeilen" value={totalRows} />
          <MetaItem icon={<Layers size={14} color="#94A3B8" />} label="Spalten" value={totalColumns} />
          <MetaItem icon={<Calendar size={14} color="#94A3B8" />} label="Importiert" value={formatDate(source.created_date)} />
          <span style={{ display: 'inline-flex', alignItems: 'center', fontSize: 11, fontWeight: 600, color: '#645CFF', background: '#F5F3FF', padding: '2px 10px', borderRadius: 99 }}>Tabelle</span>
        </div>
      </div>

      {/* Content section */}
      <div style={{ marginBottom: 16 }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12, flexWrap: 'wrap', gap: 8 }}>
          <div>
            <h3 style={{ fontSize: 18, fontWeight: 600, color: '#1E293B', margin: 0 }}>Tabellen-Inhalt</h3>
            <p style={{ fontSize: 13, color: '#94A3B8', margin: '2px 0 0' }}>Diese Daten dienen dem KI-Agent als strukturierte Referenz</p>
          </div>
          <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
            {/* Search */}
            <div style={{ position: 'relative' }}>
              <Search size={14} style={{ position: 'absolute', left: 10, top: '50%', transform: 'translateY(-50%)', color: '#94A3B8' }} />
              <input
                value={search} onChange={e => { setSearch(e.target.value); setPage(0); }}
                placeholder="In Tabelle suchen..."
                style={{ padding: '8px 10px 8px 32px', fontSize: 13, border: '1px solid #E2E8F0', borderRadius: 8, outline: 'none', width: 220, color: '#334155', fontFamily: 'Inter, sans-serif' }}
              />
              {search.length >= 2 && (
                <span style={{ position: 'absolute', right: 10, top: '50%', transform: 'translateY(-50%)', fontSize: 11, color: '#94A3B8' }}>
                  {filtered.length} Treffer
                </span>
              )}
            </div>
            {/* Download */}
            <button onClick={handleDownload}
              style={{ display: 'inline-flex', alignItems: 'center', gap: 6, padding: '8px 14px', fontSize: 13, fontWeight: 500, color: '#334155', background: '#FFF', border: '1px solid #E2E8F0', borderRadius: 8, cursor: 'pointer' }}>
              <Download size={14} /> CSV
            </button>
            {/* Convert to Q&A */}
            {onConvertToQa && (
              <button onClick={onConvertToQa}
                style={{ display: 'inline-flex', alignItems: 'center', gap: 6, padding: '8px 14px', fontSize: 13, fontWeight: 500, color: '#645CFF', background: '#FFF', border: '1px solid #E2E8F0', borderRadius: 8, cursor: 'pointer' }}>
                <RefreshCw size={14} /> Als Q&A neu importieren
              </button>
            )}
          </div>
        </div>

        {/* Table */}
        <div style={{ ...card, maxHeight: 600, overflowY: 'auto', overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13, minWidth: columns.length * 140 }}>
            <thead>
              <tr style={{ position: 'sticky', top: 0, zIndex: 2, background: '#F8FAFC' }}>
                {columns.map(col => (
                  <th key={col} onClick={() => handleSort(col)}
                    style={{ padding: '10px 16px', textAlign: 'left', fontWeight: 600, color: '#334155', fontSize: 12, borderBottom: '2px solid #E2E8F0', cursor: 'pointer', whiteSpace: 'nowrap', userSelect: 'none' }}>
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                      {col}
                      {sortCol === col && (
                        sortDir === 'asc' ? <ChevronUp size={12} color="#645CFF" /> : <ChevronDown size={12} color="#645CFF" />
                      )}
                    </span>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {pageRows.map((row, i) => (
                <tr key={i} style={{ background: i % 2 === 0 ? '#FFF' : '#F8FAFC' }}>
                  {columns.map(col => {
                    const val = (row[col] || '').toString();
                    const isMatch = search.length >= 2 && val.toLowerCase().includes(search.toLowerCase());
                    return (
                      <td key={col} style={{ padding: '8px 16px', borderBottom: '1px solid #E2E8F0', color: '#334155', verticalAlign: 'top', maxWidth: 300, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', background: isMatch ? '#FFFBEB' : undefined }}>
                        {val || <span style={{ color: '#CBD5E1' }}>—</span>}
                      </td>
                    );
                  })}
                </tr>
              ))}
              {pageRows.length === 0 && (
                <tr>
                  <td colSpan={columns.length} style={{ padding: '40px 24px', textAlign: 'center', color: '#94A3B8', fontSize: 14 }}>
                    {search ? 'Keine Zeilen entsprechen der Suche.' : 'Keine Daten vorhanden.'}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        {totalPages > 1 && (
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginTop: 12 }}>
            <span style={{ fontSize: 13, color: '#64748B' }}>
              {safePage * PAGE_SIZE + 1}–{Math.min((safePage + 1) * PAGE_SIZE, sorted.length)} von {sorted.length} Zeilen
            </span>
            <div style={{ display: 'flex', gap: 4 }}>
              <button onClick={() => setPage(Math.max(0, safePage - 1))} disabled={safePage === 0}
                style={{ padding: '6px 12px', fontSize: 13, fontWeight: 500, color: safePage === 0 ? '#CBD5E1' : '#334155', background: '#FFF', border: '1px solid #E2E8F0', borderRadius: 6, cursor: safePage === 0 ? 'default' : 'pointer' }}>
                Zurück
              </button>
              <span style={{ padding: '6px 12px', fontSize: 13, color: '#64748B' }}>
                Seite {safePage + 1} / {totalPages}
              </span>
              <button onClick={() => setPage(Math.min(totalPages - 1, safePage + 1))} disabled={safePage >= totalPages - 1}
                style={{ padding: '6px 12px', fontSize: 13, fontWeight: 500, color: safePage >= totalPages - 1 ? '#CBD5E1' : '#334155', background: '#FFF', border: '1px solid #E2E8F0', borderRadius: 6, cursor: safePage >= totalPages - 1 ? 'default' : 'pointer' }}>
                Weiter
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}