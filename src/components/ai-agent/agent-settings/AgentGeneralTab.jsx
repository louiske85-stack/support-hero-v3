import React, { useState, useEffect } from 'react';
import {
  MessageCircle, Clock, CalendarDays, Plus, X, ArrowLeft, ChevronRight,
  Wrench, AlertTriangle, CheckCircle2, Timer,
} from 'lucide-react';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Input } from '@/components/ui/input';
import { Switch } from '@/components/ui/switch';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Calendar } from '@/components/ui/calendar';
import { format } from 'date-fns';
import CustomPersonalityUpload from './general/CustomPersonalityUpload';

/* ── Design tokens ────────────────────────────────────────────────── */
const T = {
  text:      '#1E293B',
  textBody:  '#334155',
  textMuted: '#64748B',
  textFaint: '#94A3B8',
  line:      'rgba(226,232,240,0.8)',
  lineFaint: '#F1F5F9',
  surface:   '#FFFFFF',
  soft:      '#F8FAFC',
  accent:    '#6366F1',
};

const CARD = {
  background: T.surface,
  border: `1px solid ${T.line}`,
  borderRadius: 10,
  padding: 16,
  boxShadow: '0 1px 2px rgba(15,23,42,0.02)',
};

const STATUS_STYLES = {
  configured: { dot: '#10B981', text: '#047857' },
  partial:    { dot: '#F59E0B', text: '#B45309' },
  empty:      { dot: '#CBD5E1', text: '#94A3B8' },
};

const SectionHeader = ({ icon: Icon, title, description }) => (
  <div style={{ marginBottom: 10, paddingLeft: 2, display: 'flex', alignItems: 'flex-start', gap: 8 }}>
    {Icon && (
      <span style={{
        width: 22, height: 22, borderRadius: 6, background: T.soft,
        border: `1px solid ${T.lineFaint}`,
        display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
        flexShrink: 0, marginTop: 1,
      }}>
        <Icon size={12} strokeWidth={1.8} color={T.textMuted} />
      </span>
    )}
    <div style={{ minWidth: 0 }}>
      <div style={{ fontSize: 13.5, fontWeight: 600, color: T.text, letterSpacing: '-0.005em', lineHeight: 1.25 }}>{title}</div>
      {description && (
        <div style={{ fontSize: 12.5, color: T.textMuted, marginTop: 2, lineHeight: 1.5 }}>{description}</div>
      )}
    </div>
  </div>
);

const DropdownField = ({ description, children }) => (
  <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
    <div>{children}</div>
    {description && (
      <div style={{ fontSize: 12.5, color: T.textMuted, lineHeight: 1.45 }}>{description}</div>
    )}
  </div>
);

/* ── Hub card ─────────────────────────────────────────────────────── */

