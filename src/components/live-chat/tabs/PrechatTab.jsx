import React, { useState, useEffect } from 'react';
import { Plus, Trash2, Clock, Moon, ClipboardList } from 'lucide-react';
import { loadPrechat, savePrechat } from '../widgetStore';
import { Section, Field, inputStyle } from './_shared.jsx';

const FIELD_TYPES = [
  { key: 'text',     label: 'Text (kurz)' },
  { key: 'email',    label: 'E-Mail' },
  { key: 'textarea', label: 'Text (mehrzeilig)' },
  { key: 'select',   label: 'Auswahl' },
  { key: 'phone',    label: 'Telefon' },
];

export default function PrechatTab({ onChange }) {
  const [prechat, setPrechat] = useState(loadPrechat());
  const [activeTab, setActiveTab] = useState('online');

  useEffect(() => { savePrechat(prechat); onChange?.(prechat); }, [prechat, onChange]);

  const set = (k, v) => setPrechat(prev => ({ ...prev, [k]: v }));

  const fieldsKey = activeTab === 'online' ? 'onlineFields' : 'offlineFields';
  const fields = prechat[fieldsKey] || [];
  const setFields = (newFields) => set(fieldsKey, newFields);

  const addField = () => setFields([...fields, { id: `f${Date.now()}`, type: 'text', label: 'Neues Feld', required: false, placeholder: '' }]);
  const updateField = (id, patch) => setFields(fields.map(f => f.id === id ? { ...f, ...patch } : f));
  const removeField = (id) => setFields(fields.filter(f => f.id !== id));

  return (
    <>
      <Section
        title="Aktivierung"
        hint="Pre-Chat-Formular vor jedem Chat-Start einblenden."
        icon={ClipboardList}
      >
        <div style={{ display: 'flex', alignItems: 'flex-start', gap: 12 }}>
          <button
            onClick={() => set('enabled', !prechat.enabled)}
            className="sh-smooth"
            style={{
              width: 32, height: 18, borderRadius: 999, flexShrink: 0,
              background: prechat.enabled ? '#645CFF' : '#CBD5E1',
              position: 'relative', border: 'none', cursor: 'pointer', marginTop: 2,
            }}
          >
            <span style={{
              position: 'absolute', top: 2, left: prechat.enabled ? 16 : 2,
              width: 14, height: 14, borderRadius: '50%', background: '#FFFFFF',
              transition: 'left 150ms ease', boxShadow: '0 1px 2px rgba(15,23,42,0.15)',
            }} />
          </button>
          <div>
            <div style={{ fontSize: 13, fontWeight: 500, color: '#334155' }}>Pre-Chat-Formular anzeigen</div>
            <div style={{ fontSize: 11.5, color: '#94A3B8', marginTop: 2, lineHeight: 1.45 }}>
              Besucher müssen das Formular ausfüllen bevor sie einen Chat starten können. Reduziert Anonym-Traffic und gibt Agenten sofort Kontext.
            </div>
          </div>
        </div>
      </Section>

      {prechat.enabled && (
        <Section
          title="Felder"
          hint="Welche Daten abgefragt werden. Online und Offline getrennt konfigurierbar."
        >
          <Field label="Einleitungs-Text">
            <textarea
              value={prechat.message}
              onChange={(e) => set('message', e.target.value)}
              rows={2}
              style={{ ...inputStyle, height: 'auto', padding: '8px 10px', resize: 'vertical', lineHeight: 1.5 }}
            />
          </Field>

          {/* Business Hours Tabs */}
          <div style={{ borderBottom: '1px solid #E5E7EB' }}>
            <div style={{ display: 'flex', gap: 4 }}>
              {[
                { key: 'online',  label: 'Während Öffnungszeiten',  Icon: Clock },
                { key: 'offline', label: 'Außerhalb Öffnungszeiten', Icon: Moon },
              ].map(t => {
                const active = activeTab === t.key;
                const Icon = t.Icon;
                return (
                  <button
                    key={t.key}
                    onClick={() => setActiveTab(t.key)}
                    className="sh-smooth"
                    style={{
                      padding: '10px 14px', border: 'none',
                      background: 'transparent',
                      color: active ? '#0F172A' : '#64748B',
                      fontSize: 12.5, fontWeight: active ? 600 : 500,
                      cursor: 'pointer', fontFamily: 'inherit',
                      borderBottom: `2px solid ${active ? '#645CFF' : 'transparent'}`,
                      marginBottom: -1,
                      display: 'inline-flex', alignItems: 'center', gap: 6,
                    }}
                  >
                    <Icon size={12} color={active ? '#645CFF' : '#94A3B8'} strokeWidth={1.9} />
                    {t.label}
                  </button>
                );
              })}
            </div>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
            {fields.map(f => (
              <FieldRow key={f.id} field={f} onUpdate={(patch) => updateField(f.id, patch)} onRemove={() => removeField(f.id)} />
            ))}
            <button
              onClick={addField}
              className="sh-smooth"
              style={{
                padding: '10px 14px', borderRadius: 8,
                border: '1px dashed #CBD5E1', background: 'transparent',
                color: '#64748B', fontSize: 12.5, fontWeight: 500,
                cursor: 'pointer', fontFamily: 'inherit',
                display: 'inline-flex', alignItems: 'center', gap: 6, alignSelf: 'flex-start',
              }}
              onMouseEnter={(e) => { e.currentTarget.style.background = '#F8F7FC'; e.currentTarget.style.borderColor = '#645CFF'; e.currentTarget.style.color = '#645CFF'; }}
              onMouseLeave={(e) => { e.currentTarget.style.background = 'transparent'; e.currentTarget.style.borderColor = '#CBD5E1'; e.currentTarget.style.color = '#64748B'; }}
            >
              <Plus size={12} strokeWidth={2.2} />
              Feld hinzufügen
            </button>
          </div>

          <div style={{ display: 'flex', alignItems: 'flex-start', gap: 12, marginTop: 10, paddingTop: 16, borderTop: '1px solid #F1F5F9' }}>
            <button
              onClick={() => set('requireConsent', !prechat.requireConsent)}
              className="sh-smooth"
              style={{
                width: 32, height: 18, borderRadius: 999, flexShrink: 0,
                background: prechat.requireConsent ? '#645CFF' : '#CBD5E1',
                position: 'relative', border: 'none', cursor: 'pointer', marginTop: 2,
              }}
            >
              <span style={{
                position: 'absolute', top: 2, left: prechat.requireConsent ? 16 : 2,
                width: 14, height: 14, borderRadius: '50%', background: '#FFFFFF',
                transition: 'left 150ms ease', boxShadow: '0 1px 2px rgba(15,23,42,0.15)',
              }} />
            </button>
            <div>
              <div style={{ fontSize: 13, color: '#334155', fontWeight: 500 }}>DSGVO-Consent erforderlich</div>
              <div style={{ fontSize: 11.5, color: '#94A3B8', marginTop: 2, lineHeight: 1.45 }}>
                Besucher muss aktiv Datenschutz zustimmen bevor Formular absendbar ist.
              </div>
            </div>
          </div>
        </Section>
      )}
    </>
  );
}

