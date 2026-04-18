import React, { useState } from 'react';
import { Check, Pencil, Trash2, Lightbulb } from 'lucide-react';

const card = { background: '#FFF', border: '1px solid #E2E8F0', borderRadius: 12, boxShadow: '0 1px 3px rgba(0,0,0,0.04)', padding: 20 };

const sourceLabels = {
  email_analysis: 'E-Mail-Analyse',
  faq_gap: 'Wissenslücke',
  topic_gap: 'Themen-Lücke',
  manual: 'Manuell',
};

export default function SuggestionCard({ suggestion, onEdit, onDiscard, onAccept }) {
  const [hovEdit, setHovEdit] = useState(false);
  const [hovDiscard, setHovDiscard] = useState(false);
  const [hovAccept, setHovAccept] = useState(false);

  return (
    <div style={card}>
      <div style={{ display: 'flex', alignItems: 'flex-start', gap: 12 }}>
        <div style={{ width: 32, height: 32, borderRadius: 8, background: '#F0EFFF', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, marginTop: 2 }}>
          <Lightbulb size={16} color="#645CFF" />
        </div>
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ fontSize: 15, fontWeight: 600, color: '#1E293B' }}>„{suggestion.frage}"</div>
          {suggestion.reason && (
            <div style={{ fontSize: 12, color: '#94A3B8', marginTop: 4 }}>
              {sourceLabels[suggestion.source] || suggestion.source} · {suggestion.reason}
            </div>
          )}
        </div>
      </div>

      <div style={{ fontSize: 11, fontWeight: 600, color: '#94A3B8', textTransform: 'uppercase', letterSpacing: '0.5px', marginTop: 16 }}>
        Vorgeschlagene Antwort
      </div>
      <div style={{ background: '#F8FAFC', borderRadius: 8, padding: 16, marginTop: 8 }}>
        <div style={{ fontSize: 14, color: '#334155', lineHeight: 1.6 }}>{suggestion.antwort}</div>
      </div>

      <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end', marginTop: 16 }}>
        <button onClick={() => onEdit(suggestion)}
          onMouseEnter={() => setHovEdit(true)} onMouseLeave={() => setHovEdit(false)}
          style={{ display: 'inline-flex', alignItems: 'center', gap: 5, background: hovEdit ? '#F8FAFC' : 'transparent', border: '1px solid #E2E8F0', borderRadius: 6, padding: '6px 12px', fontSize: 13, fontWeight: 500, color: '#64748B', cursor: 'pointer' }}>
          <Pencil size={13} /> Bearbeiten
        </button>
        <button onClick={() => onDiscard(suggestion)}
          onMouseEnter={() => setHovDiscard(true)} onMouseLeave={() => setHovDiscard(false)}
          style={{ display: 'inline-flex', alignItems: 'center', gap: 5, background: hovDiscard ? '#FEF2F2' : 'transparent', border: '1px solid #E2E8F0', borderRadius: 6, padding: '6px 12px', fontSize: 13, fontWeight: 500, color: '#EF4444', cursor: 'pointer' }}>
          <Trash2 size={13} /> Verwerfen
        </button>
        <button onClick={() => onAccept(suggestion)}
          onMouseEnter={() => setHovAccept(true)} onMouseLeave={() => setHovAccept(false)}
          style={{ display: 'inline-flex', alignItems: 'center', gap: 5, background: hovAccept ? '#5B54E6' : '#645CFF', border: 'none', borderRadius: 8, padding: '8px 16px', fontSize: 13, fontWeight: 500, color: '#FFF', cursor: 'pointer' }}>
          <Check size={14} strokeWidth={2.5} /> Übernehmen
        </button>
      </div>
    </div>
  );
}