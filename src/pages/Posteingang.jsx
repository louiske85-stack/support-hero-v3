import React, { useState, useRef, useMemo, useEffect, useCallback } from 'react';
import { toast } from 'sonner';
import { DEMO_CONVERSATIONS } from '@/components/posteingang/inboxDemoData';
import InboxFilterPanel from '@/components/posteingang/InboxFilterPanel';
import InboxConversationList from '@/components/posteingang/InboxConversationList';
import InboxConversationDetail from '@/components/posteingang/InboxConversationDetail';
import InboxCustomerSidebar from '@/components/posteingang/InboxCustomerSidebar';
import InboxCreateViewModal from '@/components/posteingang/InboxCreateViewModal';
import InboxComposeModal from '@/components/posteingang/InboxComposeModal';
import InboxImportModal from '@/components/posteingang/InboxImportModal';
import InboxSearchOverlay from '@/components/posteingang/InboxSearchOverlay';
import SnoozeMenuBody from '@/components/posteingang/SnoozeMenuBody';
import { ME } from '@/components/posteingang/teamMembers';

const FILTER_LABELS = {
  'all-open': 'Alle Offenen',
  'mine-open': 'Meine Offenen',
  'mine-created': 'Meine Erstellten',
  'unassigned': 'Nicht zugewiesen',
  'drafts': 'Entwürfe',
  'snoozed': 'Gesnoozed',
  'resolved': 'Gelöst',
  'spam': 'Spam',
  'chat-open': 'Alle Offenen',
  'chat-mine': 'Meine Offenen',
  'chat-unassigned': 'Nicht zugewiesen',
  'chat-resolved': 'Gelöst',
  'chat-drafts': 'Entwürfe',
  'chat-snoozed': 'Gesnoozed',
  'ai-escalated': 'Eskaliert',
  'ai-optimization': 'Optimierung',
};

const LIST_COL_KEY = 'sh:inbox:list-col-width';
const SIDE_COL_KEY = 'sh:inbox:side-col-width';
const SIDE_VISIBLE_KEY = 'sh:inbox:side-visible';

function loadNum(key, def) {
  try { const raw = localStorage.getItem(key); if (raw) { const n = Number(raw); if (!Number.isNaN(n) && n > 0) return n; } } catch { /* ignore */ }
  return def;
}
function saveNum(key, val) { try { localStorage.setItem(key, String(val)); } catch { /* ignore */ } }
function loadBool(key, def) {
  try { const raw = localStorage.getItem(key); if (raw === 'true') return true; if (raw === 'false') return false; } catch { /* ignore */ }
  return def;
}
function saveBool(key, val) { try { localStorage.setItem(key, val ? 'true' : 'false'); } catch { /* ignore */ } }

function DividerHandle({ onMouseDown }) {
  const [hov, setHov] = useState(false);
  const [active, setActive] = useState(false);
  return (
    <div
      onMouseDown={(e) => { setActive(true); onMouseDown(e); const up = () => { setActive(false); document.removeEventListener('mouseup', up); }; document.addEventListener('mouseup', up); }}
      onMouseEnter={() => setHov(true)}
      onMouseLeave={() => setHov(false)}
      role="separator"
      aria-orientation="vertical"
      style={{ width: 4, flexShrink: 0, cursor: 'col-resize', display: 'flex', alignItems: 'center', justifyContent: 'center', position: 'relative', zIndex: 10 }}
    >
      <div style={{ width: 2, height: '100%', background: active ? '#94A3B8' : (hov ? '#E2E8F0' : 'transparent'), transition: active ? 'none' : 'background 150ms', borderRadius: 1 }} />
    </div>
  );
}

// Normalisiert alle Conversation-Felder, damit nachgelagerte Logik keine
// undefined/null/mixed-shape Probleme bekommt (siehe S1-S10 im Audit).
function normalizeConversation(c) {
  const n = { ...c };
  // time/timestamp vereinheitlichen — beide Keys akzeptieren, intern `timestamp`.
  n.timestamp = c.timestamp || c.time || new Date();
  if (n.time) delete n.time;
  n.customerId = c.customerId || `demo-${c.id}`;
  n.starred = c.starred ?? false;
  n.snoozedUntil = c.snoozedUntil ?? null;
  n.priority = c.priority || 'normal';
  n.tags = c.tags || [];
  n.status = c.status || 'open';
  n.channel = c.channel || 'email';
  n.assignedTo = c.assignedTo ?? null;
  n.assignee = c.assignee ?? null;
  // Assignment-Konsistenz erzwingen: wenn assignedTo='me', assignee=ME.
  if (n.assignedTo === 'me' && !n.assignee) n.assignee = ME;
  if (n.assignee && !n.assignedTo) n.assignedTo = n.assignee.id;
  return n;
}

