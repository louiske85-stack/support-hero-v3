import React from 'react';
import { Info } from 'lucide-react';

const DELAYS = [
  { value: 'instant', label: 'Sofort' },
  { value: '5min', label: 'Nach 5 Minuten' },
  { value: '15min', label: 'Nach 15 Minuten' },
  { value: '30min', label: 'Nach 30 Minuten' },
];

const HINTS = {
  instant: 'KI antwortet direkt. Schnellste Reaktionszeit.',
  '5min': 'KI wartet 5 Minuten bevor sie antwortet. Wirkt menschlicher und gibt Zeit für manuelle Prüfung.',
  '15min': 'KI wartet 15 Minuten bevor sie antwortet. Wirkt menschlicher und gibt Zeit für manuelle Prüfung.',
  '30min': 'KI wartet 30 Minuten bevor sie antwortet. Mehr Zeit für manuelle Überprüfung bevor die KI übernimmt.',
};

export default function ResponseDelayCard({ value, onChange }) {
  const hint = HINTS[value] || HINTS.instant;

  return (
    <div style={{ background: '#FFF', border: '1px solid #E2E8F0', borderRadius: 10, padding: '24px 28px', maxWidth: 540 }}>
      <h3 style={{ fontSize: 16, fontWeight: 600, color: '#0F172A', marginBottom: 4 }}>Antwortzeit-Verzögerung</h3>
      <p style={{ fontSize: 13, color: '#64748B', marginBottom: 16, lineHeight: 1.5 }}>Wie schnell die KI reagieren soll</p>

      <select value={value} onChange={e => onChange(e.target.value)}
        style={{
          width: '100%', padding: '9px 12px', border: '1px solid #E2E8F0', borderRadius: 6,
          fontSize: 13, color: '#0F172A', background: '#FFF', cursor: 'pointer', outline: 'none',
          marginBottom: 12,
        }}>
        {DELAYS.map(d => <option key={d.value} value={d.value}>{d.label}</option>)}
      </select>

      <div style={{
        display: 'flex', gap: 10, alignItems: 'flex-start',
        padding: '12px 14px', borderRadius: 8,
        background: value === 'instant' ? '#F0FDF4' : '#FFF7ED',
        border: value === 'instant' ? '1px solid #BBF7D0' : '1px solid #FED7AA',
      }}>
        <Info size={15} color={value === 'instant' ? '#16A34A' : '#EA580C'} style={{ flexShrink: 0, marginTop: 1 }} />
        <span style={{ fontSize: 13, color: value === 'instant' ? '#166534' : '#9A3412', lineHeight: 1.5 }}>
          {value === 'instant' ? 'Sofort' : 'Verzögert'}: {hint}
        </span>
      </div>
    </div>
  );
}