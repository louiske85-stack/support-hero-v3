import React, { useEffect, useState, useMemo, useRef } from 'react';
import {
  Plus, Search, Mail, User, Clock, CheckCircle, Ban, MessageCircle,
  AlertTriangle, HelpCircle, Eye, X, ChevronRight, FileEdit, Moon,
} from 'lucide-react';
import InfoTooltip from './InfoTooltip';

const SECTION_COLLAPSE_KEY = 'sh:inbox:filter-sections-collapsed';

function loadCollapsed() {
  try { const raw = localStorage.getItem(SECTION_COLLAPSE_KEY); if (raw) return JSON.parse(raw) || {}; } catch { /* ignore */ }
  return {};
}
function saveCollapsed(v) { try { localStorage.setItem(SECTION_COLLAPSE_KEY, JSON.stringify(v)); } catch { /* ignore */ } }

function HeaderIconBtn({ icon: Icon, title, onClick, size = 14, variant = 'ghost' }) {
  const [hov, setHov] = useState(false);
  const isAccent = variant === 'violet';
  return (
    <button
      title={title}
      aria-label={title}
      onClick={onClick}
      onMouseEnter={() => setHov(true)}
      onMouseLeave={() => setHov(false)}
      style={{
        width: isAccent ? 26 : 24, height: isAccent ? 26 : 24, borderRadius: 6, padding: 0, cursor: 'pointer',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        border: 'none',
        background: isAccent ? (hov ? '#4F46E5' : '#6366F1') : (hov ? '#F1F5F9' : 'transparent'),
        transition: 'background 100ms',
        flexShrink: 0,
      }}
    >
      <Icon size={size} color={isAccent ? '#FFFFFF' : '#94A3B8'} strokeWidth={isAccent ? 2.5 : 1.8} />
    </button>
  );
}

// Items ohne dropAction sind reine Filter-Views und akzeptieren keine Drops.
// „Gesnoozed" zeigt explizit die aktuell gesnoozten Tickets (werden im Normal-View
// versteckt). Drop auf „Gesnoozed" öffnet das Snooze-Menu → User wählt die Zeit.
const TOP_ITEMS = [
  { id: 'all-open',      label: 'Alle Offenen',      icon: Mail,       filter: { status: 'open' },                         dropAction: { type: 'reopen' } },
  { id: 'mine-open',     label: 'Meine Offenen',     icon: User,       filter: { status: 'open', assignedTo: 'me' },       dropAction: { type: 'assign-me' } },
  { id: 'mine-created',  label: 'Meine Erstellten',  icon: User,       filter: { status: 'open', createdBy: 'me' },        tooltip: 'Tickets, die du selbst manuell für einen Kunden erstellt hast.' },
  { id: 'unassigned',    label: 'Nicht zugewiesen',  icon: Clock,      filter: { status: 'open', assignedTo: null },       dropAction: { type: 'unassign' } },
  { id: 'drafts',        label: 'Entwürfe',          icon: FileEdit,   filter: { hasDraft: true, channel: 'email' },       tooltip: 'Nicht gesendete Antworten.' },
  { id: 'snoozed',       label: 'Gesnoozed',         icon: Moon,       filter: { snoozed: true },                          dropAction: { type: 'snooze-menu' }, tooltip: 'Tickets die bis zu einem Zeitpunkt ausgeblendet sind — Drop hier öffnet das Snooze-Menü.' },
  { id: 'resolved',      label: 'Gelöst',            icon: CheckCircle, filter: { status: 'closed' },                       dropAction: { type: 'close' } },
  { id: 'spam',          label: 'Spam',              icon: Ban,        filter: { status: 'spam' },                         dropAction: { type: 'mark-spam' } },
];

