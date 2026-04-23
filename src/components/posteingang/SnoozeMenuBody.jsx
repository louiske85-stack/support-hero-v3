import React, { useState, useMemo } from 'react';
import {
  Moon, Clock, Sunrise, Sunset, Calendar, ArrowRight, ChevronLeft, ChevronRight, Bell,
} from 'lucide-react';

/* ─────────────────────────────────────────────────────────────
   SnoozeMenuBody — shared content für Snooze-Popover.
   Preset-View mit 8 Shortcuts + Custom-View mit Kalender + Uhrzeit.
   Kalender-Stil an ResolvieDatePicker angelehnt.
   ───────────────────────────────────────────────────────────── */

const DAY_HEADERS = ['Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa', 'So'];
const MONTH_NAMES = ['Januar', 'Februar', 'März', 'April', 'Mai', 'Juni',
  'Juli', 'August', 'September', 'Oktober', 'November', 'Dezember'];

function atHour(offsetDays, hour) {
  const t = new Date();
  t.setDate(t.getDate() + offsetDays);
  t.setHours(hour, 0, 0, 0);
  return Math.max(0, t.getTime() - Date.now());
}
function nextMondayMs() {
  const t = new Date();
  const day = t.getDay();
  const add = day === 0 ? 1 : (8 - day);
  t.setDate(t.getDate() + add);
  t.setHours(9, 0, 0, 0);
  return t.getTime() - Date.now();
}
function formatTargetTime(ms) {
  const target = new Date(Date.now() + ms);
  const now = new Date();
  const sameDay = target.toDateString() === now.toDateString();
  const tomorrow = new Date();
  tomorrow.setDate(now.getDate() + 1);
  const isTomorrow = target.toDateString() === tomorrow.toDateString();
  const time = target.toLocaleTimeString('de-DE', { hour: '2-digit', minute: '2-digit' });
  if (sameDay) return `heute ${time}`;
  if (isTomorrow) return `morgen ${time}`;
  return target.toLocaleDateString('de-DE', { weekday: 'short', day: '2-digit', month: '2-digit' }) + ', ' + time;
}

function getMonthDays(year, month) {
  const first = new Date(year, month, 1);
  const startDay = (first.getDay() + 6) % 7;
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const prevDays = new Date(year, month, 0).getDate();
  const cells = [];
  for (let i = startDay - 1; i >= 0; i--) {
    cells.push({ day: prevDays - i, current: false, date: new Date(year, month - 1, prevDays - i) });
  }
  for (let d = 1; d <= daysInMonth; d++) {
    cells.push({ day: d, current: true, date: new Date(year, month, d) });
  }
  const remaining = 42 - cells.length;
  for (let d = 1; d <= remaining; d++) {
    cells.push({ day: d, current: false, date: new Date(year, month + 1, d) });
  }
  return cells;
}
function isSameDay(a, b) {
  if (!a || !b) return false;
  return a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate();
}
function isToday(date) { return isSameDay(date, new Date()); }
function isPast(date) {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  return date.getTime() < today.getTime();
}

