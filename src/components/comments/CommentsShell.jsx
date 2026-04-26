import React, { useState, useRef, useMemo, useEffect, useCallback } from 'react';
import { useLocation } from 'react-router-dom';
import { toast } from 'sonner';
import { PLATFORMS } from './commentsDemoData';
import {
  commentsStore, useComments,
  isOpen, isArchived, isDraft, isAutomated,
} from './commentsStore';
import CommentsList from './CommentsList';
import CommentDetail from './CommentDetail';

const LIST_COL_KEY = 'sh:comments:list-col-width';
const VIEW_TAB_KEY = 'sh:comments:view-tab'; // 'open' | 'archived'

function loadNum(key, def) {
  try {
    const raw = localStorage.getItem(key);
    if (raw) { const n = Number(raw); if (!Number.isNaN(n) && n > 0) return n; }
  } catch { /* ignore */ }
  return def;
}
function saveNum(key, val) { try { localStorage.setItem(key, String(val)); } catch { /* ignore */ } }
function loadStr(key, def) {
  try { const raw = localStorage.getItem(key); if (raw) return raw; } catch { /* ignore */ }
  return def;
}
function saveStr(key, val) { try { localStorage.setItem(key, val); } catch { /* ignore */ } }

function DividerHandle({ onMouseDown }) {
  const [hov, setHov] = useState(false);
  const [active, setActive] = useState(false);
  return (
    <div
      onMouseDown={(e) => {
        setActive(true);
        onMouseDown(e);
        const up = () => { setActive(false); document.removeEventListener('mouseup', up); };
        document.addEventListener('mouseup', up);
      }}
      onMouseEnter={() => setHov(true)}
      onMouseLeave={() => setHov(false)}
      role="separator"
      aria-orientation="vertical"
      style={{
        width: 4, flexShrink: 0, cursor: 'col-resize',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        position: 'relative', zIndex: 10,
      }}
    >
      <div style={{
        width: 2, height: '100%',
        background: active ? '#94A3B8' : (hov ? '#E2E8F0' : 'transparent'),
        transition: active ? 'none' : 'background 150ms',
        borderRadius: 1,
      }} />
    </div>
  );
}

export default function CommentsShell() {
  const comments = useComments();
  const location = useLocation();

  // Plattform aus URL — HubSidebar setzt Deep-Links.
  const urlPlatform = useMemo(() => {
    const pf = new URLSearchParams(location.search).get('platform');
    return PLATFORMS.find(p => p.id === pf) || null;
  }, [location.search]);

  // View-Umschalter: Offen vs Archiv.
  const [viewTab, setViewTab] = useState(() => loadStr(VIEW_TAB_KEY, 'open'));
  useEffect(() => { saveStr(VIEW_TAB_KEY, viewTab); }, [viewTab]);

  const [selectedId, setSelectedId] = useState(null);

  const [listWidth, setListWidth] = useState(() => loadNum(LIST_COL_KEY, 360));
  useEffect(() => { saveNum(LIST_COL_KEY, listWidth); }, [listWidth]);

  // Status-Update eines Kommentars — zentrale Mutation via Store.
  // Wird an Detail-Toolbar, Card-Drag, Undo-Toast durchgereicht.
  const updateComment = useCallback((id, patch) => {
    commentsStore.update(id, patch);
  }, []);

  // Shortcut: „Als gelöst markieren" mit Undo-Toast.
  const markResolved = useCallback((id) => {
    const before = comments.find(c => c.id === id);
    if (!before) return;
    const prevStatus = before.status;
    updateComment(id, { status: 'resolved', unread: false });
    toast.success('Als gelöst markiert', {
      action: {
        label: 'Rückgängig',
        onClick: () => updateComment(id, { status: prevStatus }),
      },
      duration: 5000,
    });
  }, [comments, updateComment]);

  // Zurück ins „Offen": resolved → in_progress.
  const markReopened = useCallback((id) => {
    updateComment(id, { status: 'in_progress' });
    toast.success('Wieder geöffnet');
  }, [updateComment]);

  // Plattform-Actions — zentralisiert, damit sowohl Detail als auch Quick-Actions
  // dieselben Mutationen + Toasts nutzen.
  const markHidden = useCallback((id) => {
    updateComment(id, { status: 'hidden', hiddenOnPlatform: true });
    toast.success('Auf Plattform ausgeblendet');
  }, [updateComment]);

  const markDeleted = useCallback((id) => {
    updateComment(id, { status: 'deleted', deletedOnPlatform: true });
    toast.success('Auf Plattform gelöscht');
  }, [updateComment]);

  // Aktive Liste: gefiltert nach View-Tab + optional Plattform.
  const filtered = useMemo(() => {
    return comments.filter(c => {
      if (urlPlatform && c.platform !== urlPlatform.id) return false;

      switch (viewTab) {
        case 'archived':  return isArchived(c);
        case 'drafts':    return isOpen(c) && isDraft(c);
        case 'automated': return isAutomated(c);
        case 'open':
        default:          return isOpen(c);
      }
    });
  }, [comments, urlPlatform, viewTab]);

  // Counts für die Tab-Labels — aus demselben Pool, konsistent zur Filter-Logik.
  const counts = useMemo(() => {
    const c = { open: 0, archived: 0, drafts: 0, automated: 0 };
    for (const cm of comments) {
      if (urlPlatform && cm.platform !== urlPlatform.id) continue;
      if (isArchived(cm)) c.archived += 1;
      if (isOpen(cm)) c.open += 1;
      if (isOpen(cm) && isDraft(cm)) c.drafts += 1;
      if (isAutomated(cm)) c.automated += 1;
    }
    return c;
  }, [comments, urlPlatform]);

  const listLabel = urlPlatform ? urlPlatform.label : 'Alle Plattformen';

  // Auto-Select bei Listen-Wechsel.
  useEffect(() => {
    if (filtered.length === 0) {
      setSelectedId(null);
      return;
    }
    if (!filtered.find(c => c.id === selectedId)) {
      setSelectedId(filtered[0].id);
    }
  }, [filtered, selectedId]);

  const selected = filtered.find(c => c.id === selectedId) || null;

  // Resize.
  const listStartRef = useRef(listWidth);
  const onListResize = (e) => {
    const startX = e.clientX;
    listStartRef.current = listWidth;
    const move = (ev) => {
      const next = Math.max(300, Math.min(640, listStartRef.current + (ev.clientX - startX)));
      setListWidth(next);
    };
    const up = () => {
      document.removeEventListener('mousemove', move);
      document.removeEventListener('mouseup', up);
    };
    document.addEventListener('mousemove', move);
    document.addEventListener('mouseup', up);
  };

  return (
    <div style={{
      display: 'flex', height: 'calc(100vh - 0px)',
      background: '#FFFFFF', overflow: 'hidden',
    }}>
      <CommentsList
        comments={filtered}
        selectedId={selectedId}
        onSelect={setSelectedId}
        width={listWidth}
        filterLabel={listLabel}
        viewTab={viewTab}
        onViewTabChange={setViewTab}
        counts={counts}
        onResolve={markResolved}
        onReopen={markReopened}
      />
      <DividerHandle onMouseDown={onListResize} />
      <CommentDetail
        comment={selected}
        onResolve={markResolved}
        onReopen={markReopened}
        onHide={markHidden}
        onDelete={markDeleted}
        onUpdate={updateComment}
      />
    </div>
  );
}
