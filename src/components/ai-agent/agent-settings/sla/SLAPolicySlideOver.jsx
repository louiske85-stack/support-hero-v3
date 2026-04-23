import React, { useState } from 'react';
import { X, Trash2, Plus, Save } from 'lucide-react';
import { T, Toggle } from '@/components/returns-settings/SettingsPageShell';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';

const PRIO_KEYS = ['urgent', 'high', 'medium', 'low'];
const PRIO_LABELS = { urgent: 'Urgent', high: 'High', medium: 'Medium', low: 'Low' };
const PRIO_COLORS = { urgent: '#EF4444', high: '#F59E0B', medium: '#FBBF24', low: '#94A3B8' };

const FIELDS = [
  { value: 'cltv', label: 'Shopify CLTV (€)' },
  { value: 'orders', label: 'Bestellanzahl' },
  { value: 'email_domain', label: 'E-Mail Domain' },
  { value: 'priority', label: 'Priorität' },
  { value: 'channel', label: 'Kanal' },
];
const OPERATORS = [
  { value: 'gt', label: 'größer als' },
  { value: 'lt', label: 'kleiner als' },
  { value: 'eq', label: 'gleich' },
  { value: 'neq', label: 'ungleich' },
  { value: 'contains', label: 'enthält' },
];

const inputStyle = {
  width: '100%', padding: '8px 10px',
  border: `1px solid ${T.line}`, borderRadius: 7,
  fontSize: 13, color: T.text, outline: 'none', background: T.surface,
  fontFamily: 'inherit', letterSpacing: '-0.005em',
  transition: 'border-color 100ms, box-shadow 100ms',
};

export default function SLAPolicySlideOver({ policy, onSave, onDelete, onClose }) {
  const [data, setData] = useState({ ...policy });
  const update = (key, val) => setData(prev => ({ ...prev, [key]: val }));

  const updateTime = (prio, field, val) => {
    const times = { ...data.times };
    times[prio] = { ...times[prio], [field]: val };
    update('times', times);
  };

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
            {data.id ? 'Policy bearbeiten' : 'Neue Policy'}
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
            <input value={data.name || ''} onChange={e => update('name', e.target.value)} placeholder="z.B. VIP Kunden" style={inputStyle} />
          </Field>
          <Field label="Beschreibung">
            <input value={data.description || ''} onChange={e => update('description', e.target.value)} placeholder="Optional" style={inputStyle} />
          </Field>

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
                Noch keine Bedingungen — gilt als Default-Policy für alle Tickets.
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

          {/* Times per priority */}
          <div>
            <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between', marginBottom: 8 }}>
              <span style={{ fontSize: 12.5, fontWeight: 600, color: T.text, letterSpacing: '-0.005em' }}>
                Zeitangaben pro Priorität
              </span>
              <span style={{ fontSize: 11, color: T.textFaint, letterSpacing: '-0.005em' }}>
                z.B. 15m · 1h · 4h · 24h
              </span>
            </div>
            <div style={{
              background: T.soft, border: `1px solid ${T.lineFaint}`, borderRadius: 10,
              padding: 12, display: 'flex', flexDirection: 'column', gap: 8,
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <span style={{ width: 70, flexShrink: 0 }} />
                <span style={{ flex: 1, fontSize: 11, fontWeight: 600, color: T.textMuted, textTransform: 'uppercase', letterSpacing: '0.4px' }}>Erstantwort</span>
                <span style={{ flex: 1, fontSize: 11, fontWeight: 600, color: T.textMuted, textTransform: 'uppercase', letterSpacing: '0.4px' }}>Lösung</span>
              </div>
              {PRIO_KEYS.map(k => (
                <div key={k} style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  <span style={{
                    width: 70, flexShrink: 0,
                    fontSize: 12.5, fontWeight: 600, color: PRIO_COLORS[k],
                    letterSpacing: '-0.005em',
                  }}>{PRIO_LABELS[k]}</span>
                  <input value={data.times?.[k]?.first || ''} onChange={e => updateTime(k, 'first', e.target.value)} placeholder="—" style={{ ...inputStyle, flex: 1 }} />
                  <input value={data.times?.[k]?.resolve || ''} onChange={e => updateTime(k, 'resolve', e.target.value)} placeholder="—" style={{ ...inputStyle, flex: 1 }} />
                </div>
              ))}
            </div>
          </div>

          {/* Business Hours */}
          <div style={{
            display: 'flex', alignItems: 'center', justifyContent: 'space-between',
            padding: '12px 14px', background: T.soft, borderRadius: 10,
            border: `1px solid ${T.lineFaint}`,
          }}>
            <div>
              <div style={{ fontSize: 13, fontWeight: 500, color: T.text, letterSpacing: '-0.005em' }}>
                Business Hours berücksichtigen
              </div>
              <div style={{ fontSize: 11.5, color: T.textMuted, marginTop: 2 }}>
                SLAs zählen nur während der hinterlegten Geschäftszeiten.
              </div>
            </div>
            <Toggle checked={data.businessHours !== false} onChange={v => update('businessHours', v)} />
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
