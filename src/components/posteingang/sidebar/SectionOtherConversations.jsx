import React, { useState, useMemo } from 'react';
import { toast } from 'sonner';
import { Layers, GitMerge, Mail, MessageCircle } from 'lucide-react';
import AccordionSection from './AccordionSection';
import { DEMO_CONVERSATIONS, formatTimestamp } from '../inboxDemoData';

// „Weitere Konversationen" bezieht sich auf den KUNDEN des aktuell geöffneten
// Tickets. Wir filtern DEMO_CONVERSATIONS nach customerEmail, damit die IDs
// echt im Inbox-State existieren (Fix B10).
function useOtherConversationsForCustomer(conversation) {
  return useMemo(() => {
    if (!conversation?.customerEmail) return [];
    return DEMO_CONVERSATIONS
      .filter(c => c.id !== conversation.id && c.customerEmail === conversation.customerEmail)
      .slice(0, 5);
  }, [conversation?.id, conversation?.customerEmail]);
}

function OtherConvRow({ conv, onOpen, mergeMode, checked, onToggle }) {
  const [hover, setHover] = useState(false);
  const ChannelIcon = conv.channel === 'livechat' ? MessageCircle : Mail;
  const statusLabel = conv.status === 'open' ? 'Offen' : conv.status === 'closed' ? 'Gelöst' : 'Spam';
  return (
    <div
      role="button"
      tabIndex={0}
      onMouseEnter={() => setHover(true)}
      onMouseLeave={() => setHover(false)}
      onClick={() => mergeMode ? onToggle?.(conv.id) : onOpen?.(conv.id)}
      onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); (mergeMode ? onToggle : onOpen)?.(conv.id); } }}
      style={{
        padding: 10,
        background: mergeMode && checked ? '#EEF2FF' : '#FFFFFF',
        border: `1px solid ${mergeMode && checked ? 'rgba(99,102,241,0.25)' : hover ? '#CBD5E1' : '#E2E8F0'}`,
        borderRadius: 8,
        cursor: 'pointer',
        transition: 'border-color 120ms, background 120ms',
        display: 'flex', alignItems: 'flex-start', gap: 8,
      }}
    >
      {mergeMode ? (
        <input
          type="checkbox"
          checked={!!checked}
          onChange={() => onToggle?.(conv.id)}
          onClick={e => e.stopPropagation()}
          aria-label={`Konversation ${conv.subject} auswählen`}
          style={{ marginTop: 2, accentColor: '#6366F1', cursor: 'pointer' }}
        />
      ) : (
        <ChannelIcon size={13} color="#94A3B8" strokeWidth={1.8} style={{ flexShrink: 0, marginTop: 2 }} />
      )}
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ display: 'flex', alignItems: 'baseline', gap: 6, marginBottom: 2 }}>
          <div style={{ fontSize: 12.5, fontWeight: 600, color: '#1E293B', flex: 1, minWidth: 0, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
            {conv.subject}
          </div>
          <span style={{ fontSize: 10, color: '#94A3B8', flexShrink: 0, fontVariantNumeric: 'tabular-nums' }}>
            {formatTimestamp(conv.timestamp || conv.time)}
          </span>
        </div>
        <div style={{
          fontSize: 11.5, color: '#64748B',
          overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap',
          marginBottom: 4,
        }}>
          {conv.preview || '(kein Inhalt)'}
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
          <span style={{
            fontSize: 10, fontWeight: 500, color: '#64748B',
            background: '#F1F5F9', padding: '1px 6px', borderRadius: 3,
          }}>
            {statusLabel}
          </span>
          {conv.assignee?.name && (
            <>
              <span style={{ fontSize: 10, color: '#CBD5E1' }}>·</span>
              <span style={{ fontSize: 10, color: '#94A3B8' }}>{conv.assignee.name}</span>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

export default function SectionOtherConversations({ conversation, onOpenConversation }) {
  const others = useOtherConversationsForCustomer(conversation);
  const [mergeMode, setMergeMode] = useState(false);
  const [selected, setSelected] = useState(new Set());

  const toggle = (id) => {
    setSelected(prev => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const cancelMerge = () => {
    setMergeMode(false);
    setSelected(new Set());
  };

  const confirmMerge = () => {
    const count = selected.size;
    if (count === 0) {
      toast.error('Bitte mindestens eine Konversation auswählen.');
      return;
    }
    toast.success(`${count} Konversation${count === 1 ? '' : 'en'} zusammengeführt (Demo)`);
    cancelMerge();
  };

  if (others.length === 0) {
    return (
      <AccordionSection title="Weitere Konversationen" icon={Layers}>
        <div style={{ fontSize: 11.5, color: '#94A3B8', padding: '6px 2px' }}>
          Keine weiteren Konversationen mit diesem Kunden.
        </div>
      </AccordionSection>
    );
  }

  return (
    <AccordionSection title={<>Weitere Konversationen <span style={{ fontSize: 11, color: '#94A3B8', fontWeight: 400 }}>({others.length})</span></>} icon={Layers}>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
        {!mergeMode ? (
          others.length > 1 && (
            <button
              type="button"
              onClick={() => setMergeMode(true)}
              style={{
                display: 'inline-flex', alignItems: 'center', gap: 6,
                padding: '6px 10px',
                fontSize: 11.5, fontWeight: 500,
                color: '#6366F1',
                background: '#FFFFFF',
                border: '1px dashed rgba(99,102,241,0.35)',
                borderRadius: 7,
                cursor: 'pointer',
                alignSelf: 'flex-start',
                transition: 'background 120ms',
              }}
              onMouseEnter={e => (e.currentTarget.style.background = '#EEF2FF')}
              onMouseLeave={e => (e.currentTarget.style.background = '#FFFFFF')}
            >
              <GitMerge size={12} strokeWidth={2.2} />
              Konversationen zusammenführen
            </button>
          )
        ) : (
          <div style={{
            display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8,
            padding: '8px 10px',
            background: '#EEF2FF',
            border: '1px solid rgba(99,102,241,0.25)',
            borderRadius: 8,
          }}>
            <span style={{ fontSize: 11.5, color: '#4338CA' }}>
              {selected.size} ausgewählt
            </span>
            <div style={{ display: 'inline-flex', gap: 6 }}>
              <button
                onClick={cancelMerge}
                style={{
                  height: 26, padding: '0 10px',
                  fontSize: 11, fontWeight: 500,
                  color: '#64748B',
                  background: '#FFFFFF',
                  border: '1px solid #E2E8F0',
                  borderRadius: 6,
                  cursor: 'pointer',
                  fontFamily: 'inherit',
                }}
              >
                Abbrechen
              </button>
              <button
                onClick={confirmMerge}
                disabled={selected.size < 1}
                style={{
                  height: 26, padding: '0 10px',
                  fontSize: 11, fontWeight: 500,
                  color: '#FFFFFF',
                  background: selected.size >= 1 ? '#6366F1' : '#CBD5E1',
                  border: 'none', borderRadius: 6,
                  cursor: selected.size >= 1 ? 'pointer' : 'not-allowed',
                  fontFamily: 'inherit',
                }}
              >
                Zusammenführen
              </button>
            </div>
          </div>
        )}

        {others.map(conv => (
          <OtherConvRow
            key={conv.id}
            conv={conv}
            mergeMode={mergeMode}
            checked={selected.has(conv.id)}
            onToggle={toggle}
            onOpen={onOpenConversation}
          />
        ))}
      </div>
    </AccordionSection>
  );
}
