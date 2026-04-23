import React, { useState, useRef, useEffect } from 'react';
import { CheckCircle, Star, UserPlus, Check, Moon, X } from 'lucide-react';
import { formatTimestamp } from './inboxDemoData';
import SnoozeDropdown from './SnoozeDropdown';
import ActionTooltip from './ActionTooltip';

import { DEMO_AGENTS } from './teamMembers';

// Formatiert „Snooze bis" als kurzes Label: "heute 14:00", "morgen 09:00",
// "Fr 09:00" oder "14.04. 09:00".
function formatSnoozeUntil(ts) {
  if (!ts) return '';
  const target = new Date(ts);
  const now = new Date();
  const pad = n => String(n).padStart(2, '0');
  const time = `${pad(target.getHours())}:${pad(target.getMinutes())}`;
  const sameDay = target.toDateString() === now.toDateString();
  if (sameDay) return `heute ${time}`;
  const tomorrow = new Date(now); tomorrow.setDate(now.getDate() + 1);
  if (target.toDateString() === tomorrow.toDateString()) return `morgen ${time}`;
  const diffDays = Math.round((target - now) / 86400000);
  if (diffDays > 0 && diffDays < 7) {
    const wd = ['So', 'Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa'][target.getDay()];
    return `${wd} ${time}`;
  }
  return `${pad(target.getDate())}.${pad(target.getMonth() + 1)}. ${time}`;
}

// Farb-Hash für Avatar (deterministisch per Name → immer gleiche Farbe).
// Subtile, desaturierte Pastels passend zum Monochrom-Theme.
const AVATAR_PALETTE = [
  { bg: '#E0E7FF', color: '#4338CA' },
  { bg: '#FEF3C7', color: '#92400E' },
  { bg: '#DCFCE7', color: '#166534' },
  { bg: '#FCE7F3', color: '#9D174D' },
  { bg: '#F1F5F9', color: '#334155' },
  { bg: '#FFEDD5', color: '#9A3412' },
  { bg: '#E0F2FE', color: '#075985' },
];

function hashName(s) {
  let h = 0;
  for (let i = 0; i < s.length; i++) h = ((h << 5) - h) + s.charCodeAt(i);
  return Math.abs(h);
}
function deriveInitials(name) {
  if (!name) return '?';
  const parts = name.split(' ').filter(Boolean);
  if (parts.length === 1) return parts[0].charAt(0).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}
function getAvatar(name) {
  const letter = deriveInitials(name || '?');
  const p = AVATAR_PALETTE[hashName(name || '') % AVATAR_PALETTE.length];
  return { letter, bg: p.bg, color: p.color };
}

// Liefert Initials/Label für assignee — nutzt echte Daten (Fix B8).
function assigneeLabel(conv) {
  if (conv.assignee?.initials) return conv.assignee.initials;
  if (conv.assignee?.name) return deriveInitials(conv.assignee.name);
  if (conv.assignedTo) {
    const a = DEMO_AGENTS.find(x => x.id === conv.assignedTo);
    if (a) return a.initials;
  }
  return null;
}

