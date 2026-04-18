import React, { useState } from 'react';
import { X, Trash2, Plus } from 'lucide-react';

const FIELDS = ['Shopify CLTV (€)', 'Bestellanzahl', 'E-Mail Domain', 'Betreff', 'Kanal', 'Sprache'];
const OPERATORS = ['>', '<', '=', '!=', 'enthält', 'beginnt mit'];
const PRIO_OPTIONS = [
  { key: 'urgent', label: 'Urgent', color: '#EF4444' },
  { key: 'high', label: 'High', color: '#F59E0B' },
  { key: 'medium', label: 'Medium', color: '#FBBF24' },
  { key: 'low', label: 'Low', color: '#94A3B8' },
];

const inputStyle = {
  width: '100%', padding: '8px 10px', border: '1px solid #E2E8F0', borderRadius: 6,
  fontSize: 13, color: '#0F172A', outline: 'none', background: '#FFF',
};

export default function PriorityRuleSlideOver({ rule, onSave, onDelete, onClose }) {
  const [data, setData] = useState({ ...rule });
  const update = (key, val) => setData(prev => ({ ...prev, [key]: val }));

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
            {data.id ? 'Rule bearbeiten' : 'Neue Rule'}
          </span>
          <button onClick={onClose} style={{ background: 'none', border: 'none', cursor: 'pointer', padding: 4 }}>
            <X size={18} color="#64748B" />
          </button>
        </div>

        {/* Content */}
        <div style={{ flex: 1, overflowY: 'auto', padding: 24, display: 'flex', flexDirection: 'column', gap: 20 }}>
          <Field label="Name">
            <input value={data.name} onChange={e => update('name', e.target.value)} placeholder="z.B. Hoher Kundenwert" style={inputStyle} />
          </Field>
          <Field label="Beschreibung">
            <input value={data.description || ''} onChange={e => update('description', e.target.value)} placeholder="Optional" style={inputStyle} />
          </Field>

          {/* Logic toggle */}
          <div>
            <span style={{ fontSize: 13, fontWeight: 600, color: '#0F172A', marginBottom: 8, display: 'block' }}>Verknüpfung</span>
            <div style={{ display: 'flex', gap: 0, background: '#F1F5F9', borderRadius: 6, padding: 2, width: 'fit-content' }}>
              {[{ key: 'and', label: 'ALLE Bedingungen (UND)' }, { key: 'or', label: 'EINE Bedingung (ODER)' }].map(opt => (
                <button key={opt.key} onClick={() => update('logic', opt.key)}
                  style={{
                    padding: '6px 14px', fontSize: 12, fontWeight: 500, border: 'none', borderRadius: 4, cursor: 'pointer',
                    background: data.logic === opt.key ? '#FFF' : 'transparent',
                    color: data.logic === opt.key ? '#0F172A' : '#64748B',
                    boxShadow: data.logic === opt.key ? '0 1px 2px rgba(0,0,0,0.06)' : 'none',
                  }}>
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          {/* Conditions */}
          <div>
            <span style={{ fontSize: 13, fontWeight: 600, color: '#0F172A', marginBottom: 8, display: 'block' }}>Bedingungen</span>
            {conditions.map((cond, i) => (
              <div key={i} style={{ display: 'flex', gap: 8, marginBottom: 8, alignItems: 'center' }}>
                <select value={cond.field} onChange={e => updateCondition(i, 'field', e.target.value)} style={{ ...inputStyle, width: 'auto', flex: 1 }}>
                  {FIELDS.map(f => <option key={f} value={f}>{f}</option>)}
                </select>
                <select value={cond.operator} onChange={e => updateCondition(i, 'operator', e.target.value)} style={{ ...inputStyle, width: 80 }}>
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

          {/* Priority selection */}
          <div>
            <span style={{ fontSize: 13, fontWeight: 600, color: '#0F172A', marginBottom: 8, display: 'block' }}>Ergebnis-Priorität</span>
            <div style={{ display: 'flex', gap: 8 }}>
              {PRIO_OPTIONS.map(p => (
                <button key={p.key} onClick={() => update('priority', p.key)}
                  style={{
                    padding: '8px 18px', fontSize: 13, fontWeight: 600, borderRadius: 6, cursor: 'pointer',
                    border: data.priority === p.key ? `2px solid ${p.color}` : '1px solid #E2E8F0',
                    color: data.priority === p.key ? p.color : '#64748B',
                    background: data.priority === p.key ? p.color + '10' : '#FFF',
                    transition: 'all 100ms',
                  }}>
                  {p.label}
                </button>
              ))}
            </div>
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