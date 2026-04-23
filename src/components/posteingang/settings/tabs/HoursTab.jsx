import React, { useState, useEffect } from 'react';
import { Plus, Trash2, Clock } from 'lucide-react';
import SettingsShell, { SectionGroup, inputStyle, Label, PrimaryBtn } from '../SettingsShell';
import { loadBusinessHours, saveBusinessHours, loadShifts, saveShifts } from '../settingsStore';

const DAYS = [
  { key: 'mo', label: 'Montag' },
  { key: 'di', label: 'Dienstag' },
  { key: 'mi', label: 'Mittwoch' },
  { key: 'do', label: 'Donnerstag' },
  { key: 'fr', label: 'Freitag' },
  { key: 'sa', label: 'Samstag' },
  { key: 'so', label: 'Sonntag' },
];

const TIMEZONES = [
  'Europe/Berlin', 'Europe/Vienna', 'Europe/Zurich', 'Europe/London', 'Europe/Paris',
  'UTC', 'America/New_York', 'America/Los_Angeles',
];

export default function HoursTab() {
  const [hours, setHours] = useState(() => loadBusinessHours());
  const [shifts, setShifts] = useState(() => loadShifts());

  useEffect(() => { saveBusinessHours(hours); }, [hours]);
  useEffect(() => { saveShifts(shifts); }, [shifts]);

  const setDay = (day, patch) => setHours(prev => ({
    ...prev,
    days: { ...prev.days, [day]: { ...prev.days[day], ...patch } },
  }));

  const addShift = () => setShifts([...shifts, {
    id: `s-${Date.now().toString(36)}`,
    label: 'Neue Schicht', agent: '', days: ['mo','di','mi','do','fr'], from: '09:00', to: '17:00',
  }]);
  const updateShift = (id, patch) => setShifts(shifts.map(s => s.id === id ? { ...s, ...patch } : s));
  const deleteShift = (id) => setShifts(shifts.filter(s => s.id !== id));

  return (
    <SettingsShell
      title="Geschäftszeiten & Schichten"
      description="Wann dein Team erreichbar ist — steuert Auto-Responder, SLA-Berechnung und Schicht-Zuweisung."
    >
      <SectionGroup title="Zeitzone">
        <select
          value={hours.timezone}
          onChange={(e) => setHours(prev => ({ ...prev, timezone: e.target.value }))}
          style={{ ...inputStyle, cursor: 'pointer', maxWidth: 260 }}
        >
          {TIMEZONES.map(tz => <option key={tz} value={tz}>{tz}</option>)}
        </select>
      </SectionGroup>

      <SectionGroup title="Wochen-Öffnungszeiten">
        <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
          {DAYS.map(d => {
            const day = hours.days[d.key];
            return (
              <div key={d.key} style={{
                display: 'flex', alignItems: 'center', gap: 12,
                padding: '8px 12px', borderRadius: 8,
                border: '1px solid #E5E7EB', background: '#FFFFFF',
              }}>
                <button
                  onClick={() => setDay(d.key, { enabled: !day.enabled })}
                  style={{
                    width: 32, height: 18, borderRadius: 999,
                    background: day.enabled ? '#645CFF' : '#CBD5E1',
                    position: 'relative', border: 'none', cursor: 'pointer',
                    transition: 'background 150ms',
                  }}>
                  <span style={{
                    position: 'absolute', top: 2, left: day.enabled ? 16 : 2,
                    width: 14, height: 14, borderRadius: '50%', background: '#FFFFFF',
                    transition: 'left 150ms', boxShadow: '0 1px 2px rgba(15,23,42,0.15)',
                  }} />
                </button>
                <span style={{ fontSize: 13, fontWeight: 500, color: '#0F172A', width: 100 }}>{d.label}</span>
                {day.enabled ? (
                  <>
                    <input type="time" value={day.from} onChange={(e) => setDay(d.key, { from: e.target.value })}
                      style={{ ...inputStyle, width: 110, textAlign: 'center' }} />
                    <span style={{ color: '#94A3B8' }}>–</span>
                    <input type="time" value={day.to} onChange={(e) => setDay(d.key, { to: e.target.value })}
                      style={{ ...inputStyle, width: 110, textAlign: 'center' }} />
                  </>
                ) : (
                  <span style={{ fontSize: 12, color: '#94A3B8', fontStyle: 'italic' }}>Geschlossen</span>
                )}
              </div>
            );
          })}
        </div>
      </SectionGroup>

      <SectionGroup title="Feiertage" hint="Komma-getrennte Liste oder Freitext. Wird bei Out-of-office berücksichtigt.">
        <textarea
          value={hours.holidaysText}
          onChange={(e) => setHours(prev => ({ ...prev, holidaysText: e.target.value }))}
          rows={2}
          style={{ ...inputStyle, height: 'auto', resize: 'vertical', lineHeight: 1.5 }}
        />
      </SectionGroup>

      <SectionGroup
        title="Agent-Schichten"
        hint="Welcher Agent wann arbeitet. Nur während der Schicht-Zeit können Tickets automatisch zugewiesen werden."
      >
        <div style={{ display: 'flex', flexDirection: 'column', gap: 6, marginBottom: 8 }}>
          {shifts.map(s => (
            <div key={s.id} style={{
              display: 'grid', gridTemplateColumns: '1fr 1fr auto auto auto',
              alignItems: 'center', gap: 8,
              padding: 10, borderRadius: 8,
              border: '1px solid #E5E7EB', background: '#FFFFFF',
            }}>
              <input value={s.label} onChange={(e) => updateShift(s.id, { label: e.target.value })}
                placeholder="Schicht-Name" style={inputStyle} />
              <input value={s.agent} onChange={(e) => updateShift(s.id, { agent: e.target.value })}
                placeholder="Agent-Name" style={inputStyle} />
              <input type="time" value={s.from} onChange={(e) => updateShift(s.id, { from: e.target.value })}
                style={{ ...inputStyle, width: 100 }} />
              <input type="time" value={s.to} onChange={(e) => updateShift(s.id, { to: e.target.value })}
                style={{ ...inputStyle, width: 100 }} />
              <button
                onClick={() => { if (confirm(`Schicht „${s.label}" löschen?`)) deleteShift(s.id); }}
                title="Löschen"
                style={{
                  width: 28, height: 28, borderRadius: 5, border: 'none',
                  background: 'transparent', color: '#CBD5E1', cursor: 'pointer',
                  display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
                }}
                onMouseEnter={(e) => { e.currentTarget.style.color = '#EF4444'; e.currentTarget.style.background = '#FEF2F2'; }}
                onMouseLeave={(e) => { e.currentTarget.style.color = '#CBD5E1'; e.currentTarget.style.background = 'transparent'; }}
              ><Trash2 size={12} strokeWidth={1.8} /></button>
            </div>
          ))}
        </div>
        <PrimaryBtn size="sm" onClick={addShift}><Plus size={11} strokeWidth={2} />Schicht hinzufügen</PrimaryBtn>
      </SectionGroup>
    </SettingsShell>
  );
}
