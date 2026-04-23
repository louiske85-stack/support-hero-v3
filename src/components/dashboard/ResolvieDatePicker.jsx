import React, { useState, useRef, useEffect, useMemo } from 'react';
import { Calendar, ChevronLeft, ChevronRight, Check, X } from 'lucide-react';

const PRESETS = [
  { label: 'Heute', value: 'today', days: 0 },
  { label: 'Gestern', value: 'yesterday', days: 1 },
  { label: '7 Tage', value: '7d', days: 7 },
  { label: '30 Tage', value: '30d', days: 30 },
  { label: '90 Tage', value: '90d', days: 90 },
  { label: '180 Tage', value: '180d', days: 180 },
  { label: '365 Tage', value: '365d', days: 365 },
  { label: 'Maximum', value: 'max', days: 3650 },
];

const DAY_HEADERS = ['Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa', 'So'];
const MONTH_NAMES = ['Januar', 'Februar', 'März', 'April', 'Mai', 'Juni', 'Juli', 'August', 'September', 'Oktober', 'November', 'Dezember'];

function getMonthDays(year, month) {
  const first = new Date(year, month, 1);
  const startDay = (first.getDay() + 6) % 7; // Monday = 0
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

function isInRange(date, start, end) {
  if (!start || !end) return false;
  const t = date.getTime();
  return t > start.getTime() && t < end.getTime();
}

function isToday(date) {
  return isSameDay(date, new Date());
}

function MonthGrid({ year, month, onNav, rangeStart, rangeEnd, onDayClick, hoverDate, onDayHover }) {
  const cells = useMemo(() => getMonthDays(year, month), [year, month]);
  const effectiveEnd = rangeEnd || hoverDate;

  return (
    <div style={{ width: 260 }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 10 }}>
        <button onClick={() => onNav(-1)} style={navBtn}><ChevronLeft size={15} color="#6B7280" /></button>
        <span style={{ fontSize: 14, fontWeight: 600, color: '#1A1F36' }}>{MONTH_NAMES[month]} {year}</span>
        <button onClick={() => onNav(1)} style={navBtn}><ChevronRight size={15} color="#6B7280" /></button>
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: 0 }}>
        {DAY_HEADERS.map(d => (
          <div key={d} style={{ textAlign: 'center', fontSize: 11, fontWeight: 500, color: '#9CA3AF', padding: '4px 0' }}>{d}</div>
        ))}
        {cells.map((cell, i) => {
          // Leading/trailing days from other months: leere Zelle rendern, damit das Grid steht
          if (!cell.current) {
            return <div key={i} style={{ height: 32 }} />;
          }

          const isStart = isSameDay(cell.date, rangeStart);
          const isEnd = isSameDay(cell.date, effectiveEnd);
          const inRange = rangeStart && effectiveEnd && isInRange(cell.date,
            rangeStart < effectiveEnd ? rangeStart : effectiveEnd,
            rangeStart < effectiveEnd ? effectiveEnd : rangeStart
          );
          const today = isToday(cell.date);

          let bg = 'transparent';
          let color = '#1A1F36';
          let fontWeight = 400;
          let borderRadius = 8;

          if (isStart || isEnd) {
            bg = '#6366F1';
            color = '#FFFFFF';
            fontWeight = 600;
          } else if (inRange && cell.current) {
            bg = '#EEF2FF';
            color = '#4F46E5';
            borderRadius = 0;
          }

          return (
            <div
              key={i}
              onClick={() => cell.current && onDayClick(cell.date)}
              onMouseEnter={() => cell.current && onDayHover(cell.date)}
              style={{
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                height: 32, fontSize: 13, fontWeight, color,
                cursor: cell.current ? 'pointer' : 'default',
                background: bg, borderRadius,
                position: 'relative',
                transition: 'background 0.1s',
              }}
            >
              {cell.day}
              {today && !isStart && !isEnd && (
                <div style={{ position: 'absolute', bottom: 3, left: '50%', transform: 'translateX(-50%)', width: 4, height: 4, borderRadius: '50%', background: '#6366F1' }} />
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

const navBtn = {
  background: 'none', border: 'none', cursor: 'pointer', padding: 4, borderRadius: 6,
  display: 'flex', alignItems: 'center', justifyContent: 'center',
};

export default function ResolvieDatePicker({ value, onChange, clearValue, clearLabel = 'Zeitraum' }) {
  const [open, setOpen] = useState(false);
  const [leftMonth, setLeftMonth] = useState(() => {
    const now = new Date();
    return { year: now.getFullYear(), month: now.getMonth() };
  });
  const [rangeStart, setRangeStart] = useState(null);
  const [rangeEnd, setRangeEnd] = useState(null);
  const [hoverDate, setHoverDate] = useState(null);
  const [selecting, setSelecting] = useState(false);
  const ref = useRef(null);

  // Initialize range from preset
  useEffect(() => {
    const preset = PRESETS.find(p => p.value === value);
    if (preset) applyPreset(preset, false);
  }, []);

  useEffect(() => {
    const handler = (e) => { if (ref.current && !ref.current.contains(e.target)) setOpen(false); };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  function applyPreset(preset, notify = true) {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    let start, end;
    if (preset.value === 'today') {
      start = new Date(today);
      end = new Date(today);
    } else if (preset.value === 'yesterday') {
      start = new Date(today);
      start.setDate(start.getDate() - 1);
      end = new Date(start);
    } else {
      end = new Date(today);
      start = new Date(today);
      start.setDate(start.getDate() - preset.days);
    }
    setRangeStart(start);
    setRangeEnd(end);
    setSelecting(false);
    setLeftMonth({ year: start.getFullYear(), month: start.getMonth() });
    if (notify) {
      onChange(preset.value);
      setOpen(false);
    }
  }

  function handleDayClick(date) {
    if (!selecting || !rangeStart) {
      setRangeStart(date);
      setRangeEnd(null);
      setSelecting(true);
    } else {
      const start = date < rangeStart ? date : rangeStart;
      const end = date < rangeStart ? rangeStart : date;
      setRangeStart(start);
      setRangeEnd(end);
      setSelecting(false);
      onChange('custom');
    }
  }

  const rightMonth = leftMonth.month === 11
    ? { year: leftMonth.year + 1, month: 0 }
    : { year: leftMonth.year, month: leftMonth.month + 1 };

  const isCleared = clearValue !== undefined && value === clearValue;
  const currentLabel = isCleared ? clearLabel : (PRESETS.find(p => p.value === value)?.label || 'Zeitraum');
  const canClear = clearValue !== undefined && !isCleared;

  const handleClear = (e) => {
    e.stopPropagation();
    setRangeStart(null);
    setRangeEnd(null);
    setSelecting(false);
    onChange(clearValue);
    setOpen(false);
  };

  return (
    <div ref={ref} style={{ position: 'relative' }}>
      <button
        onClick={() => setOpen(v => !v)}
        style={{
          display: 'flex', alignItems: 'center', gap: 7,
          height: 36,
          background: '#FFFFFF', border: '1px solid #E5E7EB', borderRadius: 8,
          padding: '0 10px 0 14px', fontSize: 13, fontWeight: 500, color: '#374151',
          cursor: 'pointer', transition: 'background 0.1s',
        }}
        onMouseEnter={e => e.currentTarget.style.background = '#F9FAFB'}
        onMouseLeave={e => e.currentTarget.style.background = '#FFFFFF'}
      >
        <Calendar size={15} color="#6B7280" />
        <span>{currentLabel}</span>
        {canClear && (
          <span
            onClick={handleClear}
            title="Zeitraum-Filter zurücksetzen"
            style={{
              display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
              width: 18, height: 18, marginLeft: 2, borderRadius: 4,
              color: '#9CA3AF', cursor: 'pointer',
            }}
            onMouseEnter={e => { e.currentTarget.style.background = '#F3F4F6'; e.currentTarget.style.color = '#DC2626'; }}
            onMouseLeave={e => { e.currentTarget.style.background = 'transparent'; e.currentTarget.style.color = '#9CA3AF'; }}
          >
            <X size={12} strokeWidth={2.4} />
          </span>
        )}
      </button>

      {open && (
        <div style={{
          position: 'absolute', top: 'calc(100% + 8px)', right: 0, zIndex: 100,
          background: '#FFFFFF', border: '1px solid #E5E7EB', borderRadius: 14,
          boxShadow: '0 8px 32px rgba(0,0,0,0.12)', display: 'flex',
          overflow: 'hidden',
        }}>
          {/* Left: Presets */}
          <div style={{ width: 150, borderRight: '1px solid #E5E7EB', padding: '8px 0' }}>
            {PRESETS.map(preset => {
              const active = preset.value === value;
              return (
                <button
                  key={preset.value}
                  onClick={(e) => { e.stopPropagation(); applyPreset(preset); }}
                  style={{
                    display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                    width: '100%', padding: '8px 14px', border: 'none',
                    fontSize: 14, fontWeight: 500, cursor: 'pointer',
                    color: active ? '#4F46E5' : '#374151',
                    background: active ? '#EEF2FF' : 'transparent',
                    transition: 'background 0.1s',
                  }}
                  onMouseEnter={e => { if (!active) e.currentTarget.style.background = '#F9FAFB'; }}
                  onMouseLeave={e => { if (!active) e.currentTarget.style.background = 'transparent'; }}
                >
                  <span>{preset.label}</span>
                  {active && <Check size={14} color="#4F46E5" />}
                </button>
              );
            })}
          </div>

          {/* Right: Two calendars */}
          <div style={{ display: 'flex', gap: 20, padding: 20 }}>
            <MonthGrid
              year={leftMonth.year}
              month={leftMonth.month}
              rangeStart={rangeStart}
              rangeEnd={rangeEnd}
              hoverDate={selecting ? hoverDate : null}
              onDayClick={handleDayClick}
              onDayHover={setHoverDate}
              onNav={(dir) => {
                setLeftMonth(prev => {
                  let m = prev.month + dir;
                  let y = prev.year;
                  if (m < 0) { m = 11; y--; }
                  if (m > 11) { m = 0; y++; }
                  return { year: y, month: m };
                });
              }}
            />
            <MonthGrid
              year={rightMonth.year}
              month={rightMonth.month}
              rangeStart={rangeStart}
              rangeEnd={rangeEnd}
              hoverDate={selecting ? hoverDate : null}
              onDayClick={handleDayClick}
              onDayHover={setHoverDate}
              onNav={(dir) => {
                setLeftMonth(prev => {
                  let m = prev.month + dir;
                  let y = prev.year;
                  if (m < 0) { m = 11; y--; }
                  if (m > 11) { m = 0; y++; }
                  return { year: y, month: m };
                });
              }}
            />
          </div>
        </div>
      )}
    </div>
  );
}