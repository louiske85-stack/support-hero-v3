import React, { useState, useEffect } from 'react';
import { Save, Plus } from 'lucide-react';

const textareaStyle = { width: '100%', padding: '10px 12px', fontSize: 14, color: '#1E293B', border: '1px solid #E2E8F0', borderRadius: 8, outline: 'none', fontFamily: 'Inter, sans-serif', boxSizing: 'border-box', resize: 'vertical', minHeight: 60 };
const labelStyle = { fontSize: 11, fontWeight: 600, color: '#94A3B8', textTransform: 'uppercase', letterSpacing: '0.5px', marginBottom: 6, display: 'block' };

export default function DetailQaEditModal({ qa, onSave, onCancel, isNew }) {
  const [frage, setFrage] = useState('');
  const [antwort, setAntwort] = useState('');

  useEffect(() => {
    if (qa) {
      setFrage(qa.frage || '');
      setAntwort(qa.antwort || '');
    } else {
      setFrage('');
      setAntwort('');
    }
  }, [qa]);

  const canSave = frage.trim() && antwort.trim();

  return (
    <>
      <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.3)', zIndex: 70 }} onClick={onCancel} />
      <div style={{ position: 'fixed', top: '50%', left: '50%', transform: 'translate(-50%,-50%)', width: '100%', maxWidth: 520, background: '#FFF', borderRadius: 12, boxShadow: '0 8px 30px rgba(0,0,0,0.12)', zIndex: 71, padding: 28 }}>
        <h3 style={{ fontSize: 16, fontWeight: 600, color: '#1E293B', margin: '0 0 20px' }}>
          {isNew ? 'Neue Frage hinzufügen' : 'Frage bearbeiten'}
        </h3>

        <div style={{ marginBottom: 16 }}>
          <label style={labelStyle}>Frage</label>
          <textarea value={frage} onChange={e => setFrage(e.target.value)} placeholder="z.B. Wie kann ich meine Bestellung stornieren?"
            style={{ ...textareaStyle, minHeight: 70 }} />
        </div>

        <div style={{ marginBottom: 24 }}>
          <label style={labelStyle}>Antwort</label>
          <textarea value={antwort} onChange={e => setAntwort(e.target.value)} placeholder="Die Antwort auf die Frage..."
            style={{ ...textareaStyle, minHeight: 100 }} />
        </div>

        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8 }}>
          <button onClick={onCancel}
            style={{ padding: '8px 18px', fontSize: 13, fontWeight: 500, color: '#334155', background: '#FFF', border: '1px solid #E2E8F0', borderRadius: 8, cursor: 'pointer' }}>
            Abbrechen
          </button>
          <button
            type="button"
            onClick={() => canSave && onSave({ frage: frage.trim(), antwort: antwort.trim() })}
            disabled={!canSave}
            style={{
              display: 'inline-flex', alignItems: 'center', gap: 6,
              height: 32, padding: '0 12px',
              fontSize: 12, fontWeight: 500,
              color: canSave ? '#FFFFFF' : '#94A3B8',
              background: canSave ? '#6366F1' : '#F1F5F9',
              border: 'none', borderRadius: 6,
              cursor: canSave ? 'pointer' : 'not-allowed',
              boxShadow: canSave ? '0 1px 2px rgba(99,102,241,0.25)' : 'none',
              transition: 'background 120ms ease, color 120ms ease',
            }}
            onMouseEnter={(e) => { if (canSave) e.currentTarget.style.background = '#4F46E5'; }}
            onMouseLeave={(e) => { if (canSave) e.currentTarget.style.background = '#6366F1'; }}
          >
            {isNew ? <Plus size={14} strokeWidth={1.8} /> : <Save size={14} strokeWidth={1.8} />}
            {isNew ? 'Hinzufügen' : 'Speichern'}
          </button>
        </div>
      </div>
    </>
  );
}