export default function TicketCard({ conv, selected, onClick, onClose, onToggleStar, onSnooze, onUnsnooze, onAssign }) {
  const [hov, setHov] = useState(false);
  const [dragging, setDragging] = useState(false);
  const [assignOpen, setAssignOpen] = useState(false);
  const assignAnchor = useRef(null);
  const isUnread = conv.unread;
  const avatar = getAvatar(conv.customerName);
  const assignLbl = assigneeLabel(conv);
  // Snooze-Status nur anzeigen wenn das Ticket wirklich noch gesnoozed ist
  // (wird beim Ablauf automatisch geräumt — siehe Posteingang-Cleanup-Interval).
  const snoozedUntil = conv.snoozedUntil && conv.snoozedUntil > Date.now() ? conv.snoozedUntil : null;

  const bg = selected ? '#F8F8FF' : '#FFFFFF';
  const shadow = selected
    ? '0 0 0 1px rgba(99,102,241,0.2), 0 2px 8px rgba(99,102,241,0.08)'
    : hov
      ? '0 0 0 1px rgba(226,232,240,0.6), 0 2px 6px rgba(0,0,0,0.04)'
      : '0 0 0 1px rgba(226,232,240,0.4), 0 1px 2px rgba(0,0,0,0.02)';

  const borderStyle = selected ? '1px solid rgba(99,102,241,0.2)' : '1px solid transparent';

  const handleDragStart = (e) => {
    if (e.target && e.target.closest && e.target.closest('[data-no-drag]')) {
      e.preventDefault();
      return;
    }
    e.dataTransfer.setData('application/x-ticket-id', String(conv.id));
    e.dataTransfer.setData('application/x-ticket-channel', conv.channel || 'email');
    e.dataTransfer.effectAllowed = 'move';

    const ghost = document.createElement('div');
    ghost.textContent = `#${conv.ticketNr || conv.id} · ${conv.customerName}`;
    Object.assign(ghost.style, {
      position: 'fixed', top: '-9999px', left: '-9999px',
      background: '#6366F1', color: '#FFFFFF',
      padding: '6px 10px', borderRadius: '6px',
      fontSize: '12px', fontWeight: '500',
      fontFamily: 'inherit',
      letterSpacing: '-0.01em',
      boxShadow: '0 8px 20px rgba(99,102,241,0.35)',
      whiteSpace: 'nowrap',
      pointerEvents: 'none',
      zIndex: '9999',
    });
    document.body.appendChild(ghost);
    try {
      e.dataTransfer.setDragImage(ghost, 16, 16);
    } catch { /* Safari fallback */ }
    setTimeout(() => { if (ghost.parentNode) ghost.parentNode.removeChild(ghost); }, 0);

    setDragging(true);
    window.dispatchEvent(new CustomEvent('inbox:ticket-drag-start', {
      detail: { id: conv.id, channel: conv.channel || 'email' },
    }));
  };

  const handleDragEnd = () => {
    setDragging(false);
    window.dispatchEvent(new CustomEvent('inbox:ticket-drag-end'));
  };

  return (
    <div
      role="button"
      tabIndex={0}
      aria-label={`Ticket ${conv.ticketNr || conv.id} · ${conv.customerName} · ${conv.subject}`}
      onClick={onClick}
      onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onClick?.(); } }}
      onMouseEnter={() => setHov(true)}
      onMouseLeave={() => setHov(false)}
      draggable
      onDragStart={handleDragStart}
      onDragEnd={handleDragEnd}
      style={{
        display: 'flex', width: '100%', textAlign: 'left', cursor: dragging ? 'grabbing' : 'pointer',
        padding: '8px 10px', borderRadius: 8,
        background: bg, border: borderStyle,
        borderLeft: selected ? '1px solid rgba(99,102,241,0.2)' : '1px solid transparent',
        boxShadow: shadow,
        transition: 'background 100ms, box-shadow 150ms, opacity 120ms',
        boxSizing: 'border-box',
        gap: 8, alignItems: 'flex-start',
        opacity: dragging ? 0.5 : 1,
      }}
    >
      {/* Avatar */}
      <div aria-hidden="true" style={{
        width: 28, height: 28, borderRadius: '50%', flexShrink: 0,
        background: avatar.bg, color: avatar.color,
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        fontSize: 11, fontWeight: 600, lineHeight: 1, userSelect: 'none',
        marginTop: 1,
        position: 'relative',
      }}>
        {avatar.letter}
        {/* Ungelesen-Dot oben rechts am Avatar (Fix F5) */}
        {isUnread && (
          <span style={{
            position: 'absolute', top: -1, right: -1,
            width: 8, height: 8, borderRadius: '50%',
            background: '#6366F1',
            border: '1.5px solid #FFFFFF',
          }} />
        )}
      </div>

      {/* Content */}
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ display: 'flex', alignItems: 'center', marginBottom: 2 }}>
          <span style={{
            fontSize: 12, fontWeight: isUnread ? 600 : 500, color: '#0F172A',
            letterSpacing: '-0.01em',
            flex: 1, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap',
          }}>
            {conv.customerName}
          </span>
          <span style={{ fontSize: 10, color: '#94A3B8', flexShrink: 0, marginLeft: 8, fontVariantNumeric: 'tabular-nums' }}>
            {formatTimestamp(conv.timestamp)}
          </span>
        </div>

        <div style={{
          fontSize: 11.5, fontWeight: isUnread ? 500 : 400, color: isUnread ? '#1E293B' : '#334155',
          lineHeight: '16px',
          overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap',
          marginBottom: 1,
        }}>
          {conv.subject}
        </div>

        {/* Snooze-Chip — nur wenn aktuell gesnoozed. Zeigt auf einen Blick wann das
            Ticket wieder aktiv wird. Klick auf den Chip oder das X weckt das Ticket
            sofort auf. Drag-sicher per data-no-drag + stopPropagation. */}
        {snoozedUntil && (
          <div
            data-no-drag
            onClick={(e) => e.stopPropagation()}
            onMouseDown={(e) => e.stopPropagation()}
            style={{ display: 'flex', alignItems: 'center', gap: 4, marginBottom: 3, marginTop: 2 }}
          >
            <SnoozeChip until={snoozedUntil} onUnsnooze={() => onUnsnooze?.(conv.id)} />
          </div>
        )}

        <div style={{
          fontSize: 11, color: '#94A3B8', lineHeight: '15px',
          overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap',
          marginBottom: 4,
        }}>
          {conv.preview || '(kein Inhalt)'}
        </div>

        {/* Tags-Preview (erste 2) */}
        {conv.tags && conv.tags.length > 0 && (
          <div style={{ display: 'flex', gap: 4, marginBottom: 4, flexWrap: 'wrap' }}>
            {conv.tags.slice(0, 2).map(tag => (
              <span key={tag} style={{
                fontSize: 9.5, fontWeight: 500, color: '#64748B',
                background: '#F1F5F9', padding: '1px 6px', borderRadius: 3,
                letterSpacing: '0.02em',
              }}>
                {tag}
              </span>
            ))}
            {conv.tags.length > 2 && (
              <span style={{ fontSize: 9.5, color: '#94A3B8', alignSelf: 'center' }}>+{conv.tags.length - 2}</span>
            )}
          </div>
        )}

        <div style={{ display: 'flex', alignItems: 'center' }}>
          <span style={{ fontSize: 10, color: '#CBD5E1', marginRight: 8, fontVariantNumeric: 'tabular-nums' }}>
            #{conv.ticketNr || conv.id}
          </span>

          <div style={{ flex: 1 }} />

          <div
            data-no-drag
            style={{
              display: 'flex', gap: 4, alignItems: 'center',
              opacity: (hov || selected || assignOpen) ? 1 : 0,
              transition: 'opacity 150ms',
              pointerEvents: (hov || selected || assignOpen) ? 'auto' : 'none',
            }}
            onClick={e => e.stopPropagation()}
            onMouseDown={e => e.stopPropagation()}
          >
            <div ref={assignAnchor} style={{ position: 'relative' }}>
              <ActionTooltip text={assignLbl ? (conv.assignee?.name || 'Zugewiesen') : 'Zuweisen'}>
                <AssignButton
                  label={assignLbl}
                  active={assignOpen}
                  onClick={() => setAssignOpen(o => !o)}
                />
              </ActionTooltip>
              {assignOpen && (
                <AssignMenu
                  anchorRef={assignAnchor}
                  currentAssigneeId={conv.assignedTo}
                  onPick={(agent) => { onAssign?.(conv.id, agent); setAssignOpen(false); }}
                  onClose={() => setAssignOpen(false)}
                />
              )}
            </div>
            <div style={{ display: 'flex', gap: 2, alignItems: 'center' }}>
              <ActionTooltip text="Als gelöst markieren">
                <CloseButton onClick={() => onClose?.(conv.id)} />
              </ActionTooltip>
              <ActionTooltip text={conv.starred ? 'Markierung entfernen' : 'Markieren'}>
                <StarButton active={!!conv.starred} onClick={() => onToggleStar?.(conv.id)} />
              </ActionTooltip>
              <ActionTooltip text="Snooze">
                <SnoozeDropdown
                  onSnooze={(ms) => onSnooze?.(conv.id, ms)}
                  onUnsnooze={() => onUnsnooze?.(conv.id)}
                  currentSnoozedUntil={conv.snoozedUntil}
                />
              </ActionTooltip>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