function HubCard({ icon: Icon, title, description, tags, status, statusText, onClick }) {
  const s = STATUS_STYLES[status] || STATUS_STYLES.empty;
  return (
    <button
      type="button"
      onClick={onClick}
      style={{
        textAlign: 'left',
        background: T.surface,
        border: `1px solid ${T.line}`,
        borderRadius: 10,
        padding: '14px 14px 13px',
        cursor: 'pointer',
        transition: 'background 120ms ease, border-color 120ms ease, box-shadow 120ms ease',
        boxShadow: '0 1px 2px rgba(15,23,42,0.02)',
        display: 'flex',
        flexDirection: 'column',
        gap: 10,
      }}
      onMouseEnter={(e) => {
        e.currentTarget.style.background = '#FAFBFC';
        e.currentTarget.style.borderColor = '#CBD5E1';
        e.currentTarget.style.boxShadow = '0 2px 6px rgba(15,23,42,0.04)';
      }}
      onMouseLeave={(e) => {
        e.currentTarget.style.background = T.surface;
        e.currentTarget.style.borderColor = T.line;
        e.currentTarget.style.boxShadow = '0 1px 2px rgba(15,23,42,0.02)';
      }}
    >
      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 10 }}>
        <div style={{
          width: 32, height: 32, borderRadius: 8,
          background: T.soft, border: `1px solid ${T.lineFaint}`,
          display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0,
        }}>
          <Icon size={15} color={T.textMuted} strokeWidth={1.8} />
        </div>
        <div style={{
          display: 'inline-flex', alignItems: 'center', gap: 5,
          fontSize: 11, fontWeight: 500, color: s.text, whiteSpace: 'nowrap',
        }}>
          <span style={{ width: 6, height: 6, borderRadius: '50%', background: s.dot, flexShrink: 0 }} />
          {statusText}
        </div>
      </div>
      <div>
        <div style={{ fontSize: 13, fontWeight: 600, color: T.text, letterSpacing: '-0.005em', lineHeight: 1.35 }}>
          {title}
        </div>
        <div style={{
          fontSize: 12.5, color: T.textMuted, lineHeight: 1.5, marginTop: 3,
          display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden',
        }}>
          {description}
        </div>
      </div>
      <div style={{
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        gap: 8, marginTop: 'auto', paddingTop: 4,
      }}>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 4 }}>
          {(tags || []).map((tag) => (
            <span key={tag} style={{
              fontSize: 10.5, fontWeight: 500, color: T.textMuted,
              background: T.lineFaint, padding: '2px 7px', borderRadius: 4, lineHeight: 1.5,
            }}>
              {tag}
            </span>
          ))}
        </div>
        <ChevronRight size={14} color={T.textFaint} strokeWidth={1.8} style={{ flexShrink: 0 }} />
      </div>
    </button>
  );
}

/* ── Personality ──────────────────────────────────────────────────── */

const PERSONALITIES = [
  { key: 'friendly',     label: 'Freundlich & Locker',      desc: 'Duzt die Kunden, entspannt und nahbar.',
    preview: 'Hey! Danke für deine Nachricht. Lass mich kurz schauen, was ich für dich tun kann…' },
  { key: 'professional', label: 'Professionell & Höflich',  desc: 'Siezt die Kunden, sachlich und formell.',
    preview: 'Vielen Dank für Ihre Anfrage. Ich werde Ihr Anliegen umgehend prüfen…' },
  { key: 'empathetic',   label: 'Empathisch & Warm',        desc: 'Einfühlsam, geht auf Emotionen ein.',
    preview: 'Das verstehe ich total — das ist wirklich ärgerlich. Ich kümmere mich sofort darum…' },
  { key: 'direct',       label: 'Direkt & Effizient',       desc: 'Kurz, lösungsorientiert, auf den Punkt.',
    preview: 'Bestellung #1234 wurde storniert. Erstattung erfolgt in 3–5 Werktagen.' },
];

function PersonalityPreview({ text }) {
  return (
    <div style={{
      marginTop: 12, padding: '12px 14px',
      background: T.soft, border: `1px solid ${T.lineFaint}`, borderRadius: 8,
      display: 'flex', alignItems: 'flex-start', gap: 10,
    }}>
      <MessageCircle size={13} color={T.textFaint} strokeWidth={1.8} style={{ marginTop: 2, flexShrink: 0 }} />
      <div style={{ fontSize: 12.5, color: T.textBody, lineHeight: 1.55, fontStyle: 'italic' }}>„{text}"</div>
    </div>
  );
}

