import React, { useState } from 'react';
import { Plus } from 'lucide-react';

export default function AgentCreateCard({ onClick }) {
  const [hov, setHov] = useState(false);
  return (
    <button
      onClick={onClick}
      onMouseEnter={() => setHov(true)}
      onMouseLeave={() => setHov(false)}
      style={{
        display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
        gap: 0, width: '100%',
        border: `2px dashed ${hov ? '#94A3B8' : '#E2E8F0'}`,
        borderRadius: 14, cursor: 'pointer',
        background: hov ? '#FAFBFC' : 'transparent',
        transition: 'all 0.15s ease',
        minHeight: 240,
      }}
    >
      <div style={{
        width: 56, height: 56, borderRadius: 14,
        background: '#F8FAFC', border: '1px solid #F1F5F9',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
      }}>
        <Plus size={24} color="#94A3B8" strokeWidth={1.5} />
      </div>
      <span style={{ fontSize: 14, fontWeight: 600, color: '#334155', marginTop: 14 }}>Neuen Agent erstellen</span>
      <span style={{ fontSize: 13, color: '#94A3B8', marginTop: 4 }}>Füge einen weiteren AI Agent hinzu</span>
    </button>
  );
}