const LIVE_CHAT_ITEMS = [
  { id: 'chat-open',        label: 'Alle Offenen',     icon: MessageCircle, filter: { channel: 'livechat', status: 'open' },                   dropAction: { type: 'reopen',    requireChannel: 'livechat' } },
  { id: 'chat-mine',        label: 'Meine Offenen',    icon: User,          filter: { channel: 'livechat', status: 'open', assignedTo: 'me' }, dropAction: { type: 'assign-me', requireChannel: 'livechat' } },
  { id: 'chat-unassigned',  label: 'Nicht zugewiesen', icon: Clock,         filter: { channel: 'livechat', status: 'open', assignedTo: null }, dropAction: { type: 'unassign',  requireChannel: 'livechat' } },
  { id: 'chat-drafts',      label: 'Entwürfe',         icon: FileEdit,      filter: { channel: 'livechat', hasDraft: true },                  tooltip: 'Nicht gesendete Chat-Antworten.' },
  { id: 'chat-snoozed',     label: 'Gesnoozed',        icon: Moon,          filter: { channel: 'livechat', snoozed: true },                    dropAction: { type: 'snooze-menu', requireChannel: 'livechat' }, tooltip: 'Gesnoozte Chats — Drop öffnet das Snooze-Menü.' },
  { id: 'chat-resolved',    label: 'Gelöst',           icon: CheckCircle,   filter: { channel: 'livechat', status: 'closed' },                 dropAction: { type: 'close',     requireChannel: 'livechat' } },
];

const AI_ITEMS = [
  { id: 'ai-escalated',    label: 'Eskaliert',    icon: AlertTriangle, filter: { aiStatus: 'escalated' },    tooltip: 'Anfragen, bei denen die KI nicht weiterhelfen konnte.', dropAction: { type: 'escalate' } },
  { id: 'ai-optimization', label: 'Optimierung',  icon: HelpCircle, badge: 'HOLD', filter: { aiStatus: 'optimization' }, tooltip: 'Der KI fehlt eine Information. Sobald du die Info im Optimierungs-Bereich hinterlegst, wird das Ticket automatisch gelöst.' },
];

// Berechnet counts dynamisch aus conversations.
// Snooze-Verhalten: Der Snooze-Filter (filter.snoozed === true) zeigt NUR gesnoozte
// Tickets. Alle anderen Filter verstecken sie wie bisher.
function countFor(conversations, filter) {
  const now = Date.now();
  return conversations.filter(c => {
    const isSnoozed = c.snoozedUntil && c.snoozedUntil > now;
    if (filter.snoozed) {
      if (!isSnoozed) return false;
    } else {
      if (isSnoozed) return false;
    }
    if (filter.channel && c.channel !== filter.channel) return false;
    if (filter.status && c.status !== filter.status) return false;
    if (filter.assignedTo === 'me' && c.assignedTo !== 'me') return false;
    if (filter.assignedTo === null && (c.assignedTo !== null && c.assignedTo !== undefined)) return false;
    if (filter.hasDraft && !(c.draft || '').trim()) return false;
    if (filter.aiStatus && c.aiStatus !== filter.aiStatus) return false;
    if (filter.createdBy === 'me' && c.createdBy !== 'me') return false;
    return true;
  }).length;
}

