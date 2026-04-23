import React, { useState, useRef, useCallback, useEffect } from 'react';
import { Inbox, PanelRight, Plus, X } from 'lucide-react';
import ConversationToolbar from './ConversationToolbar';
import ConversationMessages from './ConversationMessages';
import ConversationReplyArea from './ConversationReplyArea';

function EmptyState() {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', height: '100%', color: '#94A3B8' }}>
      <Inbox size={40} strokeWidth={1.5} color="#CBD5E1" />
      <div style={{ fontSize: 14, fontWeight: 600, color: '#334155', marginTop: 14 }}>Kein Ticket ausgewählt</div>
      <div style={{ fontSize: 12, color: '#94A3B8', marginTop: 4 }}>Wähle ein Ticket aus der Liste</div>
    </div>
  );
}

function SidebarReopenButton({ onClick }) {
  const [hov, setHov] = useState(false);
  return (
    <button
      onClick={onClick}
      onMouseEnter={() => setHov(true)}
      onMouseLeave={() => setHov(false)}
      aria-label="Kunden-Sidebar öffnen"
      title="Kunden-Sidebar öffnen"
      style={{
        position: 'absolute', top: 10, right: 10, zIndex: 20,
        width: 30, height: 30, borderRadius: 7,
        background: hov ? '#F1F5F9' : '#FFFFFF',
        border: '1px solid #E2E8F0',
        cursor: 'pointer', padding: 0,
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        boxShadow: '0 1px 2px rgba(15,23,42,0.04)',
        transition: 'background 120ms',
      }}
    >
      <PanelRight size={14} color="#64748B" strokeWidth={1.7} />
    </button>
  );
}

// F12: Kompakte Tag-UI mit Add/Remove (chips + Inline-Add).
// Tags werden per window-Event `inbox:tag-change` an den Parent zurückgegeben.
function TagList({ conversationId, tags }) {
  const [adding, setAdding] = useState(false);
  const [value, setValue] = useState('');
  const inputRef = useRef(null);

  useEffect(() => {
    if (adding && inputRef.current) inputRef.current.focus();
  }, [adding]);

  const commit = () => {
    const v = value.trim();
    if (v && !tags.includes(v)) {
      window.dispatchEvent(new CustomEvent('inbox:tag-change', {
        detail: { conversationId, tags: [...tags, v] },
      }));
    }
    setValue('');
    setAdding(false);
  };

  const remove = (t) => {
    window.dispatchEvent(new CustomEvent('inbox:tag-change', {
      detail: { conversationId, tags: tags.filter(x => x !== t) },
    }));
  };

  return (
    <div style={{ display: 'flex', gap: 4, flexWrap: 'wrap', alignItems: 'center' }}>
      {tags.map(t => (
        <TagChip key={t} label={t} onRemove={() => remove(t)} />
      ))}
      {adding ? (
        <input
          ref={inputRef}
          value={value}
          onChange={(e) => setValue(e.target.value)}
          onBlur={commit}
          onKeyDown={(e) => {
            if (e.key === 'Enter') { e.preventDefault(); commit(); }
            if (e.key === 'Escape') { e.preventDefault(); setValue(''); setAdding(false); }
          }}
          placeholder="Tag…"
          aria-label="Neuen Tag hinzufügen"
          style={{
            height: 20, padding: '0 7px',
            fontSize: 10.5, border: '1px solid #CBD5E1',
            background: '#FFFFFF', borderRadius: 3, outline: 'none',
            minWidth: 70, width: Math.max(70, value.length * 7 + 24),
            fontFamily: 'inherit', color: '#1E293B',
          }}
        />
      ) : (
        <button
          type="button"
          onClick={() => setAdding(true)}
          aria-label="Tag hinzufügen"
          style={{
            display: 'inline-flex', alignItems: 'center', gap: 3,
            height: 20, padding: '0 7px',
            fontSize: 10.5, fontWeight: 500,
            color: '#94A3B8',
            background: 'transparent',
            border: '1px dashed #CBD5E1',
            borderRadius: 3, cursor: 'pointer',
            fontFamily: 'inherit',
            transition: 'background 120ms, color 120ms, border-color 120ms',
          }}
          onMouseEnter={(e) => { e.currentTarget.style.background = '#F1F5F9'; e.currentTarget.style.color = '#64748B'; e.currentTarget.style.borderColor = '#94A3B8'; }}
          onMouseLeave={(e) => { e.currentTarget.style.background = 'transparent'; e.currentTarget.style.color = '#94A3B8'; e.currentTarget.style.borderColor = '#CBD5E1'; }}
        >
          <Plus size={9} strokeWidth={2.2} />
          Tag
        </button>
      )}
    </div>
  );
}

