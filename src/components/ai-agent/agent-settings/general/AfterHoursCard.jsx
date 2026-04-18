import React, { useState } from 'react';
import { Clock, MessageSquare, Pause } from 'lucide-react';

const OPTIONS = [
  { key: '24_7', icon: Clock, label: 'Immer antworten (24/7)', desc: 'KI antwortet rund um die Uhr' },
  { key: 'auto_response', icon: MessageSquare, label: 'Auto-Response senden', desc: 'Info, dass innerhalb der Geschäftszeiten geantwortet wird' },
  { key: 'wait', icon: Pause, label: 'Bis Geschäftszeiten warten', desc: 'KI antwortet erst bei Geschäftsstart' },
];

export default function AfterHoursCard({ value, onChange }) {
  return (
    <div style={{ background: '#FFF', border: '1px solid #E2E8F0', borderRadius: 10, padding: '24px 28px' }}>
      <h3 style={{ fontSize: 16, fontWeight: 600, color: '#0F172A', marginBottom: 4 }}>Verhalten außerhalb</h3>
      <p style={{ fontSize: 13, color: '#64748B', marginBottom: 20, lineHeight: 1.5 }}>Was passiert nach Geschäftsschluss</p>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
        {OPTIONS.map(o => (
          <AfterHoursOption
            key={o.key}
            icon={o.icon}
            label={o.label}
            desc={o.desc}
            active={value === o.key}
            onClick={() => onChange(o.key)}
          />
        ))}
      </div>
    </div>
  );
}

function AfterHoursOption({ icon: Icon, label, desc, active, onClick }) {
  const [hov, setHov] = useState(false);
  return (
    <button
      onClick={onClick}
      onMouseEnter={() => setHov(true)}
      onMouseLeave={() => setHov(false)}
      style={{
        display: 'flex', gap: 12, alignItems: 'center', textAlign: 'left',
        padding: '12px 14px', borderRadius: 8, cursor: 'pointer',
        border: active ? '2px solid #645CFF' : '1px solid #E2E8F0',
        background: active ? '#F8F7FF' : hov ? '#FAFAFA' : '#FFF',
        transition: 'all 120ms',
      }}
    >
      <div style={{
        width: 32, height: 32, borderRadius: 8, flexShrink: 0,
        background: active ? '#EDE9FF' : '#F1F5F9',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
      }}>
        <Icon size={16} color={active ? '#645CFF' : '#64748B'} />
      </div>
      <div>
        <div style={{ fontSize: 13, fontWeight: 600, color: '#0F172A' }}>{label}</div>
        <div style={{ fontSize: 12, color: '#64748B', lineHeight: 1.4 }}>{desc}</div>
      </div>
    </button>
  );
}