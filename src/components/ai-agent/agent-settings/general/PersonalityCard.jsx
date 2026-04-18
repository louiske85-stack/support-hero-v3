import React, { useState } from 'react';
import { Smile, Briefcase, Heart, Zap } from 'lucide-react';

const PERSONALITIES = [
  { key: 'friendly', icon: Smile, label: 'Freundlich & Locker', desc: 'Duzt die Kunden, ist entspannt und nahbar. Kurz und knackig, aber respektvoll.' },
  { key: 'professional', icon: Briefcase, label: 'Professionell & Höflich', desc: 'Siezt die Kunden, sachlich und formell. Ausführliche, strukturierte Antworten.' },
  { key: 'empathetic', icon: Heart, label: 'Empathisch & Warm', desc: 'Einfühlsam und persönlich. Geht auf Emotionen ein, zeigt Verständnis.' },
  { key: 'direct', icon: Zap, label: 'Direkt & Effizient', desc: 'Kurze, lösungsorientierte Antworten. Kommt schnell auf den Punkt.' },
];

export default function PersonalityCard({ value, onChange }) {
  return (
    <div style={{ background: '#FFF', border: '1px solid #E2E8F0', borderRadius: 10, padding: '24px 28px' }}>
      <h3 style={{ fontSize: 16, fontWeight: 600, color: '#0F172A', marginBottom: 4 }}>Antwortpersönlichkeit</h3>
      <p style={{ fontSize: 13, color: '#64748B', marginBottom: 20, lineHeight: 1.5 }}>
        Bestimme, wie dein KI-Agent mit Kunden kommuniziert
      </p>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
        {PERSONALITIES.map(p => {
          const active = value === p.key;
          const Icon = p.icon;
          return (
            <PersonalityOption
              key={p.key}
              icon={Icon}
              label={p.label}
              desc={p.desc}
              active={active}
              onClick={() => onChange(p.key)}
            />
          );
        })}
      </div>
    </div>
  );
}

function PersonalityOption({ icon: Icon, label, desc, active, onClick }) {
  const [hov, setHov] = useState(false);
  return (
    <button
      onClick={onClick}
      onMouseEnter={() => setHov(true)}
      onMouseLeave={() => setHov(false)}
      style={{
        display: 'flex', gap: 12, alignItems: 'flex-start', textAlign: 'left',
        padding: '16px 18px', borderRadius: 8, cursor: 'pointer',
        border: active ? '2px solid #645CFF' : '1px solid #E2E8F0',
        background: active ? '#F8F7FF' : hov ? '#FAFAFA' : '#FFF',
        transition: 'all 120ms',
      }}
    >
      <div style={{
        width: 36, height: 36, borderRadius: 8, flexShrink: 0,
        background: active ? '#EDE9FF' : '#F1F5F9',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
      }}>
        <Icon size={18} color={active ? '#645CFF' : '#64748B'} />
      </div>
      <div>
        <div style={{ fontSize: 14, fontWeight: 600, color: '#0F172A', marginBottom: 2 }}>{label}</div>
        <div style={{ fontSize: 12, color: '#64748B', lineHeight: 1.5 }}>{desc}</div>
      </div>
    </button>
  );
}