function PersonalityBlock({ value, onChange }) {
  const [analysisResult, setAnalysisResult] = useState(null);
  const [showUpload, setShowUpload] = useState(false);
  const hasCustom = !!analysisResult;
  const selected = value || 'friendly';
  const isCustom = selected === 'custom';
  const current = PERSONALITIES.find(p => p.key === selected);
  const previewText = isCustom ? analysisResult?.preview : current?.preview;

  const handleAnalysisComplete = (result) => {
    setAnalysisResult(result);
    setShowUpload(false);
    onChange('custom');
  };

  return (
    <div style={CARD}>
      <DropdownField description={isCustom ? 'Eigene Persönlichkeit aus hochgeladenem Stil.' : current?.desc}>
        <Select value={selected} onValueChange={onChange}>
          <SelectTrigger style={{ width: '100%', maxWidth: 320, height: 36, fontSize: 13 }}>
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {PERSONALITIES.map(p => (
              <SelectItem key={p.key} value={p.key} className="text-[13px]">{p.label}</SelectItem>
            ))}
            {hasCustom && <SelectItem value="custom" className="text-[13px]">Eigene Persönlichkeit</SelectItem>}
          </SelectContent>
        </Select>
      </DropdownField>

      {previewText && <PersonalityPreview text={previewText} />}

      <div style={{ marginTop: 12, paddingTop: 12, borderTop: `1px solid ${T.lineFaint}` }}>
        {!showUpload ? (
          <button
            type="button"
            onClick={() => setShowUpload(true)}
            style={{
              display: 'inline-flex', alignItems: 'center', gap: 6,
              height: 28, padding: '0 10px',
              fontSize: 12, fontWeight: 500, color: T.textMuted,
              background: 'transparent', border: 'none', borderRadius: 6,
              cursor: 'pointer', transition: 'background 120ms, color 120ms',
            }}
            onMouseEnter={(e) => { e.currentTarget.style.background = T.soft; e.currentTarget.style.color = T.text; }}
            onMouseLeave={(e) => { e.currentTarget.style.background = 'transparent'; e.currentTarget.style.color = T.textMuted; }}
          >
            <Plus size={13} strokeWidth={2} />
            Eigene Persönlichkeit erstellen
          </button>
        ) : (
          <CustomPersonalityUpload onComplete={handleAnalysisComplete} onCancel={() => setShowUpload(false)} />
        )}
      </div>
    </div>
  );
}

/* ── Response delay ───────────────────────────────────────────────── */

const DELAY_OPTIONS = [
  { value: 'instant', label: 'Sofort',            desc: 'KI antwortet direkt nach Eingang der Nachricht.' },
  { value: '1min',    label: 'Nach 1 Minute',     desc: 'Kurze Pause — wirkt natürlicher.' },
  { value: '2min',    label: 'Nach 2 Minuten',    desc: 'Kurze Pause — wirkt natürlicher.' },
  { value: '5min',    label: 'Nach 5 Minuten',    desc: 'Kurze Pause — wirkt natürlicher.' },
  { value: '10min',   label: 'Nach 10 Minuten',   desc: 'Gibt Zeit für manuelle Prüfung, wirkt menschlicher.' },
  { value: '15min',   label: 'Nach 15 Minuten',   desc: 'Gibt Zeit für manuelle Prüfung, wirkt menschlicher.' },
  { value: '30min',   label: 'Nach 30 Minuten',   desc: 'Gibt Zeit für manuelle Prüfung, wirkt menschlicher.' },
  { value: '1h',      label: 'Nach 1 Stunde',     desc: 'Maximale Zeit für manuelle Prüfung.' },
  { value: '2h',      label: 'Nach 2 Stunden',    desc: 'Maximale Zeit für manuelle Prüfung.' },
  { value: '24h',     label: 'Nach 24 Stunden',   desc: 'Maximale Zeit für manuelle Prüfung.' },
  { value: 'custom',  label: 'Benutzerdefiniert', desc: 'Benutzerdefinierte Verzögerung.' },
];

