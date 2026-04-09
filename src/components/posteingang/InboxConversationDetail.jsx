import React, { useState, useRef, useCallback } from 'react';
import { Inbox } from 'lucide-react';
import ConversationToolbar from './ConversationToolbar';
import ConversationMessages from './ConversationMessages';
import ConversationReplyArea from './ConversationReplyArea';

function EmptyState() {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', height: '100%', color: '#94A3B8' }}>
      <Inbox size={48} strokeWidth={1.2} color="#D1D5DB" />
      <div style={{ fontSize: 16, fontWeight: 600, color: '#374151', marginTop: 16 }}>Kein Ticket ausgewählt</div>
      <div style={{ fontSize: 13, color: '#94A3B8', marginTop: 4 }}>Wähle ein Ticket aus der Liste</div>
    </div>
  );
}

export default function InboxConversationDetail({ conversation, onPrev, onNext, currentIndex, totalCount }) {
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
    <div ref={containerRef} style={{ flex: 1, display: 'flex', flexDirection: 'column', minWidth: 0, height: '100%' }}>
      <ConversationToolbar conversation={conversation} onPrev={onPrev} onNext={onNext} currentIndex={currentIndex} totalCount={totalCount} />

      {/* Subject bar */}
      <div style={{
        padding: '8px 16px', borderBottom: '1px solid #F1F5F9', flexShrink: 0,
        background: '#FFFFFF',
      }}>
        <div style={{ fontSize: 14, fontWeight: 500, color: '#334155', lineHeight: 1.4 }}>
          {conversation.subject}
        </div>
      </div>

      <ConversationMessages
        messages={conversation.messages}
      />
      <ConversationReplyArea conversation={conversation} replyHeight={replyHeight} onHeightResize={handleReplyResize} />
    </div>
  );
}