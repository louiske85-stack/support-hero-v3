import React, { useState, useEffect } from 'react';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Input } from '@/components/ui/input';

const DELAYS = [
  { value: 'instant', label: 'Sofort' },
  { value: '1min', label: 'Nach 1 Minute' },
  { value: '2min', label: 'Nach 2 Minuten' },
  { value: '5min', label: 'Nach 5 Minuten' },
  { value: '10min', label: 'Nach 10 Minuten' },
  { value: '15min', label: 'Nach 15 Minuten' },
  { value: '30min', label: 'Nach 30 Minuten' },
  { value: '1h', label: 'Nach 1 Stunde' },
  { value: '2h', label: 'Nach 2 Stunden' },
  { value: '24h', label: 'Nach 24 Stunden' },
  { value: 'custom', label: 'Benutzerdefiniert' },
];

function getHint(value) {
  if (value === 'instant') return 'KI antwortet direkt nach Eingang der Nachricht.';
  if (value === 'custom') return 'Benutzerdefinierte Verzögerung.';
  if (['1min', '2min', '5min'].includes(value)) return 'Kurze Pause — wirkt natürlicher.';
  if (['10min', '15min', '30min'].includes(value)) return 'Gibt Zeit für manuelle Prüfung, wirkt menschlicher.';
  return 'Maximale Zeit für manuelle Prüfung.';
}

export default function ResponseDelaySection({ value, onChange }) {
  const isCustomObj = typeof value === 'object' && value !== null && value.type === 'custom';
  const selected = isCustomObj ? 'custom' : (value || '15min');
  const [customH, setCustomH] = useState(isCustomObj ? String(value.hours || 0) : '0');
  const [customM, setCustomM] = useState(isCustomObj ? String(value.minutes || 0) : '0');

  useEffect(() => {
    if (isCustomObj) {
      setCustomH(String(value.hours || 0));
      setCustomM(String(value.minutes || 0));
    }
  }, [value]);

  const handleSelect = (v) => {
    if (v === 'custom') {
      onChange({ type: 'custom', hours: Number(customH) || 0, minutes: Number(customM) || 0 });
    } else {
      onChange(v);
    }
  };

  const handleHoursChange = (raw) => {
    const cleaned = raw.replace(/[^0-9]/g, '');
    setCustomH(cleaned);
    onChange({ type: 'custom', hours: Math.min(48, Number(cleaned) || 0), minutes: Number(customM) || 0 });
  };

  const handleMinutesChange = (raw) => {
    const cleaned = raw.replace(/[^0-9]/g, '');
    setCustomM(cleaned);
    onChange({ type: 'custom', hours: Number(customH) || 0, minutes: Math.min(59, Number(cleaned) || 0) });
  };

  const handleBlur = () => {
    setCustomH(String(Math.min(48, Number(customH) || 0)));
    setCustomM(String(Math.min(59, Number(customM) || 0)));
  };

  return (
    <div>
<div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
        <Select value={selected} onValueChange={handleSelect}>
          <SelectTrigger style={{ width: 240, height: 36, fontSize: 13 }}>
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {DELAYS.map(d => <SelectItem key={d.value} value={d.value} className="text-[13px]">{d.label}</SelectItem>)}
          </SelectContent>
        </Select>

        {selected === 'custom' && (
          <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            <Input type="text" inputMode="numeric" value={customH} placeholder="0"
              onChange={e => handleHoursChange(e.target.value)} onFocus={e => e.target.select()} onBlur={handleBlur}
              style={{ width: 56, height: 36, fontSize: 13, textAlign: 'center' }} />
            <span style={{ fontSize: 13, color: '#94A3B8' }}>Std.</span>
            <Input type="text" inputMode="numeric" value={customM} placeholder="0"
              onChange={e => handleMinutesChange(e.target.value)} onFocus={e => e.target.select()} onBlur={handleBlur}
              style={{ width: 56, height: 36, fontSize: 13, textAlign: 'center' }} />
            <span style={{ fontSize: 13, color: '#94A3B8' }}>Min.</span>
          </div>
        )}
      </div>

      <div style={{ fontSize: 13, color: '#94A3B8', marginTop: 8 }}>{getHint(selected)}</div>
    </div>
  );
}