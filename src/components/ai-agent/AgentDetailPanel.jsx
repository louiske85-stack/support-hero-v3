import React, { useState } from 'react';
import { Pencil, Copy, Trash2 } from 'lucide-react';

function getInitial(name) {
  return (name || 'A').charAt(0).toUpperCase();
}

function IconBtn({ icon: Icon, hoverBorder, onClick }) {
  const [hov, setHov] = useState(false);
  return (
    <button
      onClick={onClick}
      onMouseEnter={() => setHov(true)}
      onMouseLeave={() => setHov(false)}
      style={{
        width: 32, height: 32, borderRadius: '50%', border: `1px solid ${hov && hoverBorder ? hoverBorder : '#E2E8F0'}`,
        background: hov ? '#F1F5F9' : '#F8FAFC', cursor: 'pointer',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        transition: 'all 100ms',
      }}
    >
      <Icon size={14} color={hov && hoverBorder ? hoverBorder : '#64748B'} strokeWidth={1.5} />
    </button>
  );
}

const configItems = [
  { label: 'Modell', value: 'GPT-4o' },
  { label: 'Sprache', value: 'Deutsch, Englisch' },
  { label: 'Ton', value: 'Professionell & Freundlich' },
  { label: 'Max. Nachrichten', value: '5 pro Konversation' },
];

const channels = ['E-Mail', 'Live-Chat', 'WhatsApp'];

export default function AgentDetailPanel({ agent, onEdit, onDuplicate, onDelete }) {
  if (!agent) {
    return (
      <div style={{
        flex: 1, background: '#FFFFFF', border: '1px solid #E2E8F0', borderRadius: 12,
        boxShadow: '0 1px 3px rgba(0,0,0,0.04)',
        display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#94A3B8', fontSize: 14,
      }}>
        Wähle einen Agent aus der Liste
      </div>
    );
  }

  const isActive = agent.status === 'active';

  return (
    <div style={{
      flex: 1, background: '#FFFFFF', border: '1px solid #E2E8F0', borderRadius: 12,
      boxShadow: '0 1px 3px rgba(0,0,0,0.04)', padding: 24,
      alignSelf: 'flex-start',
    }}>
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'flex-start', gap: 16 }}>
        <div style={{
          width: 64, height: 64, borderRadius: '50%', flexShrink: 0,
          background: '#F1F5F9', display: 'flex', alignItems: 'center', justifyContent: 'center',
          fontSize: 26, fontWeight: 600, color: '#64748B',
        }}>
          {getInitial(agent.name)}
        </div>
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ fontSize: 18, fontWeight: 600, color: '#1E293B' }}>{agent.name || 'AI Agent'}</div>
          <div style={{
            display: 'inline-flex', alignItems: 'center', gap: 6, marginTop: 6,
            background: isActive ? '#F0FDF4' : '#F8FAFC',
            borderRadius: 20, padding: '2px 10px',
          }}>
            <span style={{
              width: 6, height: 6, borderRadius: '50%',
              background: isActive ? '#22C55E' : '#CBD5E1',
            }} />
            <span style={{ fontSize: 12, color: isActive ? '#16A34A' : '#94A3B8', fontWeight: 500 }}>
              {isActive ? 'Aktiv' : 'Inaktiv'}
            </span>
          </div>
        </div>
        <div style={{ display: 'flex', gap: 8, flexShrink: 0 }}>
          <IconBtn icon={Pencil} onClick={() => onEdit?.(agent)} />
          <IconBtn icon={Copy} onClick={() => onDuplicate?.(agent)} />
          <IconBtn icon={Trash2} hoverBorder="#EF4444" onClick={() => onDelete?.(agent)} />
        </div>
      </div>

      {/* Divider */}
      <div style={{ height: 1, background: '#F1F5F9', margin: '20px 0' }} />

      {/* Stats */}
      <div style={{ display: 'flex', gap: 12 }}>
        <StatBox label="BEARBEITETE TICKETS" value="1.247" />
        <StatBox label="ERFOLGSRATE" value="94%" />
        <StatBox label="Ø ANTWORTZEIT" value="1.2min" />
      </div>

      {/* Configuration */}
      <div style={{ marginTop: 24 }}>
        <div style={{ fontSize: 14, fontWeight: 600, color: '#1E293B', marginBottom: 12 }}>Konfiguration</div>
        {configItems.map((item, i) => (
          <div key={i} style={{
            display: 'flex', justifyContent: 'space-between', alignItems: 'center',
            padding: '10px 0',
            borderBottom: i < configItems.length - 1 ? '1px solid #F1F5F9' : 'none',
          }}>
            <span style={{ fontSize: 13, color: '#64748B' }}>{item.label}</span>
            <span style={{ fontSize: 13, fontWeight: 500, color: '#1E293B' }}>{item.value}</span>
          </div>
        ))}
      </div>

      {/* Channels */}
      <div style={{ marginTop: 24 }}>
        <div style={{ fontSize: 14, fontWeight: 600, color: '#1E293B', marginBottom: 12 }}>Zugewiesene Kanäle</div>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          {channels.map(ch => (
            <span key={ch} style={{
              background: '#F1F5F9', color: '#64748B', borderRadius: 20,
              padding: '4px 12px', fontSize: 12, fontWeight: 500,
            }}>{ch}</span>
          ))}
        </div>
      </div>
    </div>
  );
}

function StatBox({ label, value }) {
  return (
    <div style={{
      flex: 1, background: '#F8FAFC', borderRadius: 8, padding: 16,
    }}>
      <div style={{ fontSize: 11, color: '#94A3B8', textTransform: 'uppercase', letterSpacing: 0.5, fontWeight: 500 }}>{label}</div>
      <div style={{ fontSize: 24, fontWeight: 700, color: '#1E293B', marginTop: 4 }}>{value}</div>
    </div>
  );
}