function TagChip({ label, onRemove }) {
  const [hov, setHov] = useState(false);
  return (
    <span
      onMouseEnter={() => setHov(true)}
      onMouseLeave={() => setHov(false)}
      style={{
        display: 'inline-flex', alignItems: 'center', gap: 3,
        fontSize: 10.5, fontWeight: 500, color: '#64748B',
        background: '#F1F5F9',
        padding: '1px 2px 1px 7px', borderRadius: 3,
        letterSpacing: '0.02em',
      }}
    >
      {label}
      <button
        onClick={(e) => { e.stopPropagation(); onRemove(); }}
        aria-label={`Tag „${label}" entfernen`}
        style={{
          width: 16, height: 16, display: 'flex', alignItems: 'center', justifyContent: 'center',
          background: 'transparent', border: 'none', cursor: 'pointer', padding: 0, borderRadius: 2,
          color: hov ? '#EF4444' : '#94A3B8',
          transition: 'color 120ms',
        }}
      >
        <X size={9} strokeWidth={2} />
      </button>
    </span>
  );
}

export default function InboxConversationDetail({
  conversation, onPrev, onNext, currentIndex, totalCount,
  onAssign, onSnooze, onUnsnooze, onEscalate, onMarkSpam, onResolve,
  sidebarOpen, onToggleSidebar,
}) {
  const [replyHeight, setReplyHeight] = useState(null);
  const containerRef = useRef(null);

  const handleReplyResize = useCallback((delta) => {
    setReplyHeight(prev => {
      const container = containerRef.current;
      if (!container) return prev;
      const maxH = container.clientHeight * 0.6;
      const current = prev || 120;
      return Math.max(120, Math.min(maxH, current + delta));
    });
  }, []);

  if (!conversation) return <div style={{ flex: 1, display: 'flex' }}><EmptyState /></div>;

  return (
    <div ref={containerRef} style={{ flex: 1, display: 'flex', flexDirection: 'column', minWidth: 0, height: '100%', position: 'relative' }}>
      {!sidebarOpen && onToggleSidebar && <SidebarReopenButton onClick={onToggleSidebar} />}

      <ConversationToolbar
        conversation={conversation}
        onPrev={onPrev} onNext={onNext}
        currentIndex={currentIndex} totalCount={totalCount}
        onAssign={onAssign} onSnooze={onSnooze} onUnsnooze={onUnsnooze}
        onEscalate={onEscalate} onMarkSpam={onMarkSpam} onResolve={onResolve}
      />

      {/* Subject + Tags bar */}
      <div style={{
        padding: '8px 16px', borderBottom: '1px solid #F1F5F9', flexShrink: 0,
        background: '#FFFFFF',
        display: 'flex', alignItems: 'center', gap: 12,
      }}>
        <div style={{ fontSize: 13, fontWeight: 500, color: '#334155', lineHeight: 1.4, flex: 1, minWidth: 0, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
          {conversation.subject}
        </div>
        <TagList conversationId={conversation.id} tags={conversation.tags || []} />
      </div>

      <ConversationMessages messages={conversation.messages} />
      <ConversationReplyArea conversation={conversation} replyHeight={replyHeight} onHeightResize={handleReplyResize} />
    </div>
  );
}