export default function SnoozeMenuBody({ onSnooze, onClose, currentSnoozedUntil, onUnsnooze }) {
  const isCurrentlySnoozed = !!currentSnoozedUntil && currentSnoozedUntil > Date.now();
  const [view, setView] = useState('presets');
  const [selectedDate, setSelectedDate] = useState(() => {
    const t = new Date();
    t.setDate(t.getDate() + 1);
    t.setHours(0, 0, 0, 0);
    return t;
  });
  const [hour, setHour] = useState(9);
  const [minute, setMinute] = useState(0);
  const [navMonth, setNavMonth] = useState(() => {
    const now = new Date();
    return { year: now.getFullYear(), month: now.getMonth() };
  });

  const PRESETS = useMemo(() => ([
    { key: '30min',   label: 'In 30 Minuten',     ms: 30 * 60 * 1000,       icon: Clock },
    { key: '1h',      label: 'In 1 Stunde',       ms: 60 * 60 * 1000,       icon: Clock },
    { key: '4h',      label: 'In 4 Stunden',      ms: 4 * 60 * 60 * 1000,   icon: Clock },
    { key: 'eve',     label: 'Heute Abend',       ms: atHour(0, 18),        icon: Sunset },
    { key: 'morn',    label: 'Morgen früh',       ms: atHour(1, 9),         icon: Sunrise },
    { key: 'tmr-aft', label: 'Morgen Nachmittag', ms: atHour(1, 14),        icon: Calendar },
    { key: 'mon',     label: 'Nächsten Montag',   ms: nextMondayMs(),       icon: Calendar },
    { key: 'week',    label: 'Nächste Woche',     ms: 7 * 24 * 3600 * 1000, icon: Calendar },
   
  ]), []);

  const applyPreset = (ms) => { onSnooze(ms); onClose?.(); };

  const computeCustomMs = () => {
    const target = new Date(selectedDate);
    target.setHours(hour, minute, 0, 0);
    return target.getTime() - Date.now();
  };
  const customMs = computeCustomMs();
  const customValid = customMs > 0;

  const applyCustom = () => {
    if (!customValid) return;
    onSnooze(customMs);
    onClose?.();
  };

  const cells = useMemo(
    () => getMonthDays(navMonth.year, navMonth.month),
    [navMonth]
  );
  const nav = (dir) => {
    setNavMonth(prev => {
      let m = prev.month + dir;
      let y = prev.year;
      if (m < 0) { m = 11; y--; }
      if (m > 11) { m = 0; y++; }
      return { year: y, month: m };
    });
  };

  /* ── Preset View ── */
  if (view === 'presets') {
    return (
      <div style={{ padding: 4, minWidth: 300 }}>
        {/* Wenn bereits gesnoozed: „Aufwecken"-Zeile ganz oben.
            Das ist der direkte Unsnooze-Pfad über das Menü. */}
        {isCurrentlySnoozed && onUnsnooze && (
          <>
            <div style={{
              padding: '8px 10px 4px',
              fontSize: 11, fontWeight: 500, color: '#94A3B8',
              letterSpacing: '-0.005em',
            }}>
              Aktuell gesnoozed
            </div>
            <UnsnoozeRow
              untilLabel={formatTargetTime(currentSnoozedUntil - Date.now())}
              onClick={() => { onUnsnooze(); onClose?.(); }}
            />
            <div style={{ height: 1, background: '#F1F5F9', margin: '4px 0' }} />
          </>
        )}
        <div style={{
          padding: '8px 10px 6px',
          fontSize: 11, fontWeight: 500, color: '#94A3B8',
          letterSpacing: '-0.005em',
        }}>
          {isCurrentlySnoozed ? 'Anderer Zeitpunkt' : 'Snooze bis'}
        </div>
        {PRESETS.map(opt => (
          <PresetRow
            key={opt.key}
            icon={opt.icon}
            label={opt.label}
            targetHint={formatTargetTime(opt.ms)}
            onClick={() => applyPreset(opt.ms)}
          />
        ))}
        <div style={{ height: 1, background: '#F1F5F9', margin: '4px 0' }} />
        <button
          onClick={() => setView('custom')}
          style={{
            display: 'flex', alignItems: 'center', gap: 10,
            width: '100%', padding: '8px 10px',
            background: 'transparent', border: 'none',
            cursor: 'pointer', textAlign: 'left',
            borderRadius: 6, fontSize: 13, color: '#334155',
            fontFamily: 'inherit', fontWeight: 500,
            transition: 'background 100ms',
          }}
          onMouseEnter={e => (e.currentTarget.style.background = '#F8FAFC')}
          onMouseLeave={e => (e.currentTarget.style.background = 'transparent')}
        >
          <Calendar size={13} color="#6366F1" strokeWidth={1.8} />
          <span style={{ flex: 1 }}>Bestimmten Zeitpunkt wählen …</span>
          <ArrowRight size={11} color="#94A3B8" strokeWidth={1.8} />
        </button>
      </div>
    );
  }

  /* ── Custom View — Kalender + Uhrzeit ── */
  return (
    <div style={{ padding: 10, minWidth: 300 }}>
      <div style={{
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        marginBottom: 12, padding: '0 2px',
      }}>
        <button
          onClick={() => setView('presets')}
          style={{
            display: 'inline-flex', alignItems: 'center', gap: 4,
            fontSize: 11.5, color: '#64748B',
            background: 'transparent', border: 'none', cursor: 'pointer',
            fontFamily: 'inherit', padding: '2px 0',
          }}
          onMouseEnter={e => (e.currentTarget.style.color = '#1E293B')}
          onMouseLeave={e => (e.currentTarget.style.color = '#64748B')}
        >
          <ChevronLeft size={12} strokeWidth={2} />
          Zurück
        </button>
        <span style={{ fontSize: 11.5, fontWeight: 500, color: '#94A3B8' }}>
          Zeitpunkt wählen
        </span>
      </div>

      {/* Kalender-Kopf */}
      <div style={{
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        marginBottom: 8,
      }}>
        <button onClick={() => nav(-1)} style={navBtn} title="Vorheriger Monat">
          <ChevronLeft size={14} color="#64748B" />
        </button>
        <span style={{
          fontSize: 13, fontWeight: 600, color: '#1E293B',
          letterSpacing: '-0.005em',
        }}>
          {MONTH_NAMES[navMonth.month]} {navMonth.year}
        </span>
        <button onClick={() => nav(1)} style={navBtn} title="Nächster Monat">
          <ChevronRight size={14} color="#64748B" />
        </button>
      </div>

      {/* Kalender-Grid */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: 0 }}>
        {DAY_HEADERS.map(d => (
          <div key={d} style={{
            textAlign: 'center', fontSize: 10, fontWeight: 500,
            color: '#94A3B8', padding: '2px 0', letterSpacing: '0.02em',
          }}>
            {d}
          </div>
        ))}
        {cells.map((cell, i) => {
          if (!cell.current) return <div key={i} style={{ height: 30 }} />;
          const isSelected = isSameDay(cell.date, selectedDate);
          const isTodayCell = isToday(cell.date);
          const isPastCell = isPast(cell.date);
          return (
            <button
              key={i}
              disabled={isPastCell}
              onClick={() => !isPastCell && setSelectedDate(cell.date)}
              style={{
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                height: 30, fontSize: 12.5,
                fontWeight: isSelected ? 600 : 400,
                color: isPastCell ? '#CBD5E1'
                  : isSelected ? '#FFFFFF'
                  : '#1E293B',
                background: isSelected ? '#6366F1' : 'transparent',
                border: 'none', borderRadius: 7,
                cursor: isPastCell ? 'default' : 'pointer',
                fontFamily: 'inherit',
                position: 'relative',
                transition: 'background 100ms',
              }}
              onMouseEnter={e => { if (!isSelected && !isPastCell) e.currentTarget.style.background = '#F1F5F9'; }}
              onMouseLeave={e => { if (!isSelected && !isPastCell) e.currentTarget.style.background = 'transparent'; }}
            >
              {cell.day}
              {isTodayCell && !isSelected && (
                <span style={{
                  position: 'absolute', bottom: 4, left: '50%', transform: 'translateX(-50%)',
                  width: 3, height: 3, borderRadius: '50%', background: '#6366F1',
                }} />
              )}
            </button>
          );
        })}
      </div>

      {/* Uhrzeit */}
      <div style={{
        display: 'flex', alignItems: 'center', gap: 10,
        marginTop: 12, paddingTop: 12,
        borderTop: '1px solid #F1F5F9',
      }}>
        <Clock size={13} color="#94A3B8" strokeWidth={1.8} />
        <span style={{ fontSize: 12, color: '#64748B' }}>Uhrzeit</span>
        <div style={{ flex: 1 }} />
        <TimeSpinner value={hour} onChange={setHour} min={0} max={23} />
        <span style={{ fontSize: 14, color: '#94A3B8', fontWeight: 600 }}>:</span>
        <TimeSpinner value={minute} onChange={setMinute} min={0} max={59} step={5} />
      </div>

      {/* Preview */}
      <div style={{
        marginTop: 10, padding: '8px 10px',
        background: customValid ? '#F8FAFC' : '#FEF2F2',
        border: `1px solid ${customValid ? '#E2E8F0' : '#FECACA'}`,
        borderRadius: 7,
        display: 'flex', alignItems: 'center', gap: 8,
        fontSize: 12, color: customValid ? '#475569' : '#B91C1C',
      }}>
        <Moon size={12} color={customValid ? '#F97316' : '#DC2626'} strokeWidth={1.8} />
        {customValid ? (
          <>
            <span style={{ color: '#94A3B8' }}>Snooze bis</span>
            <span style={{ fontWeight: 500, color: '#1E293B' }}>
              {new Date(Date.now() + customMs).toLocaleString('de-DE', {
                weekday: 'short', day: '2-digit', month: '2-digit',
                hour: '2-digit', minute: '2-digit',
              })}
            </span>
          </>
        ) : (
          <span>Zeitpunkt liegt in der Vergangenheit</span>
        )}
      </div>

      {/* Action */}
      <button
        onClick={applyCustom}
        disabled={!customValid}
        style={{
          marginTop: 10, width: '100%', padding: '9px 14px',
          background: customValid ? '#6366F1' : '#CBD5E1',
          border: 'none', borderRadius: 8,
          fontSize: 13, fontWeight: 600, color: '#FFFFFF',
          cursor: customValid ? 'pointer' : 'default',
          fontFamily: 'inherit',
          boxShadow: customValid ? '0 1px 2px rgba(99,102,241,0.25)' : 'none',
          transition: 'background 120ms',
        }}
        onMouseEnter={e => { if (customValid) e.currentTarget.style.background = '#4F46E5'; }}
        onMouseLeave={e => { if (customValid) e.currentTarget.style.background = '#6366F1'; }}
      >
        Ticket snoozen
      </button>
    </div>
  );
}

