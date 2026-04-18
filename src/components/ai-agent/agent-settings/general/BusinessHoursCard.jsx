import React from 'react';
import { Clock } from 'lucide-react';

const TIMEZONES = [
  'Europe/Berlin', 'Europe/Vienna', 'Europe/Zurich', 'Europe/London',
  'Europe/Paris', 'Europe/Amsterdam', 'America/New_York', 'America/Los_Angeles',
  'Asia/Tokyo', 'UTC',
];

export default function BusinessHoursCard({ config, onChange }) {
  const c = config || {};
  const from = c.businessHoursFrom || '06:00';
  const to = c.businessHoursTo || '18:00';
  const tz = c.businessTimezone || 'Europe/Berlin';

  const update = (key, val) => onChange({ ...c, [key]: val });

  const fromMins = parseTime(from);
  const toMins = parseTime(to);
  const totalMins = toMins > fromMins ? toMins - fromMins : 0;
  const hours = Math.floor(totalMins / 60);
  const leftPct = (fromMins / 1440) * 100;
  const widthPct = (totalMins / 1440) * 100;

  return (
    <div style={{ background: '#FFF', border: '1px solid #E2E8F0', borderRadius: 10, padding: '24px 28px' }}>
      <h3 style={{ fontSize: 16, fontWeight: 600, color: '#0F172A', marginBottom: 4 }}>Geschäftszeiten</h3>
      <p style={{ fontSize: 13, color: '#64748B', marginBottom: 20, lineHeight: 1.5 }}>Wann dein Support aktiv ist</p>

      {/* Timeline bar */}
      <div style={{ marginBottom: 12 }}>
        <div style={{ position: 'relative', height: 8, background: '#F1F5F9', borderRadius: 4, overflow: 'hidden' }}>
          <div style={{
            position: 'absolute', top: 0, left: `${leftPct}%`, width: `${widthPct}%`,
            height: '100%', background: '#22C55E', borderRadius: 4,
          }} />
        </div>
        <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 4 }}>
          <span style={{ fontSize: 10, color: '#94A3B8' }}>00:00</span>
          <span style={{ fontSize: 10, color: '#94A3B8' }}>12:00</span>
          <span style={{ fontSize: 10, color: '#94A3B8' }}>24:00</span>
        </div>
      </div>

      <div style={{ fontSize: 13, fontWeight: 500, color: '#0F172A', marginBottom: 16, textAlign: 'center' }}>
        {from} – {to} | {hours} Stunden aktiv
      </div>

      {/* Time inputs */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginBottom: 14 }}>
        <TimeInput label="Von" value={from} onChange={v => update('businessHoursFrom', v)} />
        <TimeInput label="Bis" value={to} onChange={v => update('businessHoursTo', v)} />
      </div>

      {/* Timezone */}
      <div>
        <span style={{ fontSize: 12, fontWeight: 500, color: '#64748B', marginBottom: 4, display: 'block' }}>Zeitzone</span>
        <select value={tz} onChange={e => update('businessTimezone', e.target.value)}
          style={{
            width: '100%', padding: '8px 10px', border: '1px solid #E2E8F0', borderRadius: 6,
            fontSize: 13, color: '#0F172A', background: '#FFF', cursor: 'pointer', outline: 'none',
          }}>
          {TIMEZONES.map(t => <option key={t} value={t}>{t}</option>)}
        </select>
      </div>
    </div>
  );
}

function TimeInput({ label, value, onChange }) {
  return (
    <div>
      <span style={{ fontSize: 12, fontWeight: 500, color: '#64748B', marginBottom: 4, display: 'block' }}>{label}</span>
      <div style={{ position: 'relative' }}>
        <Clock size={14} color="#94A3B8" style={{ position: 'absolute', left: 10, top: '50%', transform: 'translateY(-50%)' }} />
        <input type="time" value={value} onChange={e => onChange(e.target.value)}
          style={{
            width: '100%', padding: '8px 10px 8px 30px', border: '1px solid #E2E8F0', borderRadius: 6,
            fontSize: 13, color: '#0F172A', outline: 'none', background: '#FFF',
          }} />
      </div>
    </div>
  );
}

function parseTime(str) {
  const [h, m] = (str || '00:00').split(':').map(Number);
  return h * 60 + (m || 0);
}