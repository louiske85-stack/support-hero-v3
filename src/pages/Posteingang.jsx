import React, { useState, useRef, useMemo, useEffect, useCallback } from 'react';
import { DEMO_CONVERSATIONS } from '@/components/posteingang/inboxDemoData';
import InboxFilterPanel from '@/components/posteingang/InboxFilterPanel';
import InboxConversationList from '@/components/posteingang/InboxConversationList';
import InboxConversationDetail from '@/components/posteingang/InboxConversationDetail';
import InboxCustomerSidebar from '@/components/posteingang/InboxCustomerSidebar';
import ColumnDivider from '@/components/posteingang/ColumnDivider';
import InboxCreateViewModal from '@/components/posteingang/InboxCreateViewModal';

const FILTER_LABELS = {
  'all-open': 'Alle Offenen',
  'mine-open': 'Meine Offenen',
  'mine-created': 'Meine Erstellten',
  'unassigned': 'Nicht zugewiesen',
  'resolved': 'Gelöst',
  'spam': 'Spam',
  'chat-open': 'Alle Offenen',
  'chat-mine': 'Meine Offenen',
  'chat-unassigned': 'Nicht zugewiesen',
  'chat-resolved': 'Gelöst',
  'ai-escalated': 'Eskaliert',
  'ai-optimization': 'Optimierung',
};

function DividerHandle({ onMouseDown }) {
  const [hov, setHov] = useState(false);
  const [active, setActive] = useState(false);
  return (
    <div
      onMouseDown={(e) => { setActive(true); onMouseDown(e); const up = () => { setActive(false); document.removeEventListener('mouseup', up); }; document.addEventListener('mouseup', up); }}
      onMouseEnter={() => setHov(true)}
      onMouseLeave={() => setHov(false)}
      style={{ width: 4, flexShrink: 0, cursor: 'col-resize', display: 'flex', alignItems: 'center', justifyContent: 'center', position: 'relative', zIndex: 10 }}
    >
      <div style={{ width: 2, height: '100%', background: active ? '#94A3B8' : (hov ? '#E2E8F0' : 'transparent'), transition: active ? 'none' : 'background 150ms', borderRadius: 1 }} />
    </div>
  );
}

