import React, { useState } from 'react';
import { X, Trash2, Plus } from 'lucide-react';

const PRIO_KEYS = ['urgent', 'high', 'medium', 'low'];
const PRIO_LABELS = { urgent: 'Urgent', high: 'High', medium: 'Medium', low: 'Low' };
const PRIO_COLORS = { urgent: '#EF4444', high: '#F59E0B', medium: '#FBBF24', low: '#94A3B8' };
const FIELDS = ['Shopify CLTV (€)', 'Bestellanzahl', 'E-Mail Domain', 'Priorität', 'Kanal'];
const OPERATORS = ['>', '<', '=', '!=', 'enthält'];

const inputStyle = {
  width: '100%', padding: '8px 10px', border: '1px solid #E2E8F0', borderRadius: 6,
  fontSize: 13, color: '#0F172A', outline: 'none', background: '#FFF',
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
  const addCondition = () => update('conditions', [...conditions, { field: FIELDS[0], operator: '>', value: '' }]);
  const removeCondition = (i) => update('conditions', conditions.filter((_, idx) => idx !== i));
  const updateCondition = (i, key, val) => {
    const next = [...conditions];
    next[i] = { ...next[i], [key]: val };
    update('conditions', next);
  };

  return (
    <div style={{ position: 'fixed', inset: 0, zIndex: 100, display: 'flex', justifyContent: 'flex-end' }}>
      <div onClick={onClose} style={{ position: 'absolute', inset: 0, background: 'rgba(0,0,0,0.2)' }} />
      <div style={{
        position: 'relative', width: 520, maxWidth: '100vw', background: '#FFF',
        boxShadow: '-4px 0 24px rgba(0,0,0,0.08)', display: 'flex', flexDirection: 'column',
        overflow: 'hidden',
      }}>
        {/* Header */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '18px 24px', borderBottom: '1px solid #E2E8F0' }}>
          <span style={{ fontSize: 16, fontWeight: 600, color: '#0F172A' }}>
            {data.id ? 'Policy bearbeiten' : 'Neue Policy'}
          </span>
          <button onClick={onClose} style={{ background: 'none', border: 'none', cursor: 'pointer', padding: 4 }}>
            <X size={18} color="#64748B" />
          </button>
        </div>

        {/* Content */}
        <div style={{ flex: 1, overflowY: 'auto', padding: 24, display: 'flex', flexDirection: 'column', gap: 20 }}>
          <Field label="Name">
            <input value={data.name} onChange={e => update('name', e.target.value)} placeholder="z.B. VIP Kunden" style={inputStyle} />
          </Field>
          <Field label="Beschreibung">
            <input value={data.description || ''} onChange={e => update('description', e.target.value)} placeholder="Optional" style={inputStyle} />
          </Field>

          {/* Conditions */}
          <div>
            <span style={{ fontSize: 13, fontWeight: 600, color: '#0F172A', marginBottom: 8, display: 'block' }}>Bedingungen</span>
            {conditions.map((cond, i) => (
              <div key={i} style={{ display: 'flex', gap: 8, marginBottom: 8, alignItems: 'center' }}>
                <select value={cond.field} onChange={e => updateCondition(i, 'field', e.target.value)} style={{ ...inputStyle, width: 'auto', flex: 1 }}>
                  {FIELDS.map(f => <option key={f} value={f}>{f}</option>)}
                </select>
                <select value={cond.operator} onChange={e => updateCondition(i, 'operator', e.target.value)} style={{ ...inputStyle, width: 70 }}>
                  {OPERATORS.map(o => <option key={o} value={o}>{o}</option>)}
                </select>
                <input value={cond.value} onChange={e => updateCondition(i, 'value', e.target.value)} placeholder="Wert" style={{ ...inputStyle, flex: 1 }} />
                <button onClick={() => removeCondition(i)} style={{ background: 'none', border: 'none', cursor: 'pointer', padding: 4 }}>
                  <Trash2 size={14} color="#EF4444" />
                </button>
              </div>
            ))}
            <button onClick={addCondition} style={{ fontSize: 13, color: '#645CFF', background: 'none', border: 'none', cursor: 'pointer', fontWeight: 500, display: 'flex', alignItems: 'center', gap: 4, padding: 0 }}>
              <Plus size={14} /> Bedingung hinzufügen
            </button>
          </div>

          {/* Times per priority */}
          <div>
            <span style={{ fontSize: 13, fontWeight: 600, color: '#0F172A', marginBottom: 8, display: 'block' }}>Zeitangaben pro Priorität</span>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              {PRIO_KEYS.map(k => (
                <div key={k} style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  <span style={{ width: 65, fontSize: 13, fontWeight: 600, color: PRIO_COLORS[k] }}>{PRIO_LABELS[k]}</span>
                  <input value={data.times?.[k]?.first || ''} onChange={e => updateTime(k, 'first', e.target.value)} placeholder="Erstantwort" style={{ ...inputStyle, flex: 1 }} />
                  <input value={data.times?.[k]?.resolve || ''} onChange={e => updateTime(k, 'resolve', e.target.value)} placeholder="Lösung" style={{ ...inputStyle, flex: 1 }} />
                </div>
              ))}
            </div>
            <div style={{ fontSize: 11, color: '#94A3B8', marginTop: 6 }}>z.B. 15m, 1h, 4h, 24h, 48h</div>
          </div>

          {/* Business Hours */}
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <span style={{ fontSize: 13, fontWeight: 500, color: '#0F172A' }}>Business Hours berücksichtigen</span>
            <ToggleSwitch checked={data.businessHours !== false} onChange={v => update('businessHours', v)} />
          </div>
        </div>

        {/* Footer */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '16px 24px', borderTop: '1px solid #E2E8F0' }}>
          <div>
            {onDelete && (
              <button onClick={onDelete} style={{ fontSize: 13, color: '#EF4444', background: 'none', border: 'none', cursor: 'pointer', fontWeight: 500 }}>
                Löschen
              </button>
            )}
          </div>
          <div style={{ display: 'flex', gap: 8 }}>
            <button onClick={onClose} style={{ padding: '8px 16px', fontSize: 13, fontWeight: 500, color: '#64748B', background: '#FFF', border: '1px solid #E2E8F0', borderRadius: 6, cursor: 'pointer' }}>
              Abbrechen
            </button>
            <button onClick={() => onSave(data)} style={{ padding: '8px 18px', fontSize: 13, fontWeight: 500, color: '#FFF', background: '#645CFF', border: 'none', borderRadius: 6, cursor: 'pointer' }}>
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
      <span style={{ fontSize: 13, fontWeight: 600, color: '#0F172A', marginBottom: 6, display: 'block' }}>{label}</span>
      {children}
    </div>
  );
}

function ToggleSwitch({ checked, onChange }) {
  return (
    <button onClick={() => onChange(!checked)} style={{
      width: 40, height: 22, borderRadius: 11, border: 'none', cursor: 'pointer',
      background: checked ? '#645CFF' : '#CBD5E1', transition: 'background 150ms',
      position: 'relative', flexShrink: 0,
    }}>
      <div style={{
        width: 16, height: 16, borderRadius: '50%', background: '#FFF',
        position: 'absolute', top: 3, left: checked ? 21 : 3, transition: 'left 150ms',
        boxShadow: '0 1px 3px rgba(0,0,0,0.15)',
      }} />
    </button>
  );
}