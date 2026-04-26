import React, { useState } from 'react';
import { Plus, Search, MoreHorizontal, Copy, Trash2, ChevronRight } from 'lucide-react';
import { toast } from 'sonner';
import { formatRelative, summarizeCondition, summarizeAction } from './rulesData';
import CommentsSettingsTabs from '../CommentsSettingsTabs';

// Wiederverwendbare Liste für Auto-Hide- und Auto-Antwort-Regeln.
// Beide Pages nutzen dieselbe Mechanik: Toggle / Bearbeiten / Duplizieren / Löschen.
//
// Props:
//   title       — Page-Titel ("Auto-Hide-Regeln")
//   subtitle    — Beschreibung darunter
//   rules       — Array von Rules
//   onCreate    — Callback wenn „Neue Regel" geklickt
//   onEdit      — Callback bei Klick auf Zeile
//   onToggle    — Callback bei Toggle-Klick (id, nextState)
//   actionLabel — Action-Label in der Tabelle ("Versteckt" oder "Antwortet")
export default function RulesListPage({
  title, subtitle, rules, onCreate, onEdit, onToggle, actionLabel,
}) {
  const [search, setSearch] = useState('');

  const filtered = rules.filter(r => {
    if (!search.trim()) return true;
    const q = search.toLowerCase();
    return r.name.toLowerCase().includes(q) || r.description?.toLowerCase().includes(q);
  });

  return (
    <div style={{
      display: 'flex', flexDirection: 'column', gap: 18,
      padding: '24px 28px', maxWidth: 1280, margin: '0 auto',
    }}>
      <CommentsSettingsTabs />

      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', gap: 16 }}>
        <div>
          <h1 style={{ fontSize: 24, fontWeight: 600, color: '#1E293B', margin: 0, letterSpacing: '-0.01em' }}>
            {title}
          </h1>
          <p style={{ fontSize: 13.5, color: '#64748B', margin: '6px 0 0', maxWidth: 640, lineHeight: 1.5 }}>
            {subtitle}
          </p>
        </div>
        <button
          onClick={onCreate}
          style={{
            display: 'inline-flex', alignItems: 'center', gap: 6,
            height: 36, padding: '0 14px',
            fontSize: 13, fontWeight: 600, color: '#FFFFFF',
            background: '#6366F1', border: 'none', borderRadius: 8,
            cursor: 'pointer', transition: 'background 120ms', flexShrink: 0,
            fontFamily: 'inherit',
          }}
          onMouseEnter={e => e.currentTarget.style.background = '#4F46E5'}
          onMouseLeave={e => e.currentTarget.style.background = '#6366F1'}
        >
          <Plus size={14} strokeWidth={2.2} />
          Neue Regel
        </button>
      </div>

      {/* Toolbar Card */}
      <div style={{
        background: '#FFFFFF',
        border: '1px solid rgba(226,232,240,0.8)',
        borderRadius: 12,
        boxShadow: '0 1px 2px rgba(15,23,42,0.02)',
        padding: '10px 12px',
        display: 'flex', alignItems: 'center', gap: 10,
      }}>
        <div style={{ position: 'relative', width: 320, flexShrink: 0 }}>
          <Search size={14} style={{
            position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: '#94A3B8',
          }} />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Regeln durchsuchen…"
            style={{
              width: '100%', padding: '8px 12px 8px 34px', fontSize: 13,
              border: '1px solid rgba(226,232,240,0.8)', borderRadius: 8, background: '#FFF',
              outline: 'none', color: '#1E293B',
              transition: 'border-color 120ms, box-shadow 120ms',
              fontFamily: 'inherit',
            }}
            onFocus={e => { e.currentTarget.style.borderColor = '#CBD5E1'; e.currentTarget.style.boxShadow = '0 0 0 3px rgba(100,116,139,0.08)'; }}
            onBlur={e => { e.currentTarget.style.borderColor = 'rgba(226,232,240,0.8)'; e.currentTarget.style.boxShadow = 'none'; }}
          />
        </div>
        <div style={{ flex: 1 }} />
        <span style={{ fontSize: 12, color: '#94A3B8', fontVariantNumeric: 'tabular-nums' }}>
          {filtered.length} {filtered.length === 1 ? 'Regel' : 'Regeln'}
        </span>
      </div>

      {/* Rules List */}
      <div style={{
        background: '#FFFFFF',
        border: '1px solid rgba(226,232,240,0.8)',
        borderRadius: 12,
        boxShadow: '0 1px 2px rgba(15,23,42,0.02)',
        overflow: 'hidden',
      }}>
        {filtered.length === 0 ? (
          <div style={{ padding: 56, textAlign: 'center' }}>
            <div style={{ fontSize: 14, color: '#475569', marginBottom: 4 }}>Keine Regeln</div>
            <div style={{ fontSize: 12, color: '#94A3B8' }}>
              {search ? 'Suche zurücksetzen oder eine neue Regel anlegen.' : 'Lege deine erste Regel an, um dieses Modul zu aktivieren.'}
            </div>
          </div>
        ) : (
          <div>
            {filtered.map((rule, idx) => (
              <RuleRow
                key={rule.id}
                rule={rule}
                isLast={idx === filtered.length - 1}
                onEdit={() => onEdit(rule)}
                onToggle={(next) => onToggle(rule.id, next)}
                actionLabel={actionLabel}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

function RuleRow({ rule, isLast, onEdit, onToggle, actionLabel }) {
  const [hov, setHov] = useState(false);
  return (
    <div
      onMouseEnter={() => setHov(true)}
      onMouseLeave={() => setHov(false)}
      onClick={onEdit}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => { if (e.key === 'Enter') onEdit(); }}
      style={{
        display: 'flex', alignItems: 'center', gap: 14,
        padding: '14px 18px',
        borderBottom: isLast ? 'none' : '1px solid #F1F5F9',
        background: hov ? '#FAFBFC' : '#FFFFFF',
        cursor: 'pointer',
        transition: 'background 100ms',
      }}
    >
      {/* Toggle */}
      <Toggle
        checked={rule.enabled}
        onChange={(next) => { onToggle(next); }}
      />

      {/* Name + Beschreibung */}
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 2 }}>
          <span style={{
            fontSize: 13.5, fontWeight: 600, color: '#1E293B',
            overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap',
          }}>
            {rule.name}
          </span>
          {!rule.enabled && (
            <span style={{
              fontSize: 9.5, fontWeight: 600, color: '#94A3B8',
              background: '#F1F5F9', padding: '2px 7px', borderRadius: 3,
              letterSpacing: '0.05em', textTransform: 'uppercase',
            }}>Pausiert</span>
          )}
        </div>
        <div style={{
          fontSize: 12, color: '#64748B', lineHeight: 1.45,
          overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap',
        }}>
          {rule.description}
        </div>
        {/* Bedingungs- + Aktions-Pills */}
        <div style={{ display: 'flex', gap: 4, marginTop: 6, flexWrap: 'wrap', alignItems: 'center' }}>
          {rule.conditions.slice(0, 2).map((c, i) => (
            <span key={c.id || i} style={{
              fontSize: 10.5, fontWeight: 500, color: '#475569',
              background: '#F1F5F9', padding: '2px 7px', borderRadius: 4,
              letterSpacing: '0.01em',
            }}>
              {summarizeCondition(c)}
            </span>
          ))}
          {rule.conditions.length > 2 && (
            <span style={{ fontSize: 10.5, color: '#94A3B8' }}>
              +{rule.conditions.length - 2} Bed.
            </span>
          )}
          {(rule.actions && rule.actions.length > 0) && (
            <span style={{ color: '#CBD5E1', fontSize: 11, margin: '0 2px' }}>→</span>
          )}
          {(rule.actions || []).slice(0, 3).map((a, i) => (
            <span key={a.id || i} style={{
              fontSize: 10.5, fontWeight: 600, color: '#4338CA',
              background: '#EEF2FF', padding: '2px 7px', borderRadius: 4,
              letterSpacing: '0.01em',
            }}>
              {summarizeAction(a)}
            </span>
          ))}
          {(rule.actions || []).length > 3 && (
            <span style={{ fontSize: 10.5, color: '#94A3B8' }}>
              +{rule.actions.length - 3}
            </span>
          )}
        </div>
      </div>

      {/* Stats */}
      <div style={{
        display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 2,
        flexShrink: 0, minWidth: 130,
      }}>
        <span style={{ fontSize: 12.5, fontWeight: 600, color: '#1E293B', fontVariantNumeric: 'tabular-nums' }}>
          {rule.matchCount30d}× {actionLabel}
        </span>
        <span style={{ fontSize: 11, color: '#94A3B8' }}>
          letzte 30 Tage · {formatRelative(rule.lastRun)}
        </span>
      </div>

      <ChevronRight size={16} color="#CBD5E1" strokeWidth={1.7} style={{ flexShrink: 0 }} />
    </div>
  );
}

// Toggle-Switch — analog Custom-Switch im Posteingang, monochrom mit Lila-Akzent.
function Toggle({ checked, onChange }) {
  return (
    <button
      role="switch"
      aria-checked={checked}
      onClick={(e) => { e.stopPropagation(); onChange(!checked); }}
      style={{
        position: 'relative', flexShrink: 0,
        width: 32, height: 18,
        borderRadius: 999,
        background: checked ? '#6366F1' : '#CBD5E1',
        border: 'none', cursor: 'pointer', padding: 0,
        transition: 'background 150ms ease-in-out',
      }}
    >
      <span
        aria-hidden="true"
        style={{
          position: 'absolute', top: 2,
          left: checked ? 16 : 2,
          width: 14, height: 14,
          borderRadius: '50%', background: '#FFFFFF',
          boxShadow: '0 1px 3px rgba(15,23,42,0.20)',
          transition: 'left 150ms ease-in-out',
        }}
      />
    </button>
  );
}
