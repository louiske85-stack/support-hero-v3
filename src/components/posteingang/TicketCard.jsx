import React, { useState } from 'react';
import { CheckCircle, Star, UserPlus } from 'lucide-react';
import { formatTimestamp } from './inboxDemoData';
import SnoozeDropdown from './SnoozeDropdown';
import ActionTooltip from './ActionTooltip';

const AVATAR_STYLE = { bg: '#F1F5F9', color: '#64748B' };

function getAvatarStyle(name) {
  const ch = (name || '?').charAt(0).toUpperCase();
  return { letter: ch, bg: AVATAR_STYLE.bg, color: AVATAR_STYLE.color };
}

export default function TicketCard({ conv, selected, onClick, onClose, onToggleStar, onSnooze }) {
  const [hov, setHov] = useState(false);
  const isUnread = conv.unread;
  const avatar = getAvatarStyle(conv.customerName);

  const bg = selected ? '#F8F8FF' : '#FFFFFF';
  const shadow = selected
    ? '0 0 0 1px rgba(99,102,241,0.2), 0 2px 8px rgba(99,102,241,0.08)'
    : hov
      ? '0 0 0 1px rgba(226,232,240,0.6), 0 2px 6px rgba(0,0,0,0.04)'
      : '0 0 0 1px rgba(226,232,240,0.4), 0 1px 2px rgba(0,0,0,0.02)';

  const borderStyle = selected ? '1px solid rgba(99,102,241,0.2)' : '1px solid transparent';

  return (
    <button
      onClick={onClick}
      onMouseEnter={() => setHov(true)}
      onMouseLeave={() => setHov(false)}
      style={{
        display: 'flex', width: '100%', textAlign: 'left', cursor: 'pointer',
        padding: '8px 10px', borderRadius: 8,
        background: bg, border: borderStyle,
        borderLeft: selected ? '1px solid rgba(99,102,241,0.2)' : '1px solid transparent',
        boxShadow: shadow,
        transition: 'background 100ms, box-shadow 150ms',
        boxSizing: 'border-box',
        gap: 8, alignItems: 'flex-start',
      }}
    >
      {/* Avatar */}
      <div style={{
        width: 28, height: 28, borderRadius: '50%', flexShrink: 0,
        background: avatar.bg, color: avatar.color,
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        fontSize: 11, fontWeight: 600, lineHeight: 1, userSelect: 'none',
        marginTop: 1,
      }}>
        {avatar.letter}
      </div>

      {/* Content */}
      <div style={{ flex: 1, minWidth: 0 }}>
        {/* Row 1: Name + Timestamp */}
        <div style={{ display: 'flex', alignItems: 'center', marginBottom: 2 }}>
          <span style={{
            fontSize: 12, fontWeight: 500, color: '#0F172A',
            letterSpacing: '-0.01em',
            flex: 1, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap',
          }}>
            {conv.customerName}
          </span>
          <span style={{ fontSize: 10, color: '#94A3B8', flexShrink: 0, marginLeft: 8 }}>
            {formatTimestamp(conv.timestamp)}
          </span>
        </div>

        {/* Row 2: Subject */}
        <div style={{
          fontSize: 11.5, fontWeight: isUnread ? 500 : 400, color: isUnread ? '#1E293B' : '#334155',
          lineHeight: '16px',
          overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap',
          marginBottom: 1,
        }}>
          {conv.subject}
        </div>

        {/* Row 3: Preview */}
        <div style={{
          fontSize: 11, color: '#94A3B8', lineHeight: '15px',
          overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap',
          marginBottom: 4,
        }}>
          {conv.preview}
        </div>

        {/* Row 4: Ticket # + Assign + Actions */}
        <div style={{ display: 'flex', alignItems: 'center' }}>
          <span style={{ fontSize: 10, color: '#CBD5E1', marginRight: 8 }}>#{conv.ticketNr}</span>

          <div style={{ flex: 1 }} />

          <div style={{ display: 'flex', gap: 4, alignItems: 'center', opacity: (hov || selected) ? 1 : 0, transition: 'opacity 150ms', pointerEvents: (hov || selected) ? 'auto' : 'none' }} onClick={e => e.stopPropagation()}>
            <ActionTooltip text={conv.assignedTo === 'me' ? 'LK' : 'Zuweisen'}>
              <AssignButton assignee={conv.assignedTo === 'me' ? 'LK' : null} />
            </ActionTooltip>
            <div style={{ display: 'flex', gap: 2, alignItems: 'center' }}>
              <ActionTooltip text="Als gelöst markieren">
                <CloseButton onClick={() => onClose?.(conv.id)} />
              </ActionTooltip>
              <ActionTooltip text={conv.starred ? 'Markierung entfernen' : 'Markieren'}>
                <StarButton active={!!conv.starred} onClick={() => onToggleStar?.(conv.id)} />
              </ActionTooltip>
              <ActionTooltip text="Snooze">
                <SnoozeDropdown onSnooze={(ms) => onSnooze?.(conv.id, ms)} />
              </ActionTooltip>
            </div>
          </div>
        </div>
      </div>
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
      style={{
        width: 22, height: 22, borderRadius: 5, padding: 0, cursor: 'pointer',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        background: hov ? '#F0FDF4' : 'transparent',
        border: 'none',
        transition: 'background 100ms',
        flexShrink: 0,
      }}
    >
      <CheckCircle size={14} color={hov ? '#16A34A' : '#16A34A'} strokeWidth={1.5} />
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

function AssignButton({ assignee }) {
  const [hov, setHov] = useState(false);
  const assigned = !!assignee;
  return (
    <button
      onClick={() => {}}
      onMouseEnter={() => setHov(true)}
      onMouseLeave={() => setHov(false)}
      style={{
        width: 22, height: 22, borderRadius: '50%', padding: 0, cursor: 'pointer',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        border: assigned ? '1px solid rgba(99,102,241,0.2)' : '1.5px dashed #CBD5E1',
        background: assigned ? (hov ? '#E0E7FF' : '#EEF2FF') : (hov ? '#F1F5F9' : 'transparent'),
        transition: 'background 100ms',
        flexShrink: 0,
      }}
    >
      {assigned ? (
        <span style={{ fontSize: 9, fontWeight: 600, color: '#6366F1', lineHeight: 1, userSelect: 'none' }}>
          {assignee}
        </span>
      ) : (
        <UserPlus size={11} color="#94A3B8" strokeWidth={1.8} />
      )}
    </button>
  );
}