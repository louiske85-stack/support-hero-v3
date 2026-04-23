import React, { useState, useEffect } from 'react';
import { Plus, Trash2, FileText } from 'lucide-react';
import SettingsShell, { inputStyle, PrimaryBtn, GhostBtn } from '../SettingsShell';
import { loadForms, saveForms } from '../settingsStore';

const TRIGGER_OPTIONS = [
  { key: 'close',        label: 'Beim Schließen' },
  { key: 'tag:defekt',   label: 'Wenn Tag „defekt" gesetzt' },
  { key: 'tag:retoure',  label: 'Wenn Tag „retoure" gesetzt' },
  { key: 'manual',       label: 'Nur manuell (Agent klickt)' },
];

const FIELD_TYPES = [
  { key: 'string',   label: 'Text' },
  { key: 'textarea', label: 'Mehrzeilig' },
  { key: 'number',   label: 'Zahl' },
  { key: 'bool',     label: 'Ja / Nein' },
  { key: 'select',   label: 'Dropdown' },
  { key: 'date',     label: 'Datum' },
];

export default function FormsTab() {
  const [forms, setForms] = useState(() => loadForms());
  const [selectedId, setSelectedId] = useState(null);

  useEffect(() => { saveForms(forms); }, [forms]);

  const addForm = () => {
    const f = {
      id: `f-${Date.now().toString(36)}`,
      name: 'Neues Formular',
      description: '',
      triggerOn: 'close',
      fields: [],
    };
    setForms([...forms, f]);
    setSelectedId(f.id);
  };

  const updateForm = (id, patch) => {
    setForms(forms.map(f => f.id === id ? { ...f, ...patch } : f));
  };

  const deleteForm = (id) => {
    setForms(forms.filter(f => f.id !== id));
    if (selectedId === id) setSelectedId(null);
  };

  const selected = forms.find(f => f.id === selectedId);

  return (
    <SettingsShell
      title="Agent-Formulare"
      description="Strukturierte Pflicht-Felder, die Agents in bestimmten Situationen ausfüllen müssen — z.B. bei Refund oder Defekt-Meldung."
      headerExtra={<PrimaryBtn size="sm" onClick={addForm}><Plus size={11} strokeWidth={2} />Formular</PrimaryBtn>}
    >
      <div style={{ display: 'grid', gridTemplateColumns: '280px 1fr', gap: 20 }}>
        {/* List */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
          {forms.length === 0 && (
            <div style={{ padding: 20, textAlign: 'center', color: '#94A3B8', fontSize: 13, border: '1px dashed #E5E7EB', borderRadius: 8 }}>
              Noch keine Formulare.
            </div>
          )}
          {forms.map(f => (
            <button
              key={f.id}
              onClick={() => setSelectedId(f.id)}
              style={{
                display: 'flex', alignItems: 'center', gap: 8,
                padding: '10px 12px', borderRadius: 8, textAlign: 'left',
                border: `1px solid ${selectedId === f.id ? '#645CFF' : '#E5E7EB'}`,
                background: selectedId === f.id ? '#F8F7FC' : '#FFFFFF',
                cursor: 'pointer', fontFamily: 'inherit',
              }}>
              <FileText size={13} color="#64748B" strokeWidth={1.8} />
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ fontSize: 13, fontWeight: 500, color: '#0F172A' }}>{f.name}</div>
                <div style={{ fontSize: 11, color: '#94A3B8', marginTop: 2 }}>{f.fields.length} Felder</div>
              </div>
            </button>
          ))}
        </div>

        {/* Editor */}
        {selected ? (
          <FormEditor
            form={selected}
            onChange={(patch) => updateForm(selected.id, patch)}
            onDelete={() => { if (confirm(`Formular „${selected.name}" löschen?`)) deleteForm(selected.id); }}
          />
        ) : (
          <div style={{ padding: 40, textAlign: 'center', color: '#94A3B8', fontSize: 13 }}>
            Wähle ein Formular zum Bearbeiten — oder lege ein neues an.
          </div>
        )}
      </div>
    </SettingsShell>
  );
}

