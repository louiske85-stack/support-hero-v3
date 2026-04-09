import React, { useState } from 'react';
import { Plus } from 'lucide-react';
import AgentProfileCard from './AgentProfileCard';

export default function AgentOverviewContent({ agents, loading, onCreate, onEdit, onDelete }) {
  const [selectedIdx, setSelectedIdx] = useState(0);
  const [btnHov, setBtnHov] = useState(false);

  const safeIdx = Math.min(selectedIdx, Math.max(agents.length - 1, 0));
  const selected = agents[safeIdx] || null;

  if (loading) {
    return (
      <div>
        <div style={{ height: 28, width: 140, background: '#F1F5F9', borderRadius: 8, marginBottom: 24 }} />
        <div style={{ height: 400, background: '#F8FAFC', border: '1px solid #E2E8F0', borderRadius: 12 }} />
      </div>
    );
  }

  return (
    <div>
      {/* Top bar */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 20 }}>
        <h1 style={{ fontSize: 18, fontWeight: 600, color: '#1E293B', margin: 0 }}>AI Agents</h1>
        <button
          onClick={onCreate}
          onMouseEnter={() => setBtnHov(true)}
          onMouseLeave={() => setBtnHov(false)}
          style={{
            display: 'inline-flex', alignItems: 'center', gap: 6,
            padding: '8px 16px', borderRadius: 8, border: 'none', cursor: 'pointer',
            background: btnHov ? '#6D28D9' : '#7C3AED',
            color: '#FFFFFF', fontSize: 13, fontWeight: 500,
            transition: 'background 120ms',
          }}
        >
          <Plus size={15} strokeWidth={2.5} />
          Agent Erstellen
        </button>
      </div>

      {/* Pill switcher — only if more than 1 agent */}
      {agents.length > 1 && (
        <div style={{ display: 'flex', gap: 8, marginBottom: 24, flexWrap: 'wrap' }}>
          {agents.map((agent, i) => (
            <PillTab
              key={agent.id}
              label={agent.name || 'Agent'}
              active={i === safeIdx}
              onClick={() => setSelectedIdx(i)}
            />
          ))}
        </div>
      )}

      {/* Agent profile card */}
      {selected ? (
        <AgentProfileCard agent={selected} onEdit={onEdit} onDelete={onDelete} />
      ) : (
        <div style={{
          background: '#FFFFFF', border: '1px solid #E2E8F0', borderRadius: 12,
          padding: 48, textAlign: 'center', color: '#94A3B8', fontSize: 14,
        }}>
          Noch keine Agents erstellt. Klicke auf "+ Agent Erstellen" um loszulegen.
        </div>
      )}
    </div>
  );
}

function PillTab({ label, active, onClick }) {
  const [hov, setHov] = useState(false);
  return (
    <button
      onClick={onClick}
      onMouseEnter={() => setHov(true)}
      onMouseLeave={() => setHov(false)}
      style={{
        padding: '6px 16px', borderRadius: 20, border: 'none', cursor: 'pointer',
        fontSize: 13, fontWeight: 500, transition: 'all 120ms',
        background: active ? '#7C3AED' : hov ? '#E2E8F0' : '#F1F5F9',
        color: active ? '#FFFFFF' : '#64748B',
      }}
    >
      {label}
    </button>
  );
}