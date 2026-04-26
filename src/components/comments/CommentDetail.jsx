import React, { useState, useRef, useEffect } from 'react';
import {
  MessageSquare, EyeOff, Trash2, CheckCircle, MessageCircle, RotateCcw,
  UserPlus, Tag, Moon, MoreHorizontal, Send, Paperclip, Smile, AtSign,
  Plus, X, Sparkles,
} from 'lucide-react';
import { toast } from 'sonner';
import { PlatformAvatarBadge } from './PlatformIcon';
import CommentSourcePostCard from './CommentSourcePostCard';
import { formatTimestamp } from './commentsDemoData';

// Vordefinierte Tag-Presets. „Review nötig" ist der Use-Case, wenn ein Agent
// unsicher ist und ein Zweitpaar Augen möchte.
const TAG_PRESETS = [
  { id: 'review',     label: 'Review nötig' },
  { id: 'urgent',     label: 'Dringend' },
  { id: 'vip',        label: 'VIP-Kunde' },
  { id: 'escalation', label: 'Eskalation' },
];

function EmptyState() {
  return (
    <div style={{
      display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
      height: '100%', color: '#94A3B8', flex: 1,
    }}>
      <MessageSquare size={40} strokeWidth={1.5} color="#CBD5E1" />
      <div style={{ fontSize: 14, fontWeight: 600, color: '#334155', marginTop: 14 }}>
        Kein Kommentar ausgewählt
      </div>
      <div style={{ fontSize: 12, color: '#94A3B8', marginTop: 4 }}>
        Wähle einen Kommentar aus der Liste
      </div>
    </div>
  );
}

// Primary-Action (Gelöst) — größer, mit Haken-Icon, leicht erhöhte Präsenz.
function PrimaryActionBtn({ icon: Icon, label, onClick, variant = 'default' }) {
  const [hov, setHov] = useState(false);
  const palette = variant === 'success'
    ? {
        bg: hov ? '#F0FDF4' : '#FFFFFF',
        border: hov ? '#86EFAC' : '#D1FAE5',
        color: hov ? '#166534' : '#16A34A',
      }
    : {
        bg: hov ? '#F1F5F9' : '#FFFFFF',
        border: hov ? '#CBD5E1' : '#E2E8F0',
        color: hov ? '#1E293B' : '#475569',
      };
  return (
    <button
      onClick={onClick}
      onMouseEnter={() => setHov(true)}
      onMouseLeave={() => setHov(false)}
      style={{
        display: 'inline-flex', alignItems: 'center', gap: 6,
        height: 32, padding: '0 12px',
        background: palette.bg,
        border: `1px solid ${palette.border}`,
        borderRadius: 7,
        fontSize: 13, fontWeight: 600, color: palette.color,
        cursor: 'pointer', fontFamily: 'inherit',
        transition: 'background 120ms, border-color 120ms, color 120ms',
      }}
    >
      <Icon size={15} strokeWidth={2} />
      {label}
    </button>
  );
}

function SecondaryBtn({ icon: Icon, label, onClick, danger = false }) {
  const [hov, setHov] = useState(false);
  const color = danger
    ? (hov ? '#B91C1C' : '#64748B')
    : (hov ? '#1E293B' : '#475569');
  const bg = danger
    ? (hov ? '#FEF2F2' : 'transparent')
    : (hov ? '#F1F5F9' : 'transparent');
  return (
    <button
      onClick={onClick}
      onMouseEnter={() => setHov(true)}
      onMouseLeave={() => setHov(false)}
      title={label}
      style={{
        display: 'inline-flex', alignItems: 'center', gap: 6,
        height: 30, padding: '0 10px',
        background: bg,
        border: 'none', borderRadius: 7,
        fontSize: 12.5, fontWeight: 500, color,
        cursor: 'pointer', transition: 'background 120ms, color 120ms',
        fontFamily: 'inherit',
      }}
    >
      <Icon size={14} strokeWidth={1.8} />
      {label}
    </button>
  );
}

function IconOnlyBtn({ icon: Icon, title, onClick, active = false }) {
  const [hov, setHov] = useState(false);
  return (
    <button
      onClick={onClick}
      onMouseEnter={() => setHov(true)}
      onMouseLeave={() => setHov(false)}
      title={title}
      aria-label={title}
      style={{
        width: 30, height: 30, padding: 0,
        background: active ? '#F1F5F9' : (hov ? '#F1F5F9' : 'transparent'),
        border: 'none', borderRadius: 7,
        cursor: 'pointer',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        transition: 'background 100ms',
      }}
    >
      <Icon size={14} color="#64748B" strokeWidth={1.8} />
    </button>
  );
}

