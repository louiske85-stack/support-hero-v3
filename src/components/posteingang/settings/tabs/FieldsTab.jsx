import React, { useState, useEffect } from 'react';
import { Plus, Trash2, Edit3, Lock } from 'lucide-react';
import SettingsShell, { inputStyle, PrimaryBtn, GhostBtn } from '../SettingsShell';
import { loadConvFields, saveConvFields, loadCustomerFields, saveCustomerFields } from '../settingsStore';

const FIELD_TYPES = [
  { key: 'string',   label: 'Text' },
  { key: 'textarea', label: 'Mehrzeiliger Text' },
  { key: 'number',   label: 'Zahl' },
  { key: 'bool',     label: 'Ja / Nein' },
  { key: 'select',   label: 'Auswahl (Dropdown)' },
  { key: 'date',     label: 'Datum' },
  { key: 'url',      label: 'URL' },
];

export default function FieldsTab() {
  const [tab, setTab] = useState('conv');
  const [convFields, setConvFields] = useState(() => loadConvFields());
  const [custFields, setCustFields] = useState(() => loadCustomerFields());
  const [editing, setEditing] = useState(null); // { scope, field } oder null

  useEffect(() => { saveConvFields(convFields); }, [convFields]);
  useEffect(() => { saveCustomerFields(custFields); }, [custFields]);

  const fields = tab === 'conv' ? convFields : custFields;
  const setFields = tab === 'conv' ? setConvFields : setCustFields;

  const addField = () => {
    const newField = {
      key: `f_${Date.now().toString(36)}`,
      label: 'Neues Feld',
      type: 'string',
      required: false,
      agentEditable: true,
    };
    setFields([...fields, newField]);
    setEditing({ scope: tab, field: newField });
  };

  const updateField = (key, patch) => {
    setFields(fields.map(f => f.key === key ? { ...f, ...patch } : f));
    if (editing?.field.key === key) setEditing({ scope: tab, field: { ...editing.field, ...patch } });
  };

  const deleteField = (key) => {
    setFields(fields.filter(f => f.key !== key));
    if (editing?.field.key === key) setEditing(null);
  };

  return (
    <SettingsShell
      title="Benutzerdefinierte Felder"
      description="Eigene Daten-Felder für Conversations und Kunden — verfügbar in Rules, Macros und Agent-Formularen."
      headerExtra={<PrimaryBtn size="sm" onClick={addField}><Plus size={11} strokeWidth={2} />Feld anlegen</PrimaryBtn>}
    >
      {/* Sub-Tabs */}
      <div style={{ display: 'flex', gap: 4, marginBottom: 16, borderBottom: '1px solid #E5E7EB' }}>
        {[
          { key: 'conv',  label: 'Conversation-Felder', count: convFields.length },
          { key: 'cust',  label: 'Kunden-Felder',        count: custFields.length },
        ].map(t => {
          const active = tab === t.key;
          return (
            <button key={t.key} onClick={() => { setTab(t.key); setEditing(null); }}
              style={{
                padding: '8px 14px', border: 'none',
                background: 'transparent', color: active ? '#0F172A' : '#64748B',
                fontSize: 12.5, fontWeight: active ? 600 : 500,
                cursor: 'pointer', fontFamily: 'inherit',
                borderBottom: `2px solid ${active ? '#645CFF' : 'transparent'}`,
                marginBottom: -1,
              }}>
              {t.label} <span style={{ color: '#94A3B8', fontWeight: 400 }}>· {t.count}</span>
            </button>
          );
        })}
      </div>

      {/* List + Editor split */}
      <div style={{ display: 'grid', gridTemplateColumns: editing ? '1fr 1fr' : '1fr', gap: 16 }}>
        <div>
          {fields.length === 0 && (
            <div style={{ padding: 28, textAlign: 'center', color: '#94A3B8', fontSize: 13, border: '1px dashed #E5E7EB', borderRadius: 8 }}>
              Noch keine Felder. Klick oben auf „Feld anlegen".
            </div>
          )}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
            {fields.map(f => (
              <FieldRow
                key={f.key}
                field={f}
                active={editing?.field.key === f.key}
                onEdit={() => setEditing({ scope: tab, field: f })}
                onDelete={() => deleteField(f.key)}
              />
            ))}
          </div>
        </div>

        {editing && (
          <FieldEditor
            field={editing.field}
            onChange={(patch) => updateField(editing.field.key, patch)}
            onClose={() => setEditing(null)}
          />
        )}
      </div>
    </SettingsShell>
  );
}