function ResponseDelayBlock({ value, onChange }) {
  const isCustomObj = typeof value === 'object' && value !== null && value.type === 'custom';
  const selected = isCustomObj ? 'custom' : (value || '15min');
  const [customH, setCustomH] = useState(isCustomObj ? String(value.hours || 0) : '0');
  const [customM, setCustomM] = useState(isCustomObj ? String(value.minutes || 0) : '0');

  useEffect(() => {
    if (isCustomObj) {
      setCustomH(String(value.hours || 0));
      setCustomM(String(value.minutes || 0));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [value]);

  const handleSelect = (v) => {
    if (v === 'custom') onChange({ type: 'custom', hours: Number(customH) || 0, minutes: Number(customM) || 0 });
    else onChange(v);
  };

  const opt = DELAY_OPTIONS.find(d => d.value === selected);

  return (
    <div style={CARD}>
      <DropdownField description={opt?.desc}>
        <Select value={selected} onValueChange={handleSelect}>
          <SelectTrigger style={{ width: '100%', maxWidth: 320, height: 36, fontSize: 13 }}>
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {DELAY_OPTIONS.map(d => (
              <SelectItem key={d.value} value={d.value} className="text-[13px]">{d.label}</SelectItem>
            ))}
          </SelectContent>
        </Select>
      </DropdownField>

      {selected === 'custom' && (
        <div style={{ marginTop: 12, paddingTop: 12, borderTop: `1px solid ${T.lineFaint}`, display: 'flex', alignItems: 'center', gap: 8 }}>
          <span style={{ fontSize: 12.5, color: T.textMuted, marginRight: 4 }}>Dauer:</span>
          <Input type="text" inputMode="numeric" value={customH}
            onChange={e => { const v = e.target.value.replace(/[^0-9]/g, ''); setCustomH(v); onChange({ type: 'custom', hours: Math.min(48, Number(v) || 0), minutes: Number(customM) || 0 }); }}
            style={{ width: 56, height: 32, fontSize: 13, textAlign: 'center' }} />
          <span style={{ fontSize: 12.5, color: T.textMuted }}>Std.</span>
          <Input type="text" inputMode="numeric" value={customM}
            onChange={e => { const v = e.target.value.replace(/[^0-9]/g, ''); setCustomM(v); onChange({ type: 'custom', hours: Number(customH) || 0, minutes: Math.min(59, Number(v) || 0) }); }}
            style={{ width: 56, height: 32, fontSize: 13, textAlign: 'center' }} />
          <span style={{ fontSize: 12.5, color: T.textMuted }}>Min.</span>
        </div>
      )}
    </div>
  );
}

/* ── Business hours ───────────────────────────────────────────────── */

const DAYS = [
  { key: 'mo', label: 'Montag' },
  { key: 'di', label: 'Dienstag' },
  { key: 'mi', label: 'Mittwoch' },
  { key: 'do', label: 'Donnerstag' },
  { key: 'fr', label: 'Freitag' },
  { key: 'sa', label: 'Samstag' },
  { key: 'so', label: 'Sonntag' },
];

const DEFAULT_SCHEDULE = {
  mo: { active: true,  from: '09:00', to: '18:00' },
  di: { active: true,  from: '09:00', to: '18:00' },
  mi: { active: true,  from: '09:00', to: '18:00' },
  do: { active: true,  from: '09:00', to: '18:00' },
  fr: { active: true,  from: '09:00', to: '18:00' },
  sa: { active: false, from: '09:00', to: '18:00' },
  so: { active: false, from: '09:00', to: '18:00' },
};

const HOURS_MODES = [
  { value: '24_7',      label: 'Immer antworten (24/7)',  desc: 'Der Agent antwortet rund um die Uhr.' },
  { value: 'scheduled', label: 'Nur Geschäftszeiten',     desc: 'Antworten nur innerhalb definierter Zeiten.' },
];

function BusinessHoursBlock({ config, onChange }) {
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

  const currentMode = HOURS_MODES.find(m => m.value === mode);

  return (
    <div style={CARD}>
      <DropdownField description={currentMode?.desc}>
        <Select value={mode} onValueChange={v => update('businessHoursMode', v)}>
          <SelectTrigger style={{ width: '100%', maxWidth: 320, height: 36, fontSize: 13 }}>
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {HOURS_MODES.map(m => (
              <SelectItem key={m.value} value={m.value} className="text-[13px]">{m.label}</SelectItem>
            ))}
          </SelectContent>
        </Select>
      </DropdownField>

      {mode === 'scheduled' && (
        <div style={{ marginTop: 14, paddingTop: 14, borderTop: `1px solid ${T.lineFaint}` }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
            {DAYS.map(day => {
              const d = schedule[day.key] || { active: false, from: '09:00', to: '18:00' };
              const invalid = d.active && d.from && d.to && d.from >= d.to;
              return (
                <div key={day.key} style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '6px 0' }}>
                  <Switch checked={d.active} onCheckedChange={v => updateDay(day.key, 'active', v)} />
                  <span style={{
                    width: 78, fontSize: 12.5, fontWeight: 500,
                    color: d.active ? T.text : T.textFaint,
                  }}>{day.label}</span>
                  {d.active ? (
                    <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                      <Input type="time" value={d.from} onChange={e => updateDay(day.key, 'from', e.target.value)}
                        style={{
                          width: 110, height: 30, fontSize: 12.5,
                          borderColor: invalid ? '#EF4444' : undefined,
                        }} />
                      <span style={{ fontSize: 12, color: T.textFaint }}>–</span>
                      <Input type="time" value={d.to} onChange={e => updateDay(day.key, 'to', e.target.value)}
                        style={{
                          width: 110, height: 30, fontSize: 12.5,
                          borderColor: invalid ? '#EF4444' : undefined,
                        }} />
                      {invalid && (
                        <span style={{ fontSize: 11, color: '#EF4444', marginLeft: 4 }}>
                          Start muss vor Ende liegen
                        </span>
                      )}
                    </div>
                  ) : (
                    <span style={{ fontSize: 12, color: T.textFaint }}>Geschlossen</span>
                  )}
                </div>
              );
            })}
          </div>

          <div style={{
            marginTop: 14, paddingTop: 12, borderTop: `1px solid ${T.lineFaint}`,
            display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12,
          }}>
            <div>
              <div style={{ fontSize: 12.5, fontWeight: 500, color: T.text }}>Zeitzone</div>
              <div style={{ fontSize: 12, color: T.textMuted, marginTop: 1 }}>Referenz für die Geschäftszeiten.</div>
            </div>
            <Select value={tz} onValueChange={v => update('businessTimezone', v)}>
              <SelectTrigger style={{ width: 220, height: 32, fontSize: 12.5 }}>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="Europe/Berlin" className="text-[12.5px]">Europe/Berlin (DE, AT)</SelectItem>
                <SelectItem value="Europe/Zurich" className="text-[12.5px]">Europe/Zurich (CH)</SelectItem>
                <SelectItem value="Europe/Vienna" className="text-[12.5px]">Europe/Vienna</SelectItem>
                <SelectItem value="Europe/London" className="text-[12.5px]">Europe/London</SelectItem>
                <SelectItem value="Europe/Paris" className="text-[12.5px]">Europe/Paris</SelectItem>
                <SelectItem value="Europe/Amsterdam" className="text-[12.5px]">Europe/Amsterdam</SelectItem>
                <SelectItem value="Europe/Madrid" className="text-[12.5px]">Europe/Madrid</SelectItem>
                <SelectItem value="Europe/Rome" className="text-[12.5px]">Europe/Rome</SelectItem>
                <SelectItem value="Europe/Stockholm" className="text-[12.5px]">Europe/Stockholm</SelectItem>
                <SelectItem value="America/New_York" className="text-[12.5px]">America/New_York</SelectItem>
                <SelectItem value="America/Los_Angeles" className="text-[12.5px]">America/Los_Angeles</SelectItem>
                <SelectItem value="UTC" className="text-[12.5px]">UTC</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div style={{ marginTop: 14, paddingTop: 12, borderTop: `1px solid ${T.lineFaint}` }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12, marginBottom: holidays.length > 0 ? 8 : 0 }}>
              <div>
                <div style={{ fontSize: 12.5, fontWeight: 500, color: T.text }}>Feiertage</div>
                <div style={{ fontSize: 12, color: T.textMuted, marginTop: 1 }}>Tage, an denen der Agent nicht antwortet.</div>
              </div>
              <Popover open={calendarOpen} onOpenChange={setCalendarOpen}>
                <PopoverTrigger asChild>
                  <button type="button" style={{
                    display: 'inline-flex', alignItems: 'center', gap: 5,
                    height: 30, padding: '0 10px', fontSize: 12, fontWeight: 500,
                    color: T.textMuted, background: T.surface,
                    border: `1px solid ${T.line}`, borderRadius: 6, cursor: 'pointer',
                    transition: 'background 120ms, color 120ms',
                  }}
                    onMouseEnter={(e) => { e.currentTarget.style.background = T.soft; e.currentTarget.style.color = T.text; }}
                    onMouseLeave={(e) => { e.currentTarget.style.background = T.surface; e.currentTarget.style.color = T.textMuted; }}
                  >
                    <Plus size={12} strokeWidth={2} /> Datum wählen
                  </button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0" align="end">
                  <Calendar mode="single" onSelect={addHoliday} />
                </PopoverContent>
              </Popover>
            </div>
            {holidays.length > 0 && (
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                {holidays.map(d => (
                  <span key={d} style={{
                    display: 'inline-flex', alignItems: 'center', gap: 5,
                    padding: '3px 8px', background: T.soft, borderRadius: 4,
                    fontSize: 11.5, color: T.textBody,
                  }}>
                    {formatDate(d)}
                    <button onClick={() => removeHoliday(d)} style={{
                      background: 'none', border: 'none', cursor: 'pointer', padding: 0,
                      display: 'flex', color: T.textFaint,
                    }}>
                      <X size={11} />
                    </button>
                  </span>
                ))}
              </div>
            )}
          </div>

          <div style={{
            marginTop: 14, paddingTop: 12, borderTop: `1px solid ${T.lineFaint}`,
            display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12,
          }}>
            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={{ fontSize: 12.5, fontWeight: 500, color: T.text }}>Auto-Response außerhalb</div>
              <div style={{ fontSize: 12, color: T.textMuted, marginTop: 2, lineHeight: 1.45 }}>
                Automatische Nachricht, dass innerhalb der Geschäftszeiten geantwortet wird.
              </div>
            </div>
            <Switch checked={autoResponse} onCheckedChange={v => update('autoResponseOutsideHours', v)} />
          </div>
        </div>
      )}
    </div>
  );
}

