import React, { useState } from 'react';
import { X, Trash2, Plus, Save } from 'lucide-react';
import { T } from '@/components/returns-settings/SettingsPageShell';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';

const FIELDS = [
  { value: 'cltv', label: 'Shopify CLTV (€)' },
  { value: 'orders', label: 'Bestellanzahl' },
  { value: 'email_domain', label: 'E-Mail Domain' },
  { value: 'subject', label: 'Betreff' },
  { value: 'channel', label: 'Kanal' },
  { value: 'language', label: 'Sprache' },
];
const OPERATORS = [
  { value: 'gt', label: 'größer als' },
  { value: 'lt', label: 'kleiner als' },
  { value: 'eq', label: 'gleich' },
  { value: 'neq', label: 'ungleich' },
  { value: 'contains', label: 'enthält' },
  { value: 'starts_with', label: 'beginnt mit' },
];
const PRIO_OPTIONS = [
  { key: 'urgent', label: 'Urgent', color: '#EF4444' },
  { key: 'high', label: 'High', color: '#F59E0B' },
  { key: 'medium', label: 'Medium', color: '#FBBF24' },
  { key: 'low', label: 'Low', color: '#94A3B8' },
];

const inputStyle = {
  width: '100%', padding: '8px 10px',
  border: `1px solid ${T.line}`, borderRadius: 7,
  fontSize: 13, color: T.text, outline: 'none', background: T.surface,
  fontFamily: 'inherit', letterSpacing: '-0.005em',
  transition: 'border-color 100ms, box-shadow 100ms',
};