// Snooze-Chip mit integriertem „Aufwecken"-X.
// Zwei Interaktions-Pfade: Klick auf den Chip (ganzer Body) = aufwecken; das X ist
// nur der visuelle Hinweis. So ist die Aktion auch ohne Präzision erreichbar.
function SnoozeChip({ until, onUnsnooze }) {
  const [hov, setHov] = useState(false);
  const label = formatSnoozeUntil(until);
  return (
    <button
      type="button"
      onClick={(e) => { e.stopPropagation(); onUnsnooze?.(); }}
      onMouseEnter={() => setHov(true)}
      onMouseLeave={() => setHov(false)}
      aria-label={`Snooze bis ${label} — jetzt aufwecken`}
      title={`Snooze bis ${label} · klicken zum Aufwecken`}
      style={{
        display: 'inline-flex', alignItems: 'center', gap: 4,
        fontSize: 10, fontWeight: 500,
        color: hov ? '#7C2D12' : '#9A3412',
        background: hov ? '#FFEDD5' : '#FFF7ED',
        border: `1px solid ${hov ? '#FDBA74' : '#FED7AA'}`,
        padding: '1px 5px 1px 6px', borderRadius: 3,
        lineHeight: 1.3, cursor: 'pointer',
        fontFamily: 'inherit',
        transition: 'background 120ms, border-color 120ms, color 120ms',
      }}
    >
      <Moon size={9} strokeWidth={2} />
      bis {label}
      <X size={9} strokeWidth={2.2} style={{ marginLeft: 1, opacity: hov ? 1 : 0.6, transition: 'opacity 120ms' }} />
    </button>
  );
}

