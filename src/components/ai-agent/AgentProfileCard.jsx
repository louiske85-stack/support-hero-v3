import React, { useState } from 'react';
import { Settings, Trash2 } from 'lucide-react';

function getInitial(name) {
  return (name || 'A').charAt(0).toUpperCase();
}

function SmallIconBtn({ icon: Icon, hoverColor, onClick }) {
  const [hov, setHov] = useState(false);
  return (
    <button
      onClick={onClick}
      onMouseEnter={() => setHov(true)}
      onMouseLeave={() => setHov(false)}
      style={{
        width: 28, height: 28, borderRadius: '50%', border: 'none',
        background: 'transparent', cursor: 'pointer',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        transition: 'color 100ms',
      }}
    >
      <Icon size={15} color={hov ? (hoverColor || '#64748B') : '#94A3B8'} strokeWidth={1.5} />
    </button>
  );
}

function StatItem({ label, value }) {
  return (
    <div style={{ flex: 1, background: '#F8FAFC', borderRadius: 10, padding: 20 }}>
      <div style={{ fontSize: 11, color: '#94A3B8', textTransform: 'uppercase', letterSpacing: 0.5, fontWeight: 500 }}>
        {label}
      </div>
      <div style={{ fontSize: 28, fontWeight: 700, color: '#1E293B', marginTop: 4 }}>{value}</div>
    </div>
  );
}

function ConfigRow({ label, value, last }) {
  return (
    <div style={{
      display: 'flex', justifyContent: 'space-between', alignItems: 'center',
      padding: '10px 0', borderBottom: last ? 'none' : '1px solid #F1F5F9',
    }}>
      <span style={{ fontSize: 13, color: '#94A3B8' }}>{label}</span>
      <span style={{ fontSize: 13, fontWeight: 500, color: '#1E293B' }}>{value}</span>
    </div>
  );
}

const configRows = [
  { label: 'Modell', value: 'GPT-4o' },
  { label: 'Sprache', value: 'Deutsch, Englisch' },
  { label: 'Ton', value: 'Professionell & Freundlich' },
  { label: 'Max. Nachrichten', value: '5 pro Konversation' },
];

const channels = ['E-Mail', 'Live-Chat', 'WhatsApp'];

export default function AgentProfileCard({ agent, onEdit, onDelete }) {
  const isActive = agent.status === 'active';
  const description = agent.system_prompt
    ? (agent.system_prompt.length > 160 ? agent.system_prompt.slice(0, 160) + '…' : agent.system_prompt)
    : 'Bearbeitet eingehende Support-Anfragen automatisch. Spezialisiert auf Bestellstatus, Retouren und allgemeine Produktfragen.';

  return (
    <div style={{
      background: '#FFFFFF', border: '1px solid #E2E8F0', borderRadius: 12,
      boxShadow: '0 1px 3px rgba(0,0,0,0.04)', padding: 32,
    }}>
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
        <div style={{
          width: 56, height: 56, borderRadius: '50%', flexShrink: 0,
          background: '#F1F5F9', display: 'flex', alignItems: 'center', justifyContent: 'center',
          fontSize: 22, fontWeight: 600, color: '#64748B',
        }}>
          {getInitial(agent.name)}
        </div>
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ fontSize: 20, fontWeight: 600, color: '#1E293B' }}>{agent.name || 'AI Agent'}</div>
          <div style={{
            display: 'inline-flex', alignItems: 'center', gap: 6, marginTop: 6,
            background: isActive ? '#F0FDF4' : '#F8FAFC', borderRadius: 20, padding: '2px 10px',
          }}>
            <span style={{
              width: 6, height: 6, borderRadius: '50%',
              background: isActive ? '#22C55E' : '#CBD5E1',
            }} />
            <span style={{ fontSize: 12, fontWeight: 500, color: isActive ? '#16A34A' : '#94A3B8' }}>
              {isActive ? 'Aktiv' : 'Inaktiv'}
            </span>
          </div>
        </div>
        <div style={{ display: 'flex', gap: 4, flexShrink: 0 }}>
          <SmallIconBtn icon={Settings} onClick={() => onEdit?.(agent)} />
          <SmallIconBtn icon={Trash2} hoverColor="#EF4444" onClick={() => onDelete?.(agent)} />
        </div>
      </div>

      {/* Divider */}
      <div style={{ height: 1, background: '#F1F5F9', margin: '24px 0' }} />

      {/* Stats */}
      <div style={{ display: 'flex', gap: 16 }}>
        <StatItem label="BEARBEITETE TICKETS" value="1.247" />
        <StatItem label="ERFOLGSRATE" value="94%" />
        <StatItem label="Ø ANTWORTZEIT" value="1.2 min" />
      </div>

      {/* Divider */}
      <div style={{ height: 1, background: '#F1F5F9', margin: '24px 0' }} />

      {/* Two-column section */}
      <div style={{ display: 'flex', gap: 24 }}>
        {/* Left: Konfiguration */}
        <div style={{ flex: 1 }}>
          <div style={{ fontSize: 14, fontWeight: 600, color: '#1E293B', marginBottom: 12 }}>Konfiguration</div>
          {configRows.map((row, i) => (
            <ConfigRow key={i} label={row.label} value={row.value} last={i === configRows.length - 1} />
          ))}
        </div>

        {/* Right: Kanäle + Beschreibung */}
        <div style={{ flex: 1 }}>
          <div style={{ fontSize: 14, fontWeight: 600, color: '#1E293B', marginBottom: 12 }}>Kanäle</div>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            {channels.map(ch => (
              <span key={ch} style={{
                background: '#F1F5F9', color: '#64748B', borderRadius: 20,
                padding: '6px 14px', fontSize: 12, fontWeight: 500,
              }}>{ch}</span>
            ))}
          </div>

          <div style={{ marginTop: 20 }}>
            <div style={{ fontSize: 14, fontWeight: 600, color: '#1E293B', marginBottom: 8 }}>Beschreibung</div>
            <p style={{ fontSize: 13, color: '#64748B', lineHeight: 1.5, margin: 0 }}>{description}</p>
          </div>
        </div>
      </div>
    </div>
  );
}