const navBtn = {
  width: 26, height: 26, borderRadius: 6,
  background: 'transparent', border: 'none', cursor: 'pointer',
  display: 'flex', alignItems: 'center', justifyContent: 'center',
};

function PresetRow({ icon: Icon, label, targetHint, onClick }) {
  const [hov, setHov] = useState(false);
  return (
    <button
      onClick={onClick}
      onMouseEnter={() => setHov(true)}
      onMouseLeave={() => setHov(false)}
      style={{
        display: 'flex', alignItems: 'center', gap: 10,
        width: '100%', padding: '7px 10px',
        background: hov ? '#F8FAFC' : 'transparent',
        border: 'none', cursor: 'pointer',
        borderRadius: 6, textAlign: 'left',
        transition: 'background 100ms',
        fontFamily: 'inherit',
      }}
    >
      <Icon size={13} color="#94A3B8" strokeWidth={1.8} />
      <span style={{ flex: 1, fontSize: 13, color: '#1E293B', whiteSpace: 'nowrap' }}>
        {label}
      </span>
      <span style={{
        fontSize: 11, color: '#94A3B8',
        fontVariantNumeric: 'tabular-nums', whiteSpace: 'nowrap',
      }}>
        {targetHint}
      </span>
    </button>
  );
}

// Dedizierte „Jetzt aufwecken"-Zeile — etwas stärker hervorgehoben als Presets,
// damit der User sofort sieht: das ist die Action die den Snooze löst.
function UnsnoozeRow({ untilLabel, onClick }) {
  const [hov, setHov] = useState(false);
  return (
    <button
      onClick={onClick}
      onMouseEnter={() => setHov(true)}
      onMouseLeave={() => setHov(false)}
      style={{
        display: 'flex', alignItems: 'center', gap: 10,
        width: '100%', padding: '8px 10px',
        background: hov ? '#EEF2FF' : 'transparent',
        border: 'none', cursor: 'pointer',
        borderRadius: 6, textAlign: 'left',
        transition: 'background 100ms, color 100ms',
        fontFamily: 'inherit',
      }}
    >
      <Bell size={13} color={hov ? '#4338CA' : '#6366F1'} strokeWidth={1.9} />
      <span style={{ flex: 1, fontSize: 13, fontWeight: 500, color: hov ? '#4338CA' : '#1E293B', whiteSpace: 'nowrap' }}>
        Jetzt aufwecken
      </span>
      <span style={{
        fontSize: 11, color: '#94A3B8',
        fontVariantNumeric: 'tabular-nums', whiteSpace: 'nowrap',
      }}>
        {untilLabel}
      </span>
    </button>
  );
}

function TimeSpinner({ value, onChange, min, max, step = 1 }) {
  const dec = () => { const v = value - step; onChange(v < min ? max : v); };
  const inc = () => { const v = value + step; onChange(v > max ? min : v); };
  return (
    <div style={{
      display: 'inline-flex', alignItems: 'center',
      border: '1px solid #E2E8F0', borderRadius: 7,
      background: '#FFFFFF',
    }}>
      <button onClick={dec} style={spinBtn} title="−">−</button>
      <span style={{
        minWidth: 28, textAlign: 'center',
        fontSize: 13, fontWeight: 500, color: '#1E293B',
        fontVariantNumeric: 'tabular-nums',
        borderLeft: '1px solid #F1F5F9',
        borderRight: '1px solid #F1F5F9',
        padding: '4px 0',
      }}>
        {String(value).padStart(2, '0')}
      </span>
      <button onClick={inc} style={spinBtn} title="+">+</button>
    </div>
  );
}

const spinBtn = {
  width: 24, height: 26, background: 'transparent', border: 'none',
  cursor: 'pointer', color: '#64748B', fontSize: 14, padding: 0,
  display: 'flex', alignItems: 'center', justifyContent: 'center',
};
