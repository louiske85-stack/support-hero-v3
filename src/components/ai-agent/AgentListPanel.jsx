import React, { useState } from 'react';
import { Search } from 'lucide-react';

function getInitial(name) {
  return (name || 'A').charAt(0).toUpperCase();
}

function AgentRow({ agent, selected, onClick }) {
  const [hov, setHov] = useState(false);
  const isActive = agent.status === 'active';
  const desc = agent.description || 'Keine Beschreibung';

  return (
    <button
      onClick={onClick}
      onMouseEnter={() => setHov(true)}
      onMouseLeave={() => setHov(false)}
      style={{
        display: 'flex', alignItems: 'center', gap: 12, width: '100%',
        padding: '12px 16px', border: 'none', cursor: 'pointer',
        background: selected || hov ? '#F8FAFC' : '#FFFFFF',
        borderLeft: selected ? '3px solid #7C3AED' : '3px solid transparent',
        textAlign: 'left', transition: 'background 100ms',
      }}
    >
      <div style={{
        width: 40, height: 40, borderRadius: '50%', flexShrink: 0,
        background: '#F1F5F9', display: 'flex', alignItems: 'center', justifyContent: 'center',
        fontSize: 16, fontWeight: 600, color: '#64748B',
      }}>
        {getInitial(agent.name)}
      </div>
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ fontSize: 14, fontWeight: 500, color: '#1E293B', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
          {agent.name}
        </div>
        <div style={{ fontSize: 12, color: '#94A3B8', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', marginTop: 1 }}>
          {desc}
        </div>
      </div>
      <span style={{
        width: 8, height: 8, borderRadius: '50%', flexShrink: 0,
        background: isActive ? '#22C55E' : '#CBD5E1',
      }} />
    </button>
  );
}

export default function AgentListPanel({ agents, selectedId, onSelect }) {
  const [query, setQuery] = useState('');
  const filtered = agents.filter(a =>
    (a.name || '').toLowerCase().includes(query.toLowerCase())
  );

  return (
    <div style={{
      width: 320, flexShrink: 0,
      background: '#FFFFFF', border: '1px solid #E2E8F0', borderRadius: 12,
      boxShadow: '0 1px 3px rgba(0,0,0,0.04)',
      display: 'flex', flexDirection: 'column', overflow: 'hidden',
      alignSelf: 'flex-start', maxHeight: 'calc(100vh - 120px)',
    }}>
      {/* Search */}
      <div style={{ padding: 12 }}>
        <div style={{
          display: 'flex', alignItems: 'center', gap: 8,
          background: '#F8FAFC', border: '1px solid #E2E8F0', borderRadius: 8,
          padding: '8px 12px',
        }}>
          <Search size={15} color="#94A3B8" strokeWidth={1.5} />
          <input
            value={query}
            onChange={e => setQuery(e.target.value)}
            placeholder="Agent suchen..."
            style={{
              border: 'none', outline: 'none', background: 'transparent',
              fontSize: 13, color: '#1E293B', flex: 1, padding: 0,
            }}
          />
        </div>
      </div>

      {/* List */}
      <div style={{ flex: 1, overflowY: 'auto' }}>
        {filtered.map((agent, i) => (
          <React.Fragment key={agent.id}>
            {i > 0 && <div style={{ height: 1, background: '#F1F5F9', margin: '0 16px' }} />}
            <AgentRow
              agent={agent}
              selected={selectedId === agent.id}
              onClick={() => onSelect(agent.id)}
            />
          </React.Fragment>
        ))}
        {filtered.length === 0 && (
          <div style={{ padding: 24, textAlign: 'center', color: '#94A3B8', fontSize: 13 }}>
            Keine Agents gefunden
          </div>
        )}
      </div>
    </div>
  );
}