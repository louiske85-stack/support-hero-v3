import React, { useState } from 'react';
import { Bot } from 'lucide-react';

export default function AgentCard({ agent, onEdit, onDelete }) {
  const [hov, setHov] = useState(false);
  const isActive = agent.status === 'active';
  const name = agent.name || 'AI Agent';
  const description = agent.system_prompt
    ? (agent.system_prompt.length > 90 ? agent.system_prompt.slice(0, 90) + '…' : agent.system_prompt)
    : 'Noch nicht trainiert';

  return (
    <div
      onMouseEnter={() => setHov(true)}
      onMouseLeave={() => setHov(false)}
      style={{
        background: '#FFFFFF',
        border: `1px solid ${hov ? '#CBD5E1' : '#E2E8F0'}`,
        borderRadius: 14, overflow: 'hidden',
        boxShadow: '0 1px 3px rgba(0,0,0,0.04)',
        transition: 'border-color 150ms',
        display: 'flex', flexDirection: 'column',
      }}
    >
      {/* Gradient accent stripe */}
      <div style={{ height: 6, background: 'linear-gradient(90deg, #7C3AED 0%, #6D28D9 50%, #5B21B6 100%)' }} />

      <div style={{ padding: 20, display: 'flex', flexDirection: 'column', flex: 1 }}>
        {/* Row 1: Icon + Name + Status dot */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <div style={{
            width: 44, height: 44, borderRadius: 12, flexShrink: 0,
            background: '#F8FAFC', border: '1px solid #F1F5F9',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
          }}>
            <Bot size={22} color="#64748B" strokeWidth={1.5} />
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, flex: 1, minWidth: 0 }}>
            <span style={{
              fontSize: 15, fontWeight: 600, color: '#1E293B',
              overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap',
            }}>{name}</span>
            <span style={{
              width: 8, height: 8, borderRadius: '50%', flexShrink: 0,
              background: isActive ? '#22C55E' : '#CBD5E1',
            }} />
          </div>
        </div>

        {/* Row 2: Description */}
        <p style={{ fontSize: 13, color: '#94A3B8', margin: '8px 0 0', lineHeight: 1.5 }}>{description}</p>

        {/* Row 3: Badges */}
        <div style={{ display: 'flex', gap: 8, marginTop: 12 }}>
          <span style={{
            fontSize: 11, fontWeight: 600, letterSpacing: 0.5,
            padding: '3px 10px', borderRadius: 6,
            background: isActive ? '#F0FDF4' : '#FEF2F2',
            color: isActive ? '#16A34A' : '#EF4444',
            border: `1px solid ${isActive ? '#DCFCE7' : '#FECACA'}`,
          }}>
            {isActive ? 'AKTIV' : 'INAKTIV'}
          </span>
          <span style={{
            fontSize: 11, fontWeight: 600, letterSpacing: 0.5,
            padding: '3px 10px', borderRadius: 6,
            background: '#F8FAFC', color: '#64748B',
            border: '1px solid #F1F5F9',
          }}>AI AGENT</span>
        </div>

        {/* Row 4: Divider */}
        <div style={{ height: 1, background: '#F1F5F9', marginTop: 16, marginBottom: 12 }} />

        {/* Row 5: Actions */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <DeleteLink onClick={() => onDelete(agent)} />
          <EditButton onClick={() => onEdit(agent)} />
        </div>
      </div>
    </div>
  );
}

function DeleteLink({ onClick }) {
  const [hov, setHov] = useState(false);
  return (
    <button
      onClick={onClick}
      onMouseEnter={() => setHov(true)}
      onMouseLeave={() => setHov(false)}
      style={{
        background: 'none', border: 'none', cursor: 'pointer', padding: 0,
        fontSize: 13, fontWeight: 500, color: '#EF4444',
        opacity: hov ? 0.7 : 1, transition: 'opacity 120ms',
      }}
    >
      Löschen
    </button>
  );
}

function EditButton({ onClick }) {
  const [hov, setHov] = useState(false);
  return (
    <button
      onClick={onClick}
      onMouseEnter={() => setHov(true)}
      onMouseLeave={() => setHov(false)}
      style={{
        background: hov ? '#F1F5F9' : '#F8FAFC',
        border: '1px solid #E2E8F0', borderRadius: 7,
        padding: '5px 14px', cursor: 'pointer',
        fontSize: 13, fontWeight: 500, color: '#334155',
        transition: 'background 120ms',
      }}
    >
      Bearbeiten
    </button>
  );
}