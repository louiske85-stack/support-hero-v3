import React, { useState, useEffect, useMemo } from 'react';
import { Plus, Power, Edit3, Trash2, X, Copy, AlertTriangle, Zap, ListChecks, Tag, UserCheck, Search } from 'lucide-react';
import {
  RULE_TABS, RULE_EVENTS, CONDITION_FIELDS, OPERATORS, RULE_ACTIONS,
  DEFAULT_RULES, loadRules, saveRules, resetRulesToDefault,
} from './rulesLibrary';

const ACTION_ICON = {
  reply: ListChecks,
  private_note: Edit3,
  assign: UserCheck,
  close: Power,
  tag: Tag,
  high_priority: AlertTriangle,
  snooze: Zap,
};

export default function RulesPanel({ onClose }) {
  const [rules, setRules] = useState(() => loadRules());
  const [activeTab, setActiveTab] = useState('all');
  const [editingId, setEditingId] = useState(null);
  const [search, setSearch] = useState('');

  useEffect(() => { saveRules(rules); }, [rules]);

  const filtered = useMemo(() => {
    let list = rules;
    if (activeTab !== 'all') list = list.filter(r => r.tab === activeTab);
    if (search) {
      const q = search.toLowerCase();
      list = list.filter(r => r.name.toLowerCase().includes(q));
    }
    return list;
  }, [rules, activeTab, search]);

  const toggleRule = (id) => setRules(prev => prev.map(r => r.id === id ? { ...r, enabled: !r.enabled } : r));
  const deleteRule = (id) => setRules(prev => prev.filter(r => r.id !== id));
  const updateRule = (id, patch) => setRules(prev => prev.map(r => r.id === id ? { ...r, ...patch } : r));
  const createRule = () => {
    const newRule = {
      id: `r-${Date.now()}`,
      name: 'Neue Regel',
      enabled: false,
      tab: 'auto_reply',
      event: 'new_conversation',
      conditions: [],
      actions: [],
    };
    setRules(prev => [newRule, ...prev]);
    setEditingId(newRule.id);
  };
  const duplicateRule = (id) => {
    const r = rules.find(x => x.id === id);
    if (!r) return;
    const copy = { ...r, id: `r-${Date.now()}`, name: `${r.name} (Kopie)`, enabled: false };
    setRules(prev => [copy, ...prev]);
  };

  const editingRule = editingId ? rules.find(r => r.id === editingId) : null;

  return (
    <div style={{
      position: 'fixed', inset: 0, zIndex: 1000,
      background: 'rgba(15,23,42,0.4)',
      display: 'flex', alignItems: 'center', justifyContent: 'center',
    }} onClick={onClose}>
      <div
        onClick={(e) => e.stopPropagation()}
        style={{
          width: 'min(96vw, 1080px)', height: 'min(92vh, 800px)',
          background: '#FFFFFF', borderRadius: 14, overflow: 'hidden',
          display: 'flex', flexDirection: 'column',
          boxShadow: '0 24px 48px -12px rgba(15,23,42,0.25)',
        }}
      >
        {/* Header */}
        <div style={{
          height: 56, flexShrink: 0, padding: '0 20px',
          display: 'flex', alignItems: 'center', justifyContent: 'space-between',
          borderBottom: '1px solid #E5E7EB',
        }}>
          <div>
            <div style={{ fontSize: 16, fontWeight: 600, color: '#0F172A' }}>Automatisierungs-Regeln</div>
            <div style={{ fontSize: 12, color: '#64748B', marginTop: 2 }}>
              Regeln laufen bei eingehenden Nachrichten von oben nach unten ab.
            </div>
          </div>
          <button
            onClick={onClose}
            style={{ width: 32, height: 32, borderRadius: 8, border: 'none', background: 'transparent', cursor: 'pointer', color: '#64748B', display: 'inline-flex', alignItems: 'center', justifyContent: 'center' }}
            onMouseEnter={(e) => e.currentTarget.style.background = '#F1F5F9'}
            onMouseLeave={(e) => e.currentTarget.style.background = 'transparent'}
          >
            <X size={16} strokeWidth={1.8} />
          </button>
        </div>

        {/* Body: 2 Pane wenn editing, sonst 1 Pane */}
        <div style={{ flex: 1, display: 'flex', minHeight: 0 }}>
          {/* Rules List */}
          <div style={{
            flex: editingRule ? '0 0 400px' : 1,
            borderRight: editingRule ? '1px solid #E5E7EB' : 'none',
            display: 'flex', flexDirection: 'column', minWidth: 0,
          }}>
            {/* Tabs + Toolbar */}
            <div style={{ padding: '14px 20px 10px', borderBottom: '1px solid #E5E7EB' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 10 }}>
                <div style={{ position: 'relative', flex: 1 }}>
                  <Search size={13} color="#94A3B8" strokeWidth={1.8} style={{ position: 'absolute', left: 10, top: '50%', transform: 'translateY(-50%)' }} />
                  <input
                    value={search} onChange={(e) => setSearch(e.target.value)}
                    placeholder="Regel suchen…"
                    style={{
                      width: '100%', height: 32, fontSize: 12.5,
                      border: '1px solid #E5E7EB', borderRadius: 8,
                      padding: '0 10px 0 30px', color: '#334155', outline: 'none',
                      fontFamily: 'inherit', boxSizing: 'border-box', background: '#FFFFFF',
                    }}
                  />
                </div>
                <button
                  onClick={createRule}
                  style={{
                    height: 32, padding: '0 12px', borderRadius: 8, border: 'none',
                    background: '#645CFF', color: '#FFFFFF', fontSize: 12.5, fontWeight: 500,
                    cursor: 'pointer', fontFamily: 'inherit',
                    display: 'inline-flex', alignItems: 'center', gap: 5,
                  }}
                >
                  <Plus size={12} strokeWidth={2.2} />
                  Neue Regel
                </button>
              </div>

              {/* Tabs */}
              <div style={{ display: 'flex', gap: 4 }}>
                {RULE_TABS.map(t => {
                  const active = activeTab === t.key;
                  return (
                    <button
                      key={t.key}
                      onClick={() => setActiveTab(t.key)}
                      style={{
                        padding: '5px 10px', border: 'none', borderRadius: 6,
                        background: active ? '#F1F5F9' : 'transparent',
                        color: active ? '#0F172A' : '#64748B',
                        fontSize: 12, fontWeight: active ? 600 : 500,
                        cursor: 'pointer', fontFamily: 'inherit',
                      }}
                    >{t.label}</button>
                  );
                })}
              </div>
            </div>

            {/* Rules */}
            <div style={{ flex: 1, overflowY: 'auto', padding: '4px 0' }}>
              {filtered.length === 0 && (
                <div style={{ padding: '40px 20px', textAlign: 'center', color: '#94A3B8', fontSize: 13 }}>
                  Keine Regeln gefunden.
                </div>
              )}
              {filtered.map((r, i) => (
                <RuleRow
                  key={r.id}
                  rule={r}
                  index={i + 1}
                  selected={editingId === r.id}
                  onToggle={() => toggleRule(r.id)}
                  onEdit={() => setEditingId(r.id)}
                  onDuplicate={() => duplicateRule(r.id)}
                  onDelete={() => deleteRule(r.id)}
                />
              ))}
            </div>
          </div>

          {/* Rule-Editor Pane */}
          {editingRule && (
            <div style={{ flex: 1, overflowY: 'auto', minWidth: 0 }}>
              <RuleEditor
                rule={editingRule}
                onChange={(patch) => updateRule(editingRule.id, patch)}
                onClose={() => setEditingId(null)}
              />
            </div>
          )}
        </div>

        {/* Footer */}
        <div style={{
          padding: '10px 20px', borderTop: '1px solid #E5E7EB',
          display: 'flex', alignItems: 'center', justifyContent: 'space-between',
          fontSize: 12, color: '#94A3B8',
        }}>
          <span>{rules.filter(r => r.enabled).length} aktiv · {rules.length} gesamt</span>
          <button
            onClick={() => { if (confirm('Alle Regeln auf Default zurücksetzen?')) setRules(resetRulesToDefault()); }}
            style={{
              background: 'transparent', border: 'none', cursor: 'pointer',
              fontSize: 12, color: '#94A3B8', textDecoration: 'underline', fontFamily: 'inherit',
            }}
          >Auf Default zurücksetzen</button>
        </div>
      </div>
    </div>
  );
}