// Overflow-Menü: Snooze, Zuweisen — laut User-Feedback weniger wichtig
// als Gelöst/Hide/Delete. Tags haben einen prominenten Picker in der Meta-Bar.
function OverflowMenu({ onSnooze, onAssign }) {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    if (!open) return;
    const close = (e) => { if (!ref.current?.contains(e.target)) setOpen(false); };
    document.addEventListener('mousedown', close);
    return () => document.removeEventListener('mousedown', close);
  }, [open]);

  const Item = ({ icon: Icon, label, onClick }) => {
    const [hov, setHov] = useState(false);
    return (
      <button
        onClick={() => { onClick?.(); setOpen(false); }}
        onMouseEnter={() => setHov(true)}
        onMouseLeave={() => setHov(false)}
        style={{
          display: 'flex', alignItems: 'center', gap: 10,
          width: '100%', padding: '8px 12px',
          fontSize: 13, color: '#1E293B',
          background: hov ? '#F8FAFC' : 'transparent',
          border: 'none', borderRadius: 6,
          cursor: 'pointer', fontFamily: 'inherit', textAlign: 'left',
          transition: 'background 100ms',
        }}
      >
        <Icon size={14} color="#64748B" strokeWidth={1.8} />
        {label}
      </button>
    );
  };

  return (
    <div ref={ref} style={{ position: 'relative' }}>
      <IconOnlyBtn
        icon={MoreHorizontal}
        title="Weitere Aktionen"
        active={open}
        onClick={() => setOpen(v => !v)}
      />
      {open && (
        <div style={{
          position: 'absolute', top: 'calc(100% + 4px)', right: 0,
          minWidth: 180,
          background: '#FFFFFF',
          border: '1px solid #E2E8F0',
          borderRadius: 8,
          boxShadow: '0 1px 2px rgba(15,23,42,0.04), 0 12px 32px rgba(15,23,42,0.12)',
          padding: 4, zIndex: 40,
        }}>
          <Item icon={Moon} label="Snooze" onClick={onSnooze} />
          <Item icon={UserPlus} label="Zuweisen" onClick={onAssign} />
        </div>
      )}
    </div>
  );
}

function ComposerTab({ label, active, onClick }) {
  return (
    <button
      onClick={onClick}
      style={{
        padding: '6px 12px',
        fontSize: 12.5, fontWeight: active ? 600 : 500,
        color: active ? '#0F172A' : '#64748B',
        background: active ? '#F1F5F9' : 'transparent',
        border: 'none', borderRadius: 6,
        cursor: 'pointer',
        transition: 'background 120ms, color 120ms',
        fontFamily: 'inherit',
      }}
      onMouseEnter={e => { if (!active) { e.currentTarget.style.background = '#F8FAFC'; e.currentTarget.style.color = '#1E293B'; } }}
      onMouseLeave={e => { if (!active) { e.currentTarget.style.background = 'transparent'; e.currentTarget.style.color = '#64748B'; } }}
    >
      {label}
    </button>
  );
}

