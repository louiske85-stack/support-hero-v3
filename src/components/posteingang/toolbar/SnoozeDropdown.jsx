import React, { useState } from 'react';
import { Clock, Sparkles } from 'lucide-react';

function getSnoozeOptions() {
  const now = new Date();
  const in1h = new Date(now.getTime() + 60 * 60 * 1000);
  const in4h = new Date(now.getTime() + 4 * 60 * 60 * 1000);
  const tomorrow = new Date(now);
  tomorrow.setDate(tomorrow.getDate() + 1);
  tomorrow.setHours(9, 0, 0, 0);
  const dayNames = ['So', 'Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa'];
  const nextMon = new Date(now);
  nextMon.setDate(nextMon.getDate() + ((1 + 7 - nextMon.getDay()) % 7 || 7));
  nextMon.setHours(9, 0, 0, 0);

  const fmt = (d) => `${d.getHours().toString().padStart(2, '0')}:${d.getMinutes().toString().padStart(2, '0')}`;

  return [
    { label: 'In 1 Stunde', detail: fmt(in1h), ms: 60 * 60 * 1000 },
    { label: 'In 4 Stunden', detail: fmt(in4h), ms: 4 * 60 * 60 * 1000 },
    { label: `Morgen früh (${dayNames[tomorrow.getDay()]}, 09:00)`, detail: '', ms: tomorrow - now },
    { label: `Nächste Woche (${dayNames[nextMon.getDay()]}, 09:00)`, detail: '', ms: nextMon - now },
  ];
}

function OptionRow({ label, detail, onClick }) {
  const [hov, setHov] = useState(false);
  return (
    <button
      onClick={onClick}
      onMouseEnter={() => setHov(true)}
      onMouseLeave={() => setHov(false)}
      style={{
        display: 'flex', alignItems: 'center', justifyContent: 'space-between', width: '100%',
        padding: '7px 12px', border: 'none', cursor: 'pointer',
        fontSize: 13, color: '#334155', background: hov ? '#FFF7ED' : 'transparent',
        textAlign: 'left', transition: 'background 80ms',
      }}
    >
      <span>{label}</span>
      {detail && <span style={{ fontSize: 11, color: '#94A3B8' }}>{detail}</span>}
    </button>
  );
}

export default function SnoozeDropdown({ onClose }) {
  const options = getSnoozeOptions();

  return (
    <div style={{ width: 280, padding: '6px 0' }}>
      {options.map((opt, i) => (
        <OptionRow key={i} label={opt.label} detail={opt.detail} onClick={() => onClose?.()} />
      ))}
      <div style={{ height: 1, background: '#F1F5F9', margin: '4px 0' }} />
      <OptionRow label="Benutzerdefiniert..." onClick={() => onClose?.()} />
      <div style={{ height: 1, background: '#F1F5F9', margin: '4px 0' }} />
      <div style={{ padding: '6px 12px' }}>
        <div style={{
          display: 'flex', alignItems: 'center', gap: 6,
          padding: '8px 10px', borderRadius: 8, background: '#F5F3FF',
        }}>
          <Sparkles size={13} color="#7C3AED" />
          <div>
            <div style={{ fontSize: 12, fontWeight: 500, color: '#7C3AED' }}>KI-Smart Snooze</div>
            <div style={{ fontSize: 11, color: '#64748B', marginTop: 1 }}>Empfohlen: Morgen 09:00</div>
          </div>
        </div>
      </div>
    </div>
  );
}