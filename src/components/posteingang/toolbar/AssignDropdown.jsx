import React, { useState } from 'react';
import { Search, UserMinus } from 'lucide-react';

const TEAM = [
  { id: 'lisa', name: 'Lisa K.', initials: 'LK', color: '#6366F1', tickets: 12 },
  { id: 'sarah', name: 'Sarah M.', initials: 'SM', color: '#EC4899', tickets: 8 },
  { id: 'tom', name: 'Tom B.', initials: 'TB', color: '#F59E0B', tickets: 5 },
];

function MemberRow({ member, onSelect }) {
  const [hov, setHov] = useState(false);
  return (
    <button
      onClick={() => onSelect(member.id)}
      onMouseEnter={() => setHov(true)}
      onMouseLeave={() => setHov(false)}
      style={{
        display: 'flex', alignItems: 'center', gap: 8, width: '100%',
        padding: '7px 12px', border: 'none', cursor: 'pointer',
        fontSize: 13, color: '#334155', background: hov ? '#F8FAFC' : 'transparent',
        textAlign: 'left', transition: 'background 80ms',
      }}
    >
      <div style={{
        width: 24, height: 24, borderRadius: '50%', background: member.color + '18',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        fontSize: 9, fontWeight: 600, color: member.color, flexShrink: 0,
      }}>
        {member.initials}
      </div>
      <span style={{ flex: 1 }}>{member.name}</span>
      <span style={{ fontSize: 11, color: '#94A3B8' }}>{member.tickets} Tickets</span>
    </button>
  );
}

export default function AssignDropdown({ conversation, onClose }) {
  const [search, setSearch] = useState('');
  const filtered = TEAM.filter(m => m.name.toLowerCase().includes(search.toLowerCase()));

  return (
    <div style={{ width: 240, padding: '8px 0' }}>
      <div style={{ padding: '4px 10px 8px' }}>
        <div style={{
          display: 'flex', alignItems: 'center', gap: 6,
          padding: '6px 10px', borderRadius: 6, border: '1px solid #E2E8F0', background: '#F8FAFC',
        }}>
          <Search size={13} color="#94A3B8" />
          <input
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="Suchen..."
            style={{
              border: 'none', background: 'transparent', outline: 'none',
              fontSize: 12, color: '#334155', width: '100%',
            }}
          />
        </div>
      </div>
      <button
        onClick={() => onClose?.()}
        style={{
          display: 'flex', alignItems: 'center', gap: 8, width: '100%',
          padding: '7px 12px', border: 'none', cursor: 'pointer',
          fontSize: 13, color: '#94A3B8', background: 'transparent', textAlign: 'left',
        }}
        onMouseEnter={e => e.currentTarget.style.background = '#F8FAFC'}
        onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
      >
        <UserMinus size={13} />
        Nicht zugewiesen
      </button>
      <div style={{ height: 1, background: '#F1F5F9', margin: '4px 0' }} />
      {filtered.map(m => (
        <MemberRow key={m.id} member={m} onSelect={() => onClose?.()} />
      ))}
      {filtered.length === 0 && (
        <div style={{ padding: '12px', textAlign: 'center', fontSize: 12, color: '#94A3B8' }}>
          Keine Ergebnisse
        </div>
      )}
    </div>
  );
}