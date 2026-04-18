import React from 'react';

function cleanName(name) {
  if (!name) return 'Unbenannt';
  return name.replace(/\s*\(\d+\)\s*$/, '').trim();
}

function getTypeTag(source) {
  const t = source.type;
  if (t === 'websites') return 'Webseite';
  if (t === 'files' || t === 'pdf') return 'PDF';
  if (t === 'csv') return 'CSV';
  if (t === 'qna') return 'Q&A';
  return 'Manuell';
}

export default function DetailSourceHeader({ source, onBack, onDelete, onRescan, rescanning }) {
  const name = cleanName(source.name);
  const isActive = source.status === 'Aktiv';
  const isScanning = source.status === 'Scannt...';
  const isError = source.status === 'Fehler';

  const statusDot = isActive ? '#22C55E' : isError ? '#EF4444' : isScanning ? '#F59E0B' : '#94A3B8';
  const statusLabel = isActive ? 'Aktiv' : isError ? 'Fehler' : isScanning ? 'Scannt...' : 'Inaktiv';

  const url = source.type === 'websites' && source.url ? source.url : null;
  const isProduct = source.type === 'qna' && (source.name || '').startsWith('Produkt:');

  return (
    <div>
      {/* Zurück-Link */}
      {onBack && (
        <button onClick={onBack}
          style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#6366F1', fontSize: 13, fontWeight: 500, padding: 0, marginBottom: 12, display: 'flex', alignItems: 'center', gap: 4 }}>
          ← Zurück zu allen Quellen
        </button>
      )}

      {/* Header Card */}
      <div style={{
        display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12,
        background: '#FFF', border: '1px solid #E2E8F0', borderRadius: 8,
        padding: '14px 16px', boxShadow: '0 1px 3px rgba(0,0,0,0.04)'
      }}>
        {/* Links: Name + URL + Tags */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, minWidth: 0, flex: 1 }}>
          <span style={{ fontSize: 15, fontWeight: 600, color: '#0F172A', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', flexShrink: 0 }}>
            {name}
          </span>
          {/* Typ-Badge */}
          <span style={{ fontSize: 11, fontWeight: 500, padding: '2px 8px', borderRadius: 4, background: '#F1F5F9', color: '#64748B', whiteSpace: 'nowrap', flexShrink: 0 }}>
            {getTypeTag(source)}
          </span>
          {/* Status-Badge */}
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4, fontSize: 11, fontWeight: 500, padding: '2px 8px', borderRadius: 4, background: '#F1F5F9', color: '#64748B', whiteSpace: 'nowrap', flexShrink: 0 }}>
            <span style={{ width: 6, height: 6, borderRadius: '50%', background: statusDot, flexShrink: 0 }} />
            {statusLabel}
          </span>
          {/* URL inline neben Badges */}
          {url && (
            <a href={url} target="_blank" rel="noopener noreferrer"
              style={{ fontSize: 12, color: '#645CFF', textDecoration: 'none', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', minWidth: 0 }}
              onMouseEnter={e => e.currentTarget.style.textDecoration = 'underline'}
              onMouseLeave={e => e.currentTarget.style.textDecoration = 'none'}>
              {url}
            </a>
          )}
        </div>

        {/* Rechts: Buttons */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexShrink: 0 }}>
          {onRescan && source.type === 'websites' && source.url && (
            <button onClick={onRescan} disabled={rescanning}
              style={{ fontSize: 13, fontWeight: 500, color: '#334155', background: 'transparent', border: '1px solid #E2E8F0', borderRadius: 6, padding: '5px 14px', cursor: rescanning ? 'default' : 'pointer', whiteSpace: 'nowrap', opacity: rescanning ? 0.6 : 1, display: 'inline-flex', alignItems: 'center', gap: 5 }}
              onMouseEnter={e => { if (!rescanning) e.currentTarget.style.background = '#F8FAFC'; }}
              onMouseLeave={e => e.currentTarget.style.background = 'transparent'}>
              {rescanning ? 'Scannt…' : 'Erneut scannen'}
            </button>
          )}
          {onDelete && (
            <button onClick={onDelete}
              style={{ fontSize: 13, fontWeight: 500, color: '#EF4444', background: 'transparent', border: '1px solid #FCA5A5', borderRadius: 6, padding: '5px 14px', cursor: 'pointer', whiteSpace: 'nowrap' }}
              onMouseEnter={e => e.currentTarget.style.background = '#FEF2F2'}
              onMouseLeave={e => e.currentTarget.style.background = 'transparent'}>
              Löschen
            </button>
          )}
        </div>
      </div>


    </div>
  );
}