function CloseButton({ onClick }) {
  const [hov, setHov] = useState(false);
  return (
    <button
      onClick={(e) => { e.stopPropagation(); onClick?.(); }}
      onMouseEnter={() => setHov(true)}
      onMouseLeave={() => setHov(false)}
      aria-label="Als gelöst markieren"
      style={{
        width: 22, height: 22, borderRadius: 5, padding: 0, cursor: 'pointer',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        background: hov ? '#F0FDF4' : 'transparent',
        border: 'none',
        transition: 'background 100ms',
        flexShrink: 0,
      }}
    >
      <CheckCircle size={14} color="#16A34A" strokeWidth={1.5} />
    </button>
  );
}

function StarButton({ active, onClick }) {
  const [hov, setHov] = useState(false);
  return (
    <button
      onClick={(e) => { e.stopPropagation(); onClick?.(); }}
      onMouseEnter={() => setHov(true)}
      onMouseLeave={() => setHov(false)}
      aria-label={active ? 'Markierung entfernen' : 'Mit Stern markieren'}
      aria-pressed={!!active}
      style={{
        width: 22, height: 22, borderRadius: 5, padding: 0, cursor: 'pointer',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        background: active ? '#FFFBEB' : hov ? '#FFFBEB' : 'transparent',
        border: 'none',
        transition: 'background 100ms',
        flexShrink: 0,
      }}
    >
      <Star
        size={14}
        strokeWidth={1.5}
        color={active ? '#F59E0B' : hov ? '#F59E0B' : '#CBD5E1'}
        fill={active ? '#F59E0B' : 'none'}
      />
    </button>
  );
}