function FieldRow({ field, onUpdate, onRemove }) {
  const [hov, setHov] = useState(false);
  return (
    <div
      className="sh-smooth"
      onMouseEnter={() => setHov(true)}
      onMouseLeave={() => setHov(false)}
      style={{
        display: 'flex', alignItems: 'center', gap: 8,
        padding: '10px 12px', borderRadius: 8,
        background: hov ? '#FAFBFC' : '#FFFFFF',
        border: '1px solid #E5E7EB',
      }}
    >
      <select
        value={field.type}
        onChange={(e) => onUpdate({ type: e.target.value })}
        style={{
          height: 28, padding: '0 8px', borderRadius: 5,
          border: '1px solid #E5E7EB', background: '#FFFFFF',
          fontSize: 11.5, color: '#64748B', outline: 'none', fontFamily: 'inherit',
          cursor: 'pointer', flexShrink: 0, width: 130,
        }}
      >
        {FIELD_TYPES.map(t => <option key={t.key} value={t.key}>{t.label}</option>)}
      </select>
      <input
        value={field.label}
        onChange={(e) => onUpdate({ label: e.target.value })}
        placeholder="Label"
        style={{ ...inputStyle, flex: 1, height: 28 }}
      />
      <input
        value={field.placeholder || ''}
        onChange={(e) => onUpdate({ placeholder: e.target.value })}
        placeholder="Placeholder"
        style={{ ...inputStyle, flex: 1, height: 28 }}
      />
      <label style={{ display: 'inline-flex', alignItems: 'center', gap: 5, fontSize: 11, color: '#475569', cursor: 'pointer', flexShrink: 0 }}>
        <input type="checkbox" checked={field.required} onChange={(e) => onUpdate({ required: e.target.checked })} />
        Pflicht
      </label>
      <button
        onClick={() => { if (confirm(`Feld „${field.label}" löschen?`)) onRemove(); }}
        className="sh-smooth"
        style={{
          width: 26, height: 26, borderRadius: 5, border: 'none',
          background: 'transparent', color: '#CBD5E1', cursor: 'pointer',
          display: 'inline-flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0,
        }}
        onMouseEnter={(e) => { e.currentTarget.style.color = '#EF4444'; e.currentTarget.style.background = '#FEF2F2'; }}
        onMouseLeave={(e) => { e.currentTarget.style.color = '#CBD5E1'; e.currentTarget.style.background = 'transparent'; }}
      >
        <Trash2 size={11} strokeWidth={1.9} />
      </button>
    </div>
  );
}

// Field + inputStyle kommen jetzt aus _shared.jsx (= ReturnsSettings-Token).
