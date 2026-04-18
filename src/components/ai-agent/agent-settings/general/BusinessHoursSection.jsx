import React, { useState } from 'react';
import { X } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Switch } from '@/components/ui/switch';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { RadioDot } from './PersonalitySection';
import { Button } from '@/components/ui/button';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Calendar } from '@/components/ui/calendar';
import { format } from 'date-fns';

const DAYS = [
  { key: 'mo', label: 'Mo' },
  { key: 'di', label: 'Di' },
  { key: 'mi', label: 'Mi' },
  { key: 'do', label: 'Do' },
  { key: 'fr', label: 'Fr' },
  { key: 'sa', label: 'Sa' },
  { key: 'so', label: 'So' },
];

const DEFAULT_SCHEDULE = {
  mo: { active: true, from: '09:00', to: '18:00' },
  di: { active: true, from: '09:00', to: '18:00' },
  mi: { active: true, from: '09:00', to: '18:00' },
  do: { active: true, from: '09:00', to: '18:00' },
  fr: { active: true, from: '09:00', to: '18:00' },
  sa: { active: false, from: '09:00', to: '18:00' },
  so: { active: false, from: '09:00', to: '18:00' },
};

export default function BusinessHoursSection({ config, onChange }) {
  const c = config || {};
  const mode = c.businessHoursMode || '24_7';
  const schedule = c.weekSchedule || DEFAULT_SCHEDULE;
  const tz = c.businessTimezone || 'Europe/Berlin';
  const holidays = c.holidays || [];
  const autoResponse = c.autoResponseOutsideHours !== false;
  const [calendarOpen, setCalendarOpen] = useState(false);

  const update = (key, val) => onChange({ ...c, [key]: val });
  const updateDay = (dayKey, field, val) => {
    update('weekSchedule', { ...schedule, [dayKey]: { ...schedule[dayKey], [field]: val } });
  };

  const addHoliday = (date) => {
    const iso = format(date, 'yyyy-MM-dd');
    if (!holidays.includes(iso)) update('holidays', [...holidays, iso].sort());
    setCalendarOpen(false);
  };

  const removeHoliday = (d) => update('holidays', holidays.filter(h => h !== d));
  const formatDate = (d) => { const p = d.split('-'); return p.length === 3 ? `${p[2]}.${p[1]}.${p[0]}` : d; };

  return (
    <div>
<div>
        {[
          { key: '24_7', label: 'Immer antworten (24/7)', desc: 'Der Agent antwortet rund um die Uhr.' },
          { key: 'scheduled', label: 'Nur Geschäftszeiten', desc: 'Antworten nur innerhalb definierter Zeiten.' },
        ].map((opt, i, arr) => {
          const isSel = mode === opt.key;
          return (
            <button key={opt.key} type="button" onClick={() => update('businessHoursMode', opt.key)}
              style={{
                display: 'flex', alignItems: 'center', gap: 12, width: '100%', textAlign: 'left',
                padding: '14px 16px',
                borderTop: 'none', borderRight: 'none', borderLeft: 'none',
                borderBottom: i === arr.length - 1 ? 'none' : '1px solid #F1F5F9',
                background: isSel ? '#F8FAFC' : '#FFF',
                cursor: 'pointer', transition: 'background 120ms',
              }}>
              <RadioDot selected={isSel} />
              <div>
                <div style={{ fontSize: 14, fontWeight: isSel ? 600 : 500, color: '#0F172A' }}>{opt.label}</div>
                <div style={{ fontSize: 13, color: '#94A3B8', marginTop: 2 }}>{opt.desc}</div>
              </div>
            </button>
          );
        })}
      </div>

      <div>
        {mode === 'scheduled' && (
          <div style={{ marginTop: 16, padding: 14, border: '1px solid #E2E8F0', borderRadius: 8, background: '#FFF' }}>
            {/* Schedule grid */}
            <div className="mb-4">
              {DAYS.map((day) => {
                const d = schedule[day.key] || { active: false, from: '09:00', to: '18:00' };
                return (
                  <div key={day.key} className="flex items-center gap-3 py-1.5">
                    <Switch checked={d.active} onCheckedChange={v => updateDay(day.key, 'active', v)} className="flex-shrink-0" />
                    <span className="w-[28px] text-[13px] font-medium" style={{ color: d.active ? '#0F172A' : '#CBD5E1' }}>{day.label}</span>
                    {d.active ? (
                      <div className="flex items-center gap-1.5">
                        <Input type="time" value={d.from} onChange={e => updateDay(day.key, 'from', e.target.value)} className="w-[100px] h-7 text-[12px]" />
                        <span className="text-[12px] text-muted-foreground">–</span>
                        <Input type="time" value={d.to} onChange={e => updateDay(day.key, 'to', e.target.value)} className="w-[100px] h-7 text-[12px]" />
                      </div>
                    ) : (
                      <span className="text-[12px] text-border">Geschlossen</span>
                    )}
                  </div>
                );
              })}
            </div>

            {/* Timezone */}
            <div className="flex items-center gap-2 mb-3 text-[12px]">
              <span className="font-medium text-foreground">Zeitzone:</span>
              <span className="text-muted-foreground">{tz}</span>
            </div>

            {/* Holidays */}
            <div className="mb-3">
              <div className="flex items-center gap-2 mb-2">
                <span className="text-[12px] font-medium text-foreground">Feiertage</span>
                <Popover open={calendarOpen} onOpenChange={setCalendarOpen}>
                  <PopoverTrigger asChild>
                    <Button variant="outline" size="sm" className="h-7 text-[11px] px-2">Datum wählen</Button>
                  </PopoverTrigger>
                  <PopoverContent className="w-auto p-0" align="start">
                    <Calendar mode="single" onSelect={addHoliday} />
                  </PopoverContent>
                </Popover>
              </div>
              {holidays.length > 0 && (
                <div className="flex flex-wrap gap-1">
                  {holidays.map(d => (
                    <span key={d} className="inline-flex items-center gap-1 px-2 py-0.5 bg-muted rounded text-[11px] text-muted-foreground">
                      {formatDate(d)}
                      <button onClick={() => removeHoliday(d)} className="bg-transparent border-0 cursor-pointer p-0 flex text-muted-foreground hover:text-foreground">
                        <X size={10} />
                      </button>
                    </span>
                  ))}
                </div>
              )}
            </div>

            {/* Auto-Response */}
            <div className="border-t border-border pt-3">
              <div className="flex items-center justify-between gap-4">
                <div>
                  <div className="text-[13px] font-medium text-foreground">Auto-Response außerhalb</div>
                  <div className="text-[11px] text-muted-foreground mt-0.5">Automatische Nachricht, dass innerhalb der Geschäftszeiten geantwortet wird</div>
                </div>
                <Switch checked={autoResponse} onCheckedChange={v => update('autoResponseOutsideHours', v)} className="flex-shrink-0" />
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}