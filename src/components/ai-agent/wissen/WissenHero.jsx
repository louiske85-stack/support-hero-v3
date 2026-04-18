import React, { useState } from 'react';
import { Brain, Plus } from 'lucide-react';

const card = {
  background: 'linear-gradient(135deg, #FFFFFF 0%, #F8FAFC 100%)',
  border: '1px solid #E2E8F0',
  borderRadius: 12,
  boxShadow: '0 1px 3px rgba(0,0,0,0.04)',
};

export default function WissenHero({ onAddClick }) {
  const [h, setH] = useState(false);

  return (
    <div style={{ ...card, padding: '24px 28px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 24, marginBottom: 20 }}>
      <div style={{ display: 'flex', alignItems: 'flex-start', gap: 16, flex: 1, minWidth: 0 }}>
        <div style={{
          width: 40, height: 40, borderRadius: 10, background: '#EEF2FF',
          display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0,
        }}>
          <Brain size={22} style={{ color: '#645CFF' }} />
        </div>
        <div>
          <div style={{ fontSize: 18, fontWeight: 600, color: '#1E293B', marginBottom: 4 }}>Trainiere deinen KI-Agent</div>
          <div style={{ fontSize: 14, color: '#64748B', lineHeight: 1.5, maxWidth: 500 }}>
            Je mehr dein Agent weiß, desto besser kann er Kundenfragen beantworten. Füge Webseiten, Dokumente oder eigene Antworten hinzu.
          </div>
        </div>
      </div>
      <button
        onClick={onAddClick}
        onMouseEnter={() => setH(true)}
        onMouseLeave={() => setH(false)}
        style={{
          display: 'inline-flex', alignItems: 'center', gap: 6, flexShrink: 0,
          background: h ? '#5B54E6' : '#645CFF', color: '#FFF',
          border: 'none', borderRadius: 8, padding: '10px 20px',
          fontSize: 14, fontWeight: 500, cursor: 'pointer', transition: 'background 120ms',
        }}
      >
        <Plus size={16} strokeWidth={2.5} /> Wissen hinzufügen
      </button>
    </div>
  );
}