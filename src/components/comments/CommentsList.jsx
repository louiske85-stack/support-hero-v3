import React, { useState, useEffect, useMemo } from 'react';
import { RefreshCw, MessageSquare, CheckCircle, Archive, RotateCcw } from 'lucide-react';
import { toast } from 'sonner';
import CommentCard from './CommentCard';

function ButtonGroupItem({ icon: Icon, title, onClick }) {
  const [hov, setHov] = useState(false);
  return (
    <button
      title={title}
      aria-label={title}
      onClick={onClick}
      onMouseEnter={() => setHov(true)}
      onMouseLeave={() => setHov(false)}
      style={{
        width: 28, height: 28,
        background: hov ? '#F8FAFC' : 'transparent',
        border: 'none', cursor: 'pointer',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        transition: 'background 100ms',
        padding: 0,
      }}
    >
      <Icon size={14} color="#94A3B8" strokeWidth={1.8} />
    </button>
  );
}

// Segment-Control Offen/Archiv — analog Retouren-Tabs aber kompakter für die Liste.
// Segment-Control mit 4 Views: Offen / Archiv / Entwurf / Automatisiert.
// „Auto" als Kurzform, damit die Pill bei 360px Listen-Breite nicht überläuft.
function ViewSegment({ viewTab, onChange, counts }) {
  const segments = [
    { id: 'open',      label: 'Offen',   count: counts.open },
    { id: 'archived',  label: 'Archiv',  count: counts.archived },
    { id: 'drafts',    label: 'Entwurf', count: counts.drafts },
    { id: 'automated', label: 'Auto',    count: counts.automated, title: 'Automatisiert' },
  ];
  return (
    <div style={{
      display: 'flex', gap: 2,
      background: '#F1F5F9',
      borderRadius: 7,
      padding: 2,
    }}>
      {segments.map(s => {
        const active = viewTab === s.id;
        return (
          <button
            key={s.id}
            onClick={() => onChange(s.id)}
            title={s.title}
            style={{
              flex: 1,
              display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: 5,
              padding: '4px 6px',
              fontSize: 12, fontWeight: active ? 600 : 500,
              color: active ? '#0F172A' : '#64748B',
              background: active ? '#FFFFFF' : 'transparent',
              border: 'none', borderRadius: 5,
              cursor: 'pointer', fontFamily: 'inherit',
              boxShadow: active ? '0 1px 2px rgba(15,23,42,0.06)' : 'none',
              transition: 'background 120ms, color 120ms, box-shadow 120ms',
              minWidth: 0, whiteSpace: 'nowrap',
            }}
          >
            {s.label}
            <span style={{
              fontSize: 10.5, fontWeight: 600,
              color: active ? '#475569' : '#94A3B8',
              background: active ? '#F1F5F9' : 'transparent',
              padding: '0 6px', borderRadius: 999,
              fontVariantNumeric: 'tabular-nums',
              minWidth: 16, textAlign: 'center', lineHeight: '15px',
            }}>
              {s.count}
            </span>
          </button>
        );
      })}
    </div>
  );
}

// Drop-Zone am Fuß der Liste. Wechselt die Visuals je nach Quelle + Ziel:
//   Offen-Liste → Ziel ist „Archivieren"
//   Archiv-Liste → Ziel ist „Wieder öffnen"
function ArchiveDropZone({ viewTab, onDrop, isDragActive, sourceIsArchived }) {
  const [over, setOver] = useState(false);

  // Drop-Zone ist nur in Offen/Archiv aktiv.
  // Drafts und Automated sind read-only-Views — kein Drop-Target.
  if (viewTab !== 'open' && viewTab !== 'archived') return null;

  const target = viewTab === 'open' ? 'archive' : 'reopen';
  const canAccept = isDragActive;

  const handleDragEnter = (e) => {
    if (!canAccept) return;
    e.preventDefault();
    setOver(true);
  };
  const handleDragOver = (e) => {
    if (!canAccept) return;
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
  };
  const handleDragLeave = (e) => {
    if (e.currentTarget.contains(e.relatedTarget)) return;
    setOver(false);
  };
  const handleDrop = (e) => {
    if (!canAccept) return;
    e.preventDefault();
    setOver(false);
    const id = e.dataTransfer.getData('application/x-comment-id');
    if (id) onDrop?.(id, target);
  };

  if (!isDragActive) {
    // Ruhezustand — dezenter Hinweis, schwebt am unteren Rand.
    return (
      <div style={{
        flexShrink: 0,
        padding: '8px 12px 12px',
        background: 'linear-gradient(180deg, transparent, #F8FAFC 40%)',
      }}>
        <div style={{
          display: 'flex', alignItems: 'center', gap: 8,
          padding: '10px 12px',
          background: '#FFFFFF',
          border: '1px dashed #E2E8F0',
          borderRadius: 8,
          fontSize: 11.5, color: '#94A3B8',
        }}>
          {viewTab === 'open' ? (
            <>
              <Archive size={13} strokeWidth={1.8} />
              Zieh einen Kommentar hierher zum Archivieren
            </>
          ) : (
            <>
              <RotateCcw size={13} strokeWidth={1.8} />
              Zieh einen Kommentar hierher, um ihn wieder zu öffnen
            </>
          )}
        </div>
      </div>
    );
  }

  const label = target === 'archive'
    ? 'Hier ablegen — als gelöst markieren'
    : 'Hier ablegen — wieder öffnen';

  return (
    <div
      onDragEnter={handleDragEnter}
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
      className={over ? '' : 'sh-pulse-ring'}
      style={{
        flexShrink: 0,
        margin: '8px 12px 12px',
        padding: '14px 16px',
        background: over ? '#EEF2FF' : '#FFFFFF',
        border: over ? '2px solid #6366F1' : '2px dashed #C7D2FE',
        borderRadius: 10,
        display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8,
        fontSize: 12.5, fontWeight: 600,
        color: over ? '#4338CA' : '#6366F1',
        transition: 'background 150ms, border-color 150ms, color 150ms, transform 150ms',
        transform: over ? 'scale(1.015)' : 'scale(1)',
        minHeight: 44,
      }}
    >
      {target === 'archive'
        ? <CheckCircle size={15} strokeWidth={2} />
        : <RotateCcw size={15} strokeWidth={2} />
      }
      {label}
    </div>
  );
}