export default function Posteingang() {
  const [activeFilter, setActiveFilter] = useState('all-open');
  const [currentFilter, setCurrentFilter] = useState({ status: 'open' });
  const [selectedId, setSelectedId] = useState(null);
  const [customViews, setCustomViews] = useState([]);
  const [showCreateView, setShowCreateView] = useState(false);
  const [conversations, setConversations] = useState(() =>
    DEMO_CONVERSATIONS.map(c => ({
      ...c,
      customerId: c.customerId || `demo-${c.id}`,
      starred: false,
      snoozedUntil: null,
    }))
  );
  const [showSidebar, setShowSidebar] = useState(true);

  // Resizable column widths
  const [listWidth, setListWidth] = useState(300);
  const [sidebarWidth, setSidebarWidth] = useState(320);
  const listStartRef = useRef(300);
  const sidebarStartRef = useRef(320);

  const handleListDividerResize = useCallback((delta) => {
    setListWidth(Math.max(250, listStartRef.current + delta));
  }, []);

  const handleSidebarDividerResize = useCallback((delta) => {
    setSidebarWidth(Math.max(280, sidebarStartRef.current - delta));
  }, []);

  // Snapshot widths on mousedown for absolute delta calc
  const onListDividerDown = useCallback((e) => {
    e.preventDefault();
    listStartRef.current = listWidth;
    const startX = e.clientX;
    const onMove = (e2) => {
      const delta = e2.clientX - startX;
      setListWidth(Math.max(250, listStartRef.current + delta));
    };
    const onUp = () => {
      document.removeEventListener('mousemove', onMove);
      document.removeEventListener('mouseup', onUp);
      document.body.style.cursor = '';
      document.body.style.userSelect = '';
    };
    document.addEventListener('mousemove', onMove);
    document.addEventListener('mouseup', onUp);
    document.body.style.cursor = 'col-resize';
    document.body.style.userSelect = 'none';
  }, [listWidth]);

  const onSidebarDividerDown = useCallback((e) => {
    e.preventDefault();
    sidebarStartRef.current = sidebarWidth;
    const startX = e.clientX;
    const onMove = (e2) => {
      const delta = e2.clientX - startX;
      setSidebarWidth(Math.max(280, sidebarStartRef.current - delta));
    };
    const onUp = () => {
      document.removeEventListener('mousemove', onMove);
      document.removeEventListener('mouseup', onUp);
      document.body.style.cursor = '';
      document.body.style.userSelect = '';
    };
    document.addEventListener('mousemove', onMove);
    document.addEventListener('mouseup', onUp);
    document.body.style.cursor = 'col-resize';
    document.body.style.userSelect = 'none';
  }, [sidebarWidth]);

  // Un-snooze tickets whose time has passed
  useEffect(() => {
    const interval = setInterval(() => {
      const now = Date.now();
      setConversations(prev => {
        const needsUpdate = prev.some(c => c.snoozedUntil && c.snoozedUntil <= now);
        if (!needsUpdate) return prev;
        return prev.map(c =>
          c.snoozedUntil && c.snoozedUntil <= now ? { ...c, snoozedUntil: null } : c
        );
      });
    }, 30000);
    return () => clearInterval(interval);
  }, []);

  function handleClose(id) {
    setConversations(prev => prev.map(c => c.id === id ? { ...c, status: 'closed' } : c));
    if (selectedId === id) setSelectedId(null);
  }

  function handleToggleStar(id) {
    setConversations(prev => prev.map(c => c.id === id ? { ...c, starred: !c.starred } : c));
  }

  function handleSnooze(id, ms) {
    setConversations(prev => prev.map(c => c.id === id ? { ...c, snoozedUntil: Date.now() + ms } : c));
    if (selectedId === id) setSelectedId(null);
  }

  const filtered = useMemo(() => {
    return conversations.filter(c => {
      // Hide snoozed tickets
      if (c.snoozedUntil && c.snoozedUntil > Date.now()) return false;
      if (currentFilter.channel && c.channel !== currentFilter.channel) return false;
      if (currentFilter.status && c.status !== currentFilter.status) return false;
      if (currentFilter.assignedTo === 'me' && c.assignedTo !== 'me') return false;
      if (currentFilter.assignedTo === null && c.assignedTo !== null) return false;
      return true;
    });
  }, [currentFilter, conversations]);

  // Auto-select first ticket when nothing is selected
  useEffect(() => {
    if (!selectedId && filtered.length > 0) {
      setSelectedId(filtered[0].id);
    }
  }, [selectedId, filtered]);

  const selected = conversations.find(c => c.id === selectedId) || null;

  function handleFilterChange(id, filter) {
    setActiveFilter(id);
    setCurrentFilter(filter);
    setSelectedId(null);
  }

  function handleCreateView(view) {
    setCustomViews(prev => [...prev, { ...view, id: `v-${Date.now()}` }]);
  }

  function handleDeleteView(id) {
    setCustomViews(prev => prev.filter(v => v.id !== id));
    if (activeFilter === `view-${id}`) {
      setActiveFilter('email-open');
      setCurrentFilter({ channel: 'email', status: 'open' });
    }
  }

  return (
    <div style={{ display: 'flex', height: '100vh', background: '#FFFFFF', overflow: 'hidden', margin: 0, padding: 0 }}>
      <InboxFilterPanel
        activeFilter={activeFilter}
        onFilterChange={handleFilterChange}
        customViews={customViews}
        onCreateView={() => setShowCreateView(true)}
        onDeleteView={handleDeleteView}
      />
      <InboxConversationList
        conversations={filtered}
        selectedId={selectedId}
        onSelect={setSelectedId}
        filterLabel={FILTER_LABELS[activeFilter] || 'Alle Offenen'}
        onClose={handleClose}
        onToggleStar={handleToggleStar}
        onSnooze={handleSnooze}
        width={listWidth}
      />
      <DividerHandle onMouseDown={onListDividerDown} />
      <InboxConversationDetail
        conversation={selected}
        currentIndex={filtered.findIndex(c => c.id === selectedId)}
        totalCount={filtered.length}
        onPrev={() => {
          const idx = filtered.findIndex(c => c.id === selectedId);
          if (idx > 0) setSelectedId(filtered[idx - 1].id);
        }}
        onNext={() => {
          const idx = filtered.findIndex(c => c.id === selectedId);
          if (idx < filtered.length - 1) setSelectedId(filtered[idx + 1].id);
        }}
      />
      {selected && showSidebar && (
        <>
          <DividerHandle onMouseDown={onSidebarDividerDown} />
          <InboxCustomerSidebar
            conversation={selected}
            onClose={() => setShowSidebar(false)}
            width={sidebarWidth}
            onCustomerDeleted={() => {
              setConversations(prev => prev.map(c =>
                c.id === selectedId
                  ? { ...c, customerName: '— gelöscht —', customerEmail: '', customerDeleted: true }
                  : c
              ));
            }}
          />
        </>
      )}

      {showCreateView && (
        <InboxCreateViewModal
          onClose={() => setShowCreateView(false)}
          onSave={handleCreateView}
        />
      )}
    </div>
  );
}