import React from 'react';
import AgentCard from './AgentCard';
import AgentCreateCard from './AgentCreateCard';

export default function AgentGridTab({ agents, loading, onCreate, onEdit, onDelete }) {
  if (loading) {
    return (
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 20 }}>
        {[1, 2].map(i => (
          <div key={i} style={{
            background: '#F8FAFC', border: '1px solid #E2E8F0', borderRadius: 14,
            height: 240,
          }} />
        ))}
      </div>
    );
  }

  return (
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 20 }}>
      {agents.map(agent => (
        <AgentCard key={agent.id} agent={agent} onEdit={onEdit} onDelete={onDelete} />
      ))}
      <AgentCreateCard onClick={onCreate} />
    </div>
  );
}