function AssignButton({ label, active, onClick }) {
  const [hov, setHov] = useState(false);
  const assigned = !!label;
  return (
    <button
      onClick={(e) => { e.stopPropagation(); onClick?.(); }}
      onMouseEnter={() => setHov(true)}
      onMouseLeave={() => setHov(false)}
      aria-label={assigned ? `Zugewiesen (${label}) — ändern` : 'Zuweisen'}
      aria-haspopup="menu"
      aria-expanded={!!active}
      style={{
        width: 22, height: 22, borderRadius: '50%', padding: 0, cursor: 'pointer',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        border: assigned ? '1px solid rgba(99,102,241,0.2)' : '1.5px dashed #CBD5E1',
        background: assigned ? (hov || active ? '#E0E7FF' : '#EEF2FF') : (hov || active ? '#F1F5F9' : 'transparent'),
        transition: 'background 100ms',
        flexShrink: 0,
      }}
    >
      {assigned ? (
        <span style={{ fontSize: 9, fontWeight: 600, color: '#6366F1', lineHeight: 1, userSelect: 'none' }}>
          {label}
        </span>
      ) : (
        <UserPlus size={11} color="#94A3B8" strokeWidth={1.8} />
      )}
    </button>
  );
}

// Kleines Dropdown zum direktem Zuweisen aus dem TicketCard (Fix B7).
function AssignMenu({ anchorRef, currentAssigneeId, onPick, onClose }) {
  const ref = useRef(null);

  useEffect(() => {
    const onMouse = (e) => {
      if (ref.current && !ref.current.contains(e.target)
          && anchorRef?.current && !anchorRef.current.contains(e.target)) {
        onClose();
      }
    };
    const onKey = (e) => { if (e.key === 'Escape') onClose(); };
    document.addEventListener('mousedown', onMouse);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onMouse);
      document.removeEventListener('keydown', onKey);
    };
  }, [anchorRef, onClose]);

  return (
    <div
      ref={ref}
      role="menu"
      style={{
        position: 'absolute', top: 'calc(100% + 4px)', right: 0,
        minWidth: 200,
        background: '#FFFFFF',
        border: '1px solid #E2E8F0',
        borderRadius: 8,
        boxShadow: '0 1px 2px rgba(15,23,42,0.04), 0 12px 32px rgba(15,23,42,0.12)',
        padding: 4, zIndex: 40,
      }}
    >
      {DEMO_AGENTS.map(a => {
        const active = currentAssigneeId === a.id;
        return (
          <button
            key={a.id}
            role="menuitem"
            onClick={(e) => { e.stopPropagation(); onPick(a); }}
            style={{
              display: 'flex', alignItems: 'center', gap: 8,
              width: '100%', padding: '6px 8px',
              background: active ? '#F1F5F9' : 'transparent',
              border: 'none', borderRadius: 6,
              cursor: 'pointer', textAlign: 'left',
              transition: 'background 100ms',
              fontFamily: 'inherit',
            }}
            onMouseEnter={e => { if (!active) e.currentTarget.style.background = '#F8FAFC'; }}
            onMouseLeave={e => { if (!active) e.currentTarget.style.background = 'transparent'; }}
          >
            <span aria-hidden="true" style={{
              width: 22, height: 22, borderRadius: '50%',
              background: '#EEF2FF', color: '#6366F1',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontSize: 10, fontWeight: 600, flexShrink: 0,
            }}>{a.initials}</span>
            <span style={{ flex: 1, fontSize: 12.5, fontWeight: 500, color: '#1E293B' }}>{a.name}</span>
            {active && <Check size={13} color="#6366F1" strokeWidth={2.4} />}
          </button>
        );
      })}
      {currentAssigneeId && (
        <>
          <div style={{ height: 1, background: '#F1F5F9', margin: '4px 2px' }} />
          <button
            role="menuitem"
            onClick={(e) => { e.stopPropagation(); onPick(null); }}
            style={{
              width: '100%', padding: '6px 8px',
              background: 'transparent', border: 'none', borderRadius: 6,
              cursor: 'pointer', textAlign: 'left',
              fontSize: 12, fontWeight: 500, color: '#64748B',
              transition: 'background 100ms, color 100ms',
              fontFamily: 'inherit',
            }}
            onMouseEnter={e => { e.currentTarget.style.background = '#FEF2F2'; e.currentTarget.style.color = '#DC2626'; }}
            onMouseLeave={e => { e.currentTarget.style.background = 'transparent'; e.currentTarget.style.color = '#64748B'; }}
          >
            Zuweisung entfernen
          </button>
        </>
      )}
    </div>
  );
}