function FilterItem({
  icon: Icon, label, count, badge, active, onClick, tooltip,
  dropAction, isDragActive, draggingChannel, onTicketDrop,
}) {
  const [over, setOver] = useState(false);

  const channelOk = !dropAction?.requireChannel || dropAction.requireChannel === draggingChannel;
  const canAccept = !!dropAction && channelOk;
  const showDropHint = isDragActive && !!dropAction;

  const handleDragEnter = (e) => {
    if (!isDragActive || !canAccept) return;
    e.preventDefault();
    setOver(true);
  };
  const handleDragOver = (e) => {
    if (!isDragActive) return;
    if (canAccept) { e.preventDefault(); e.dataTransfer.dropEffect = 'move'; }
    else if (dropAction) { e.dataTransfer.dropEffect = 'none'; }
  };
  const handleDragLeave = (e) => {
    if (e.currentTarget.contains(e.relatedTarget)) return;
    setOver(false);
  };
  const handleDrop = (e) => {
    if (!canAccept) return;
    e.preventDefault();
    setOver(false);
    const ticketId = e.dataTransfer.getData('application/x-ticket-id');
    if (ticketId && onTicketDrop) onTicketDrop(ticketId, dropAction);
  };

  const bg = over ? '#EEF2FF'
    : (showDropHint && canAccept ? 'rgba(99,102,241,0.05)'
    : active ? '#F1F5F9'
    : 'transparent');
  const shadow = over
    ? 'inset 2px 0 0 #6366F1'
    : (showDropHint && canAccept ? 'inset 1px 0 0 rgba(99,102,241,0.35)' : 'none');
  const opacity = showDropHint && !canAccept ? 0.35 : 1;

  return (
    <button
      onClick={onClick}
      onDragEnter={handleDragEnter}
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
      aria-current={active ? 'page' : undefined}
      style={{
        display: 'flex', alignItems: 'center', width: '100%',
        padding: '0 12px', height: 32, gap: 8,
        background: bg, boxShadow: shadow, opacity,
        border: 'none', cursor: 'pointer', borderRadius: 6,
        transition: 'background 120ms, box-shadow 120ms, opacity 120ms',
      }}
      onMouseEnter={e => { if (!active && !showDropHint) e.currentTarget.style.background = 'rgb(248,250,252)'; }}
      onMouseLeave={e => {
        if (showDropHint) return;
        if (!active) e.currentTarget.style.background = 'transparent';
      }}
    >
      <Icon size={16} strokeWidth={1.5} style={{ flexShrink: 0, color: (active || over) ? '#6366F1' : '#94A3B8' }} />
      <span style={{
        fontSize: 13, fontWeight: (active || over) ? 500 : 400,
        color: over ? '#4338CA' : (active ? '#1E293B' : 'rgb(51,65,85)'),
        flex: 1, textAlign: 'left', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis',
        display: 'flex', alignItems: 'center', gap: 4,
      }}>
        {label}
        {tooltip && <InfoTooltip text={tooltip} />}
      </span>
      {badge && (
        <span aria-hidden="true" style={{
          fontSize: 10, fontWeight: 600, color: '#92400E', background: '#FEF3C7',
          padding: '2px 6px', borderRadius: 4, lineHeight: '14px', flexShrink: 0,
          letterSpacing: '0.04em', textTransform: 'uppercase',
        }}>
          {badge}
        </span>
      )}
      {count != null && count > 0 && (
        <span style={{ fontSize: 11, color: 'rgb(148,163,184)', fontWeight: 400, flexShrink: 0, fontVariantNumeric: 'tabular-nums' }}>{count}</span>
      )}
    </button>
  );
}

function SectionHeader({ label, open, onToggle, rightAction }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', padding: '4px 12px', marginTop: 12 }}>
      <button
        onClick={onToggle}
        aria-expanded={open}
        style={{
          display: 'flex', alignItems: 'center', gap: 4,
          background: 'none', border: 'none', cursor: 'pointer', padding: 0,
        }}
      >
        <ChevronRight
          size={14} color="rgb(148,163,184)" strokeWidth={2}
          style={{ transform: open ? 'rotate(90deg)' : 'rotate(0deg)', transition: 'transform 150ms' }}
        />
        <span style={{
          fontSize: 11, fontWeight: 600, color: 'rgb(148,163,184)',
          textTransform: 'uppercase', letterSpacing: '0.05em',
        }}>
          {label}
        </span>
      </button>
      <div style={{ flex: 1 }} />
      {rightAction}
    </div>
  );
}

