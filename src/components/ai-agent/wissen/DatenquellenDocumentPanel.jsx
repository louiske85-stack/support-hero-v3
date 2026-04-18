import React from 'react';
import { Folder, ChevronRight } from 'lucide-react';

export default function DatenquellenDocumentPanel({ categoryLabel, docs, onSelectDoc }) {
  const avgConf = docs.length > 0 ? Math.round(docs.reduce((s, d) => s + d.confidence, 0) / docs.length) : 0;
  const lastUpdated = docs.length > 0 ? docs[0].updated : '—';

  return (
    <div style={{ flex: 1, padding: 24, minWidth: 0 }}>
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 20 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <Folder size={18} strokeWidth={1.8} style={{ color: '#64748B' }} />
          <span style={{ fontSize: 16, fontWeight: 600, color: '#1E293B' }}>Dokumente in „{categoryLabel}"</span>
        </div>
        <div style={{ display: 'flex', gap: 8 }}>
          <button style={{ background: '#645CFF', color: '#FFF', border: 'none', borderRadius: 8, padding: '8px 14px', fontSize: 13, fontWeight: 500, cursor: 'pointer' }}>
            + Dokument
          </button>
          <button style={{ background: 'transparent', color: '#64748B', border: '1px solid #E2E8F0', borderRadius: 6, padding: '6px 12px', fontSize: 13, fontWeight: 500, cursor: 'pointer' }}
            onMouseEnter={e => e.currentTarget.style.background = '#F8FAFC'}
            onMouseLeave={e => e.currentTarget.style.background = 'transparent'}>
            PDF importieren
          </button>
        </div>
      </div>

      {/* KPIs */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 12, marginBottom: 20 }}>
        {[
          { label: 'Dokumente', value: docs.length },
          { label: 'Durchschn. Konfidenz', value: `${avgConf}%` },
          { label: 'Zuletzt bearbeitet', value: lastUpdated },
        ].map((kpi, i) => (
          <div key={i} style={{ background: '#F8FAFC', borderRadius: 8, padding: '12px 16px' }}>
            <div style={{ fontSize: 12, color: '#94A3B8', marginBottom: 4 }}>{kpi.label}</div>
            <div style={{ fontSize: 20, fontWeight: 700, color: '#1E293B' }}>{kpi.value}</div>
          </div>
        ))}
      </div>

      {/* Table */}
      {docs.length === 0 ? (
        <div style={{ padding: 40, textAlign: 'center', color: '#94A3B8', fontSize: 14 }}>
          Noch keine Dokumente in dieser Kategorie.
        </div>
      ) : (
        <div style={{ borderTop: '1px solid #E2E8F0', borderRadius: 0 }}>
          {/* Header */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 70px 90px 100px 110px 28px', padding: '12px 0', borderBottom: '1px solid #E2E8F0' }}>
            {['NAME', 'TYP', 'KONFIDENZ', 'STATUS', 'AKTUALISIERT', ''].map(h => (
              <span key={h} style={{ fontSize: 11, fontWeight: 600, color: '#94A3B8', textTransform: 'uppercase', letterSpacing: '0.5px' }}>{h}</span>
            ))}
          </div>

          {/* Rows */}
          {docs.map((doc, i) => (
            <div key={i} onClick={() => onSelectDoc(doc)}
              style={{ display: 'grid', gridTemplateColumns: '1fr 70px 90px 100px 110px 28px', padding: '14px 0', alignItems: 'center', borderBottom: i < docs.length - 1 ? '1px solid #F1F5F9' : 'none', cursor: 'pointer' }}
              onMouseEnter={e => e.currentTarget.style.background = '#F8FAFC'}
              onMouseLeave={e => e.currentTarget.style.background = 'transparent'}>
              <div style={{ minWidth: 0 }}>
                <div style={{ fontSize: 14, fontWeight: 500, color: '#1E293B', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{doc.name}</div>
                <div style={{ fontSize: 13, color: '#64748B', marginTop: 2, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{doc.sub}</div>
              </div>
              <span style={{ background: '#F1F5F9', color: '#64748B', borderRadius: 4, padding: '2px 8px', fontSize: 11, fontWeight: 500, display: 'inline-block', width: 'fit-content' }}>{doc.type}</span>
              <span style={{ fontSize: 14, fontWeight: 500, color: '#1E293B' }}>{doc.confidence}%</span>
              <span style={{ display: 'flex', alignItems: 'center', gap: 5, fontSize: 13, color: '#64748B' }}>
                <span style={{ width: 8, height: 8, borderRadius: '50%', background: doc.status === 'error' ? '#F59E0B' : '#22C55E', flexShrink: 0 }} />
                {doc.status === 'error' ? 'Fehler' : 'Aktiv'}
              </span>
              <span style={{ fontSize: 13, color: '#94A3B8' }}>{doc.updated}</span>
              <ChevronRight size={15} style={{ color: '#94A3B8' }} />
            </div>
          ))}
        </div>
      )}
    </div>
  );
}