function ReplyComposer({ comment }) {
  const [tab, setTab] = useState('public');
  const [text, setText] = useState(comment.draftReply || '');
  const taRef = useRef(null);

  // Reset draft wenn Comment wechselt.
  useEffect(() => {
    setText(comment.draftReply || '');
    setTab('public');
  }, [comment.id]);

  const placeholder = {
    public: `Öffentlich antworten an @${comment.author.username}…`,
    dm:     `Privat als DM an @${comment.author.username}…`,
    note:   'Interne Notiz (für dein Team)…',
  }[tab];

  const sendLabel = {
    public: 'Senden',
    dm:     'Als DM senden',
    note:   'Notiz speichern',
  }[tab];

  const limit = {
    instagram: 2200,
    facebook:  8000,
    tiktok:    150,
    youtube:   10000,
  }[comment.platform] || 1000;

  return (
    <div style={{
      flexShrink: 0,
      borderTop: '1px solid #E2E8F0',
      background: '#FFFFFF',
      padding: '10px 16px 12px',
    }}>
      <div style={{ display: 'flex', gap: 4, marginBottom: 8 }}>
        <ComposerTab label="Öffentlich antworten" active={tab === 'public'} onClick={() => setTab('public')} />
        <ComposerTab label="Als DM senden" active={tab === 'dm'} onClick={() => setTab('dm')} />
        <ComposerTab label="Interne Notiz" active={tab === 'note'} onClick={() => setTab('note')} />
      </div>

      <div style={{
        background: tab === 'note' ? '#FFFBEB' : '#FFFFFF',
        border: tab === 'note' ? '1px solid #FDE68A' : '1px solid #E2E8F0',
        borderRadius: 8,
        transition: 'background 150ms, border-color 150ms',
      }}>
        <textarea
          ref={taRef}
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder={placeholder}
          rows={3}
          style={{
            display: 'block', width: '100%',
            padding: '10px 12px',
            border: 'none', outline: 'none',
            background: 'transparent',
            resize: 'vertical',
            fontFamily: 'inherit', fontSize: 13, lineHeight: 1.5,
            color: '#1E293B',
            boxSizing: 'border-box',
            minHeight: 60, maxHeight: 240,
          }}
        />

        <div style={{
          display: 'flex', alignItems: 'center',
          padding: '6px 8px',
          borderTop: '1px solid rgba(226,232,240,0.6)',
          gap: 4,
        }}>
          <IconOnlyBtn icon={Paperclip} title="Anhang" onClick={() => toast.info('Anhang (Stub)')} />
          <IconOnlyBtn icon={Smile}     title="Emoji"   onClick={() => toast.info('Emoji (Stub)')} />
          <IconOnlyBtn icon={AtSign}    title="Mention" onClick={() => toast.info('Mention (Stub)')} />

          <div style={{ flex: 1 }} />

          <span style={{
            fontSize: 11, color: text.length > limit ? '#B91C1C' : '#94A3B8',
            fontVariantNumeric: 'tabular-nums', marginRight: 8,
          }}>
            {text.length} / {limit}
          </span>

          <button
            disabled={!text.trim()}
            onClick={() => {
              toast.success(`${sendLabel} (Stub – wird in Phase 4 verdrahtet)`);
              setText('');
            }}
            style={{
              display: 'inline-flex', alignItems: 'center', gap: 6,
              height: 30, padding: '0 14px',
              fontSize: 12.5, fontWeight: 600,
              color: text.trim() ? '#FFFFFF' : '#94A3B8',
              background: text.trim() ? '#6366F1' : '#F1F5F9',
              border: 'none', borderRadius: 7,
              cursor: text.trim() ? 'pointer' : 'not-allowed',
              transition: 'background 120ms',
              fontFamily: 'inherit',
            }}
            onMouseEnter={e => { if (text.trim()) e.currentTarget.style.background = '#4F46E5'; }}
            onMouseLeave={e => { if (text.trim()) e.currentTarget.style.background = '#6366F1'; }}
          >
            <Send size={13} strokeWidth={2} />
            {sendLabel}
          </button>
        </div>
      </div>
    </div>
  );
}