// ─── Rule-Row ───────────────────────────────────────────────────────────────
function RuleRow({ rule, index, selected, onToggle, onEdit, onDuplicate, onDelete }) {
  const [hov, setHov] = useState(false);
  const eventLabel = RULE_EVENTS.find(e => e.key === rule.event)?.label || rule.event;
  const actionLabels = rule.actions.map(a => RULE_ACTIONS.find(r => r.key === a.type)?.label || a.type).join(', ');

  return (
    <div
      onMouseEnter={() => setHov(true)}
      onMouseLeave={() => setHov(false)}
      onClick={onEdit}
      style={{
        display: 'flex', alignItems: 'center', gap: 10,
        padding: '12px 20px',
        borderLeft: `2px solid ${selected ? '#645CFF' : 'transparent'}`,
        background: selected ? '#F8F7FC' : hov ? '#FAFBFC' : '#FFFFFF',
        borderBottom: '1px solid #F1F5F9',
        cursor: 'pointer',
      }}
    >
      <span style={{
        width: 20, height: 20, borderRadius: 999, flexShrink: 0,
        background: '#F1F5F9', color: '#64748B',
        display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
        fontSize: 10.5, fontWeight: 600, fontVariantNumeric: 'tabular-nums',
      }}>{index}</span>
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <span style={{
            fontSize: 13, fontWeight: 500, color: '#0F172A',
            overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap',
          }}>{rule.name}</span>
          <span style={{
            fontSize: 10, fontWeight: 500,
            color: rule.enabled ? '#16A34A' : '#94A3B8',
            padding: '1px 6px', borderRadius: 999,
            background: rule.enabled ? 'rgba(22,163,74,0.10)' : '#F1F5F9',
            flexShrink: 0,
          }}>{rule.enabled ? 'Live' : 'Pausiert'}</span>
        </div>
        <div style={{ fontSize: 11.5, color: '#64748B', marginTop: 3, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
          <span style={{ color: '#94A3B8' }}>Wenn:</span> {eventLabel}
          {actionLabels && <> · <span style={{ color: '#94A3B8' }}>Dann:</span> {actionLabels}</>}
        </div>
      </div>
      <div style={{ display: 'flex', alignItems: 'center', gap: 4, flexShrink: 0 }} onClick={(e) => e.stopPropagation()}>
        <Switch on={rule.enabled} onChange={onToggle} />
        <MiniBtn Icon={Copy} title="Duplizieren" onClick={onDuplicate} />
        <MiniBtn Icon={Trash2} title="Löschen" onClick={() => { if (confirm(`Regel „${rule.name}" löschen?`)) onDelete(); }} />
      </div>
    </div>
  );
}

function Switch({ on, onChange }) {
  return (
    <button
      onClick={onChange}
      style={{
        width: 30, height: 17, borderRadius: 999,
        background: on ? '#645CFF' : '#CBD5E1',
        position: 'relative', border: 'none', cursor: 'pointer',
        transition: 'background 150ms',
      }}
    >
      <span style={{
        position: 'absolute', top: 2, left: on ? 15 : 2,
        width: 13, height: 13, borderRadius: '50%', background: '#FFFFFF',
        transition: 'left 150ms', boxShadow: '0 1px 2px rgba(15,23,42,0.15)',
      }} />
    </button>
  );
}

function MiniBtn({ Icon, title, onClick }) {
  const [hov, setHov] = useState(false);
  return (
    <button
      title={title}
      onClick={onClick}
      onMouseEnter={() => setHov(true)}
      onMouseLeave={() => setHov(false)}
      style={{
        width: 26, height: 26, borderRadius: 5, border: 'none',
        background: hov ? '#F1F5F9' : 'transparent',
        color: '#94A3B8', cursor: 'pointer',
        display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
      }}
    >
      <Icon size={12} strokeWidth={1.8} />
    </button>
  );
}

// ─── Rule-Editor ────────────────────────────────────────────────────────────
function RuleEditor({ rule, onChange, onClose }) {
  const addCondition = () => {
    onChange({ conditions: [...rule.conditions, { field: 'message_body', op: 'contains_any', value: '' }] });
  };
  const updateCondition = (i, patch) => {
    const next = [...rule.conditions];
    next[i] = { ...next[i], ...patch };
    onChange({ conditions: next });
  };
  const removeCondition = (i) => {
    onChange({ conditions: rule.conditions.filter((_, idx) => idx !== i) });
  };
  const addAction = () => {
    onChange({ actions: [...rule.actions, { type: 'reply', body: '' }] });
  };
  const updateAction = (i, patch) => {
    const next = [...rule.actions];
    next[i] = { ...next[i], ...patch };
    onChange({ actions: next });
  };
  const removeAction = (i) => {
    onChange({ actions: rule.actions.filter((_, idx) => idx !== i) });
  };

  return (
    <div style={{ padding: '24px 28px 32px', display: 'flex', flexDirection: 'column', gap: 24 }}>
      {/* Name */}
      <div>
        <Label>Name</Label>
        <input
          value={rule.name}
          onChange={(e) => onChange({ name: e.target.value })}
          style={inputStyle}
        />
      </div>

      {/* Wann (Event) */}
      <div>
        <Label>Wenn</Label>
        <select
          value={rule.event}
          onChange={(e) => onChange({ event: e.target.value })}
          style={{ ...inputStyle, cursor: 'pointer' }}
        >
          {RULE_EVENTS.map(e => <option key={e.key} value={e.key}>{e.label}</option>)}
        </select>
      </div>

      {/* If (Conditions) */}
      <div>
        <Label>Und wenn (alle Bedingungen müssen erfüllt sein)</Label>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
          {rule.conditions.length === 0 && (
            <div style={{ fontSize: 12, color: '#94A3B8', fontStyle: 'italic', marginBottom: 4 }}>
              Keine Bedingung → Regel läuft bei jedem passenden Event.
            </div>
          )}
          {rule.conditions.map((c, i) => (
            <ConditionRow
              key={i}
              condition={c}
              onChange={(patch) => updateCondition(i, patch)}
              onRemove={() => removeCondition(i)}
              isFirst={i === 0}
            />
          ))}
          <button
            onClick={addCondition}
            style={{
              alignSelf: 'flex-start',
              padding: '6px 12px', borderRadius: 6, border: '1px dashed #CBD5E1',
              background: 'transparent', color: '#64748B',
              fontSize: 12, fontWeight: 500, cursor: 'pointer', fontFamily: 'inherit',
              display: 'inline-flex', alignItems: 'center', gap: 5, marginTop: 4,
            }}
          >
            <Plus size={11} strokeWidth={2} />
            Bedingung hinzufügen
          </button>
        </div>
      </div>

      {/* Actions */}
      <div>
        <Label>Dann</Label>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          {rule.actions.length === 0 && (
            <div style={{ fontSize: 12, color: '#94A3B8', fontStyle: 'italic' }}>
              Noch keine Aktion definiert.
            </div>
          )}
          {rule.actions.map((a, i) => (
            <ActionRow
              key={i}
              action={a}
              onChange={(patch) => updateAction(i, patch)}
              onRemove={() => removeAction(i)}
            />
          ))}
          <button
            onClick={addAction}
            style={{
              alignSelf: 'flex-start',
              padding: '6px 12px', borderRadius: 6, border: '1px dashed #CBD5E1',
              background: 'transparent', color: '#64748B',
              fontSize: 12, fontWeight: 500, cursor: 'pointer', fontFamily: 'inherit',
              display: 'inline-flex', alignItems: 'center', gap: 5, marginTop: 4,
            }}
          >
            <Plus size={11} strokeWidth={2} />
            Aktion hinzufügen
          </button>
        </div>
      </div>

      {/* Skip-Subsequent Toggle */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
        <Switch on={!!rule.skipSubsequent} onChange={() => onChange({ skipSubsequent: !rule.skipSubsequent })} />
        <div style={{ fontSize: 13, color: '#334155' }}>
          Nachfolgende Regeln überspringen, wenn diese Regel greift.
          <div style={{ fontSize: 11, color: '#94A3B8', marginTop: 2 }}>
            Hilfreich um deterministisches Verhalten zu erzwingen (z.B. bei Spam-Filter).
          </div>
        </div>
      </div>

      {/* Close btn */}
      <div style={{ borderTop: '1px solid #F1F5F9', paddingTop: 16, display: 'flex', justifyContent: 'flex-end' }}>
        <button
          onClick={onClose}
          style={{
            height: 34, padding: '0 16px', borderRadius: 8,
            border: '1px solid #E2E8F0', background: '#FFFFFF',
            color: '#334155', fontSize: 12.5, fontWeight: 500,
            cursor: 'pointer', fontFamily: 'inherit',
          }}
        >Fertig</button>
      </div>
    </div>
  );
}

function ConditionRow({ condition, onChange, onRemove, isFirst }) {
  const field = CONDITION_FIELDS.find(f => f.key === condition.field);
  const ops = field ? OPERATORS[field.type] : OPERATORS.string;
  const needsValue = condition.op !== 'is_true' && condition.op !== 'is_false';

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
      {!isFirst && <div style={{ fontSize: 11, fontWeight: 600, color: '#94A3B8', letterSpacing: '.04em' }}>UND</div>}
      <div style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
        <select
          value={condition.field}
          onChange={(e) => {
            const f = CONDITION_FIELDS.find(x => x.key === e.target.value);
            onChange({ field: e.target.value, op: OPERATORS[f.type][0].key, value: '' });
          }}
          style={{ ...inputStyle, width: 190, flexShrink: 0 }}
        >
          {CONDITION_FIELDS.map(f => <option key={f.key} value={f.key}>{f.label}</option>)}
        </select>
        <select
          value={condition.op}
          onChange={(e) => onChange({ op: e.target.value })}
          style={{ ...inputStyle, width: 170, flexShrink: 0 }}
        >
          {ops.map(o => <option key={o.key} value={o.key}>{o.label}</option>)}
        </select>
        {needsValue && (
          <input
            value={condition.value || ''}
            onChange={(e) => onChange({ value: e.target.value })}
            placeholder={field?.type === 'string' ? 'Komma-getrennte Werte' : ''}
            style={{ ...inputStyle, flex: 1 }}
          />
        )}
        <button
          onClick={onRemove}
          title="Entfernen"
          style={{
            width: 30, height: 30, borderRadius: 6, border: 'none',
            background: 'transparent', color: '#CBD5E1', cursor: 'pointer',
            display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
          }}
          onMouseEnter={(e) => { e.currentTarget.style.background = '#FEF2F2'; e.currentTarget.style.color = '#EF4444'; }}
          onMouseLeave={(e) => { e.currentTarget.style.background = 'transparent'; e.currentTarget.style.color = '#CBD5E1'; }}
        >
          <X size={13} strokeWidth={2} />
        </button>
      </div>
    </div>
  );
}

function ActionRow({ action, onChange, onRemove }) {
  const def = RULE_ACTIONS.find(a => a.key === action.type);
  return (
    <div style={{
      border: '1px solid #E5E7EB', borderRadius: 8, padding: 10,
      background: '#FFFFFF',
    }}>
      <div style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
        <select
          value={action.type}
          onChange={(e) => onChange({ type: e.target.value })}
          style={{ ...inputStyle, flex: 1 }}
        >
          {RULE_ACTIONS.map(a => <option key={a.key} value={a.key}>{a.label}</option>)}
        </select>
        <button
          onClick={onRemove}
          title="Entfernen"
          style={{
            width: 30, height: 30, borderRadius: 6, border: 'none',
            background: 'transparent', color: '#CBD5E1', cursor: 'pointer',
            display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
          }}
          onMouseEnter={(e) => { e.currentTarget.style.background = '#FEF2F2'; e.currentTarget.style.color = '#EF4444'; }}
          onMouseLeave={(e) => { e.currentTarget.style.background = 'transparent'; e.currentTarget.style.color = '#CBD5E1'; }}
        >
          <X size={13} strokeWidth={2} />
        </button>
      </div>

      {def?.hasSubject && (
        <input
          placeholder="Betreff (optional)"
          value={action.subject || ''}
          onChange={(e) => onChange({ subject: e.target.value })}
          style={{ ...inputStyle, marginTop: 8 }}
        />
      )}
      {def?.hasBody && (
        <textarea
          placeholder="Nachricht … nutze %Vorname%, %Bestellnummer%, %Trackingnummer% etc."
          value={action.body || ''}
          onChange={(e) => onChange({ body: e.target.value })}
          rows={4}
          style={{
            ...inputStyle, marginTop: 8, height: 'auto',
            resize: 'vertical', lineHeight: 1.5,
          }}
        />
      )}
      {def?.needsTag && (
        <input
          placeholder="Tag-Name"
          value={action.value || ''}
          onChange={(e) => onChange({ value: e.target.value })}
          style={{ ...inputStyle, marginTop: 8 }}
        />
      )}
      {def?.needsAssignee && (
        <input
          placeholder="Team oder Agent (z.B. team:customer_support)"
          value={action.value || ''}
          onChange={(e) => onChange({ value: e.target.value })}
          style={{ ...inputStyle, marginTop: 8 }}
        />
      )}
      {def?.needsDuration && (
        <input
          placeholder="z.B. 24h, 3d, 1w"
          value={action.value || ''}
          onChange={(e) => onChange({ value: e.target.value })}
          style={{ ...inputStyle, marginTop: 8 }}
        />
      )}
      {def?.needsUrl && (
        <input
          placeholder="https://…"
          value={action.value || ''}
          onChange={(e) => onChange({ value: e.target.value })}
          style={{ ...inputStyle, marginTop: 8 }}
        />
      )}
    </div>
  );
}

function Label({ children }) {
  return <div style={{
    fontSize: 11, fontWeight: 600, color: '#6B7280',
    textTransform: 'uppercase', letterSpacing: '.05em',
    marginBottom: 8,
  }}>{children}</div>;
}

const inputStyle = {
  height: 32, padding: '0 10px',
  border: '1px solid #E5E7EB', borderRadius: 6,
  fontSize: 12.5, color: '#334155', outline: 'none',
  fontFamily: 'inherit', boxSizing: 'border-box',
  background: '#FFFFFF', width: '100%',
};