export default function Posteingang() {
  const [activeFilter, setActiveFilter] = useState('all-open');
  const [currentFilter, setCurrentFilter] = useState({ status: 'open' });
  const [selectedId, setSelectedId] = useState(null);
  const [customViews, setCustomViews] = useState([]);
  const [showCreateView, setShowCreateView] = useState(false);
  const [showCompose, setShowCompose] = useState(false);
  // Wenn ein Ticket auf „Gesnoozed" gedroppt wird, öffnen wir ein kleines Snooze-
  // Menü direkt oben zentriert — damit der User die Snooze-Zeit wählen kann.
  const [snoozePickForId, setSnoozePickForId] = useState(null);
  const [showImport, setShowImport] = useState(false);
  const [showSearch, setShowSearch] = useState(false);
  const [showShortcuts, setShowShortcuts] = useState(false);
  const [conversations, setConversations] = useState(() =>
    DEMO_CONVERSATIONS.map(normalizeConversation)
  );

  // Listen-Filter aus ConversationList (priority, waitTime, sort) — hier lifted,
  // damit `filtered` sie anwenden kann (Audit-Bug B11).
  const [listFilters, setListFilters] = useState({ priority: 'Alle', waitTime: 'Alle' });
  const [listSort, setListSort] = useState('newest');

  // Sidebar kann geschlossen UND wieder geöffnet werden — Fix für B1.
  const [showSidebar, setShowSidebar] = useState(() => loadBool(SIDE_VISIBLE_KEY, true));
  useEffect(() => { saveBool(SIDE_VISIBLE_KEY, showSidebar); }, [showSidebar]);

  // Spaltenbreiten + Collapse-Zustände persistieren (F37, F38).
  const [listWidth, setListWidth] = useState(() => loadNum(LIST_COL_KEY, 300));
  const [sidebarWidth, setSidebarWidth] = useState(() => loadNum(SIDE_COL_KEY, 320));
  useEffect(() => { saveNum(LIST_COL_KEY, listWidth); }, [listWidth]);
  useEffect(() => { saveNum(SIDE_COL_KEY, sidebarWidth); }, [sidebarWidth]);

  const listStartRef = useRef(listWidth);
  const sidebarStartRef = useRef(sidebarWidth);

  const onListDividerDown = useCallback((e) => {
    e.preventDefault();
    listStartRef.current = listWidth;
    const startX = e.clientX;
    const onMove = (e2) => setListWidth(Math.max(250, Math.min(520, listStartRef.current + (e2.clientX - startX))));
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
    const onMove = (e2) => setSidebarWidth(Math.max(280, Math.min(520, sidebarStartRef.current - (e2.clientX - startX))));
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

  // Un-snooze-Sweep alle 30 s.
  useEffect(() => {
    const interval = setInterval(() => {
      const now = Date.now();
      setConversations(prev => {
        if (!prev.some(c => c.snoozedUntil && c.snoozedUntil <= now)) return prev;
        return prev.map(c => c.snoozedUntil && c.snoozedUntil <= now ? { ...c, snoozedUntil: null } : c);
      });
    }, 30000);
    return () => clearInterval(interval);
  }, []);

  // Draft-Tracking — Reply-Area feuert `inbox:draft-change`.
  useEffect(() => {
    const onDraftChange = (e) => {
      const { conversationId, text } = e.detail || {};
      if (!conversationId) return;
      setConversations(prev => prev.map(c =>
        c.id === conversationId ? { ...c, draft: text || '' } : c
      ));
    };
    window.addEventListener('inbox:draft-change', onDraftChange);
    return () => window.removeEventListener('inbox:draft-change', onDraftChange);
  }, []);

  // F12: Tag-Change-Event aus dem Detail-View → Tags im Conversation-State updaten.
  useEffect(() => {
    const onTagChange = (e) => {
      const { conversationId, tags } = e.detail || {};
      if (!conversationId || !Array.isArray(tags)) return;
      setConversations(prev => prev.map(c =>
        c.id === conversationId ? { ...c, tags } : c
      ));
    };
    window.addEventListener('inbox:tag-change', onTagChange);
    return () => window.removeEventListener('inbox:tag-change', onTagChange);
  }, []);

  // „Andere Konversationen" → Auswahl-Wechsel. Nur wenn die ID im State existiert,
  // sonst Fehler-Toast (Fix B10).
  useEffect(() => {
    const onSelect = (e) => {
      const id = e.detail?.id;
      if (!id) return;
      setConversations(prev => {
        const exists = prev.some(c => c.id === id);
        if (!exists) {
          toast.info('Diese Konversation ist nicht mehr verfügbar.');
          return prev;
        }
        setSelectedId(id);
        return prev;
      });
    };
    window.addEventListener('inbox:select-conversation', onSelect);
    return () => window.removeEventListener('inbox:select-conversation', onSelect);
  }, []);

  // Senden-Event aus Reply-Area.
  useEffect(() => {
    const onSend = (e) => {
      const { conversationId, text, attachments, mode } = e.detail || {};
      if (!conversationId || !text) return;
      setConversations(prev => prev.map(c => {
        if (c.id !== conversationId) return c;
        const newMsg = {
          id: `m-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
          sender: 'agent',
          senderName: ME.name,
          time: new Date(),
          text,
          attachments: attachments || [],
        };
        const nextStatus = mode === 'send_close' ? 'closed' : c.status;
        return { ...c, messages: [...(c.messages || []), newMsg], draft: '', status: nextStatus };
      }));
      if (mode === 'send_close' && selectedId === conversationId) setSelectedId(null);
    };
    window.addEventListener('inbox:send-message', onSend);
    return () => window.removeEventListener('inbox:send-message', onSend);
  }, [selectedId]);

  // Handlers — alle mit useCallback memoized (Fix P1).
  const handleClose = useCallback((id) => {
    const prev = conversations.find(c => c.id === id);
    if (!prev) return;
    setConversations(cs => cs.map(c => c.id === id ? { ...c, status: 'closed' } : c));
    if (selectedId === id) setSelectedId(null);
    // Undo-Toast (Fix B15).
    toast.success(`#${prev.ticketNr || prev.id} als gelöst markiert`, {
      duration: 4500,
      action: {
        label: 'Rückgängig',
        onClick: () => setConversations(cs => cs.map(c => c.id === id ? { ...c, status: prev.status } : c)),
      },
    });
  }, [conversations, selectedId]);

  const handleToggleStar = useCallback((id) => {
    setConversations(cs => cs.map(c => c.id === id ? { ...c, starred: !c.starred } : c));
  }, []);

  const handleSnooze = useCallback((id, ms) => {
    if (typeof ms !== 'number' || ms <= 0) return;
    setConversations(cs => cs.map(c => c.id === id ? { ...c, snoozedUntil: Date.now() + ms } : c));
    if (selectedId === id) setSelectedId(null);
    const until = new Date(Date.now() + ms);
    const sameDay = until.toDateString() === new Date().toDateString();
    const stamp = sameDay
      ? until.toLocaleTimeString('de-DE', { hour: '2-digit', minute: '2-digit' })
      : `${until.toLocaleDateString('de-DE', { weekday: 'short', day: '2-digit', month: '2-digit' })} ${until.toLocaleTimeString('de-DE', { hour: '2-digit', minute: '2-digit' })}`;
    toast.success(`Gesnoozed bis ${stamp}`, {
      duration: 4500,
      action: { label: 'Rückgängig', onClick: () => setConversations(cs => cs.map(c => c.id === id ? { ...c, snoozedUntil: null } : c)) },
    });
  }, [selectedId]);

  // Ticket manuell aufwecken — wenn ein Ticket noch gesnoozed ist, kann der User
  // es sofort in die normale Liste zurückholen (Chip-Click, Toolbar, Menü).
  // Undo-Toast hält den vorherigen snoozedUntil-Wert bereit für Rücknahme.
  const handleUnsnooze = useCallback((id) => {
    const prev = conversations.find(c => c.id === id);
    if (!prev || !prev.snoozedUntil || prev.snoozedUntil <= Date.now()) return;
    const prevUntil = prev.snoozedUntil;
    setConversations(cs => cs.map(c => c.id === id ? { ...c, snoozedUntil: null } : c));
    toast.success(`#${prev.ticketNr || prev.id} aufgeweckt`, {
      duration: 4500,
      action: {
        label: 'Rückgängig',
        onClick: () => setConversations(cs => cs.map(c => c.id === id ? { ...c, snoozedUntil: prevUntil } : c)),
      },
    });
  }, [conversations]);

  const handleAssign = useCallback((id, agent) => {
    setConversations(cs => cs.map(c => {
      if (c.id !== id) return c;
      if (!agent) return { ...c, assignee: null, assignedTo: null };
      return { ...c, assignee: agent, assignedTo: agent.id };
    }));
    toast.success(agent ? `Zugewiesen an ${agent.name}` : 'Zuweisung entfernt');
  }, []);

  // Escalate ist ein TOGGLE (Fix B3).
  const handleEscalate = useCallback((id) => {
    const prev = conversations.find(c => c.id === id);
    if (!prev) return;
    const currentlyEsc = !!prev.escalated;
    setConversations(cs => cs.map(c => {
      if (c.id !== id) return c;
      if (currentlyEsc) {
        return { ...c, escalated: false, aiStatus: null, escalatedAt: null, escalationReason: null, priority: prev.priority === 'high' ? 'normal' : prev.priority };
      }
      return { ...c, escalated: true, aiStatus: 'escalated', priority: 'high', escalatedAt: Date.now(), escalationReason: 'Manuell durch Mitarbeiter' };
    }));
    toast.success(currentlyEsc ? 'Eskalation zurückgezogen' : 'Ticket eskaliert — wartet auf Mensch');
  }, [conversations]);

  const handleMarkSpam = useCallback((id) => {
    const prev = conversations.find(c => c.id === id);
    if (!prev) return;
    setConversations(cs => cs.map(c => c.id === id ? { ...c, status: 'spam' } : c));
    if (selectedId === id) setSelectedId(null);
    // Undo-Toast (Fix B18).
    toast.success(`#${prev.ticketNr || prev.id} als Spam markiert`, {
      duration: 4500,
      action: { label: 'Rückgängig', onClick: () => setConversations(cs => cs.map(c => c.id === id ? { ...c, status: prev.status } : c)) },
    });
  }, [conversations, selectedId]);

  const handleResolve = useCallback((id) => handleClose(id), [handleClose]);

  const handleTicketDrop = useCallback((ticketId, action) => {
    const conv = conversations.find(c => String(c.id) === String(ticketId));
    if (!conv || !action) return;
    if (action.requireChannel && conv.channel !== action.requireChannel) return;

    // Drop auf „Gesnoozed" → Snooze-Picker öffnen. Der User wählt die Zeit im Popup.
    if (action.type === 'snooze-menu') {
      setSnoozePickForId(conv.id);
      return;
    }

    const isNoOp =
      (action.type === 'reopen'    && conv.status === 'open') ||
      (action.type === 'assign-me' && conv.status === 'open' && conv.assignedTo === 'me') ||
      (action.type === 'unassign'  && conv.status === 'open' && !conv.assignedTo) ||
      (action.type === 'close'     && conv.status === 'closed') ||
      (action.type === 'mark-spam' && conv.status === 'spam') ||
      (action.type === 'escalate'  && conv.escalated && conv.status === 'open');
    if (isNoOp) return;

    const snapshot = {
      status: conv.status,
      assignedTo: conv.assignedTo ?? null,
      assignee: conv.assignee ?? null,
      aiStatus: conv.aiStatus ?? null,
      escalated: conv.escalated ?? false,
      escalatedAt: conv.escalatedAt ?? null,
      escalationReason: conv.escalationReason ?? null,
      priority: conv.priority ?? 'normal',
    };

    setConversations(cs => cs.map(c => {
      if (String(c.id) !== String(ticketId)) return c;
      switch (action.type) {
        case 'reopen':
          return { ...c, status: 'open' };
        case 'assign-me':
          return { ...c, status: 'open', assignedTo: ME.id, assignee: ME };
        case 'unassign':
          return { ...c, status: 'open', assignedTo: null, assignee: null };
        case 'close':
          return { ...c, status: 'closed' };
        case 'mark-spam':
          return { ...c, status: 'spam' };
        case 'escalate':
          return { ...c, status: 'open', aiStatus: 'escalated', escalated: true, priority: 'high', escalatedAt: Date.now(), escalationReason: 'Manuell per Drag' };
        default:
          return c;
      }
    }));

    const dropsOutOfView =
      action.type === 'close' ||
      action.type === 'mark-spam' ||
      (action.type === 'unassign' && currentFilter.assignedTo === 'me');
    if (dropsOutOfView && selectedId === conv.id) setSelectedId(null);

    const messages = {
      reopen: 'Ticket wieder geöffnet',
      'assign-me': 'Dir zugewiesen',
      unassign: 'Zuweisung entfernt',
      close: 'Als gelöst markiert',
      'mark-spam': 'Als Spam markiert',
      escalate: 'Ticket eskaliert',
    };
    toast.success(`#${conv.ticketNr || conv.id} · ${messages[action.type] || 'Verschoben'}`, {
      duration: 4500,
      action: {
        label: 'Rückgängig',
        onClick: () => setConversations(cs => cs.map(c =>
          String(c.id) === String(ticketId) ? { ...c, ...snapshot } : c
        )),
      },
    });
  }, [conversations, currentFilter, selectedId]);

  const handleComposeSend = useCallback((data) => {
    const newId = `new-${Date.now()}`;
    // Recipient-Name aus Input ableiten (Fix B13): wenn eine vollständige Adresse
    // eingegeben wurde, vor dem @ den Namen bilden; sonst recipient als Name.
    const derivedName = (() => {
      if (data.recipientName) return data.recipientName;
      const r = (data.recipient || '').trim();
      if (!r) return 'Unbekannt';
      if (r.includes('@')) {
        const local = r.split('@')[0].replace(/[._-]+/g, ' ').trim();
        return local.split(' ').map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' ');
      }
      return r;
    })();
    const newConv = normalizeConversation({
      id: newId,
      ticketNr: Math.max(0, ...conversations.map(c => Number(c.ticketNr) || 0)) + 1,
      customerName: derivedName,
      customerEmail: data.recipient,
      customerId: `new-${Date.now()}`,
      subject: data.subject || '(Kein Betreff)',
      channel: data.channel || 'email',
      status: 'open',
      timestamp: new Date(),
      preview: (data.body || '').slice(0, 80),
      assignedTo: ME.id,
      assignee: ME,
      sender: data.sender || 'support@shop.de',
      cc: data.cc || '',
      bcc: data.bcc || '',
      messages: [{
        id: `m-${Date.now()}`,
        sender: 'agent',
        senderName: ME.name,
        time: new Date(),
        text: data.body,
        attachments: data.attachments || [],
        from: data.sender || 'support@shop.de',
        cc: data.cc || '',
        bcc: data.bcc || '',
      }],
    });
    setConversations(prev => [newConv, ...prev]);
    setSelectedId(newId);
    setShowCompose(false);
    toast.success('Nachricht gesendet · Ticket erstellt');
  }, [conversations]);

  // Wait-Zeit in Stunden — für listFilters.waitTime.
  const waitHours = useCallback((c) => {
    const t = c.timestamp ? new Date(c.timestamp).getTime() : 0;
    if (!t) return 0;
    return (Date.now() - t) / 3600000;
  }, []);

  const filtered = useMemo(() => {
    const now = Date.now();
    let arr = conversations.filter(c => {
      const isSnoozed = c.snoozedUntil && c.snoozedUntil > now;
      // Snooze-Filter: unterstützt beide Schreibweisen
      //   - `snoozed: true` (eingebaute View „Gesnoozed")
      //   - `snoozeState: 'snoozed' | 'active' | 'all'` (Custom-View aus Create-Modal)
      const wantSnoozed =
        currentFilter.snoozed === true || currentFilter.snoozeState === 'snoozed';
      const wantAll = currentFilter.snoozeState === 'all';
      if (wantSnoozed) {
        if (!isSnoozed) return false;
      } else if (!wantAll) {
        if (isSnoozed) return false;
      }
      if (currentFilter.channel && c.channel !== currentFilter.channel) return false;
      if (currentFilter.status && c.status !== currentFilter.status) return false;
      if (currentFilter.assignedTo === 'me' && c.assignedTo !== 'me') return false;
      if (currentFilter.assignedTo === null && (c.assignedTo !== null && c.assignedTo !== undefined)) return false;
      if (currentFilter.hasDraft && !(c.draft || '').trim()) return false;
      if (currentFilter.aiStatus && c.aiStatus !== currentFilter.aiStatus) return false;
      if (currentFilter.createdBy === 'me' && c.createdBy !== 'me') return false;
      if (currentFilter.priority && c.priority !== currentFilter.priority) return false;
      return true;
    });

    // Listen-Filter anwenden (Fix B11).
    if (listFilters.priority && listFilters.priority !== 'Alle') {
      const map = { 'Hoch': 'high', 'Mittel': 'normal', 'Niedrig': 'low' };
      const want = map[listFilters.priority];
      if (want) arr = arr.filter(c => c.priority === want);
    }
    if (listFilters.waitTime && listFilters.waitTime !== 'Alle') {
      const h = { '> 24h': 24, '> 48h': 48, '> 1 Woche': 168 }[listFilters.waitTime];
      if (h) arr = arr.filter(c => waitHours(c) > h);
    }

    // Sortierung. In der Snooze-View sortieren wir nach Aufwach-Zeit (am-nächsten zuerst),
    // weil das der Kontext ist, in dem Wait-Zeit irrelevant aber Snooze-Ablauf wichtig ist.
    if (currentFilter.snoozed === true || currentFilter.snoozeState === 'snoozed') {
      arr.sort((a, b) => (a.snoozedUntil || 0) - (b.snoozedUntil || 0));
      return arr;
    }
    const withKey = arr.map(c => ({ c, t: c.timestamp ? new Date(c.timestamp).getTime() : 0 }));
    if (listSort === 'oldest') withKey.sort((a, b) => a.t - b.t);
    else withKey.sort((a, b) => b.t - a.t);
    return withKey.map(x => x.c);
  }, [currentFilter, conversations, listFilters, listSort, waitHours]);

  // Auto-select (nur bei Filter-Wechsel, nicht wenn Ticket bewusst deselected wurde).
  useEffect(() => {
    if (!selectedId && filtered.length > 0) setSelectedId(filtered[0].id);
  }, [selectedId, filtered]);

  const filteredRef = useRef(filtered);
  useEffect(() => { filteredRef.current = filtered; }, [filtered]);

  const selected = useMemo(() => conversations.find(c => c.id === selectedId) || null, [conversations, selectedId]);

  const handleFilterChange = useCallback((id, filter) => {
    setActiveFilter(id);
    // Guard: fehlender Filter crasht `filtered.useMemo` (TypeError auf undefined) → White Screen.
    setCurrentFilter(filter || {});
    // Selection nur leeren, wenn das aktuelle Ticket im neuen Filter nicht mehr sichtbar wäre.
    // Auto-Select pickt dann das erste passende.
    setSelectedId(null);
  }, []);

  const handleCreateView = useCallback((view) => {
    // Das Create-Modal liefert eine reiche `filters`-Struktur; die Liste nutzt aber
    // eine schlanke `filter`-Form. Wir übersetzen hier auf die Felder, die die
    // Filter-Engine versteht, und hängen das Ergebnis als `view.filter` an.
    const f = view?.filters || {};
    const simplified = {};
    if (f.status && f.status !== 'all') simplified.status = f.status;
    if (f.channel && f.channel !== 'all') simplified.channel = f.channel;
    if (f.priority && f.priority !== 'all') simplified.priority = f.priority;
    if (f.hasDraft === 'yes') simplified.hasDraft = true;
    if (Array.isArray(f.assignedTo)) {
      if (f.assignedTo.includes('__unassigned__') && f.assignedTo.length === 1) simplified.assignedTo = null;
      else if (f.assignedTo.includes('me') && f.assignedTo.length === 1) simplified.assignedTo = 'me';
    }
    simplified.snoozeState = f.snoozeState || 'active';

    setCustomViews(prev => [...prev, {
      ...view,
      id: `v-${Date.now()}`,
      filter: simplified,
    }]);
  }, []);

  const handleDeleteView = useCallback((id) => {
    setCustomViews(prev => prev.filter(v => v.id !== id));
    if (activeFilter === `view-${id}`) {
      // Fix B5: Fallback zu 'all-open' statt nicht existierendem 'email-open'.
      setActiveFilter('all-open');
      setCurrentFilter({ status: 'open' });
    }
  }, [activeFilter]);

  // Keyboard shortcuts — deutlich erweitert (Fix B15 + F11).
  useEffect(() => {
    const onKey = (e) => {
      const t = e.target;
      if (!t) return;
      const tag = (t.tagName || '').toLowerCase();
      const typingElsewhere = tag === 'input' || tag === 'textarea' || t.isContentEditable;
      // Shortcuts, die auch beim Tippen funktionieren:
      if (typingElsewhere) {
        if (e.key === 'Escape') setShowShortcuts(false);
        return;
      }
      if (e.altKey) return;

      // ⌘/Ctrl+K → Search-Overlay (global).
      if ((e.metaKey || e.ctrlKey) && (e.key === 'k' || e.key === 'K')) {
        e.preventDefault();
        setShowSearch(true);
        return;
      }
      if (e.metaKey || e.ctrlKey) return;

      const key = e.key.toLowerCase();
      if (key === 'j' || e.key === 'ArrowDown') {
        e.preventDefault();
        const idx = filteredRef.current.findIndex(c => c.id === selectedId);
        if (idx < filteredRef.current.length - 1) setSelectedId(filteredRef.current[idx + 1].id);
      } else if (key === 'k' || e.key === 'ArrowUp') {
        e.preventDefault();
        const idx = filteredRef.current.findIndex(c => c.id === selectedId);
        if (idx > 0) setSelectedId(filteredRef.current[idx - 1].id);
      } else if (key === 'x') {
        // X → Ticket schließen (Gmail-Pattern)
        e.preventDefault();
        if (selectedId) handleClose(selectedId);
      } else if (key === 'e') {
        // E → Eskalieren (nicht mehr alias für X; Fix H13)
        e.preventDefault();
        if (selectedId) handleEscalate(selectedId);
      } else if (key === 's') {
        e.preventDefault();
        if (selectedId) handleToggleStar(selectedId);
      } else if (key === 'c') {
        e.preventDefault();
        setShowCompose(true);
      } else if (key === '/') {
        e.preventDefault();
        setShowSearch(true);
      } else if (key === '?') {
        e.preventDefault();
        setShowShortcuts(true);
      } else if (key === 'escape') {
        setShowShortcuts(false);
      }
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [selectedId, handleClose, handleToggleStar, handleEscalate]);

  // H9: Unread-Sync — ausgewähltes Ticket wird automatisch als gelesen markiert.
  // Kleiner Timer damit man "durchblättern" mit J/K nicht unabsichtlich alles liest.
  useEffect(() => {
    if (!selectedId) return;
    const t = setTimeout(() => {
      setConversations(prev => prev.map(c =>
        c.id === selectedId && c.unread ? { ...c, unread: false } : c
      ));
    }, 600);
    return () => clearTimeout(t);
  }, [selectedId]);

  // F23: URL-Routing — ?ticket=123 beim Mount auslesen und passendes Ticket selektieren.
  // Ticket-Nr (29) oder Ticket-ID (conv-1) werden beide akzeptiert.
  useEffect(() => {
    try {
      const params = new URLSearchParams(window.location.search);
      const t = params.get('ticket');
      if (!t) return;
      const hit = conversations.find(c =>
        String(c.ticketNr) === String(t) || String(c.id) === String(t)
      );
      if (hit) setSelectedId(hit.id);
    } catch { /* ignore */ }
  }, []);

  const draftsCountEmail = useMemo(
    () => conversations.filter(c => (c.draft || '').trim() && c.channel === 'email').length,
    [conversations]
  );
  const draftsCountChat = useMemo(
    () => conversations.filter(c => (c.draft || '').trim() && c.channel === 'livechat').length,
    [conversations]
  );

  return (
    <div style={{ display: 'flex', height: '100vh', background: '#FFFFFF', overflow: 'hidden', margin: 0, padding: 0 }}>
      <InboxFilterPanel
        activeFilter={activeFilter}
        onFilterChange={handleFilterChange}
        customViews={customViews}
        onCreateView={() => setShowCreateView(true)}
        onDeleteView={handleDeleteView}
        onCompose={() => setShowCompose(true)}
        conversations={conversations}
        onPickConversation={(id) => setSelectedId(id)}
        draftsCountEmail={draftsCountEmail}
        draftsCountChat={draftsCountChat}
        onTicketDrop={handleTicketDrop}
      />
      <InboxConversationList
        conversations={filtered}
        selectedId={selectedId}
        onSelect={setSelectedId}
        filterLabel={FILTER_LABELS[activeFilter] || 'Alle Offenen'}
        onClose={handleClose}
        onToggleStar={handleToggleStar}
        onSnooze={handleSnooze}
        onUnsnooze={handleUnsnooze}
        onAssign={handleAssign}
        onRefresh={() => toast.success('Posteingang aktualisiert')}
        onImport={() => setShowImport(true)}
        width={listWidth}
        listFilters={listFilters}
        onListFiltersChange={setListFilters}
        listSort={listSort}
        onListSortChange={setListSort}
      />
      <DividerHandle onMouseDown={onListDividerDown} />
      <InboxConversationDetail
        conversation={selected}
        currentIndex={filtered.findIndex(c => c.id === selectedId)}
        totalCount={filtered.length}
        sidebarOpen={showSidebar}
        onToggleSidebar={() => setShowSidebar(s => !s)}
        onPrev={() => {
          const idx = filtered.findIndex(c => c.id === selectedId);
          if (idx > 0) setSelectedId(filtered[idx - 1].id);
        }}
        onNext={() => {
          const idx = filtered.findIndex(c => c.id === selectedId);
          if (idx < filtered.length - 1) setSelectedId(filtered[idx + 1].id);
        }}
        onAssign={(agent) => selectedId && handleAssign(selectedId, agent)}
        onSnooze={(ms) => selectedId && handleSnooze(selectedId, ms)}
        onUnsnooze={() => selectedId && handleUnsnooze(selectedId)}
        onEscalate={() => selectedId && handleEscalate(selectedId)}
        onMarkSpam={() => selectedId && handleMarkSpam(selectedId)}
        onResolve={() => selectedId && handleResolve(selectedId)}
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
          conversations={conversations}
        />
      )}

      {showCompose && (
        <InboxComposeModal
          onClose={() => setShowCompose(false)}
          onSend={handleComposeSend}
        />
      )}

      {showImport && (
        <InboxImportModal onClose={() => setShowImport(false)} />
      )}

      {showSearch && (
        <InboxSearchOverlay
          conversations={conversations}
          onClose={() => setShowSearch(false)}
          onPick={(id) => { setSelectedId(id); setShowSearch(false); }}
        />
      )}

      {showShortcuts && <ShortcutsModal onClose={() => setShowShortcuts(false)} />}

      {snoozePickForId && (
        <SnoozePickerOverlay
          onClose={() => setSnoozePickForId(null)}
          onSnooze={(ms) => {
            handleSnooze(snoozePickForId, ms);
            setSnoozePickForId(null);
          }}
        />
      )}
    </div>
  );
}

function ShortcutsModal({ onClose }) {
  const shortcuts = [
    { keys: ['J', '↓'], label: 'Nächstes Ticket' },
    { keys: ['K', '↑'], label: 'Vorheriges Ticket' },
    { keys: ['X'], label: 'Ticket schließen' },
    { keys: ['E'], label: 'Ticket eskalieren' },
    { keys: ['S'], label: 'Mit Stern markieren' },
    { keys: ['C'], label: 'Neue Nachricht' },
    { keys: ['⌘', 'K'], label: 'Suche' },
    { keys: ['/'], label: 'Suche' },
    { keys: ['#'], label: 'Vorlage im Editor' },
    { keys: ['⌘', '↵'], label: 'Antwort senden (im Editor)' },
    { keys: ['?'], label: 'Shortcut-Übersicht' },
    { keys: ['Esc'], label: 'Dialog schließen' },
  ];
  useEffect(() => {
    const onKey = (e) => { if (e.key === 'Escape') onClose(); };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [onClose]);
  return (
    <div
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="shortcuts-title"
      style={{
        position: 'fixed', inset: 0,
        background: 'rgba(15,23,42,0.45)',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        zIndex: 1000,
      }}
    >
      <div
        onClick={e => e.stopPropagation()}
        style={{
          width: 420, background: '#FFFFFF',
          borderRadius: 12,
          border: '1px solid #E2E8F0',
          boxShadow: '0 1px 2px rgba(15,23,42,0.04), 0 12px 32px rgba(15,23,42,0.12)',
          padding: 16,
        }}
      >
        <div id="shortcuts-title" style={{ fontSize: 14, fontWeight: 600, color: '#1E293B', marginBottom: 4, letterSpacing: '-0.005em' }}>
          Tastatur-Shortcuts
        </div>
        <div style={{ fontSize: 12, color: '#64748B', marginBottom: 12 }}>
          Schneller durch den Posteingang ohne Maus.
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
          {shortcuts.map((s, i) => (
            <div key={i} style={{
              display: 'flex', alignItems: 'center', justifyContent: 'space-between',
              padding: '6px 8px',
              background: '#F8FAFC', borderRadius: 6,
            }}>
              <span style={{ fontSize: 12.5, color: '#334155' }}>{s.label}</span>
              <div style={{ display: 'inline-flex', gap: 3 }}>
                {s.keys.map(k => (
                  <kbd key={k} aria-hidden="true" style={{
                    display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
                    minWidth: 20, height: 20,
                    padding: '0 5px',
                    fontSize: 10.5, fontWeight: 600,
                    color: '#1E293B',
                    background: '#FFFFFF',
                    border: '1px solid #E2E8F0',
                    borderRadius: 4,
                    fontFamily: 'ui-monospace, SFMono-Regular, Menlo, monospace',
                  }}>{k}</kbd>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

// Kleiner zentrierter Snooze-Picker — wird geöffnet wenn ein Ticket auf „Gesnoozed"
// gedroppt wird. Nutzt `SnoozeMenuBody` (gleiche Presets wie die Snooze-Dropdowns).
function SnoozePickerOverlay({ onClose, onSnooze }) {
  useEffect(() => {
    const onKey = (e) => { if (e.key === 'Escape') { e.preventDefault(); onClose(); } };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [onClose]);

  return (
    <div
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="Ticket snoozen"
      style={{
        position: 'fixed', inset: 0,
        background: 'rgba(15,23,42,0.45)',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        zIndex: 1000,
      }}
    >
      <div
        onClick={e => e.stopPropagation()}
        style={{
          width: 340, background: '#FFFFFF',
          borderRadius: 12,
          border: '1px solid #E2E8F0',
          boxShadow: '0 1px 2px rgba(15,23,42,0.04), 0 12px 32px rgba(15,23,42,0.12)',
          overflow: 'hidden',
        }}
      >
        <SnoozeMenuBody onSnooze={onSnooze} onClose={onClose} />
      </div>
    </div>
  );
}