function CommentThread({ comment }) {
  return (
    <div style={{ padding: '16px 20px 12px', flex: 1, overflowY: 'auto', background: '#FFFFFF' }}>
      <div style={{ display: 'flex', gap: 12 }}>
        <PlatformAvatarBadge
          avatarUrl={comment.author.avatar}
          name={comment.author.displayName || comment.author.username}
          platform={comment.platform}
          size={36}
          badgeSize={14}
        />
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ display: 'flex', alignItems: 'baseline', gap: 8, marginBottom: 4 }}>
            <span style={{ fontSize: 13, fontWeight: 600, color: '#0F172A' }}>
              {comment.author.displayName || comment.author.username}
            </span>
            {comment.author.verified && (
              <span title="Verifiziert" style={{
                display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
                width: 12, height: 12, borderRadius: '50%',
                background: '#94A3B8', color: '#FFF',
                fontSize: 8, fontWeight: 700, lineHeight: 1,
              }}>✓</span>
            )}
            <span style={{ fontSize: 12, color: '#94A3B8' }}>@{comment.author.username}</span>
            <span style={{ fontSize: 11, color: '#CBD5E1' }}>·</span>
            <span style={{ fontSize: 11, color: '#94A3B8', fontVariantNumeric: 'tabular-nums' }}>
              vor {formatTimestamp(comment.postedAt)}
            </span>
            {comment.author.followers > 0 && (
              <>
                <span style={{ fontSize: 11, color: '#CBD5E1' }}>·</span>
                <span style={{ fontSize: 11, color: '#94A3B8', fontVariantNumeric: 'tabular-nums' }}>
                  {comment.author.followers.toLocaleString('de-DE')} Follower
                </span>
              </>
            )}
          </div>
          <div style={{
            fontSize: 14, lineHeight: 1.55, color: '#1E293B',
            whiteSpace: 'pre-wrap', wordBreak: 'break-word',
          }}>
            {comment.text}
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 14, marginTop: 8 }}>
            {comment.reactions?.like > 0 && (
              <span style={{ fontSize: 11.5, color: '#64748B', fontVariantNumeric: 'tabular-nums' }}>
                ❤ {comment.reactions.like}
              </span>
            )}
            {comment.replyCount > 0 && (
              <span style={{ fontSize: 11.5, color: '#64748B', fontVariantNumeric: 'tabular-nums' }}>
                💬 {comment.replyCount} Antworten
              </span>
            )}
          </div>
        </div>
      </div>

      {comment.replies && comment.replies.length > 0 && (
        <div style={{ marginTop: 16, paddingLeft: 48, display: 'flex', flexDirection: 'column', gap: 12 }}>
          {comment.replies.map((r, i) => (
            <div key={i} style={{ display: 'flex', gap: 10 }}>
              <div style={{
                width: 28, height: 28, borderRadius: '50%',
                background: r.authorIsBrand ? '#EEF2FF' : '#F1F5F9',
                color: r.authorIsBrand ? '#4338CA' : '#64748B',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                fontSize: 11, fontWeight: 600, flexShrink: 0,
              }}>
                {r.username[0]?.toUpperCase()}
              </div>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ display: 'flex', alignItems: 'baseline', gap: 8, marginBottom: 2 }}>
                  <span style={{ fontSize: 12.5, fontWeight: 600, color: '#0F172A' }}>
                    {r.username}
                  </span>
                  {r.authorIsBrand && (
                    <span style={{
                      fontSize: 9.5, fontWeight: 600, color: '#6366F1',
                      background: '#EEF2FF', padding: '1px 6px', borderRadius: 3,
                      letterSpacing: '0.04em', textTransform: 'uppercase',
                    }}>Du</span>
                  )}
                  <span style={{ fontSize: 11, color: '#94A3B8' }}>
                    · vor {formatTimestamp(r.postedAt)}
                  </span>
                </div>
                <div style={{
                  fontSize: 13, lineHeight: 1.5, color: '#334155',
                  whiteSpace: 'pre-wrap', wordBreak: 'break-word',
                }}>
                  {r.text}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

// Inline Tag-Manager: zeigt bestehende Tags als Chips + Add-Button mit Preset-Menu.
function TagManager({ tags = [], onChange }) {
  const [adding, setAdding] = useState(false);
  const [customDraft, setCustomDraft] = useState('');
  const inputRef = useRef(null);
  const menuRef = useRef(null);

  useEffect(() => {
    if (!adding) return;
    const close = (e) => { if (!menuRef.current?.contains(e.target)) setAdding(false); };
    const esc = (e) => { if (e.key === 'Escape') setAdding(false); };
    document.addEventListener('mousedown', close);
    document.addEventListener('keydown', esc);
    setTimeout(() => inputRef.current?.focus(), 0);
    return () => {
      document.removeEventListener('mousedown', close);
      document.removeEventListener('keydown', esc);
    };
  }, [adding]);

  const add = (t) => {
    if (!t) return;
    const normalized = t.trim();
    if (!normalized || tags.includes(normalized)) return;
    onChange([...tags, normalized]);
  };
  const remove = (t) => onChange(tags.filter(x => x !== t));

  const availablePresets = TAG_PRESETS.filter(p => !tags.includes(p.label));

  const commitCustom = () => {
    const v = customDraft.trim();
    if (v) add(v);
    setCustomDraft('');
    setAdding(false);
  };

  return (
    <div style={{ display: 'flex', gap: 4, alignItems: 'center', flexWrap: 'wrap', position: 'relative' }}>
      {tags.map(t => {
        const isPreset = TAG_PRESETS.some(p => p.label === t);
        const isReview = t === 'Review nötig';
        return (
          <span
            key={t}
            style={{
              display: 'inline-flex', alignItems: 'center', gap: 3,
              fontSize: 10.5, fontWeight: 500,
              color: isReview ? '#9A3412' : (isPreset ? '#4338CA' : '#64748B'),
              background: isReview ? '#FFF7ED' : (isPreset ? '#EEF2FF' : '#F1F5F9'),
              border: isReview ? '1px solid #FED7AA'
                : (isPreset ? '1px solid #E0E7FF' : '1px solid transparent'),
              padding: '2px 3px 2px 7px', borderRadius: 3,
              letterSpacing: '0.02em',
            }}
          >
            {t}
            <button
              onClick={() => remove(t)}
              aria-label={`Tag „${t}" entfernen`}
              style={{
                width: 14, height: 14, padding: 0, border: 'none',
                background: 'transparent', cursor: 'pointer',
                display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
                color: 'inherit', opacity: 0.65,
                transition: 'opacity 100ms',
              }}
              onMouseEnter={e => e.currentTarget.style.opacity = '1'}
              onMouseLeave={e => e.currentTarget.style.opacity = '0.65'}
            >
              <X size={9} strokeWidth={2.4} />
            </button>
          </span>
        );
      })}

      <div ref={menuRef} style={{ position: 'relative' }}>
        <button
          onClick={() => setAdding(v => !v)}
          aria-label="Tag hinzufügen"
          aria-expanded={adding}
          style={{
            display: 'inline-flex', alignItems: 'center', gap: 3,
            fontSize: 10.5, fontWeight: 500,
            color: adding ? '#4338CA' : '#94A3B8',
            background: adding ? '#EEF2FF' : 'transparent',
            border: adding ? '1px solid #C7D2FE' : '1px dashed #CBD5E1',
            borderRadius: 3, padding: '1px 7px 1px 5px',
            cursor: 'pointer', fontFamily: 'inherit',
            transition: 'background 120ms, border-color 120ms, color 120ms',
          }}
        >
          <Plus size={10} strokeWidth={2.4} />
          Tag
        </button>

        {adding && (
          <div style={{
            position: 'absolute', top: 'calc(100% + 4px)', right: 0,
            minWidth: 200, zIndex: 40,
            background: '#FFFFFF',
            border: '1px solid #E2E8F0',
            borderRadius: 8,
            boxShadow: '0 1px 2px rgba(15,23,42,0.04), 0 12px 32px rgba(15,23,42,0.12)',
            padding: 4,
          }}>
            {availablePresets.length > 0 && (
              <>
                <div style={{
                  fontSize: 10, fontWeight: 600, color: '#94A3B8',
                  textTransform: 'uppercase', letterSpacing: '0.05em',
                  padding: '8px 10px 4px',
                }}>
                  Häufig
                </div>
                {availablePresets.map(p => (
                  <button
                    key={p.id}
                    onClick={() => { add(p.label); setAdding(false); }}
                    style={{
                      display: 'flex', alignItems: 'center', gap: 8,
                      width: '100%', padding: '6px 10px',
                      fontSize: 12.5, color: '#1E293B',
                      background: 'transparent', border: 'none', borderRadius: 6,
                      cursor: 'pointer', textAlign: 'left', fontFamily: 'inherit',
                      transition: 'background 100ms',
                    }}
                    onMouseEnter={e => e.currentTarget.style.background = '#F8FAFC'}
                    onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
                  >
                    <Tag size={11} color="#64748B" strokeWidth={1.8} />
                    {p.label}
                  </button>
                ))}
                <div style={{ height: 1, background: '#F1F5F9', margin: '4px 2px' }} />
              </>
            )}

            <div style={{
              fontSize: 10, fontWeight: 600, color: '#94A3B8',
              textTransform: 'uppercase', letterSpacing: '0.05em',
              padding: '4px 10px 4px',
            }}>
              Eigener Tag
            </div>
            <div style={{ padding: '2px 4px 4px' }}>
              <input
                ref={inputRef}
                value={customDraft}
                onChange={(e) => setCustomDraft(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') { e.preventDefault(); commitCustom(); }
                }}
                onBlur={commitCustom}
                placeholder="Tag-Name + Enter"
                style={{
                  width: '100%', padding: '6px 8px',
                  fontSize: 12.5, color: '#1E293B',
                  border: '1px solid #E2E8F0', borderRadius: 6, outline: 'none',
                  boxSizing: 'border-box', fontFamily: 'inherit',
                }}
              />
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

// Automation-Info-Card: zeigt bei automatisierten Kommentaren welche Regel griff.
function AutomationBanner({ automation }) {
  if (!automation) return null;
  const label = automation.ruleType === 'hide' ? 'Automatisch ausgeblendet' : 'Automatisch beantwortet';
  return (
    <div style={{
      margin: '12px 20px 0',
      padding: '8px 12px',
      background: '#EEF2FF',
      border: '1px solid #E0E7FF',
      borderRadius: 8,
      display: 'flex', alignItems: 'center', gap: 10,
    }}>
      <Sparkles size={14} strokeWidth={2} color="#6366F1" />
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ fontSize: 12, fontWeight: 600, color: '#4338CA' }}>
          {label} · {automation.ruleName}
        </div>
        <div style={{ fontSize: 11, color: '#64748B', marginTop: 1 }}>
          vor {formatTimestamp(automation.appliedAt)}
        </div>
      </div>
    </div>
  );
}

function labelForStatus(s) {
  return ({
    new:         'neu',
    in_progress: 'in Bearbeitung',
    replied:     'beantwortet',
    hidden:      'auf Plattform ausgeblendet',
    deleted:     'auf Plattform gelöscht',
    spam:        'Spam',
    resolved:    'gelöst',
  })[s] || s;
}

export default function CommentDetail({
  comment, onResolve, onReopen, onHide, onDelete, onUpdate,
}) {
  if (!comment) {
    return (
      <div style={{ flex: 1, display: 'flex', background: '#FFFFFF' }}>
        <EmptyState />
      </div>
    );
  }

  const stub = (label) => () => toast.info(`${label} (Stub – Phase 2)`);
  const isArchived = ['resolved', 'replied', 'hidden', 'deleted'].includes(comment.status);

  return (
    <div style={{ flex: 1, display: 'flex', flexDirection: 'column', minWidth: 0, height: '100%', position: 'relative' }}>
      {/* Top-Toolbar — „Gelöst" prominent links, Hide/Delete/Als DM als Secondary,
          Snooze/Zuweisen/Tag im Overflow-Menü. */}
      <div style={{
        height: 52, flexShrink: 0,
        display: 'flex', alignItems: 'center', gap: 6,
        padding: '0 16px', boxSizing: 'border-box',
        background: '#FFFFFF', borderBottom: '1px solid rgba(226,232,240,0.7)',
      }}>
        {isArchived ? (
          <PrimaryActionBtn
            icon={RotateCcw}
            label="Wieder öffnen"
            onClick={() => onReopen?.(comment.id)}
          />
        ) : (
          <PrimaryActionBtn
            icon={CheckCircle}
            label="Als gelöst markieren"
            variant="success"
            onClick={() => onResolve?.(comment.id)}
          />
        )}

        <div style={{ width: 1, height: 18, background: '#E2E8F0', margin: '0 6px' }} />

        <SecondaryBtn icon={EyeOff} label="Ausblenden" onClick={() => onHide?.(comment.id)} />
        <SecondaryBtn icon={Trash2} label="Löschen"    onClick={() => onDelete?.(comment.id)} danger />
        <SecondaryBtn icon={MessageCircle} label="Als DM" onClick={stub('Als DM weitergeführt')} />

        <div style={{ flex: 1 }} />

        <OverflowMenu
          onSnooze={stub('Snooze gesetzt')}
          onAssign={stub('Zuweisen-Menü')}
        />
      </div>

      <CommentSourcePostCard source={comment.source} platform={comment.platform} />

      <AutomationBanner automation={comment.automation} />

      {/* Meta-Bar — Ticket-Nr + Status links, Tag-Manager rechts */}
      <div style={{
        padding: '10px 20px', borderBottom: '1px solid #F1F5F9', flexShrink: 0,
        display: 'flex', alignItems: 'center', gap: 12, marginTop: 12,
        background: '#FFFFFF',
      }}>
        <div style={{
          fontSize: 12.5, fontWeight: 500, color: '#475569',
          minWidth: 0,
          overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap',
          flexShrink: 0,
        }}>
          #{comment.ticketNr} · {labelForStatus(comment.status)}
        </div>
        <div style={{ flex: 1 }} />
        <TagManager
          tags={comment.tags || []}
          onChange={(next) => onUpdate?.(comment.id, { tags: next })}
        />
      </div>

      <CommentThread comment={comment} />

      <ReplyComposer comment={comment} />
    </div>
  );
}
