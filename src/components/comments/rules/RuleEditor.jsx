import React, { useState, useRef, useEffect } from 'react';
import {
  ArrowLeft, Plus, X, Save, Trash2, Copy, Zap,
  EyeOff, MessageCircle, Send, Tag, Flag, CheckCircle, User, Users,
  StickyNote, Moon, Bell, Webhook, Heart, ChevronDown, ChevronRight,
} from 'lucide-react';
import { toast } from 'sonner';
import {
  CONDITION_FIELDS, CONDITION_CATEGORIES, OPERATORS,
  SENTIMENTS, INTENTS, ACCOUNT_TYPES, POST_TYPES, LANGUAGES, PRIORITIES,
  STATUS_OPTIONS, NOTIFY_CHANNELS, DEMO_AGENTS, DEMO_TEAMS,
  ACTION_TYPES, ACTION_GROUPS,
  TRIGGER_EVENTS,
} from './rulesData';
import { COMMENT_CHANNELS, PLATFORMS } from '../commentsDemoData';
import CommentsSettingsTabs from '../CommentsSettingsTabs';

// Icon-Lookup für Action-Cards.
const ACTION_ICONS = {
  EyeOff, MessageCircle, Send, Tag, Flag, CheckCircle, User, Users,
  StickyNote, Moon, Bell, Webhook, Heart, X, Trash2,
};

function operatorsFor(fieldId) {
  const f = CONDITION_FIELDS.find(x => x.id === fieldId);
  if (!f) return [];
  switch (f.valueType) {
    case 'channel-multi':
    case 'platform-multi':
    case 'sentiment-multi':
    case 'intent-multi':
    case 'account-type-multi':
    case 'post-type-multi':
    case 'language-multi':
    case 'priority-multi':
      return ['is', 'is_not', 'is_one_of'];
    case 'words':
      return f.id === 'text_not_contains' || f.id === 'not_has_tag'
        ? ['not_contains']
        : ['contains_one', 'contains_all', 'matches'];
    case 'number-comparison':
    case 'number':
      return ['greater_than', 'less_than'];
    case 'boolean':
      return ['is_true', 'is_false'];
    case 'duration-hours':
      return ['less_than'];
    case 'agent':
      return ['is', 'is_not'];
    default:
      return ['is'];
  }
}

function valueOptionsFor(fieldId) {
  switch (fieldId) {
    case 'channel':            return COMMENT_CHANNELS.map(c => ({ id: c.id, label: `${PLATFORMS.find(p => p.id === c.platform)?.label} · ${c.label}` }));
    case 'platform':           return PLATFORMS.map(p => ({ id: p.id, label: p.label }));
    case 'sentiment':          return SENTIMENTS;
    case 'intent':             return INTENTS;
    case 'author_account_type':return ACCOUNT_TYPES;
    case 'post_type':          return POST_TYPES;
    case 'language':           return LANGUAGES;
    case 'priority':           return PRIORITIES;
    case 'assignee':           return DEMO_AGENTS;
    default: return [];
  }
}

// ── Chip-Farben (konsistent mit bestehendem Editor) ─────────────────────
const FIELD_BG    = '#EEF2FF';
const FIELD_TXT   = '#4338CA';
const OPERATOR_BG = '#F1F5F9';
const OPERATOR_TXT= '#475569';
const VALUE_BG    = '#FFF7ED';
const VALUE_TXT   = '#9A3412';