function FieldRow({ field, active, onEdit, onDelete }) {
  const [hov, setHov] = useState(false);
  const typeLabel = FIELD_TYPES.find(t => t.key === field.type)?.label || field.type;
  return (
    <div
      onMouseEnter={() => setHov(true)}
      onMouseLeave={() => setHov(false)}
      onClick={onEdit}
      style={{
        display: 'flex', alignItems: 'center', gap: 10,
        padding: '10px 12px', borderRadius: 8,
        border: `1px solid ${active ? '#645CFF' : '#E5E7EB'}`,
        background: active ? '#F8F7FC' : '#FFFFFF',
        cursor: 'pointer',
      }}>
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ fontSize: 13, fontWeight: 500, color: '#0F172A' }}>{field.label}</div>
        <div style={{ fontSize: 11.5, color: '#94A3B8', marginTop: 2 }}>
          {typeLabel} · Key: {field.key}
          {field.required && ' · Pflicht'}
          {!field.agentEditable && ' · read-only'}
        </div>
      </div>
      <button
        onClick={(e) => { e.stopPropagation(); if (confirm(`Feld „${field.label}" löschen?`)) onDelete(); }}
        title="Löschen"
        style={{
          width: 26, height: 26, borderRadius: 5, border: 'none',
          background: 'transparent', color: '#CBD5E1', cursor: 'pointer',
          display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
          opacity: hov ? 1 : 0, transition: 'opacity 100ms',
        }}
      >
        <Trash2 size={12} strokeWidth={1.8} />
      </button>
    </div>
  );
}

function FieldEditor({ field, onChange, onClose }) {
  const addOption = () => onChange({ options: [...(field.options || []), 'Neue Option'] });
  const updateOption = (i, v) => {
    const opts = [...(field.options || [])];
    opts[i] = v;
    onChange({ options: opts });
  };
  const removeOption = (i) => {
    const opts = [...(field.options || [])];
    opts.splice(i, 1);
    onChange({ options: opts });
  };

  return (
    <div style={{
      border: '1px solid #E5E7EB', borderRadius: 10,
      background: '#FAFBFC', padding: 16,
    }}>
      <div style={{ fontSize: 11, fontWeight: 600, color: '#94A3B8', textTransform: 'uppercase', letterSpacing: '.05em', marginBottom: 12 }}>
        Feld bearbeiten
      </div>

      <LabelInput label="Name" value={field.label} onChange={(v) => onChange({ label: v })} />
      <LabelInput label="Key (System-Bezeichner)" value={field.key} onChange={(v) => onChange({ key: v })} />

      <div style={{ marginBottom: 12 }}>
        <div style={{ fontSize: 11, fontWeight: 500, color: '#64748B', marginBottom: 4 }}>Feld-Typ</div>
        <select
          value={field.type}
          onChange={(e) => onChange({ type: e.target.value, options: e.target.value === 'select' ? (field.options || ['Option 1']) : undefined })}
          style={{ ...inputStyle, cursor: 'pointer' }}
        >
          {FIELD_TYPES.map(t => <option key={t.key} value={t.key}>{t.label}</option>)}
        </select>
      </div>

      {field.type === 'select' && (
        <div style={{ marginBottom: 12 }}>
          <div style={{ fontSize: 11, fontWeight: 500, color: '#64748B', marginBottom: 4 }}>Optionen</div>
          {(field.options || []).map((opt, i) => (
            <div key={i} style={{ display: 'flex', gap: 6, marginBottom: 4 }}>
              <input
                value={opt}
                onChange={(e) => updateOption(i, e.target.value)}
                style={inputStyle}
              />
              <button onClick={() => removeOption(i)}
                style={{ width: 28, height: 32, border: '1px solid #E5E7EB', borderRadius: 6, background: '#FFFFFF', cursor: 'pointer', color: '#94A3B8' }}>
                ×
              </button>
            </div>
          ))}
          <GhostBtn size="sm" onClick={addOption}><Plus size={11} strokeWidth={2} />Option</GhostBtn>
        </div>
      )}

      <div style={{ display: 'flex', gap: 16, marginBottom: 16 }}>
        <CheckRow
          label="Pflichtfeld"
          value={field.required}
          onChange={(v) => onChange({ required: v })}
        />
        <CheckRow
          label="Agent darf bearbeiten"
          value={field.agentEditable}
          onChange={(v) => onChange({ agentEditable: v })}
        />
      </div>

      <GhostBtn size="sm" onClick={onClose}>Fertig</GhostBtn>
    </div>
  );
}

function LabelInput({ label, value, onChange }) {
  return (
    <div style={{ marginBottom: 10 }}>
      <div style={{ fontSize: 11, fontWeight: 500, color: '#64748B', marginBottom: 4 }}>{label}</div>
      <input value={value} onChange={(e) => onChange(e.target.value)} style={inputStyle} />
    </div>
  );
}

function CheckRow({ label, value, onChange }) {
  return (
    <label style={{ display: 'inline-flex', alignItems: 'center', gap: 6, cursor: 'pointer', fontSize: 12, color: '#475569' }}>
      <input type="checkbox" checked={value} onChange={(e) => onChange(e.target.checked)} />
      {label}
    </label>
  );
}