function FormEditor({ form, onChange, onDelete }) {
  const addField = () => {
    onChange({
      fields: [
        ...form.fields,
        { key: `fld_${Date.now().toString(36)}`, label: 'Neues Feld', type: 'string', required: false },
      ],
    });
  };
  const updateField = (i, patch) => {
    const next = [...form.fields];
    next[i] = { ...next[i], ...patch };
    onChange({ fields: next });
  };
  const removeField = (i) => onChange({ fields: form.fields.filter((_, idx) => idx !== i) });

  return (
    <div style={{ border: '1px solid #E5E7EB', borderRadius: 10, padding: 20, background: '#FAFBFC' }}>
      <div style={{ marginBottom: 12 }}>
        <div style={{ fontSize: 11, fontWeight: 500, color: '#64748B', marginBottom: 4 }}>Name</div>
        <input value={form.name} onChange={(e) => onChange({ name: e.target.value })} style={inputStyle} />
      </div>

      <div style={{ marginBottom: 12 }}>
        <div style={{ fontSize: 11, fontWeight: 500, color: '#64748B', marginBottom: 4 }}>Beschreibung</div>
        <input value={form.description} onChange={(e) => onChange({ description: e.target.value })} style={inputStyle} placeholder="Wofür ist dieses Formular?" />
      </div>

      <div style={{ marginBottom: 16 }}>
        <div style={{ fontSize: 11, fontWeight: 500, color: '#64748B', marginBottom: 4 }}>Trigger (wann wird es angezeigt?)</div>
        <select value={form.triggerOn} onChange={(e) => onChange({ triggerOn: e.target.value })} style={{ ...inputStyle, cursor: 'pointer' }}>
          {TRIGGER_OPTIONS.map(t => <option key={t.key} value={t.key}>{t.label}</option>)}
        </select>
      </div>

      <div style={{ fontSize: 11, fontWeight: 600, color: '#94A3B8', textTransform: 'uppercase', letterSpacing: '.05em', marginBottom: 8, paddingBottom: 4, borderBottom: '1px solid #F1F5F9' }}>
        Felder ({form.fields.length})
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 6, marginBottom: 10 }}>
        {form.fields.map((f, i) => (
          <div key={f.key} style={{ display: 'flex', gap: 6, padding: 8, border: '1px solid #E5E7EB', borderRadius: 6, background: '#FFFFFF' }}>
            <input value={f.label} onChange={(e) => updateField(i, { label: e.target.value })}
              placeholder="Label" style={{ ...inputStyle, flex: 1 }} />
            <select value={f.type} onChange={(e) => updateField(i, { type: e.target.value })}
              style={{ ...inputStyle, width: 120, cursor: 'pointer' }}>
              {FIELD_TYPES.map(t => <option key={t.key} value={t.key}>{t.label}</option>)}
            </select>
            <label style={{ display: 'inline-flex', alignItems: 'center', gap: 4, fontSize: 11, color: '#475569', cursor: 'pointer' }}>
              <input type="checkbox" checked={f.required} onChange={(e) => updateField(i, { required: e.target.checked })} />
              Pflicht
            </label>
            <button onClick={() => removeField(i)}
              style={{ width: 28, height: 32, border: '1px solid #E5E7EB', borderRadius: 6, background: '#FFFFFF', cursor: 'pointer', color: '#94A3B8', flexShrink: 0 }}>
              <Trash2 size={12} strokeWidth={1.8} />
            </button>
          </div>
        ))}
        {form.fields.length === 0 && (
          <div style={{ padding: 16, textAlign: 'center', color: '#94A3B8', fontSize: 12, border: '1px dashed #E5E7EB', borderRadius: 6 }}>
            Noch keine Felder in diesem Formular.
          </div>
        )}
      </div>

      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <GhostBtn size="sm" onClick={addField}><Plus size={11} strokeWidth={2} />Feld</GhostBtn>
        <button onClick={onDelete} style={{
          background: 'transparent', border: 'none', cursor: 'pointer', color: '#EF4444',
          fontSize: 12, fontFamily: 'inherit', display: 'inline-flex', alignItems: 'center', gap: 5,
        }}>
          <Trash2 size={11} strokeWidth={1.8} />
          Formular löschen
        </button>
      </div>
    </div>
  );
}
