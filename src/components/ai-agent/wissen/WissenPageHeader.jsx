import React, { useState } from 'react';
import { Plus } from 'lucide-react';

export default function WissenPageHeader({ onAddClick }) {
  const [h, setH] = useState(false);
  return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 24 }}>
      <h1 style={{ fontSize: 24, fontWeight: 700, color: '#1E293B', margin: 0, letterSpacing: '-0.02em' }}>Wissen</h1>
      <button
        onClick={onAddClick}
        onMouseEnter={() => setH(true)}
        onMouseLeave={() => setH(false)}
        style={{
          display: 'inline-flex', alignItems: 'center', gap: 6,
          background: h ? '#5B54E6' : '#645CFF', color: '#FFF',
          border: 'none', borderRadius: 8, padding: '8px 16px',
          fontSize: 13, fontWeight: 500, cursor: 'pointer',
          transition: 'background 120ms',
        }}
      >
        <Plus size={15} strokeWidth={2.5} /> Wissen hinzufügen
      </button>
    </div>
  );
}