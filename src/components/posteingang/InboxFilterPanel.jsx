import React, { useState } from 'react';
import { Plus, Search, Mail, User, Clock, CheckCircle, Ban, MessageCircle, AlertTriangle, HelpCircle, Eye, X, ChevronRight } from 'lucide-react';
import InfoTooltip from './InfoTooltip';

function HeaderIconBtn({ icon: Icon, title, onClick, size = 14, variant = 'ghost' }) {
  const [hov, setHov] = useState(false);
  const isAccent = variant === 'violet';
  return (
    <button
      title={title}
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

const TOP_ITEMS = [
  { id: 'all-open', label: 'Alle Offenen', icon: Mail, count: 53, filter: { status: 'open' } },
  { id: 'mine-open', label: 'Meine Offenen', icon: User, count: 5, filter: { status: 'open', assignedTo: 'me' } },
  { id: 'mine-created', label: 'Meine Erstellten', icon: User, count: 33, filter: { status: 'open', createdBy: 'me' }, tooltip: 'Tickets, die du selbst manuell für einen Kunden erstellt hast – z.B. nach einem Anruf oder einer internen Anfrage.' },
  { id: 'unassigned', label: 'Nicht zugewiesen', icon: Clock, count: 24, filter: { status: 'open', assignedTo: null } },
  { id: 'resolved', label: 'Gelöst', icon: CheckCircle, filter: { status: 'closed' } },
  { id: 'spam', label: 'Spam', icon: Ban, filter: { status: 'spam' } },
];

const LIVE_CHAT_ITEMS = [
  { id: 'chat-open', label: 'Alle Offenen', icon: MessageCircle, filter: { channel: 'livechat', status: 'open' } },
  { id: 'chat-mine', label: 'Meine Offenen', icon: User, filter: { channel: 'livechat', status: 'open', assignedTo: 'me' } },
  { id: 'chat-unassigned', label: 'Nicht zugewiesen', icon: Clock, filter: { channel: 'livechat', status: 'open', assignedTo: null } },
  { id: 'chat-resolved', label: 'Gelöst', icon: CheckCircle, filter: { channel: 'livechat', status: 'closed' } },
];

const AI_ITEMS = [
  { id: 'ai-escalated', label: 'Eskaliert', icon: AlertTriangle, filter: { aiStatus: 'escalated' }, tooltip: 'Anfragen, bei denen die KI nicht weiterhelfen konnte und an einen Mitarbeiter weitergeleitet hat.' },
  { id: 'ai-optimization', label: 'Optimierung', icon: HelpCircle, badge: 'HOLD', filter: { aiStatus: 'optimization' }, tooltip: 'Der KI fehlt eine Information, um diese Anfrage zu beantworten. Sobald du die fehlende Antwort im AI-Agent-Optimierungsbereich hinterlegst, wird das Ticket automatisch gelöst – und die KI kann diese Frage ab sofort selbstständig beantworten.' },
];

function FilterItem({ icon: Icon, label, count, badge, active, onClick, tooltip }) {
  return (
    <button
      onClick={onClick}
      style={{
        display: 'flex', alignItems: 'center', width: '100%',
        padding: '0 12px', height: 32, gap: 8,
        background: active ? '#F1F5F9' : 'transparent',
        border: 'none', cursor: 'pointer', borderRadius: 6,
        transition: 'background 100ms',
      }}
      onMouseEnter={e => { if (!active) e.currentTarget.style.background = 'rgb(248,250,252)'; }}
      onMouseLeave={e => { if (!active) e.currentTarget.style.background = 'transparent'; }}
    >
      <Icon size={16} strokeWidth={1.5} style={{ flexShrink: 0, color: active ? '#64748B' : '#94A3B8' }} />
      <span style={{
        fontSize: 13, fontWeight: active ? 500 : 400,
        color: active ? '#1E293B' : 'rgb(51,65,85)',
        flex: 1, textAlign: 'left', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis',
        display: 'flex', alignItems: 'center', gap: 4,
      }}>
        {label}
        {tooltip && <InfoTooltip text={tooltip} />}
      </span>
      {badge && (
        <span style={{
          fontSize: 10, fontWeight: 600, color: '#D97706', background: '#FEF3C7',
          padding: '2px 6px', borderRadius: 4, lineHeight: '14px', flexShrink: 0,
        }}>
          {badge}
        </span>
      )}
      {count != null && count > 0 && (
        <span style={{ fontSize: 11, color: 'rgb(148,163,184)', fontWeight: 400, flexShrink: 0 }}>{count}</span>
      )}
    </button>
  );
}

function SectionHeader({ label, open, onToggle, rightAction }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', padding: '4px 12px', marginTop: 12 }}>
      <button
        onClick={onToggle}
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

export default function InboxFilterPanel({ activeFilter, onFilterChange, customViews = [], onCreateView, onDeleteView }) {
  const [collapsed, setCollapsed] = useState({});
  const toggle = key => setCollapsed(p => ({ ...p, [key]: !p[key] }));

  return (
    <div style={{
      width: 236, flexShrink: 0, background: '#FFFFFF',
      borderRight: '1px solid rgba(226,232,240,0.6)',
      display: 'flex', flexDirection: 'column', height: '100%',
      overflow: 'hidden', padding: 0,
    }}>
      {/* Header bar — 52px */}
      <div style={{ height: 52, flexShrink: 0, display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0 14px', boxSizing: 'border-box', borderBottom: '1px solid rgba(226,232,240,0.7)' }}>
        <span style={{ fontSize: 14, fontWeight: 600, color: '#1E293B' }}>Posteingang</span>
        <div style={{ display: 'flex', gap: 2 }}>
          <HeaderIconBtn icon={Search} title="Suchen" size={14} variant="ghost" />
          <HeaderIconBtn icon={Plus} title="Neu" size={12} variant="violet" onClick={onCreateView} />
        </div>
      </div>

      <div style={{ flex: 1, overflowY: 'auto', overflowX: 'hidden' }}>

        {/* POSTEINGANG section */}
        <SectionHeader label="E-Mails" open={!collapsed.posteingang} onToggle={() => toggle('posteingang')} />
        {!collapsed.posteingang && (
        <div style={{ padding: '2px 4px 0' }}>
          {TOP_ITEMS.map(item => (
            <FilterItem
              key={item.id} icon={item.icon} label={item.label} count={item.count}
              active={activeFilter === item.id}
              onClick={() => onFilterChange(item.id, item.filter)}
              tooltip={item.tooltip}
            />
          ))}
        </div>
        )}

        {/* LIVE-CHATS */}
        <SectionHeader label="Live-Chats" open={!collapsed.live} onToggle={() => toggle('live')} />
        {!collapsed.live && (
          <div style={{ padding: '2px 4px 0' }}>
            {LIVE_CHAT_ITEMS.map(item => (
              <FilterItem
                key={item.id} icon={item.icon} label={item.label} count={item.count}
                active={activeFilter === item.id}
                onClick={() => onFilterChange(item.id, item.filter)}
              />
            ))}
          </div>
        )}

        {/* KI-AUTOPILOT */}
        <SectionHeader label="KI-Autopilot" open={!collapsed.ai} onToggle={() => toggle('ai')} />
        {!collapsed.ai && (
          <div style={{ padding: '2px 4px 0' }}>
            {AI_ITEMS.map(item => (
              <FilterItem
                key={item.id} icon={item.icon} label={item.label} count={item.count}
                badge={item.badge}
                active={activeFilter === item.id}
                onClick={() => onFilterChange(item.id, item.filter)}
                tooltip={item.tooltip}
              />
            ))}
          </div>
        )}

        {/* ANSICHTEN */}
        <SectionHeader
          label="Ansichten"
          open={!collapsed.views}
          onToggle={() => toggle('views')}
          rightAction={
            <button
              onClick={e => { e.stopPropagation(); onCreateView?.(); }}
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
                  onClick={() => onDeleteView?.(view.id)}
                  className="opacity-0 group-hover/view:opacity-100"
                  style={{
                    position: 'absolute', right: 8,
                    background: 'none', border: 'none', cursor: 'pointer', padding: 2,
                    transition: 'opacity 150ms',
                  }}
                >
                  <X size={12} color="#6B7280" />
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