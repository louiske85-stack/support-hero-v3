import React, { useState, useEffect } from 'react';
import { X, Save } from 'lucide-react';

const labelStyle = { fontSize: 11, fontWeight: 600, color: '#94A3B8', textTransform: 'uppercase', letterSpacing: '0.5px', marginBottom: 6 };
const textareaStyle = { width: '100%', padding: '10px 12px', fontSize: 14, color: '#1E293B', border: '1px solid #E2E8F0', borderRadius: 8, outline: 'none', fontFamily: 'Inter, sans-serif', resize: 'vertical', boxSizing: 'border-box', minHeight: 60 };

export default function SuggestionEditModal({ suggestion, onSave, onCancel }) {
  const [frage, setFrage] = useState('');
  const [antwort, setAntwort] = useState('');

  useEffect(() => {
    if (suggestion) {
      setFrage(suggestion.frage || '');
      setAntwort(suggestion.antwort || '');
    }
  }, [suggestion]);

  const canSave = frage.trim() && antwort.trim();

  return (
    <div style={{ position: 'fixed', inset: 0, zIndex: 999, display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'rgba(0,0,0,0.4)' }}>
      <div style={{ background: '#FFF', borderRadius: 14, width: 520, maxHeight: '90vh', overflow: 'auto', boxShadow: '0 20px 60px rgba(0,0,0,0.15)', padding: 24 }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 20 }}>
          <h3 style={{ fontSize: 16, fontWeight: 600, color: '#1E293B', margin: 0 }}>Vorschlag bearbeiten</h3>
          <button onClick={onCancel} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#94A3B8', padding: 4 }}>
            <X size={18} />
          </button>
        </div>

        <div style={{ marginBottom: 16 }}>
          <div style={labelStyle}>Frage</div>
          <textarea value={frage} onChange={e => setFrage(e.target.value)} rows={2} style={textareaStyle} placeholder="Kundenfrage..." />
        </div>

        <div style={{ marginBottom: 20 }}>
          <div style={labelStyle}>Antwort</div>
          <textarea value={antwort} onChange={e => setAntwort(e.target.value)} rows={4} style={{ ...textareaStyle, minHeight: 100 }} placeholder="Vorgeschlagene Antwort..." />
        </div>

        <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end' }}>
          <button onClick={onCancel} style={{ padding: '8px 16px', fontSize: 13, fontWeight: 500, color: '#64748B', background: '#FFF', border: '1px solid #E2E8F0', borderRadius: 8, cursor: 'pointer' }}>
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
            <Save size={14} strokeWidth={1.8} />
            Speichern
          </button>
        </div>
      </div>
    </div>
  );
}