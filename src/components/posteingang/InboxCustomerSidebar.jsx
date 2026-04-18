import React from 'react';
import SectionKundendaten from './sidebar/SectionKundendaten';
import SectionBestellungen from './sidebar/SectionBestellungen';
import SectionSchnellaktionen from './sidebar/SectionSchnellaktionen';
import SectionNotizen from './sidebar/SectionNotizen';
import SectionRetouren from './sidebar/SectionRetouren';

export default function InboxCustomerSidebar({ conversation, onClose, width, onCustomerDeleted }) {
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
        <SectionBestellungen />
        <SectionSchnellaktionen />
        <SectionNotizen />
        <SectionRetouren />
      </div>
    </div>
  );
}