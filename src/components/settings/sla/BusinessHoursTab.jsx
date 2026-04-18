import React, { useState } from 'react';
import { Plus, X, Clock } from 'lucide-react';
import { Switch } from '@/components/ui/switch';

const DAYS = [
  { key: 'mon', label: 'Montag' },
  { key: 'tue', label: 'Dienstag' },
  { key: 'wed', label: 'Mittwoch' },
  { key: 'thu', label: 'Donnerstag' },
  { key: 'fri', label: 'Freitag' },
  { key: 'sat', label: 'Samstag' },
  { key: 'sun', label: 'Sonntag' },
];

const DEFAULT_SCHEDULE = {
  mon: { enabled: true, start: '09:00', end: '18:00' },
  tue: { enabled: true, start: '09:00', end: '18:00' },
  wed: { enabled: true, start: '09:00', end: '18:00' },
  thu: { enabled: true, start: '09:00', end: '18:00' },
  fri: { enabled: true, start: '09:00', end: '18:00' },
  sat: { enabled: false, start: '09:00', end: '18:00' },
  sun: { enabled: false, start: '09:00', end: '18:00' },
};

function HoursSlideOver({ onClose }) {
  const [name, setName] = useState('');
  const [timezone, setTimezone] = useState('Europe/Berlin');
  const [schedule, setSchedule] = useState(DEFAULT_SCHEDULE);
  const [holidays, setHolidays] = useState([]);
  const [newHoliday, setNewHoliday] = useState('');
  const [isDefault, setIsDefault] = useState(false);

  const updateDay = (key, field, value) => {
    setSchedule(prev => ({ ...prev, [key]: { ...prev[key], [field]: value } }));
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      <div onClick={onClose} className="absolute inset-0 bg-black/20" />
      <div className="relative w-[440px] bg-white h-full overflow-y-auto shadow-xl">
        <div className="sticky top-0 bg-white border-b border-border px-5 py-4 flex items-center justify-between z-10">
          <h3 className="text-[15px] font-semibold text-foreground m-0">Neue Geschäftszeiten</h3>
          <button onClick={onClose} className="p-1 bg-transparent border-0 cursor-pointer text-muted-foreground hover:text-foreground"><X size={16} /></button>
        </div>

        <div className="p-5 flex flex-col gap-5">
          <div>
            <label className="text-[12px] font-medium text-foreground block mb-1.5">Name</label>
            <input value={name} onChange={e => setName(e.target.value)} placeholder="z.B. Hauptgeschäftszeiten"
              className="w-full px-3 py-2 border border-border rounded-md text-[13px] outline-none focus:ring-1 focus:ring-ring bg-white" />
          </div>

          <div>
            <label className="text-[12px] font-medium text-foreground block mb-1.5">Zeitzone</label>
            <select value={timezone} onChange={e => setTimezone(e.target.value)}
              className="w-full px-3 py-2 border border-border rounded-md text-[13px] outline-none bg-white">
              <option value="Europe/Berlin">Europe/Berlin</option>
              <option value="Europe/London">Europe/London</option>
              <option value="Europe/Paris">Europe/Paris</option>
              <option value="Europe/Zurich">Europe/Zürich</option>
              <option value="Europe/Vienna">Europe/Wien</option>
              <option value="America/New_York">America/New York</option>
              <option value="UTC">UTC</option>
            </select>
          </div>

          <div>
            <label className="text-[12px] font-medium text-foreground block mb-2">Wochenplan</label>
            <div className="flex flex-col gap-1">
              {DAYS.map(day => {
                const d = schedule[day.key];
                return (
                  <div key={day.key} className="flex items-center gap-3 py-1.5">
                    <Switch checked={d.enabled} onCheckedChange={v => updateDay(day.key, 'enabled', v)} />
                    <span className="w-[76px] text-[13px] font-medium" style={{ color: d.enabled ? '#0F172A' : '#CBD5E1' }}>{day.label}</span>
                    {d.enabled ? (
                      <div className="flex items-center gap-1.5">
                        <input type="time" value={d.start} onChange={e => updateDay(day.key, 'start', e.target.value)}
                          className="px-2 py-1 border border-border rounded text-[12px] outline-none bg-white" />
                        <span className="text-[12px] text-muted-foreground">–</span>
                        <input type="time" value={d.end} onChange={e => updateDay(day.key, 'end', e.target.value)}
                          className="px-2 py-1 border border-border rounded text-[12px] outline-none bg-white" />
                      </div>
                    ) : (
                      <span className="text-[12px] text-border">Geschlossen</span>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          <div>
            <label className="text-[12px] font-medium text-foreground block mb-1.5">Feiertage</label>
            <div className="flex gap-1.5 mb-2">
              <input type="date" value={newHoliday} onChange={e => setNewHoliday(e.target.value)}
                className="flex-1 px-2.5 py-1.5 border border-border rounded-md text-[12px] outline-none bg-white" />
              <button onClick={() => { if (newHoliday) { setHolidays([...holidays, newHoliday]); setNewHoliday(''); } }}
                className="px-3 py-1.5 text-[12px] font-medium text-primary bg-white border border-border rounded-md cursor-pointer hover:bg-muted transition-colors">
                Hinzufügen
              </button>
            </div>
            {holidays.length > 0 && (
              <div className="flex flex-wrap gap-1">
                {holidays.map((h, i) => (
                  <span key={i} className="text-[11px] px-2 py-0.5 bg-muted rounded text-muted-foreground flex items-center gap-1">
                    {h}
                    <button onClick={() => setHolidays(holidays.filter((_, j) => j !== i))}
                      className="bg-transparent border-0 cursor-pointer text-muted-foreground p-0 hover:text-foreground">
                      <X size={10} />
                    </button>
                  </span>
                ))}
              </div>
            )}
          </div>

          <div className="flex items-center gap-2">
            <Switch checked={isDefault} onCheckedChange={setIsDefault} />
            <span className="text-[13px] text-foreground">Standard-Zeitplan</span>
          </div>

          <button className="mt-1 w-full py-2 text-[13px] font-medium text-white bg-primary border-0 rounded-md cursor-pointer hover:opacity-90 transition-opacity">
            Geschäftszeiten speichern
          </button>
        </div>
      </div>
    </div>
  );
}

function HoursCard() {
  const [hov, setHov] = useState(false);
  return (
    <div
      className="flex items-center gap-3 px-4 py-3 border-b border-border last:border-b-0 cursor-pointer transition-colors"
      style={{ background: hov ? '#FAFAFA' : 'transparent' }}
      onMouseEnter={() => setHov(true)}
      onMouseLeave={() => setHov(false)}
    >
      <div className="w-8 h-8 rounded-md bg-primary/8 flex items-center justify-center flex-shrink-0">
        <Clock size={15} className="text-primary" />
      </div>
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2">
          <span className="text-[13px] font-medium text-foreground">Hauptgeschäftszeiten</span>
          <span className="text-[10px] font-medium px-1.5 py-0.5 rounded bg-emerald-50 text-emerald-700">Standard</span>
        </div>
        <div className="text-[12px] text-muted-foreground mt-0.5">Mo–Fr 09:00–18:00 · Europe/Berlin</div>
      </div>
    </div>
  );
}

export default function BusinessHoursTab() {
  const [showSlide, setShowSlide] = useState(false);

  return (
    <div>
      <div className="flex items-center justify-between mb-3">
        <p className="text-[12px] text-muted-foreground m-0">Geschäftszeiten gelten für SLA-Berechnungen.</p>
        <button onClick={() => setShowSlide(true)}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 text-[12px] font-medium text-white bg-primary border-0 rounded-md cursor-pointer hover:opacity-90 transition-opacity">
          <Plus size={13} /> Neue Geschäftszeiten
        </button>
      </div>

      <div className="border border-border rounded-lg bg-white overflow-hidden">
        <HoursCard />
      </div>

      {showSlide && <HoursSlideOver onClose={() => setShowSlide(false)} />}
    </div>
  );
}