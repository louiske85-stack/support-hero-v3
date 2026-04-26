import React, { useState } from 'react';
import { CheckCircle, EyeOff, RotateCcw, Heart, MessageCircle, Sparkles } from 'lucide-react';
import { PlatformAvatarBadge } from './PlatformIcon';
import { formatTimestamp, formatNumber } from './commentsDemoData';

// Sentiment-Indikator: kleiner Punkt links neben dem Username.
// Monochrom-Skala — kein Bunt (siehe STYLE.md).
const SENTIMENT_DOT = {
  positive: '#94A3B8',
  neutral:  '#CBD5E1',
  negative: '#475569',
  urgent:   '#1E293B',
};

function SentimentDot({ sentiment }) {
  const color = SENTIMENT_DOT[sentiment] || SENTIMENT_DOT.neutral;
  if (!sentiment || sentiment === 'neutral') return null;
  return (
    <span
      title={`Sentiment: ${sentiment}`}
      style={{
        width: 6, height: 6, borderRadius: '50%', background: color,
        flexShrink: 0,
      }}
    />
  );
}

function QuickAction({ icon: Icon, title, onClick, color }) {
  const [hov, setHov] = useState(false);
  return (
    <button
      onClick={(e) => { e.stopPropagation(); onClick?.(); }}
      onMouseEnter={() => setHov(true)}
      onMouseLeave={() => setHov(false)}
      title={title}
      aria-label={title}
      style={{
        width: 22, height: 22, borderRadius: 5, padding: 0, cursor: 'pointer',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        background: hov ? '#F1F5F9' : 'transparent',
        border: 'none',
        transition: 'background 100ms',
        flexShrink: 0,
      }}
    >
      <Icon size={13} color={color || (hov ? '#1E293B' : '#94A3B8')} strokeWidth={1.7} />
    </button>
  );
}

