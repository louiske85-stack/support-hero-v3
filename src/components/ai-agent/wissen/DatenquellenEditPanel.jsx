import React, { useState, useEffect } from 'react';
import { X, Save } from 'lucide-react';

const labelStyle = { fontSize: 11, fontWeight: 600, color: '#94A3B8', textTransform: 'uppercase', letterSpacing: '0.5px', marginBottom: 8 };
const inputStyle = { width: '100%', padding: '10px 12px', fontSize: 14, color: '#1E293B', border: '1px solid #E2E8F0', borderRadius: 8, outline: 'none', resize: 'vertical', fontFamily: 'Inter, sans-serif' };
const detailRow = { display: 'flex', justifyContent: 'space-between', padding: '8px 0' };
const detailKey = { fontSize: 13, fontWeight: 400, color: '#94A3B8' };
const detailVal = { fontSize: 13, fontWeight: 500, color: '#1E293B' };

export default function DatenquellenEditPanel({ question, onClose }) {
  const [q, setQ] = useState(question.question);
  const [a, setA] = useState(question.answer || '');
  const hasChanges = q !== question.question || a !== (question.answer || '');

  useEffect(() => {
    setQ(question.question);
    setA(question.answer || '');
  }, [question]);

  return (
    <div style={{ width: 480, position: 'fixed', right: 0, top: 0, height: '100%', background: '#FFFFFF', borderLeft: '1px solid #E2E8F0', boxShadow: '-4px 0 12px rgba(0,0,0,0.05)', zIndex: 50, display: 'flex', flexDirection: 'column' }}>
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '20px 24px', borderBottom: '1px solid #E2E8F0' }}>
        <span style={{ fontSize: 15, fontWeight: 600, color: '#1E293B' }}>Bearbeiten</span>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <button
            type="button"
            disabled={!hasChanges}
            style={{
              display: 'inline-flex', alignItems: 'center', gap: 6,
              height: 32, padding: '0 12px',
              fontSize: 12, fontWeight: 500,
              color: hasChanges ? '#FFFFFF' : '#94A3B8',
              background: hasChanges ? '#6366F1' : '#F1F5F9',
              border: 'none', borderRadius: 6,
              cursor: hasChanges ? 'pointer' : 'not-allowed',
              boxShadow: hasChanges ? '0 1px 2px rgba(99,102,241,0.25)' : 'none',
              transition: 'background 120ms ease, color 120ms ease',
            }}
            onMouseEnter={(e) => { if (hasChanges) e.currentTarget.style.background = '#4F46E5'; }}
            onMouseLeave={(e) => { if (hasChanges) e.currentTarget.style.background = '#6366F1'; }}
          >
            <Save size={14} strokeWidth={1.8} />
            Speichern
          </button>
          <button onClick={onClose} style={{ background: 'none', border: 'none', cursor: 'pointer', padding: 4, display: 'flex' }}>
            <X size={18} color="#94A3B8" />
          </button>
        </div>
      </div>

      {/* Content */}
      <div style={{ flex: 1, overflow: 'auto', padding: 24 }}>
        {/* Question */}
        <div style={{ marginBottom: 20 }}>
          <div style={labelStyle}>Frage</div>
          <input value={q} onChange={e => setQ(e.target.value)} style={inputStyle} />
        </div>

        {/* Answer */}
        <div style={{ marginBottom: 20 }}>
          <div style={labelStyle}>Antwort</div>
          <textarea value={a} onChange={e => setA(e.target.value)} rows={5} style={{ ...inputStyle, minHeight: 120 }} />
        </div>

        {/* Divider */}
        <div style={{ borderBottom: '1px solid #F1F5F9', margin: '20px 0' }} />

        {/* Details */}
        <div>
          <div style={labelStyle}>Details</div>
          <div style={detailRow}>
            <span style={detailKey}>Quelle</span>
            <span style={detailVal}>{question.type}</span>
          </div>
          <div style={detailRow}>
            <span style={detailKey}>Quellname</span>
            <span style={detailVal}>{question.sourceName}</span>
          </div>
          <div style={detailRow}>
            <span style={detailKey}>Aktualisiert</span>
            <span style={detailVal}>{question.date}, 14:30</span>
          </div>
          <div style={detailRow}>
            <span style={detailKey}>Status</span>
            <span style={{ ...detailVal, display: 'flex', alignItems: 'center', gap: 6 }}>
              <span style={{ width: 8, height: 8, borderRadius: '50%', background: '#22C55E' }} />
              Aktiv
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}