export default function PriorityRuleSlideOver({ rule, onSave, onDelete, onClose }) {
  const [data, setData] = useState({ ...rule });
  const update = (key, val) => setData(prev => ({ ...prev, [key]: val }));

  const conditions = data.conditions || [];
  const addCondition = () => update('conditions', [...conditions, { field: FIELDS[0].value, operator: 'gt', value: '' }]);
  const removeCondition = (i) => update('conditions', conditions.filter((_, idx) => idx !== i));
  const updateCondition = (i, key, val) => {
    const next = [...conditions];
    next[i] = { ...next[i], [key]: val };
    update('conditions', next);
  };

  return (
    <div style={{ position: 'fixed', inset: 0, zIndex: 100, display: 'flex', justifyContent: 'flex-end' }}>
      <div onClick={onClose} style={{ position: 'absolute', inset: 0, background: 'rgba(15,23,42,0.25)' }} />
      <div style={{
        position: 'relative', width: 540, maxWidth: '100vw', background: T.surface,
        boxShadow: '-8px 0 32px rgba(15,23,42,0.08)', display: 'flex', flexDirection: 'column',
        overflow: 'hidden',
      }}>
        {/* Header */}
        <div style={{
          display: 'flex', alignItems: 'center', justifyContent: 'space-between',
          padding: '18px 24px', borderBottom: `1px solid ${T.line}`,
        }}>
          <span style={{ fontSize: 15, fontWeight: 600, color: T.text, letterSpacing: '-0.01em' }}>
            {data.id ? 'Regel bearbeiten' : 'Neue Regel'}
          </span>
          <button onClick={onClose} style={{
            background: 'none', border: 'none', cursor: 'pointer', padding: 4,
            borderRadius: 6, display: 'flex', alignItems: 'center', justifyContent: 'center',
          }}>
            <X size={16} color={T.textMuted} strokeWidth={1.8} />
          </button>
        </div>

        {/* Content */}
        <div style={{ flex: 1, overflowY: 'auto', padding: 24, display: 'flex', flexDirection: 'column', gap: 20 }}>
          <Field label="Name">
            <input value={data.name || ''} onChange={e => update('name', e.target.value)} placeholder="z.B. Hoher Kundenwert" style={inputStyle} />
          </Field>
          <Field label="Beschreibung">
            <input value={data.description || ''} onChange={e => update('description', e.target.value)} placeholder="Optional" style={inputStyle} />
          </Field>

          {/* Logic toggle */}
          <div>
            <span style={{ fontSize: 12.5, fontWeight: 600, color: T.text, marginBottom: 8, display: 'block', letterSpacing: '-0.005em' }}>
              Verknüpfung
            </span>
            <div style={{
              display: 'inline-flex', background: T.softer, borderRadius: 8, padding: 3,
              border: `1px solid ${T.lineFaint}`,
            }}>
              {[{ key: 'and', label: 'ALLE Bedingungen (UND)' }, { key: 'or', label: 'EINE Bedingung (ODER)' }].map(opt => {
                const active = data.logic === opt.key;
                return (
                  <button key={opt.key} onClick={() => update('logic', opt.key)}
                    style={{
                      padding: '6px 14px', fontSize: 12, fontWeight: 500,
                      border: 'none', borderRadius: 6, cursor: 'pointer',
                      background: active ? T.surface : 'transparent',
                      color: active ? T.text : T.textMuted,
                      boxShadow: active ? '0 1px 2px rgba(15,23,42,0.06)' : 'none',
                      fontFamily: 'inherit', letterSpacing: '-0.005em',
                      transition: 'all 120ms',
                    }}>
                    {opt.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Conditions */}
          <div>
            <span style={{ fontSize: 12.5, fontWeight: 600, color: T.text, marginBottom: 8, display: 'block', letterSpacing: '-0.005em' }}>
              Bedingungen
            </span>

            {conditions.length === 0 && (
              <div style={{
                padding: '14px 12px', textAlign: 'center',
                background: T.soft, border: `1px dashed ${T.line}`, borderRadius: 8,
                fontSize: 12.5, color: T.textMuted, marginBottom: 8,
              }}>
                Noch keine Bedingungen — füge mindestens eine hinzu.
              </div>
            )}

            {conditions.map((cond, i) => (
              <div key={i} style={{ display: 'flex', gap: 8, marginBottom: 8, alignItems: 'center' }}>
                <div style={{ flex: 1.4, minWidth: 0 }}>
                  <Select value={cond.field} onValueChange={v => updateCondition(i, 'field', v)}>
                    <SelectTrigger className="h-9 text-[13px]"><SelectValue /></SelectTrigger>
                    <SelectContent>
                      {FIELDS.map(f => <SelectItem key={f.value} value={f.value} className="text-[13px]">{f.label}</SelectItem>)}
                    </SelectContent>
                  </Select>
                </div>
                <div style={{ width: 130, flexShrink: 0 }}>
                  <Select value={cond.operator} onValueChange={v => updateCondition(i, 'operator', v)}>
                    <SelectTrigger className="h-9 text-[13px]"><SelectValue /></SelectTrigger>
                    <SelectContent>
                      {OPERATORS.map(o => <SelectItem key={o.value} value={o.value} className="text-[13px]">{o.label}</SelectItem>)}
                    </SelectContent>
                  </Select>
                </div>
                <input value={cond.value} onChange={e => updateCondition(i, 'value', e.target.value)} placeholder="Wert" style={{ ...inputStyle, flex: 1 }} />
                <button
                  onClick={() => removeCondition(i)}
                  style={{
                    background: 'transparent', border: `1px solid ${T.lineFaint}`,
                    cursor: 'pointer', padding: 6, borderRadius: 6,
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    flexShrink: 0, transition: 'all 100ms',
                  }}
                  onMouseEnter={e => { e.currentTarget.style.background = '#FEF2F2'; e.currentTarget.style.borderColor = '#FECACA'; }}
                  onMouseLeave={e => { e.currentTarget.style.background = 'transparent'; e.currentTarget.style.borderColor = T.lineFaint; }}
                >
                  <Trash2 size={13} color="#EF4444" strokeWidth={1.8} />
                </button>
              </div>
            ))}

            <button
              onClick={addCondition}
              style={{
                fontSize: 12.5, color: T.accent, background: 'transparent',
                border: `1px dashed ${T.line}`, cursor: 'pointer', fontWeight: 500,
                display: 'inline-flex', alignItems: 'center', gap: 6,
                padding: '7px 12px', borderRadius: 7,
                fontFamily: 'inherit', letterSpacing: '-0.005em',
                transition: 'all 120ms',
              }}
              onMouseEnter={e => { e.currentTarget.style.background = '#EEF2FF'; e.currentTarget.style.borderColor = '#C7D2FE'; }}
              onMouseLeave={e => { e.currentTarget.style.background = 'transparent'; e.currentTarget.style.borderColor = T.line; }}
            >
              <Plus size={13} strokeWidth={1.8} /> Bedingung hinzufügen
            </button>
          </div>

          {/* Priority selection */}
          <div>
            <span style={{ fontSize: 12.5, fontWeight: 600, color: T.text, marginBottom: 8, display: 'block', letterSpacing: '-0.005em' }}>
              Ergebnis-Priorität
            </span>
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
              {PRIO_OPTIONS.map(p => {
                const active = data.priority === p.key;
                return (
                  <button key={p.key} onClick={() => update('priority', p.key)}
                    style={{
                      padding: '9px 18px', fontSize: 12.5, fontWeight: 600,
                      borderRadius: 8, cursor: 'pointer',
                      border: active ? `1px solid ${p.color}` : `1px solid ${T.line}`,
                      color: active ? p.color : T.textMuted,
                      background: active ? p.color + '14' : T.surface,
                      fontFamily: 'inherit', letterSpacing: '-0.005em',
                      transition: 'all 120ms',
                    }}
                    onMouseEnter={e => { if (!active) e.currentTarget.style.background = T.soft; }}
                    onMouseLeave={e => { if (!active) e.currentTarget.style.background = T.surface; }}
                  >
                    {p.label}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Footer */}
        <div style={{
          display: 'flex', alignItems: 'center', justifyContent: 'space-between',
          padding: '14px 24px', borderTop: `1px solid ${T.line}`, background: T.soft,
        }}>
          <div>
            {onDelete && (
              <button onClick={onDelete} style={{
                fontSize: 12.5, color: '#EF4444', background: 'transparent',
                border: 'none', cursor: 'pointer', fontWeight: 500,
                fontFamily: 'inherit', padding: '6px 2px',
              }}>
                Löschen
              </button>
            )}
          </div>
          <div style={{ display: 'flex', gap: 8 }}>
            <button onClick={onClose} style={{
              padding: '8px 14px', fontSize: 12.5, fontWeight: 500,
              color: T.textMuted, background: T.surface,
              border: `1px solid ${T.line}`, borderRadius: 7, cursor: 'pointer',
              fontFamily: 'inherit', letterSpacing: '-0.005em',
            }}>
              Abbrechen
            </button>
            <button
              type="button"
              onClick={() => onSave(data)}
              style={{
                display: 'inline-flex', alignItems: 'center', gap: 6,
                height: 32, padding: '0 14px',
                fontSize: 12.5, fontWeight: 500,
                color: '#FFFFFF', background: T.accent,
                border: 'none', borderRadius: 7,
                cursor: 'pointer',
                boxShadow: `0 1px 2px ${T.accentDim}`,
                fontFamily: 'inherit', letterSpacing: '-0.005em',
                transition: 'background 120ms',
              }}
              onMouseEnter={e => (e.currentTarget.style.background = '#4F46E5')}
              onMouseLeave={e => (e.currentTarget.style.background = T.accent)}
            >
              <Save size={14} strokeWidth={1.8} />
              Speichern
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

function Field({ label, children }) {
  return (
    <div>
      <span style={{
        fontSize: 12.5, fontWeight: 600, color: T.text,
        marginBottom: 6, display: 'block', letterSpacing: '-0.005em',
      }}>{label}</span>
      {children}
    </div>
  );
}
