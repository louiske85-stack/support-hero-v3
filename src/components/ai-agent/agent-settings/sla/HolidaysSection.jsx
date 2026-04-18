import React, { useState } from 'react';
import { Plus, Trash2, CalendarDays } from 'lucide-react';

export default function HolidaysSection({ config, onChange }) {
  const c = config || {};
  const holidays = c.holidays || [];
  const [dateInput, setDateInput] = useState('');

  const addHoliday = () => {
    if (!dateInput) return;
    if (holidays.includes(dateInput)) return;
    const next = [...holidays, dateInput].sort();
    onChange({ ...c, holidays: next });
    setDateInput('');
  };

  const removeHoliday = (d) => {
    onChange({ ...c, holidays: holidays.filter(h => h !== d) });
  };

  const formatDate = (d) => {
    const parts = d.split('-');
    if (parts.length === 3) return `${parts[2]}.${parts[1]}.${parts[0]}`;
    return d;
  };

  return (
    <div>
      <h3 style={{ fontSize: 16, fontWeight: 600, color: '#0F172A', marginBottom: 8 }}>Feiertage</h3>
      <p style={{ fontSize: 13, color: '#64748B', marginBottom: 16 }}>
        An Feiertagen gelten die Regeln für außerhalb der Geschäftszeiten.
      </p>

      <div style={{ display: 'flex', gap: 8, marginBottom: 16 }}>
        <input
          type="date"
          value={dateInput}
          onChange={e => setDateInput(e.target.value)}
          style={{
            padding: '8px 10px', border: '1px solid #E2E8F0', borderRadius: 6,
            fontSize: 13, color: '#0F172A', outline: 'none', background: '#FFF', width: 200,
          }}
        />
        <button onClick={addHoliday}
          style={{
            display: 'inline-flex', alignItems: 'center', gap: 6, padding: '8px 16px',
            fontSize: 13, fontWeight: 500, color: '#FFF', background: '#645CFF',
            border: 'none', borderRadius: 6, cursor: 'pointer',
          }}>
          <Plus size={14} /> Hinzufügen
        </button>
      </div>

      {holidays.length === 0 ? (
        <div style={{ textAlign: 'center', padding: 24, color: '#94A3B8', fontSize: 13 }}>
          Noch keine Feiertage eingetragen.
        </div>
      ) : (
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
          {holidays.map(d => (
            <div key={d} style={{
              display: 'flex', alignItems: 'center', gap: 8, padding: '6px 12px',
              background: '#FFF', border: '1px solid #E2E8F0', borderRadius: 6,
            }}>
              <CalendarDays size={13} color="#64748B" />
              <span style={{ fontSize: 13, color: '#0F172A' }}>{formatDate(d)}</span>
              <button onClick={() => removeHoliday(d)} style={{ background: 'none', border: 'none', cursor: 'pointer', padding: 2 }}>
                <Trash2 size={13} color="#EF4444" />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}