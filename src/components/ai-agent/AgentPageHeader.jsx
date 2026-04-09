import React, { useState } from 'react';
import { Plus } from 'lucide-react';

export default function AgentPageHeader({ onCreateAgent }) {
  const [hov, setHov] = useState(false);
  return (
    <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: 28 }}>
      <div>
        <h1 style={{ fontSize: 22, fontWeight: 700, color: '#1E293B', margin: 0, lineHeight: 1.2 }}>AI Agents</h1>
        <p style={{ fontSize: 13, color: '#94A3B8', margin: '6px 0 0' }}>
          Erstelle und verwalte deine AI Agents mit RAG-basierter Wissensdatenbank
        </p>
      </div>
      <button
        onClick={onCreateAgent}
        onMouseEnter={() => setHov(true)}
        onMouseLeave={() => setHov(false)}
        style={{
          display: 'inline-flex', alignItems: 'center', gap: 6, flexShrink: 0,
          padding: '7px 14px', borderRadius: 8, border: 'none', cursor: 'pointer',
          background: hov ? '#6D28D9' : '#7C3AED',
          color: '#FFFFFF', fontSize: 13, fontWeight: 600,
          transition: 'background 120ms',
        }}
      >
        <Plus size={15} strokeWidth={2.5} />
        Agent Erstellen
      </button>
    </div>
  );
}