export default function InboxFilterPanel({
  activeFilter, onFilterChange,
  customViews = [], onCreateView, onDeleteView, onCompose,
  conversations = [], onPickConversation,
  draftsCountEmail = 0,
  draftsCountChat = 0,
  onTicketDrop,
}) {
  const [searchOpen, setSearchOpen] = useState(false);
  const [collapsed, setCollapsed] = useState(() => loadCollapsed());
  useEffect(() => { saveCollapsed(collapsed); }, [collapsed]);
  const toggle = key => setCollapsed(p => ({ ...p, [key]: !p[key] }));

  // counts dynamisch aus conversations (Fix H1, B21).
  const counts = useMemo(() => {
    const map = {};
    for (const item of TOP_ITEMS) map[item.id] = countFor(conversations, item.filter);
    for (const item of LIVE_CHAT_ITEMS) map[item.id] = countFor(conversations, item.filter);
    for (const item of AI_ITEMS) map[item.id] = countFor(conversations, item.filter);
    // Drafts bekommen die vorgeberechneten globalen Counts.
    if (draftsCountEmail) map['drafts'] = draftsCountEmail;
    if (draftsCountChat) map['chat-drafts'] = draftsCountChat;
    return map;
  }, [conversations, draftsCountEmail, draftsCountChat]);

  const [dragging, setDragging] = useState(null);
  useEffect(() => {
    const onStart = (e) => setDragging(e.detail || { channel: 'email' });
    const onEnd = () => setDragging(null);
    window.addEventListener('inbox:ticket-drag-start', onStart);
    window.addEventListener('inbox:ticket-drag-end', onEnd);
    return () => {
      window.removeEventListener('inbox:ticket-drag-start', onStart);
      window.removeEventListener('inbox:ticket-drag-end', onEnd);
    };
  }, []);

  const dropProps = {
    isDragActive: !!dragging,
    draggingChannel: dragging?.channel,
    onTicketDrop,
  };

  return (
    <div style={{
      width: 236, flexShrink: 0, background: '#FFFFFF',
      borderRight: '1px solid rgba(226,232,240,0.6)',
      display: 'flex', flexDirection: 'column', height: '100%',
      overflow: 'hidden', padding: 0,
    }} aria-label="Posteingang-Navigation">
      <div style={{ height: 52, flexShrink: 0, display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0 14px', boxSizing: 'border-box', borderBottom: '1px solid rgba(226,232,240,0.7)', position: 'relative', zIndex: 5 }}>
        <span style={{ fontSize: 14, fontWeight: 600, color: '#1E293B', letterSpacing: '-0.005em' }}>Posteingang</span>
        <div style={{ display: 'flex', gap: 2, position: 'relative' }}>
          <div style={{ position: 'relative' }}>
            <HeaderIconBtn
              icon={Search} title="Suchen (⌘K)" size={14} variant="ghost"
              onClick={() => setSearchOpen(v => !v)}
            />
            {searchOpen && (
              <SearchDropdown
                conversations={conversations}
                onPick={(id) => { onPickConversation?.(id); setSearchOpen(false); }}
                onClose={() => setSearchOpen(false)}
              />
            )}
          </div>
          <HeaderIconBtn icon={Plus} title="Neue Nachricht (C)" size={12} variant="violet" onClick={onCompose} />
        </div>
      </div>

      <div style={{ flex: 1, overflowY: 'auto', overflowX: 'hidden' }}>
        <SectionHeader label="E-Mails" open={!collapsed.posteingang} onToggle={() => toggle('posteingang')} />
        {!collapsed.posteingang && (
          <div style={{ padding: '2px 4px 0' }}>
            {TOP_ITEMS.map(item => (
              <FilterItem
                key={item.id} icon={item.icon} label={item.label} count={counts[item.id]}
                active={activeFilter === item.id}
                onClick={() => onFilterChange(item.id, item.filter)}
                tooltip={item.tooltip}
                dropAction={item.dropAction}
                {...dropProps}
              />
            ))}
          </div>
        )}

        <SectionHeader label="Live-Chats" open={!collapsed.live} onToggle={() => toggle('live')} />
        {!collapsed.live && (
          <div style={{ padding: '2px 4px 0' }}>
            {LIVE_CHAT_ITEMS.map(item => (
              <FilterItem
                key={item.id} icon={item.icon} label={item.label} count={counts[item.id]}
                active={activeFilter === item.id}
                onClick={() => onFilterChange(item.id, item.filter)}
                tooltip={item.tooltip}
                dropAction={item.dropAction}
                {...dropProps}
              />
            ))}
          </div>
        )}

        <SectionHeader label="KI-Autopilot" open={!collapsed.ai} onToggle={() => toggle('ai')} />
        {!collapsed.ai && (
          <div style={{ padding: '2px 4px 0' }}>
            {AI_ITEMS.map(item => (
              <FilterItem
                key={item.id} icon={item.icon} label={item.label} count={counts[item.id]}
                badge={item.badge}
                active={activeFilter === item.id}
                onClick={() => onFilterChange(item.id, item.filter)}
                tooltip={item.tooltip}
                dropAction={item.dropAction}
                {...dropProps}
              />
            ))}
          </div>
        )}

        <SectionHeader
          label="Ansichten"
          open={!collapsed.views}
          onToggle={() => toggle('views')}
          rightAction={
            <button
              onClick={e => { e.stopPropagation(); onCreateView?.(); }}
              aria-label="Neue Ansicht erstellen"
              style={{ background: 'none', border: 'none', cursor: 'pointer', padding: 0, display: 'flex' }}
            >
              <Plus size={12} color="#94A3B8" />
            </button>
          }
        />
        {!collapsed.views && (
          <div style={{ padding: '2px 4px 0' }}>
            {customViews.map(view => (
              <div key={view.id} className="relative group/view" style={{ display: 'flex', alignItems: 'center' }}>
                <FilterItem
                  icon={Eye} label={view.name}
                  active={activeFilter === `view-${view.id}`}
                  onClick={() => onFilterChange(`view-${view.id}`, view.filter)}
                />
                <button
                  onClick={() => {
                    // Fix: leichte Undo-Bestätigung via Toast wäre Parent-Aufgabe.
                    onDeleteView?.(view.id);
                  }}
                  aria-label={`Ansicht „${view.name}" löschen`}
                  className="opacity-0 group-hover/view:opacity-100"
                  style={{
                    position: 'absolute', right: 8,
                    background: 'none', border: 'none', cursor: 'pointer', padding: 2,
                    transition: 'opacity 150ms',
                  }}
                >
                  <X size={12} color="#94A3B8" />
                </button>
              </div>
            ))}
            {customViews.length === 0 && (
              <span style={{ fontSize: 12, color: 'rgb(148,163,184)', padding: '8px 12px', display: 'block' }}>
                Keine gespeicherten Ansichten
              </span>
            )}
          </div>
        )}

        <div style={{ height: 16 }} />
      </div>
    </div>
  );
}

/* ── SearchDropdown — Popover direkt unter der Lupe ── */
function SearchDropdown({ conversations, onPick, onClose }) {
  const [query, setQuery] = useState('');
  const [activeIdx, setActiveIdx] = useState(0);
  const ref = useRef(null);
  const inputRef = useRef(null);
  const listRef = useRef(null);

  useEffect(() => { inputRef.current?.focus(); }, []);

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return conversations.slice(0, 8);
    return conversations.filter(c => {
      const hay = [
        c.customerName, c.customerEmail, c.subject, c.preview,
        ...(c.messages || []).map(m => m.text),
      ].join(' ').toLowerCase();
      return hay.includes(q);
    }).slice(0, 20);
  }, [query, conversations]);

  useEffect(() => { setActiveIdx(0); }, [query]);

  useEffect(() => {
    const onMouse = (e) => { if (ref.current && !ref.current.contains(e.target)) onClose(); };
    const onKey = (e) => {
      if (e.key === 'Escape') { e.preventDefault(); onClose(); }
      if (e.key === 'ArrowDown') { e.preventDefault(); setActiveIdx(i => Math.min(i + 1, Math.max(0, results.length - 1))); }
      if (e.key === 'ArrowUp')   { e.preventDefault(); setActiveIdx(i => Math.max(i - 1, 0)); }
      if (e.key === 'Enter') {
        e.preventDefault();
        const hit = results[activeIdx];
        if (hit) onPick(hit.id);
      }
    };
    document.addEventListener('mousedown', onMouse);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onMouse);
      document.removeEventListener('keydown', onKey);
    };
  }, [onClose, onPick, results, activeIdx]);

  useEffect(() => {
    const el = listRef.current?.querySelector(`[data-idx="${activeIdx}"]`);
    if (el && el.scrollIntoView) el.scrollIntoView({ block: 'nearest' });
  }, [activeIdx]);

  return (
    <div
      ref={ref}
      role="dialog"
      aria-label="Tickets durchsuchen"
      style={{
        position: 'absolute', top: 'calc(100% + 6px)', right: -10,
        width: 380,
        background: '#FFFFFF',
        border: '1px solid rgba(226,232,240,0.9)',
        borderRadius: 10,
        boxShadow: '0 1px 2px rgba(15,23,42,0.04), 0 12px 32px rgba(15,23,42,0.12)',
        zIndex: 100,
        fontFamily: 'inherit',
        overflow: 'hidden',
      }}
    >
      <div style={{
        display: 'flex', alignItems: 'center', gap: 8,
        padding: '10px 12px', borderBottom: '1px solid #F1F5F9',
      }}>
        <Search size={14} color="#94A3B8" strokeWidth={1.8} />
        <input
          ref={inputRef}
          value={query}
          onChange={e => setQuery(e.target.value)}
          placeholder="Tickets durchsuchen …"
          aria-label="Tickets durchsuchen"
          style={{
            flex: 1, border: 'none', outline: 'none', background: 'transparent',
            fontSize: 13, color: '#0F172A', fontFamily: 'inherit',
          }}
        />
        <kbd aria-hidden="true" style={{
          fontSize: 10, fontWeight: 600, color: '#94A3B8',
          background: '#F1F5F9', border: '1px solid #E2E8F0',
          borderRadius: 4, padding: '1px 5px', fontFamily: 'ui-monospace, SFMono-Regular, Menlo, monospace',
        }}>Esc</kbd>
      </div>

      <div ref={listRef} style={{ maxHeight: 380, overflowY: 'auto', padding: 4 }}>
        {results.length === 0 ? (
          <div style={{ padding: '14px 12px', fontSize: 12, color: '#94A3B8', textAlign: 'center' }}>
            Keine Tickets gefunden
          </div>
        ) : (
          results.map((c, i) => {
            const active = i === activeIdx;
            return (
              <button
                key={c.id}
                data-idx={i}
                onClick={() => onPick(c.id)}
                onMouseEnter={() => setActiveIdx(i)}
                style={{
                  display: 'flex', alignItems: 'center', gap: 10,
                  width: '100%', padding: '8px 10px',
                  background: active ? '#F1F5F9' : 'transparent',
                  border: 'none', cursor: 'pointer',
                  textAlign: 'left', borderRadius: 6,
                  fontFamily: 'inherit',
                  transition: 'background 100ms',
                }}
              >
                <div aria-hidden="true" style={{
                  width: 26, height: 26, borderRadius: '50%',
                  background: '#F1F5F9', color: '#64748B',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  fontSize: 10.5, fontWeight: 600, flexShrink: 0,
                }}>
                  {(c.customerName || '?').split(' ').map(p => p[0]).join('').slice(0, 2).toUpperCase()}
                </div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{
                    fontSize: 12.5, fontWeight: 500, color: '#0F172A',
                    whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis',
                  }}>
                    {c.customerName}
                  </div>
                  <div style={{
                    fontSize: 11.5, color: '#64748B', marginTop: 1,
                    whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis',
                  }}>
                    {c.subject}
                  </div>
                </div>
                <span style={{ fontSize: 10.5, color: '#94A3B8', flexShrink: 0, fontVariantNumeric: 'tabular-nums' }}>
                  #{c.ticketNr || c.id}
                </span>
              </button>
            );
          })
        )}
      </div>

      {results.length > 0 && (
        <div style={{
          display: 'flex', alignItems: 'center', gap: 10,
          padding: '6px 12px', borderTop: '1px solid #F1F5F9',
          fontSize: 10.5, color: '#94A3B8', background: '#FAFBFC',
        }}>
          <span>↑↓ navigieren</span>
          <span>·</span>
          <span>↵ öffnen</span>
        </div>
      )}
    </div>
  );
}