/* ── Sections config for the hub ──────────────────────────────────── */
// Gruppen: intern (view switching innerhalb Allgemein) vs. externe Tabs
// (setActiveTab im Parent). `externalTab` verweist auf einen TabKey aus
// AgentSettingsContent.TABS.

const GENERAL_SECTIONS = [
  // ── Gruppe 1: Stil & Verfügbarkeit ──
  {
    key: 'personality',
    group: 'presence',
    icon: MessageCircle,
    title: 'Antwortpersönlichkeit',
    description: 'Wie dein Agent mit Kunden spricht — Tonalität und Stil.',
    tags: ['Tonalität', 'Preview', 'Custom'],
    status: 'configured',
    statusText: 'Aktiv',
  },
  {
    key: 'delay',
    group: 'presence',
    icon: Clock,
    title: 'Antwortzeit-Verzögerung',
    description: 'Zeit bis der Agent auf neue Nachrichten antwortet.',
    tags: ['Verzögerung', 'Benutzerdefiniert'],
    status: 'configured',
    statusText: 'Eingerichtet',
  },
  {
    key: 'hours',
    group: 'presence',
    icon: CalendarDays,
    title: 'Geschäftszeiten',
    description: 'Wann der Agent aktiv auf Anfragen reagieren soll.',
    tags: ['24/7', 'Schedule', 'Feiertage'],
    status: 'configured',
    statusText: 'Eingerichtet',
  },
  // ── Gruppe 2: Verhalten & Regeln ──
  {
    key: 'functions',
    group: 'behavior',
    externalTab: 'functions',
    icon: Wrench,
    title: 'Fähigkeiten',
    description: 'Welche Werkzeuge der Agent einsetzen darf — von Sendungs-Tracking bis Rückzahlung.',
    tags: ['Werkzeuge', 'Auto / Vorschlagen', 'Risiko'],
    status: 'configured',
    statusText: 'Aktiv',
  },
  {
    key: 'escalation',
    group: 'behavior',
    externalTab: 'escalation',
    icon: AlertTriangle,
    title: 'Eskalation',
    description: 'Wann der Agent an einen Menschen übergibt und wohin das Ticket geroutet wird.',
    tags: ['Auto-Trigger', 'Routing', 'VIP'],
    status: 'configured',
    statusText: 'Eingerichtet',
  },
  {
    key: 'resolution',
    group: 'behavior',
    externalTab: 'resolution',
    icon: CheckCircle2,
    title: 'Ticket-Schließung',
    description: 'Wann der Agent ein Ticket automatisch als gelöst markiert — pro Anliegen steuerbar.',
    tags: ['Pro Kategorie', 'Weicher Abschluss', 'Schutzregeln'],
    status: 'configured',
    statusText: 'Eingerichtet',
  },
  {
    key: 'sla',
    group: 'behavior',
    externalTab: 'sla',
    icon: Timer,
    title: 'SLA & Priorität',
    description: 'Reaktionszeiten, Prioritäts-Stufen und Eskalations-Fristen für dein Team.',
    tags: ['Antwortzeiten', 'Priorität', 'Warnungen'],
    status: 'empty',
    statusText: 'Nicht eingerichtet',
  },
];