export default function CommentCard({
  comment, selected, onClick,
  onResolve, onReopen,
}) {
  const [hov, setHov] = useState(false);
  const [dragging, setDragging] = useState(false);
  const isUnread = comment.unread;
  const isHidden = comment.status === 'hidden' || comment.hiddenOnPlatform;
  const isArchived = ['resolved', 'replied', 'hidden', 'deleted'].includes(comment.status);
  const isReplied = comment.status === 'replied' || comment.status === 'resolved';

  const bg = selected ? '#F8F8FF' : '#FFFFFF';
  const shadow = selected
    ? '0 0 0 1px rgba(99,102,241,0.2), 0 2px 8px rgba(99,102,241,0.08)'
    : hov
      ? '0 0 0 1px rgba(226,232,240,0.6), 0 2px 6px rgba(0,0,0,0.04)'
      : '0 0 0 1px rgba(226,232,240,0.4), 0 1px 2px rgba(0,0,0,0.02)';

  const borderStyle = selected ? '1px solid rgba(99,102,241,0.2)' : '1px solid transparent';

  // Drag-Ghost analog TicketCard im Posteingang — kleines Label mit Ticket-Nr.
  const handleDragStart = (e) => {
    if (e.target?.closest?.('[data-no-drag]')) {
      e.preventDefault();
      return;
    }
    e.dataTransfer.setData('application/x-comment-id', String(comment.id));
    e.dataTransfer.effectAllowed = 'move';

    const ghost = document.createElement('div');
    ghost.textContent = `#${comment.ticketNr} · @${comment.author.username}`;
    Object.assign(ghost.style, {
      position: 'fixed', top: '-9999px', left: '-9999px',
      background: '#6366F1', color: '#FFFFFF',
      padding: '6px 10px', borderRadius: '6px',
      fontSize: '12px', fontWeight: '500',
      fontFamily: 'inherit', letterSpacing: '-0.01em',
      boxShadow: '0 8px 20px rgba(99,102,241,0.35)',
      whiteSpace: 'nowrap', pointerEvents: 'none', zIndex: '9999',
    });
    document.body.appendChild(ghost);
    try { e.dataTransfer.setDragImage(ghost, 16, 16); } catch { /* safari */ }
    setTimeout(() => { if (ghost.parentNode) ghost.parentNode.removeChild(ghost); }, 0);

    setDragging(true);
    // Signalisiert den Drop-Zonen, dass ein Drag aktiv ist (Pulse-State).
    window.dispatchEvent(new CustomEvent('comments:drag-start', {
      detail: { id: comment.id, isArchived },
    }));
  };

  const handleDragEnd = () => {
    setDragging(false);
    window.dispatchEvent(new CustomEvent('comments:drag-end'));
  };

  return (
    <div
      role="button"
      tabIndex={0}
      aria-label={`Kommentar #${comment.ticketNr} · ${comment.author.username}`}
      onClick={onClick}
      onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onClick?.(); } }}
      onMouseEnter={() => setHov(true)}
      onMouseLeave={() => setHov(false)}
      draggable
      onDragStart={handleDragStart}
      onDragEnd={handleDragEnd}
      style={{
        display: 'flex', width: '100%', textAlign: 'left',
        cursor: dragging ? 'grabbing' : 'pointer',
        padding: '10px 12px', borderRadius: 8,
        background: bg, border: borderStyle, boxShadow: shadow,
        transition: 'background 100ms, box-shadow 150ms, opacity 120ms',
        boxSizing: 'border-box',
        gap: 10, alignItems: 'flex-start',
        opacity: dragging ? 0.4 : (isHidden ? 0.62 : 1),
      }}
    >
      <div style={{ position: 'relative', flexShrink: 0 }}>
        <PlatformAvatarBadge
          avatarUrl={comment.author.avatar}
          name={comment.author.displayName || comment.author.username}
          platform={comment.platform}
          size={32}
          badgeSize={14}
        />
        {isUnread && (
          <span aria-hidden="true" style={{
            position: 'absolute', top: -1, left: -1,
            width: 8, height: 8, borderRadius: '50%',
            background: '#6366F1',
            border: '1.5px solid #FFFFFF',
          }} />
        )}
      </div>

      <div style={{ flex: 1, minWidth: 0 }}>
        {/* Username + Verified + Zeit */}
        <div style={{ display: 'flex', alignItems: 'center', marginBottom: 3, gap: 6 }}>
          <SentimentDot sentiment={comment.sentiment} />
          <span style={{
            fontSize: 12, fontWeight: isUnread ? 600 : 500, color: '#0F172A',
            letterSpacing: '-0.01em',
            overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap',
            minWidth: 0,
          }}>
            {comment.author.displayName || comment.author.username}
          </span>
          {comment.author.verified && (
            <span title="Verifiziert" aria-label="Verifiziert" style={{
              display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
              width: 11, height: 11, borderRadius: '50%',
              background: '#94A3B8', color: '#FFF',
              fontSize: 8, fontWeight: 700, lineHeight: 1, flexShrink: 0,
            }}>✓</span>
          )}
          <span style={{ fontSize: 11, color: '#94A3B8', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
            @{comment.author.username}
          </span>
          <div style={{ flex: 1 }} />
          <span style={{ fontSize: 10, color: '#94A3B8', flexShrink: 0, fontVariantNumeric: 'tabular-nums' }}>
            {formatTimestamp(comment.postedAt)}
          </span>
        </div>

        {/* Comment-Text (max 2 Zeilen) */}
        <div style={{
          fontSize: 12.5, fontWeight: isUnread ? 500 : 400,
          color: isUnread ? '#1E293B' : '#334155',
          lineHeight: '17px',
          display: '-webkit-box',
          WebkitLineClamp: 2,
          WebkitBoxOrient: 'vertical',
          overflow: 'hidden',
          marginBottom: 6,
          textDecoration: comment.status === 'deleted' ? 'line-through' : 'none',
        }}>
          {comment.text}
        </div>

        {/* Original-Post-Mini-Preview */}
        <div style={{
          display: 'flex', alignItems: 'center', gap: 6,
          padding: '4px 6px',
          background: 'rgba(241,245,249,0.6)',
          border: '1px solid rgba(226,232,240,0.5)',
          borderRadius: 5,
          marginBottom: 6,
        }}>
          {comment.source.postThumbnail && (
            <img
              src={comment.source.postThumbnail}
              alt=""
              style={{ width: 22, height: 22, borderRadius: 3, objectFit: 'cover', flexShrink: 0 }}
              onError={(e) => { e.currentTarget.style.visibility = 'hidden'; }}
            />
          )}
          <span style={{
            fontSize: 11, color: '#64748B',
            overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap',
            minWidth: 0, flex: 1,
          }}>
            {sourceLabel(comment.source.postType)} · {comment.source.postCaption}
          </span>
        </div>

        {/* Tags + Automation-Badge */}
        {((comment.tags && comment.tags.length > 0) || comment.automation) && (
          <div style={{ display: 'flex', gap: 4, marginBottom: 6, flexWrap: 'wrap' }}>
            {comment.automation && (
              <span
                title={`Automatisch behandelt durch „${comment.automation.ruleName}"`}
                style={{
                  display: 'inline-flex', alignItems: 'center', gap: 3,
                  fontSize: 9.5, fontWeight: 600, color: '#6366F1',
                  background: '#EEF2FF', padding: '1px 6px', borderRadius: 3,
                  letterSpacing: '0.02em',
                }}
              >
                <Sparkles size={9} strokeWidth={2.2} />
                {comment.automation.ruleType === 'hide' ? 'Auto-Hide' : 'Auto-Reply'}
              </span>
            )}
            {(comment.tags || []).slice(0, 3).map(tag => (
              <span key={tag} style={{
                fontSize: 9.5, fontWeight: 500, color: '#64748B',
                background: '#F1F5F9', padding: '1px 6px', borderRadius: 3,
                letterSpacing: '0.02em',
              }}>{tag}</span>
            ))}
            {comment.tags && comment.tags.length > 3 && (
              <span style={{ fontSize: 9.5, color: '#94A3B8', alignSelf: 'center' }}>
                +{comment.tags.length - 3}
              </span>
            )}
          </div>
        )}

        {/* Footer: Stats + Actions */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <span style={{ fontSize: 10, color: '#CBD5E1', fontVariantNumeric: 'tabular-nums' }}>
            #{comment.ticketNr}
          </span>
          {comment.reactions?.like > 0 && (
            <span style={{
              display: 'inline-flex', alignItems: 'center', gap: 3,
              fontSize: 10.5, color: '#94A3B8', fontVariantNumeric: 'tabular-nums',
            }}>
              <Heart size={10} strokeWidth={1.8} />
              {formatNumber(comment.reactions.like)}
            </span>
          )}
          {comment.replyCount > 0 && (
            <span style={{
              display: 'inline-flex', alignItems: 'center', gap: 3,
              fontSize: 10.5, color: '#94A3B8', fontVariantNumeric: 'tabular-nums',
            }}>
              <MessageCircle size={10} strokeWidth={1.8} />
              {comment.replyCount}
            </span>
          )}
          {isReplied && (
            <span style={{
              display: 'inline-flex', alignItems: 'center', gap: 3,
              fontSize: 10, color: '#475569',
            }}>
              <CheckCircle size={10} strokeWidth={2} />
              beantwortet
            </span>
          )}
          {isHidden && (
            <span style={{
              display: 'inline-flex', alignItems: 'center', gap: 3,
              fontSize: 10, color: '#94A3B8',
            }}>
              <EyeOff size={10} strokeWidth={2} />
              ausgeblendet
            </span>
          )}

          <div style={{ flex: 1 }} />

          <div
            data-no-drag
            onClick={e => e.stopPropagation()}
            style={{
              display: 'flex', gap: 2, alignItems: 'center',
              opacity: (hov || selected) ? 1 : 0,
              transition: 'opacity 150ms',
              pointerEvents: (hov || selected) ? 'auto' : 'none',
            }}
          >
            {isArchived ? (
              <QuickAction
                icon={RotateCcw}
                title="Wieder öffnen"
                onClick={() => onReopen?.(comment.id)}
                color="#475569"
              />
            ) : (
              <QuickAction
                icon={CheckCircle}
                title="Als gelöst markieren"
                onClick={() => onResolve?.(comment.id)}
                color="#16A34A"
              />
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

function sourceLabel(postType) {
  switch (postType) {
    case 'feed':   return 'Post';
    case 'reel':   return 'Reel';
    case 'story':  return 'Story';
    case 'ad':     return 'Ad';
    case 'review': return 'Bewertung';
    default:       return 'Post';
  }
}