export default function CommentsList({
  comments, selectedId, onSelect, filterLabel, width,
  viewTab, onViewTabChange, counts,
  onResolve, onReopen,
}) {
  const unreadCount = useMemo(() => comments.filter(c => c.unread).length, [comments]);

  // Lauschen auf Drag-Start/End der Cards — aktiviert den sichtbaren Drop-Zone-Modus.
  const [dragInfo, setDragInfo] = useState(null);
  useEffect(() => {
    const onStart = (e) => setDragInfo(e.detail || {});
    const onEnd = () => setDragInfo(null);
    window.addEventListener('comments:drag-start', onStart);
    window.addEventListener('comments:drag-end', onEnd);
    return () => {
      window.removeEventListener('comments:drag-start', onStart);
      window.removeEventListener('comments:drag-end', onEnd);
    };
  }, []);

  const handleDrop = (id, target) => {
    if (target === 'archive') onResolve?.(id);
    else if (target === 'reopen') onReopen?.(id);
  };

  return (
    <div style={{
      width: width || 360,
      borderRight: '1px solid rgba(226,232,240,0.6)',
      display: 'flex', flexDirection: 'column', flexShrink: 0,
      height: '100%', background: '#FFFFFF', minWidth: 300,
    }}>
      {/* Header: Plattform-Label + Count + Refresh */}
      <div style={{
        height: 52, display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        padding: '0 14px', boxSizing: 'border-box',
        background: '#FFFFFF', borderBottom: '1px solid rgba(226,232,240,0.7)',
        flexShrink: 0,
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 6, minWidth: 0 }}>
          <span style={{
            fontSize: 14, fontWeight: 600, color: '#1E293B', letterSpacing: '-0.005em',
            overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap',
          }}>{filterLabel}</span>
          <span style={{ fontSize: 12, color: '#94A3B8', fontWeight: 400, flexShrink: 0 }}>
            {comments.length}
            {viewTab === 'open' && unreadCount > 0 && (
              <span style={{ color: '#6366F1', fontWeight: 500, marginLeft: 4 }}>
                · {unreadCount} neu
              </span>
            )}
          </span>
        </div>
        <div style={{
          display: 'flex', alignItems: 'center',
          border: '1px solid rgba(226,232,240,0.5)', borderRadius: 6,
          overflow: 'hidden', flexShrink: 0,
        }}>
          <ButtonGroupItem
            icon={RefreshCw}
            title="Aktualisieren"
            onClick={() => toast.success('Aktualisiert (Stub)')}
          />
        </div>
      </div>

      {/* View-Segment Offen/Archiv */}
      <div style={{
        flexShrink: 0,
        padding: '10px 12px 8px',
        background: '#FFFFFF',
        borderBottom: '1px solid rgba(226,232,240,0.5)',
      }}>
        <ViewSegment
          viewTab={viewTab}
          onChange={onViewTabChange}
          counts={counts}
        />
      </div>

      {/* Card-Liste */}
      <div style={{ flex: 1, overflowY: 'auto', background: '#F8FAFC', padding: '8px 8px 0' }}>
        {comments.length === 0 ? (
          <div style={{
            padding: '48px 16px', textAlign: 'center',
            display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 10,
          }}>
            <MessageSquare size={32} strokeWidth={1.4} color="#CBD5E1" />
            <div style={{ fontSize: 13, color: '#64748B' }}>
              {({
                open:      'Alles erledigt',
                archived:  'Archiv ist leer',
                drafts:    'Keine Entwürfe',
                automated: 'Keine Automatisierungen',
              })[viewTab]}
            </div>
            <div style={{ fontSize: 11, color: '#94A3B8' }}>
              {({
                open:      'Keine offenen Kommentare — gut gemacht.',
                archived:  'Archivierte Kommentare landen hier.',
                drafts:    'Angefangene Antworten erscheinen hier, bis du sie sendest.',
                automated: 'Kommentare, die von einer Auto-Regel behandelt wurden, landen hier.',
              })[viewTab]}
            </div>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8, paddingBottom: 8 }}>
            {comments.map(c => (
              <CommentCard
                key={c.id}
                comment={c}
                selected={c.id === selectedId}
                onClick={() => onSelect(c.id)}
                onResolve={onResolve}
                onReopen={onReopen}
              />
            ))}
          </div>
        )}
      </div>

      {/* Drop-Zone am unteren Rand */}
      <ArchiveDropZone
        viewTab={viewTab}
        onDrop={handleDrop}
        isDragActive={!!dragInfo}
        sourceIsArchived={dragInfo?.isArchived}
      />
    </div>
  );
}