const SECTION_GROUPS = [
  {
    key: 'presence',
    title: 'Stil & Verfügbarkeit',
    description: 'Wie dein Agent klingt und wann er arbeitet.',
  },
  {
    key: 'behavior',
    title: 'Verhalten & Regeln',
    description: 'Was der Agent darf, wann er übergibt und wann er abschließt.',
  },
];

/* ── Main tab ─────────────────────────────────────────────────────── */

export default function AgentGeneralTab({ config, onChange, onSwitchTab }) {
  const c = config || {};
  const [view, setView] = useState('hub'); // 'hub' | 'personality' | 'delay' | 'hours'
  const update = (key, val) => onChange({ ...c, [key]: val });

  // Nur intern-navigierbare Sections (ohne externalTab) dürfen „view === key" werden.
  const currentSection = GENERAL_SECTIONS.find(s => s.key === view && !s.externalTab);

  const handleCardClick = (section) => {
    if (section.externalTab && onSwitchTab) {
      onSwitchTab(section.externalTab);
      return;
    }
    setView(section.key);
  };

  /* Hub */
  if (view === 'hub') {
    return (
      <section>
        {SECTION_GROUPS.map((group) => {
          const sections = GENERAL_SECTIONS.filter(s => s.group === group.key);
          if (!sections.length) return null;
          return (
            <div key={group.key} style={{ marginBottom: 22 }}>
              <div style={{ marginBottom: 10, paddingLeft: 2 }}>
                <div style={{
                  fontSize: 10.5, fontWeight: 600, color: T.textMuted,
                  letterSpacing: '0.08em', textTransform: 'uppercase',
                }}>
                  {group.title}
                </div>
                <div style={{ fontSize: 12.5, color: T.textFaint, marginTop: 3, lineHeight: 1.5 }}>
                  {group.description}
                </div>
              </div>

              <div style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(420px, 1fr))',
                gap: 10,
              }}>
                {sections.map(section => (
                  <HubCard key={section.key} {...section} onClick={() => handleCardClick(section)} />
                ))}
              </div>
            </div>
          );
        })}
      </section>
    );
  }

  /* Detail */
  return (
    <div>
      <div style={{ marginBottom: 18 }}>
        <button
          type="button"
          onClick={() => setView('hub')}
          aria-label="Zurück"
          style={{
            display: 'inline-flex', alignItems: 'center', gap: 6,
            height: 26, padding: '0 8px 0 4px',
            background: 'transparent', border: 'none', cursor: 'pointer',
            borderRadius: 5, marginLeft: -4,
            fontSize: 12, fontWeight: 500, color: T.textMuted,
            transition: 'background 100ms, color 100ms',
          }}
          onMouseEnter={(e) => { e.currentTarget.style.background = T.soft; e.currentTarget.style.color = T.text; }}
          onMouseLeave={(e) => { e.currentTarget.style.background = 'transparent'; e.currentTarget.style.color = T.textMuted; }}
        >
          <ArrowLeft size={14} strokeWidth={1.8} /> Zurück
        </button>
      </div>

      <SectionHeader
        icon={currentSection?.icon}
        title={currentSection?.title}
        description={currentSection?.description}
      />

      {view === 'personality' && (
        <PersonalityBlock value={c.personality || 'friendly'} onChange={v => update('personality', v)} />
      )}
      {view === 'delay' && (
        <ResponseDelayBlock value={c.responseDelay || '15min'} onChange={v => update('responseDelay', v)} />
      )}
      {view === 'hours' && (
        <BusinessHoursBlock config={c} onChange={onChange} />
      )}
    </div>
  );
}