// ── Field-Picker mit kategorisierten Sektionen ──────────────────────────
function FieldPicker({ value, onChange }) {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);
  const current = CONDITION_FIELDS.find(f => f.id === value);

  useEffect(() => {
    if (!open) return;
    const close = (e) => { if (!ref.current?.contains(e.target)) setOpen(false); };
    const esc = (e) => { if (e.key === 'Escape') setOpen(false); };
    document.addEventListener('mousedown', close);
    document.addEventListener('keydown', esc);
    return () => {
      document.removeEventListener('mousedown', close);
      document.removeEventListener('keydown', esc);
    };
  }, [open]);

  return (
    <div ref={ref} style={{ position: 'relative', display: 'inline-flex' }}>
      <button
        onClick={() => setOpen(v => !v)}
        style={{
          padding: '3px 22px 3px 9px',
          fontSize: 12, fontWeight: 500,
          color: FIELD_TXT, background: FIELD_BG,
          border: 'none', borderRadius: 4,
          cursor: 'pointer', fontFamily: 'inherit',
          backgroundImage: 'url("data:image/svg+xml,%3Csvg width=\'8\' height=\'5\' viewBox=\'0 0 8 5\' xmlns=\'http://www.w3.org/2000/svg\'%3E%3Cpath d=\'M1 1l3 3 3-3\' stroke=\'%234338CA\' stroke-width=\'1.4\' fill=\'none\' stroke-linecap=\'round\' stroke-linejoin=\'round\'/%3E%3C/svg%3E")',
          backgroundRepeat: 'no-repeat', backgroundPosition: 'right 7px center',
        }}
      >
        {current?.label || 'Feld wählen'}
      </button>
      {open && (
        <div style={{
          position: 'absolute', top: 'calc(100% + 4px)', left: 0, zIndex: 40,
          minWidth: 240, maxHeight: 380, overflowY: 'auto',
          background: '#FFFFFF', border: '1px solid #E2E8F0',
          borderRadius: 8, boxShadow: '0 12px 32px rgba(15,23,42,0.12)',
          padding: 4,
        }}>
          {CONDITION_CATEGORIES.map(cat => (
            <div key={cat.id}>
              <div style={{
                fontSize: 10, fontWeight: 600, color: '#94A3B8',
                textTransform: 'uppercase', letterSpacing: '0.05em',
                padding: '8px 10px 4px',
              }}>{cat.label}</div>
              {cat.fields.map(f => (
                <button
                  key={f.id}
                  onClick={() => { onChange(f.id); setOpen(false); }}
                  style={{
                    display: 'block', width: '100%', textAlign: 'left',
                    padding: '6px 10px', fontSize: 12.5, color: '#1E293B',
                    background: value === f.id ? '#F1F5F9' : 'transparent',
                    fontWeight: value === f.id ? 600 : 500,
                    border: 'none', borderRadius: 6, cursor: 'pointer',
                    fontFamily: 'inherit', transition: 'background 100ms',
                  }}
                  onMouseEnter={e => { if (value !== f.id) e.currentTarget.style.background = '#F8FAFC'; }}
                  onMouseLeave={e => { if (value !== f.id) e.currentTarget.style.background = 'transparent'; }}
                >
                  {f.label}
                </button>
              ))}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function PillSelect({ value, options, onChange, bg, color, placeholder }) {
  return (
    <select
      value={value || ''}
      onChange={(e) => onChange(e.target.value)}
      style={{
        appearance: 'none', WebkitAppearance: 'none',
        padding: '3px 22px 3px 9px',
        fontSize: 12, fontWeight: 500,
        color, background: bg,
        border: 'none', borderRadius: 4,
        cursor: 'pointer', fontFamily: 'inherit',
        backgroundImage: 'url("data:image/svg+xml,%3Csvg width=\'8\' height=\'5\' viewBox=\'0 0 8 5\' xmlns=\'http://www.w3.org/2000/svg\'%3E%3Cpath d=\'M1 1l3 3 3-3\' stroke=\'%23475569\' stroke-width=\'1.4\' fill=\'none\' stroke-linecap=\'round\' stroke-linejoin=\'round\'/%3E%3C/svg%3E")',
        backgroundRepeat: 'no-repeat', backgroundPosition: 'right 7px center',
      }}
    >
      {placeholder && <option value="">{placeholder}</option>}
      {options.map(o => (
        <option key={o.id || o} value={o.id || o}>{o.label || o}</option>
      ))}
    </select>
  );
}

function ChipMulti({ values, options, onChange }) {
  const selected = Array.isArray(values) ? values : [];
  const opts = options.filter(o => !selected.includes(o.id || o));
  const [open, setOpen] = useState(false);

  return (
    <span style={{
      display: 'inline-flex', alignItems: 'center', gap: 4, flexWrap: 'wrap',
      background: VALUE_BG, padding: '3px 6px', borderRadius: 4,
    }}>
      {selected.length === 0 && <span style={{ fontSize: 11.5, color: VALUE_TXT, fontStyle: 'italic', padding: '0 2px' }}>(leer)</span>}
      {selected.map(id => {
        const o = options.find(x => (x.id || x) === id);
        const label = o?.label || id;
        return (
          <span key={id} style={{
            display: 'inline-flex', alignItems: 'center', gap: 3,
            fontSize: 11.5, fontWeight: 500, color: VALUE_TXT,
            background: '#FFFFFF', padding: '1px 4px 1px 7px', borderRadius: 3,
            border: '1px solid #FED7AA',
          }}>
            {label}
            <button
              onClick={() => onChange(selected.filter(v => v !== id))}
              aria-label={`„${label}" entfernen`}
              style={{
                width: 14, height: 14, padding: 0,
                display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
                background: 'transparent', border: 'none', cursor: 'pointer', color: VALUE_TXT,
              }}
            ><X size={9} strokeWidth={2.4} /></button>
          </span>
        );
      })}
      {opts.length > 0 && (
        <span style={{ position: 'relative' }}>
          <button
            onClick={() => setOpen(o => !o)}
            style={{
              display: 'inline-flex', alignItems: 'center', gap: 3,
              fontSize: 11, fontWeight: 500, color: VALUE_TXT,
              background: 'transparent', border: '1px dashed #FDBA74',
              borderRadius: 3, padding: '1px 6px',
              cursor: 'pointer', fontFamily: 'inherit',
            }}
          ><Plus size={9} strokeWidth={2.4} />hinzufügen</button>
          {open && (
            <div style={{
              position: 'absolute', top: 'calc(100% + 4px)', left: 0, zIndex: 30,
              background: '#FFFFFF', border: '1px solid #E2E8F0',
              borderRadius: 8, boxShadow: '0 12px 32px rgba(15,23,42,0.12)',
              padding: 4, maxHeight: 280, overflowY: 'auto', minWidth: 220,
            }}>
              {opts.map(o => (
                <button
                  key={o.id || o}
                  onClick={() => { onChange([...selected, o.id || o]); setOpen(false); }}
                  style={{
                    display: 'block', width: '100%', textAlign: 'left',
                    padding: '6px 10px', fontSize: 12, color: '#1E293B',
                    background: 'transparent', border: 'none', borderRadius: 6,
                    cursor: 'pointer', fontFamily: 'inherit',
                  }}
                  onMouseEnter={e => e.currentTarget.style.background = '#F8FAFC'}
                  onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
                >{o.label || o}</button>
              ))}
            </div>
          )}
        </span>
      )}
    </span>
  );
}

function WordsInput({ values, onChange }) {
  const list = Array.isArray(values) ? values : [];
  const [draft, setDraft] = useState('');
  const add = () => {
    const v = draft.trim().toLowerCase();
    if (v && !list.includes(v)) onChange([...list, v]);
    setDraft('');
  };
  return (
    <span style={{
      display: 'inline-flex', alignItems: 'center', gap: 4, flexWrap: 'wrap',
      background: VALUE_BG, padding: '3px 6px', borderRadius: 4,
    }}>
      {list.map(w => (
        <span key={w} style={{
          display: 'inline-flex', alignItems: 'center', gap: 3,
          fontSize: 11.5, fontWeight: 500, color: VALUE_TXT,
          background: '#FFFFFF', padding: '1px 4px 1px 7px', borderRadius: 3,
          border: '1px solid #FED7AA',
        }}>
          „{w}"
          <button onClick={() => onChange(list.filter(x => x !== w))} aria-label={`„${w}" entfernen`}
            style={{ width: 14, height: 14, padding: 0, background: 'transparent', border: 'none', cursor: 'pointer', color: VALUE_TXT, display: 'inline-flex', alignItems: 'center', justifyContent: 'center' }}
          ><X size={9} strokeWidth={2.4} /></button>
        </span>
      ))}
      <input
        value={draft}
        onChange={(e) => setDraft(e.target.value)}
        onBlur={add}
        onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); add(); } }}
        placeholder="Wort + Enter…"
        style={{
          height: 18, padding: '0 4px', fontSize: 11.5, color: VALUE_TXT,
          background: 'transparent', border: 'none', outline: 'none',
          minWidth: 80, fontFamily: 'inherit',
        }}
      />
    </span>
  );
}

function NumberValue({ value, onChange, suffix }) {
  return (
    <span style={{
      display: 'inline-flex', alignItems: 'center', gap: 4,
      background: VALUE_BG, padding: '3px 8px', borderRadius: 4,
    }}>
      <input
        type="number"
        value={value ?? ''}
        onChange={(e) => onChange(e.target.value === '' ? null : Number(e.target.value))}
        style={{
          width: 60, padding: 0, fontSize: 11.5, fontWeight: 500, color: VALUE_TXT,
          background: 'transparent', border: 'none', outline: 'none',
          fontVariantNumeric: 'tabular-nums', fontFamily: 'inherit',
        }}
      />
      {suffix && <span style={{ fontSize: 11, color: VALUE_TXT }}>{suffix}</span>}
    </span>
  );
}

// ── Condition-Row ────────────────────────────────────────────────────────
function ConditionRow({ condition, isFirst, joinOp, onChangeJoin, onChange, onRemove }) {
  const fieldDef = CONDITION_FIELDS.find(f => f.id === condition.field);
  const ops = operatorsFor(condition.field);
  const opsList = ops.map(id => ({ id, label: OPERATORS[id]?.label || id }));
  const valOpts = valueOptionsFor(condition.field);

  const setField    = (id) => onChange({ ...condition, field: id, operator: operatorsFor(id)[0], value: null });
  const setOperator = (op) => onChange({ ...condition, operator: op });
  const setValue    = (v)  => onChange({ ...condition, value: v });

  let valueWidget = null;
  if (fieldDef) {
    switch (fieldDef.valueType) {
      case 'channel-multi':
      case 'platform-multi':
      case 'sentiment-multi':
      case 'intent-multi':
      case 'account-type-multi':
      case 'post-type-multi':
      case 'language-multi':
      case 'priority-multi':
        valueWidget = <ChipMulti values={condition.value} options={valOpts} onChange={setValue} />;
        break;
      case 'words':
        valueWidget = <WordsInput values={condition.value} onChange={setValue} />;
        break;
      case 'number':
      case 'number-comparison':
        valueWidget = <NumberValue value={condition.value} onChange={setValue} suffix={fieldDef.id === 'author_followers' ? 'Follower' : null} />;
        break;
      case 'duration-hours':
        valueWidget = <NumberValue value={condition.value} onChange={setValue} suffix="Std" />;
        break;
      case 'agent':
        valueWidget = <PillSelect value={condition.value} options={valOpts} onChange={setValue} bg={VALUE_BG} color={VALUE_TXT} placeholder="Agent wählen" />;
        break;
      default: valueWidget = null;
    }
  }

  return (
    <div style={{
      display: 'flex', alignItems: 'flex-start', gap: 6, flexWrap: 'wrap',
      padding: '6px 8px', borderRadius: 6,
    }}>
      <span style={{
        display: 'inline-flex', alignItems: 'center', minWidth: 36, height: 24, justifyContent: 'center',
        fontSize: 11, fontWeight: 600, letterSpacing: '0.04em',
        color: '#475569', background: '#F1F5F9',
        borderRadius: 4, padding: '0 8px',
      }}>
        {isFirst ? 'WENN' : (
          <button
            onClick={() => onChangeJoin(joinOp === 'AND' ? 'OR' : 'AND')}
            style={{ background: 'transparent', border: 'none', cursor: 'pointer', padding: 0, fontFamily: 'inherit', letterSpacing: '0.04em', color: '#475569', fontSize: 11, fontWeight: 600 }}
            title="UND/ODER umschalten"
          >{joinOp || 'AND'}</button>
        )}
      </span>

      <FieldPicker value={condition.field} onChange={setField} />
      <PillSelect value={condition.operator} options={opsList} onChange={setOperator} bg={OPERATOR_BG} color={OPERATOR_TXT} />
      {valueWidget}

      <button
        onClick={onRemove}
        aria-label="Bedingung entfernen"
        style={{
          width: 22, height: 22, marginLeft: 'auto',
          background: 'transparent', border: 'none', borderRadius: 4,
          cursor: 'pointer', display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
          color: '#94A3B8',
        }}
        onMouseEnter={e => { e.currentTarget.style.background = '#FEF2F2'; e.currentTarget.style.color = '#DC2626'; }}
        onMouseLeave={e => { e.currentTarget.style.background = 'transparent'; e.currentTarget.style.color = '#94A3B8'; }}
      ><X size={13} strokeWidth={2} /></button>
    </div>
  );
}

// ── Action-Row ───────────────────────────────────────────────────────────
function ActionRow({ action, index, onChange, onRemove }) {
  const def = ACTION_TYPES.find(t => t.id === action.type);
  const Icon = def ? ACTION_ICONS[def.icon] || Zap : Zap;

  const setType = (newType) => {
    // Wechsel des Action-Typs: nur Grundfelder beibehalten, Rest resetten.
    onChange({ id: action.id, type: newType, delayMinutes: action.delayMinutes ?? 0 });
  };

  return (
    <div style={{
      display: 'flex', alignItems: 'flex-start', gap: 8,
      padding: '10px 12px',
      background: '#F8FAFC', border: '1px solid #E2E8F0',
      borderRadius: 8,
    }}>
      <span style={{
        display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
        width: 22, height: 22, borderRadius: 4,
        background: index === 0 ? '#E0E7FF' : '#F1F5F9',
        color: index === 0 ? '#4338CA' : '#475569',
        fontSize: 10, fontWeight: 700, letterSpacing: '0.04em',
        flexShrink: 0, marginTop: 2,
      }}>
        {index === 0 ? 'DANN' : 'UND'}
      </span>

      <div style={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column', gap: 8 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <Icon size={14} color={def?.destructive ? '#DC2626' : '#6366F1'} strokeWidth={1.8} />
          <ActionTypePicker value={action.type} onChange={setType} />
          <div style={{ flex: 1 }} />
          <span style={{ fontSize: 11, color: '#64748B' }}>Verzögerung:</span>
          <NumberValue
            value={action.delayMinutes ?? 0}
            onChange={(v) => onChange({ ...action, delayMinutes: v ?? 0 })}
            suffix="Min"
          />
        </div>

        {/* Typ-spezifische Parameter */}
        <ActionParams action={action} onChange={onChange} />
      </div>

      <button
        onClick={onRemove}
        aria-label="Aktion entfernen"
        style={{
          width: 24, height: 24, padding: 0,
          background: 'transparent', border: 'none', borderRadius: 5,
          cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center',
          color: '#94A3B8', flexShrink: 0,
        }}
        onMouseEnter={e => { e.currentTarget.style.background = '#FEF2F2'; e.currentTarget.style.color = '#DC2626'; }}
        onMouseLeave={e => { e.currentTarget.style.background = 'transparent'; e.currentTarget.style.color = '#94A3B8'; }}
      ><X size={14} strokeWidth={2} /></button>
    </div>
  );
}

function ActionTypePicker({ value, onChange }) {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);
  const def = ACTION_TYPES.find(t => t.id === value);

  useEffect(() => {
    if (!open) return;
    const close = (e) => { if (!ref.current?.contains(e.target)) setOpen(false); };
    const esc = (e) => { if (e.key === 'Escape') setOpen(false); };
    document.addEventListener('mousedown', close);
    document.addEventListener('keydown', esc);
    return () => {
      document.removeEventListener('mousedown', close);
      document.removeEventListener('keydown', esc);
    };
  }, [open]);

  const grouped = Object.entries(ACTION_GROUPS).map(([groupId, g]) => ({
    ...g, groupId,
    items: ACTION_TYPES.filter(t => t.group === groupId),
  }));

  return (
    <div ref={ref} style={{ position: 'relative' }}>
      <button
        onClick={() => setOpen(v => !v)}
        style={{
          padding: '5px 28px 5px 12px',
          fontSize: 13, fontWeight: 600,
          color: '#0F172A', background: '#FFFFFF',
          border: '1px solid #E2E8F0', borderRadius: 6,
          cursor: 'pointer', fontFamily: 'inherit',
          minWidth: 220, textAlign: 'left',
          backgroundImage: 'url("data:image/svg+xml,%3Csvg width=\'8\' height=\'5\' viewBox=\'0 0 8 5\' xmlns=\'http://www.w3.org/2000/svg\'%3E%3Cpath d=\'M1 1l3 3 3-3\' stroke=\'%2394A3B8\' stroke-width=\'1.4\' fill=\'none\' stroke-linecap=\'round\' stroke-linejoin=\'round\'/%3E%3C/svg%3E")',
          backgroundRepeat: 'no-repeat', backgroundPosition: 'right 12px center',
        }}
      >
        {def?.label || 'Aktion wählen…'}
      </button>
      {open && (
        <div style={{
          position: 'absolute', top: 'calc(100% + 4px)', left: 0, zIndex: 40,
          minWidth: 280, maxHeight: 400, overflowY: 'auto',
          background: '#FFFFFF', border: '1px solid #E2E8F0',
          borderRadius: 8, boxShadow: '0 12px 32px rgba(15,23,42,0.12)',
          padding: 4,
        }}>
          {grouped.map(g => (
            <div key={g.groupId}>
              <div style={{
                fontSize: 10, fontWeight: 600, color: '#94A3B8',
                textTransform: 'uppercase', letterSpacing: '0.05em',
                padding: '8px 10px 4px',
              }}>{g.label}</div>
              {g.items.map(a => {
                const Icon = ACTION_ICONS[a.icon] || Zap;
                return (
                  <button
                    key={a.id}
                    onClick={() => { onChange(a.id); setOpen(false); }}
                    style={{
                      display: 'flex', alignItems: 'center', gap: 10,
                      width: '100%', padding: '7px 10px',
                      fontSize: 12.5, color: a.destructive ? '#DC2626' : '#1E293B',
                      background: value === a.id ? '#F1F5F9' : 'transparent',
                      fontWeight: value === a.id ? 600 : 500,
                      border: 'none', borderRadius: 6, cursor: 'pointer',
                      textAlign: 'left', fontFamily: 'inherit',
                    }}
                    onMouseEnter={e => { if (value !== a.id) e.currentTarget.style.background = '#F8FAFC'; }}
                    onMouseLeave={e => { if (value !== a.id) e.currentTarget.style.background = 'transparent'; }}
                  >
                    <Icon size={13} color={a.destructive ? '#DC2626' : '#64748B'} strokeWidth={1.8} />
                    {a.label}
                  </button>
                );
              })}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function ActionParams({ action, onChange }) {
  const def = ACTION_TYPES.find(t => t.id === action.type);
  if (!def) return null;

  if (def.needsTemplate) {
    return (
      <div>
        <textarea
          value={action.template || ''}
          onChange={(e) => onChange({ ...action, template: e.target.value })}
          rows={2}
          placeholder={def.mode === 'note'
            ? 'Interne Notiz… (nur fürs Team)'
            : 'Antwort-Vorlage… Variablen: {{username}} {{displayName}} {{platform}}'}
          style={{
            display: 'block', width: '100%',
            padding: '8px 10px',
            background: '#FFFFFF', border: '1px solid #E2E8F0', borderRadius: 6,
            outline: 'none', resize: 'vertical',
            fontFamily: 'inherit', fontSize: 12.5, lineHeight: 1.5, color: '#1E293B',
            boxSizing: 'border-box',
          }}
        />
        {def.mode !== 'note' && (
          <div style={{ display: 'flex', gap: 4, flexWrap: 'wrap', marginTop: 6 }}>
            {['{{username}}', '{{displayName}}', '{{platform}}'].map(v => (
              <button
                key={v}
                onClick={() => onChange({ ...action, template: (action.template || '') + ' ' + v })}
                style={{
                  fontSize: 10.5, fontWeight: 500, color: '#64748B',
                  background: '#F1F5F9', padding: '2px 7px', borderRadius: 3,
                  border: 'none', cursor: 'pointer', fontFamily: 'inherit',
                }}
              >{v}</button>
            ))}
          </div>
        )}
      </div>
    );
  }

  if (def.needsTagSelect) {
    return (
      <WordsInput
        values={action.tags}
        onChange={(tags) => onChange({ ...action, tags })}
      />
    );
  }

  if (def.needsAgent) {
    return (
      <PillSelect
        value={action.agentId}
        options={DEMO_AGENTS}
        onChange={(v) => onChange({ ...action, agentId: v })}
        bg="#FFFFFF" color="#0F172A"
        placeholder="Agent wählen…"
      />
    );
  }

  if (def.needsTeam) {
    return (
      <PillSelect
        value={action.teamId}
        options={DEMO_TEAMS}
        onChange={(v) => onChange({ ...action, teamId: v })}
        bg="#FFFFFF" color="#0F172A"
        placeholder="Team wählen…"
      />
    );
  }

  if (def.needsPriority) {
    return (
      <PillSelect
        value={action.priority}
        options={PRIORITIES}
        onChange={(v) => onChange({ ...action, priority: v })}
        bg="#FFFFFF" color="#0F172A"
        placeholder="Priorität…"
      />
    );
  }

  if (def.needsStatus) {
    return (
      <PillSelect
        value={action.status}
        options={STATUS_OPTIONS}
        onChange={(v) => onChange({ ...action, status: v })}
        bg="#FFFFFF" color="#0F172A"
        placeholder="Status…"
      />
    );
  }

  if (def.needsDuration) {
    return <NumberValue
      value={action.snoozeMinutes}
      onChange={(v) => onChange({ ...action, snoozeMinutes: v })}
      suffix="Min"
    />;
  }

  if (def.needsNotifyChannel) {
    return (
      <PillSelect
        value={action.channel}
        options={NOTIFY_CHANNELS}
        onChange={(v) => onChange({ ...action, channel: v })}
        bg="#FFFFFF" color="#0F172A"
        placeholder="Kanal…"
      />
    );
  }

  if (def.needsWebhookUrl) {
    return (
      <input
        type="url"
        value={action.webhookUrl || ''}
        onChange={(e) => onChange({ ...action, webhookUrl: e.target.value })}
        placeholder="https://hooks.example.com/comment"
        style={{
          width: '100%', padding: '6px 10px',
          fontSize: 12.5, color: '#1E293B',
          background: '#FFFFFF', border: '1px solid #E2E8F0', borderRadius: 6,
          outline: 'none', boxSizing: 'border-box', fontFamily: 'inherit',
        }}
      />
    );
  }

  return null;
}

// ── Main Editor ──────────────────────────────────────────────────────────
export default function RuleEditor({ rule, onSave, onCancel, onDuplicate, onDelete }) {
  const [draft, setDraft] = useState(() => migrateRule(rule));

  const updateCondition = (id, next) => setDraft(d => ({
    ...d, conditions: d.conditions.map(c => c.id === id ? next : c),
  }));
  const removeCondition = (id) => setDraft(d => ({
    ...d, conditions: d.conditions.filter(c => c.id !== id),
  }));
  const addCondition = () => setDraft(d => ({
    ...d,
    conditions: [...d.conditions, {
      id: `c${Date.now()}`,
      field: 'channel', operator: 'is_one_of', value: [],
    }],
  }));
  const setJoinOp = (op) => setDraft(d => ({ ...d, joinOp: op }));

  const updateAction = (id, next) => setDraft(d => ({
    ...d, actions: d.actions.map(a => a.id === id ? next : a),
  }));
  const removeAction = (id) => setDraft(d => ({
    ...d, actions: d.actions.filter(a => a.id !== id),
  }));
  const addAction = () => setDraft(d => ({
    ...d,
    actions: [...d.actions, {
      id: `a${Date.now()}`,
      type: d.type === 'hide' ? 'hide_on_platform' : 'reply_public',
      delayMinutes: 0,
    }],
  }));

  const isNew = (draft.id || '').startsWith('new-');
  const headerLabel = draft.type === 'hide'
    ? (isNew ? 'Neue Auto-Hide-Regel' : 'Auto-Hide-Regel bearbeiten')
    : (isNew ? 'Neue Auto-Antwort' : 'Auto-Antwort bearbeiten');

  return (
    <div style={{
      display: 'flex', flexDirection: 'column', gap: 18,
      padding: '24px 28px', maxWidth: 1080, margin: '0 auto',
    }}>
      <CommentsSettingsTabs />

      <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
        <button
          onClick={onCancel}
          style={{
            display: 'inline-flex', alignItems: 'center', gap: 6,
            height: 30, padding: '0 10px',
            fontSize: 12.5, fontWeight: 500, color: '#475569',
            background: 'transparent', border: 'none', borderRadius: 7,
            cursor: 'pointer', fontFamily: 'inherit',
          }}
          onMouseEnter={e => { e.currentTarget.style.background = '#F1F5F9'; e.currentTarget.style.color = '#1E293B'; }}
          onMouseLeave={e => { e.currentTarget.style.background = 'transparent'; e.currentTarget.style.color = '#475569'; }}
        ><ArrowLeft size={14} strokeWidth={1.8} />Zurück</button>
        <h1 style={{ fontSize: 22, fontWeight: 600, color: '#1E293B', margin: 0, letterSpacing: '-0.01em' }}>
          {headerLabel}
        </h1>
      </div>

      {/* Allgemein */}
      <Card title="Allgemein">
        <LabelledField label="Name">
          <input
            value={draft.name}
            onChange={(e) => setDraft(d => ({ ...d, name: e.target.value }))}
            placeholder="Sprechender Name"
            style={textInputStyle}
          />
        </LabelledField>
        <LabelledField label="Beschreibung">
          <textarea
            value={draft.description}
            onChange={(e) => setDraft(d => ({ ...d, description: e.target.value }))}
            placeholder="Was tut diese Regel?"
            rows={2}
            style={{ ...textInputStyle, resize: 'vertical', lineHeight: 1.5 }}
          />
        </LabelledField>
      </Card>

      {/* Trigger */}
      <Card title="Auslöser">
        <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
          {TRIGGER_EVENTS.map(t => {
            const active = draft.trigger === t.id;
            return (
              <label
                key={t.id}
                style={{
                  display: 'flex', alignItems: 'flex-start', gap: 10,
                  padding: '10px 12px',
                  background: active ? '#EEF2FF' : '#FFFFFF',
                  border: active ? '1px solid #C7D2FE' : '1px solid #E2E8F0',
                  borderRadius: 8, cursor: 'pointer',
                  transition: 'background 120ms, border-color 120ms',
                }}
                onMouseEnter={e => { if (!active) e.currentTarget.style.background = '#F8FAFC'; }}
                onMouseLeave={e => { if (!active) e.currentTarget.style.background = '#FFFFFF'; }}
              >
                <input
                  type="radio" name="trigger"
                  checked={active}
                  onChange={() => setDraft(d => ({ ...d, trigger: t.id }))}
                  style={{ marginTop: 2, accentColor: '#6366F1' }}
                />
                <div style={{ minWidth: 0, flex: 1 }}>
                  <div style={{ fontSize: 13, fontWeight: 600, color: '#1E293B' }}>{t.label}</div>
                  <div style={{ fontSize: 12, color: '#64748B', marginTop: 2 }}>{t.description}</div>
                </div>
              </label>
            );
          })}
        </div>
      </Card>

      {/* Bedingungen */}
      <Card
        title="Bedingungen"
        aside={<span style={{ fontSize: 11, color: '#94A3B8' }}>Alle müssen erfüllt sein (UND) · einzelne auf ODER umschaltbar</span>}
      >
        <div style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
          {draft.conditions.map((c, i) => (
            <ConditionRow
              key={c.id} condition={c} isFirst={i === 0}
              joinOp={draft.joinOp || 'AND'} onChangeJoin={setJoinOp}
              onChange={(next) => updateCondition(c.id, next)}
              onRemove={() => removeCondition(c.id)}
            />
          ))}
        </div>
        <button
          onClick={addCondition}
          style={addButtonStyle}
          onMouseEnter={e => { e.currentTarget.style.background = '#E0E7FF'; e.currentTarget.style.borderColor = '#A5B4FC'; }}
          onMouseLeave={e => { e.currentTarget.style.background = '#EEF2FF'; e.currentTarget.style.borderColor = '#C7D2FE'; }}
        ><Plus size={12} strokeWidth={2.4} />Bedingung hinzufügen</button>
      </Card>

      {/* Aktionen — Multi */}
      <Card
        title="Aktionen"
        aside={<span style={{ fontSize: 11, color: '#94A3B8' }}>Werden in dieser Reihenfolge ausgeführt</span>}
      >
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          {draft.actions.map((a, i) => (
            <ActionRow
              key={a.id}
              action={a}
              index={i}
              onChange={(next) => updateAction(a.id, next)}
              onRemove={() => removeAction(a.id)}
            />
          ))}
        </div>
        <button
          onClick={addAction}
          style={addButtonStyle}
          onMouseEnter={e => { e.currentTarget.style.background = '#E0E7FF'; e.currentTarget.style.borderColor = '#A5B4FC'; }}
          onMouseLeave={e => { e.currentTarget.style.background = '#EEF2FF'; e.currentTarget.style.borderColor = '#C7D2FE'; }}
        ><Plus size={12} strokeWidth={2.4} />Aktion hinzufügen</button>
      </Card>

      {/* Footer */}
      <div style={{ display: 'flex', alignItems: 'center', padding: '12px 4px' }}>
        <button
          onClick={() => { onSave(draft); toast.success('Regel gespeichert (Stub – Phase 4)'); }}
          style={{
            display: 'inline-flex', alignItems: 'center', gap: 6,
            height: 36, padding: '0 16px',
            fontSize: 13, fontWeight: 600, color: '#FFFFFF',
            background: '#6366F1', border: 'none', borderRadius: 8,
            cursor: 'pointer', fontFamily: 'inherit',
          }}
          onMouseEnter={e => e.currentTarget.style.background = '#4F46E5'}
          onMouseLeave={e => e.currentTarget.style.background = '#6366F1'}
        ><Save size={14} strokeWidth={2} />Regel speichern</button>

        {!isNew && onDuplicate && (
          <button onClick={onDuplicate} style={secondaryBtnStyle}
            onMouseEnter={e => e.currentTarget.style.background = '#F8FAFC'}
            onMouseLeave={e => e.currentTarget.style.background = '#FFFFFF'}
          ><Copy size={14} strokeWidth={1.8} />Duplizieren</button>
        )}

        <div style={{ flex: 1 }} />

        {!isNew && onDelete && (
          <button onClick={onDelete} style={dangerBtnStyle}
            onMouseEnter={e => e.currentTarget.style.background = '#FEF2F2'}
            onMouseLeave={e => e.currentTarget.style.background = '#FFFFFF'}
          ><Trash2 size={14} strokeWidth={1.8} />Löschen</button>
        )}
      </div>
    </div>
  );
}

// Legacy-Regeln (mit singulärem action/template/delayMinutes) auf neues
// Multi-Action-Format anheben, damit der Editor beide Formen rendern kann.
function migrateRule(rule) {
  if (rule.actions) return rule;
  const actions = [];
  if (rule.type === 'hide') {
    actions.push({ id: 'a-hide', type: 'hide_on_platform', delayMinutes: rule.delayMinutes || 0 });
  } else if (rule.type === 'reply' && rule.template) {
    actions.push({
      id: 'a-reply', delayMinutes: rule.delayMinutes || 0,
      type: rule.template.mode === 'dm' ? 'reply_dm' : 'reply_public',
      template: rule.template.text || '',
    });
  }
  return { ...rule, trigger: rule.trigger || 'comment_created', actions };
}

// ── kleine UI-Bausteine ──────────────────────────────────────────────────
function Card({ title, aside, children }) {
  return (
    <div style={{
      background: '#FFFFFF',
      border: '1px solid rgba(226,232,240,0.8)',
      borderRadius: 12,
      boxShadow: '0 1px 2px rgba(15,23,42,0.02)',
      padding: '14px 16px',
    }}>
      <div style={{
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        marginBottom: 10,
      }}>
        <div style={{
          fontSize: 11, fontWeight: 600, color: '#94A3B8',
          textTransform: 'uppercase', letterSpacing: '0.05em',
        }}>{title}</div>
        {aside}
      </div>
      {children}
    </div>
  );
}

function LabelledField({ label, children }) {
  return (
    <label style={{ display: 'block', marginBottom: 12 }}>
      <div style={{ fontSize: 12, fontWeight: 500, color: '#475569', marginBottom: 4 }}>{label}</div>
      {children}
    </label>
  );
}

const textInputStyle = {
  width: '100%', padding: '8px 12px', fontSize: 13,
  border: '1px solid #E2E8F0', borderRadius: 8, outline: 'none',
  color: '#1E293B', background: '#FFFFFF', boxSizing: 'border-box',
  fontFamily: 'inherit',
};

const addButtonStyle = {
  display: 'inline-flex', alignItems: 'center', gap: 6,
  marginTop: 8,
  height: 28, padding: '0 10px',
  fontSize: 12, fontWeight: 500, color: '#6366F1',
  background: '#EEF2FF', border: '1px dashed #C7D2FE',
  borderRadius: 6, cursor: 'pointer', fontFamily: 'inherit',
  transition: 'background 120ms, border-color 120ms',
};

const secondaryBtnStyle = {
  display: 'inline-flex', alignItems: 'center', gap: 6,
  marginLeft: 8,
  height: 36, padding: '0 14px',
  fontSize: 13, fontWeight: 500, color: '#475569',
  background: '#FFFFFF', border: '1px solid #E2E8F0', borderRadius: 8,
  cursor: 'pointer', fontFamily: 'inherit',
  transition: 'background 120ms',
};

const dangerBtnStyle = {
  display: 'inline-flex', alignItems: 'center', gap: 6,
  height: 36, padding: '0 14px',
  fontSize: 13, fontWeight: 500, color: '#DC2626',
  background: '#FFFFFF', border: '1px solid #FECACA', borderRadius: 8,
  cursor: 'pointer', fontFamily: 'inherit',
  transition: 'background 120ms',
};
