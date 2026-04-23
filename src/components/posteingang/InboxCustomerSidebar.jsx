import React from 'react';
import SectionKundendaten from './sidebar/SectionKundendaten';
import SectionBestellungen from './sidebar/SectionBestellungen';
import SectionSchnellaktionen from './sidebar/SectionSchnellaktionen';
import SectionNotizen from './sidebar/SectionNotizen';
import SectionRetouren from './sidebar/SectionRetouren';
import SectionOtherConversations from './sidebar/SectionOtherConversations';
import SectionKnowledgeBase from './sidebar/SectionKnowledgeBase';

// onClose ist Parent-only (Close-Button liegt außerhalb); bewusst unused, damit das API
// einheitlich zu den Modals bleibt und später ggf. ein internes Close-UI ergänzt wird.
export default function InboxCustomerSidebar({ conversation, onClose: _onClose, width, onCustomerDeleted }) {
  if (!conversation) return null;

  return (
    <div style={{
      width: width || 320, flexShrink: 0,
      display: 'flex', flexDirection: 'column', height: '100%', background: '#F8FAFC',
      minWidth: 280,
    }}>
      {/* Header */}
      <div style={{
        height: 52, flexShrink: 0, display: 'flex', alignItems: 'center',
        justifyContent: 'space-between', padding: '12px 16px',
        borderBottom: '1px solid #E2E8F0', background: '#FFFFFF',
      }}>
        <span style={{ fontSize: 14, fontWeight: 600, color: '#1E293B' }}>Ticketdetails</span>
      </div>

      {/* Scrollable accordion sections */}
      <div className="sidebar-scroll" style={{ flex: 1, overflowY: 'auto' }}>
        <style>{`
          .sidebar-scroll::-webkit-scrollbar { width: 4px; }
          .sidebar-scroll::-webkit-scrollbar-thumb { background: #CBD5E1; border-radius: 9999px; }
          .sidebar-scroll::-webkit-scrollbar-track { background: transparent; }
          .sidebar-scroll { scrollbar-width: thin; scrollbar-color: #CBD5E1 transparent; }
        `}</style>
        <SectionKundendaten conversation={conversation} onCustomerDeleted={onCustomerDeleted} />
        <SectionBestellungen conversation={conversation} />
        <SectionNotizen conversation={conversation} />
        <SectionRetouren conversation={conversation} />
        <SectionOtherConversations
          conversation={conversation}
          onOpenConversation={(id) => {
            // Weiterleiten an Posteingang (hört auf dieses Event und selektiert).
            window.dispatchEvent(new CustomEvent('inbox:select-conversation', { detail: { id } }));
          }}
        />
        <SectionKnowledgeBase
          onInsertToReply={(text) => {
            window.dispatchEvent(new CustomEvent('inbox:insert-reply', { detail: { text } }));
          }}
        />
        <SectionSchnellaktionen />
      </div>
    </div>
  );
}