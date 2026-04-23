import React, { useState, useEffect } from 'react';
import { Type, Check, Minus, Plus } from 'lucide-react';
import { loadTypography, saveTypography, FONT_FAMILIES, TYPOGRAPHY_PRESETS } from '../widgetStore';
import { Section, Field } from './_shared.jsx';

const ACCENT = '#645CFF';
const ACCENT_SOFT = '#F8F7FC';
const LINE = '#E5E7EB';
const LINE_HOVER = '#CBD5E1';
const TEXT = '#0F172A';
const TEXT_MUTED = '#64748B';
const TEXT_FAINT = '#94A3B8';

export default function TypographyTab({ onChange }) {
  const [typo, setTypo] = useState(loadTypography());
  useEffect(() => { saveTypography(typo); onChange?.(typo); }, [typo, onChange]);

  const set = (k, v) => setTypo(prev => ({ ...prev, [k]: v }));
  const applyPreset = (preset) => setTypo(prev => ({ ...prev, ...preset.values }));

  const activeFont = FONT_FAMILIES.find(f => f.key === typo.fontFamily) || FONT_FAMILIES[1];

  const matchesPreset = (preset) =>
    preset.values.baseSize === typo.baseSize
    && preset.values.headerSize === typo.headerSize
    && Math.abs(preset.values.lineHeight - typo.lineHeight) < 0.05;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 22 }}>
      {/* ─── Live Preview ─────────────────────────────────────────────── */}
      <LivePreview typo={typo} fontStack={activeFont.stack} />

      {/* ─── Presets ──────────────────────────────────────────────────── */}
      <Section title="Schnellstart" hint="Ein Klick — alle Werte stimmig gesetzt.">
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 10 }}>
          {TYPOGRAPHY_PRESETS.map(preset => (
            <PresetCard
              key={preset.key}
              preset={preset}
              active={matchesPreset(preset)}
              onClick={() => applyPreset(preset)}
              fontStack={activeFont.stack}
            />
          ))}
        </div>
      </Section>

      {/* ─── Font Family ──────────────────────────────────────────────── */}
      <Section title="Schriftart" hint="Die Kern-Persönlichkeit deines Widgets.">
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 10 }}>
          {FONT_FAMILIES.map(f => (
            <FontCard
              key={f.key}
              font={f}
              active={typo.fontFamily === f.key}
              onClick={() => set('fontFamily', f.key)}
            />
          ))}
        </div>
      </Section>

      {/* ─── Skala ────────────────────────────────────────────────────── */}
      <Section title="Skala" hint="Header und Body im Verhältnis. Caption wird automatisch abgeleitet.">
        <ScaleBlock typo={typo} fontStack={activeFont.stack} set={set} />
      </Section>

      {/* ─── Gewichte ─────────────────────────────────────────────────── */}
      <Section title="Gewichte" hint="So kräftig werden Überschriften und Fließtext gesetzt.">
        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <Field label="Überschriften">
            <WeightPicker
              value={typo.headingWeight}
              onChange={(v) => set('headingWeight', v)}
              options={[
                { weight: 500, label: 'Medium' },
                { weight: 600, label: 'Semibold' },
                { weight: 700, label: 'Bold' },
                { weight: 800, label: 'Extra' },
              ]}
              sample="Support"
              fontStack={activeFont.stack}
            />
          </Field>
          <Field label="Fließtext">
            <WeightPicker
              value={typo.bodyWeight}
              onChange={(v) => set('bodyWeight', v)}
              options={[
                { weight: 300, label: 'Light' },
                { weight: 400, label: 'Regular' },
                { weight: 500, label: 'Medium' },
              ]}
              sample="Nachricht"
              fontStack={activeFont.stack}
            />
          </Field>
        </div>
      </Section>
    </div>
  );
}

/* ─── Live-Preview Card ─────────────────────────────────────────────────── */
function LivePreview({ typo, fontStack }) {
  const captionSize = Math.max(10, typo.baseSize - 2);
  return (
    <div style={{
      background: '#FFFFFF',
      border: `1px solid ${LINE}`,
      borderRadius: 12,
      padding: '18px 20px 20px',
      boxShadow: '0 1px 2px rgba(15,23,42,0.04)',
      position: 'relative',
      overflow: 'hidden',
    }}>
      <div style={{
        position: 'absolute', top: 10, right: 12,
        fontSize: 9.5, fontWeight: 600, color: ACCENT,
        letterSpacing: '.08em', textTransform: 'uppercase',
      }}>
        <span className="sh-pulse-live" style={{
          display: 'inline-block', width: 5, height: 5, borderRadius: '50%',
          background: ACCENT, marginRight: 5, verticalAlign: 1,
        }} />
        Live
      </div>

      <div style={{ fontFamily: fontStack }}>
        <div style={{
          fontSize: typo.headerSize,
          fontWeight: typo.headingWeight,
          lineHeight: 1.15,
          color: TEXT,
          letterSpacing: '-0.01em',
          marginBottom: 4,
        }}>
          Hallo 👋
        </div>
        <div style={{
          fontSize: typo.baseSize + 1,
          fontWeight: typo.bodyWeight,
          lineHeight: typo.lineHeight,
          color: TEXT_MUTED,
          marginBottom: 16,
        }}>
          Wie können wir helfen?
        </div>
        <div style={{
          display: 'flex', alignItems: 'center', gap: 10,
          padding: '10px 12px',
          background: '#F8FAFC',
          border: `1px solid ${LINE}`,
          borderRadius: 9,
          marginBottom: 8,
        }}>
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{
              fontSize: typo.baseSize,
              fontWeight: 600,
              lineHeight: typo.lineHeight,
              color: TEXT,
            }}>
              Nachricht schreiben
            </div>
            <div style={{
              fontSize: captionSize,
              fontWeight: typo.bodyWeight,
              lineHeight: typo.lineHeight,
              color: TEXT_FAINT,
              marginTop: 1,
            }}>
              Wir antworten in wenigen Minuten
            </div>
          </div>
          <div style={{
            width: 26, height: 26, borderRadius: '50%',
            background: ACCENT, color: '#FFF',
            display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
            fontSize: 11,
          }}>
            →
          </div>
        </div>
      </div>
    </div>
  );
}

/* ─── Preset Card ───────────────────────────────────────────────────────── */
function PresetCard({ preset, active, onClick, fontStack }) {
  const [hov, setHov] = useState(false);
  const v = preset.values;
  return (
    <button
      onClick={onClick}
      onMouseEnter={() => setHov(true)}
      onMouseLeave={() => setHov(false)}
      style={{
        padding: '12px 14px', borderRadius: 10,
        border: `1px solid ${active ? ACCENT : (hov ? LINE_HOVER : LINE)}`,
        background: active ? ACCENT_SOFT : '#FFFFFF',
        cursor: 'pointer', fontFamily: 'inherit', textAlign: 'left',
        display: 'flex', flexDirection: 'column', gap: 8,
        transition: 'all 150ms ease',
        transform: hov && !active ? 'translateY(-1px)' : 'translateY(0)',
        boxShadow: hov && !active ? '0 3px 10px -4px rgba(15,23,42,0.08)' : '0 1px 2px rgba(15,23,42,0.03)',
        position: 'relative',
      }}
    >
      {active && (
        <span style={{
          position: 'absolute', top: 10, right: 10,
          width: 16, height: 16, borderRadius: '50%',
          background: ACCENT, color: '#FFF',
          display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
        }}>
          <Check size={10} strokeWidth={3} />
        </span>
      )}
      <div style={{ fontFamily: fontStack, lineHeight: 1.15 }}>
        <div style={{ fontSize: Math.min(v.headerSize * 0.75, 17), fontWeight: 700, color: TEXT, letterSpacing: '-0.01em' }}>
          Hallo
        </div>
        <div style={{ fontSize: Math.max(v.baseSize - 2, 11), fontWeight: 400, color: TEXT_MUTED, marginTop: 2, lineHeight: v.lineHeight }}>
          Wie können wir helfen?
        </div>
      </div>
      <div style={{
        paddingTop: 6, borderTop: `1px solid ${LINE}`,
        display: 'flex', alignItems: 'baseline', gap: 6,
      }}>
        <span style={{ fontSize: 12, fontWeight: 600, color: active ? ACCENT : TEXT }}>{preset.label}</span>
        <span style={{ fontSize: 10.5, color: TEXT_FAINT, fontVariantNumeric: 'tabular-nums' }}>
          {v.baseSize}/{v.headerSize}
        </span>
      </div>
    </button>
  );
}

/* ─── Font Card — Name in der Schrift ───────────────────────────────────── */
function FontCard({ font, active, onClick }) {
  const [hov, setHov] = useState(false);
  return (
    <button
      onClick={onClick}
      onMouseEnter={() => setHov(true)}
      onMouseLeave={() => setHov(false)}
      style={{
        padding: '14px 16px', borderRadius: 12,
        border: `1px solid ${active ? ACCENT : (hov ? LINE_HOVER : LINE)}`,
        background: active ? ACCENT_SOFT : '#FFFFFF',
        cursor: 'pointer', fontFamily: 'inherit', textAlign: 'left',
        transition: 'all 180ms cubic-bezier(.2,.8,.2,1)',
        transform: hov && !active ? 'translateY(-2px)' : 'translateY(0)',
        boxShadow: hov && !active
          ? '0 6px 18px -6px rgba(15,23,42,0.12), 0 2px 4px -2px rgba(15,23,42,0.06)'
          : '0 1px 2px rgba(15,23,42,0.03)',
        position: 'relative',
        display: 'flex', flexDirection: 'column', gap: 6,
      }}
    >
      {active && (
        <span style={{
          position: 'absolute', top: 12, right: 12,
          width: 18, height: 18, borderRadius: '50%',
          background: ACCENT, color: '#FFF',
          display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
        }}>
          <Check size={11} strokeWidth={3} />
        </span>
      )}
      <div style={{
        fontFamily: font.stack,
        fontSize: 20, fontWeight: 600,
        color: active ? ACCENT : TEXT,
        lineHeight: 1.1, letterSpacing: '-0.015em',
      }}>
        {font.label}
      </div>
      <div style={{
        fontFamily: font.stack,
        fontSize: 13, fontWeight: 400,
        color: TEXT_MUTED, lineHeight: 1.35,
      }}>
        Hallo — wir antworten.
      </div>
      <div style={{
        fontSize: 10.5, fontWeight: 500, color: TEXT_FAINT,
        letterSpacing: '.02em', marginTop: 2,
      }}>
        {font.character}
      </div>
    </button>
  );
}

/* ─── Scale Block (Header + Body + Line-Height) ─────────────────────────── */
function ScaleBlock({ typo, fontStack, set }) {
  const captionSize = Math.max(10, typo.baseSize - 2);
  return (
    <div style={{
      background: '#FFFFFF',
      border: `1px solid ${LINE}`,
      borderRadius: 12,
      padding: '4px 0',
      overflow: 'hidden',
    }}>
      <ScaleRow
        kind="Header"
        sample="Hallo"
        size={typo.headerSize}
        weight={typo.headingWeight}
        lineHeight={1.15}
        fontStack={fontStack}
        min={16} max={32} step={1}
        onChange={(v) => set('headerSize', v)}
      />
      <div style={{ height: 1, background: '#F1F5F9', margin: '0 16px' }} />
      <ScaleRow
        kind="Body"
        sample="Wie können wir helfen?"
        size={typo.baseSize}
        weight={typo.bodyWeight}
        lineHeight={typo.lineHeight}
        fontStack={fontStack}
        min={11} max={18} step={1}
        onChange={(v) => set('baseSize', v)}
      />
      <div style={{ height: 1, background: '#F1F5F9', margin: '0 16px' }} />
      <ScaleRow
        kind="Caption"
        sample="Wir antworten in wenigen Minuten"
        size={captionSize}
        weight={typo.bodyWeight}
        lineHeight={typo.lineHeight}
        fontStack={fontStack}
        locked
      />
      <div style={{ height: 1, background: '#F1F5F9', margin: '0 16px' }} />
      <LineHeightRow value={typo.lineHeight} onChange={(v) => set('lineHeight', v)} />
    </div>
  );
}

function ScaleRow({ kind, sample, size, weight, lineHeight, fontStack, min, max, step = 1, onChange, locked }) {
  return (
    <div style={{
      display: 'flex', alignItems: 'center', gap: 14,
      padding: '14px 16px',
    }}>
      <div style={{
        flex: 1, minWidth: 0,
        fontFamily: fontStack,
        fontSize: size, fontWeight: weight, lineHeight,
        color: TEXT,
        letterSpacing: kind === 'Header' ? '-0.01em' : 0,
        whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis',
      }}>
        {sample}
      </div>
      <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexShrink: 0 }}>
        <span style={{
          fontSize: 10.5, fontWeight: 600, color: TEXT_FAINT,
          textTransform: 'uppercase', letterSpacing: '.06em',
          minWidth: 56, textAlign: 'right',
        }}>{kind}</span>
        {locked ? (
          <span style={{
            fontSize: 11.5, fontWeight: 500, color: TEXT_FAINT,
            padding: '5px 10px', borderRadius: 6,
            background: '#F8FAFC', border: `1px solid ${LINE}`,
            fontVariantNumeric: 'tabular-nums',
          }}>
            auto · {size}px
          </span>
        ) : (
          <Stepper value={size} onChange={onChange} min={min} max={max} step={step} suffix="px" />
        )}
      </div>
    </div>
  );
}

function LineHeightRow({ value, onChange }) {
  const ticks = [1.2, 1.4, 1.5, 1.6, 1.8];
  return (
    <div style={{ padding: '14px 16px 16px' }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 10 }}>
        <span style={{
          fontSize: 10.5, fontWeight: 600, color: TEXT_FAINT,
          textTransform: 'uppercase', letterSpacing: '.06em',
        }}>Zeilenhöhe</span>
        <span style={{
          fontSize: 11.5, fontWeight: 600, color: TEXT,
          fontVariantNumeric: 'tabular-nums',
          padding: '2px 8px', borderRadius: 5,
          background: ACCENT_SOFT, color: ACCENT,
        }}>
          {value.toFixed(1)}
        </span>
      </div>
      <div style={{ position: 'relative', padding: '0 2px' }}>
        <input
          type="range" min="1.2" max="1.8" step="0.1" value={value}
          onChange={(e) => onChange(Number(e.target.value))}
          style={{
            width: '100%', accentColor: ACCENT, cursor: 'pointer',
            display: 'block',
          }}
        />
        <div style={{
          display: 'flex', justifyContent: 'space-between',
          marginTop: 4, fontSize: 9.5, color: TEXT_FAINT,
          fontVariantNumeric: 'tabular-nums', letterSpacing: '.02em',
        }}>
          {ticks.map(t => (
            <span key={t} style={{
              color: Math.abs(t - value) < 0.05 ? ACCENT : TEXT_FAINT,
              fontWeight: Math.abs(t - value) < 0.05 ? 600 : 500,
            }}>{t.toFixed(1)}</span>
          ))}
        </div>
      </div>
    </div>
  );
}

/* ─── Stepper (kompakt) ────────────────────────────────────────────────── */
function Stepper({ value, onChange, min = 0, max = 100, step = 1, suffix = '' }) {
  const dec = () => onChange(+Math.max(min, value - step).toFixed(1));
  const inc = () => onChange(+Math.min(max, value + step).toFixed(1));
  return (
    <div style={{ display: 'inline-flex', alignItems: 'stretch', border: `1px solid ${LINE}`, borderRadius: 7, overflow: 'hidden', background: '#FFFFFF' }}>
      <button onClick={dec} className="sh-snap" style={stepBtn('left')}>
        <Minus size={12} strokeWidth={2.2} />
      </button>
      <div style={{
        minWidth: 54, padding: '0 8px',
        display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
        fontSize: 12, fontWeight: 600, color: TEXT,
        background: '#FFFFFF',
        borderLeft: `1px solid ${LINE}`, borderRight: `1px solid ${LINE}`,
        fontVariantNumeric: 'tabular-nums',
      }}>
        {value}{suffix}
      </div>
      <button onClick={inc} className="sh-snap" style={stepBtn('right')}>
        <Plus size={12} strokeWidth={2.2} />
      </button>
    </div>
  );
}

function stepBtn() {
  return {
    width: 26, border: 'none', background: '#FFFFFF',
    cursor: 'pointer', color: TEXT_MUTED,
    display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
    transition: 'background 120ms ease, color 120ms ease',
  };
}

/* ─── Weight Picker — Sample-Wort im jeweiligen Gewicht ─────────────────── */
function WeightPicker({ value, onChange, options, sample, fontStack }) {
  return (
    <div style={{ display: 'grid', gridTemplateColumns: `repeat(${options.length}, 1fr)`, gap: 8 }}>
      {options.map(o => {
        const active = value === o.weight;
        return (
          <WeightChip
            key={o.weight}
            active={active}
            onClick={() => onChange(o.weight)}
            weight={o.weight}
            label={o.label}
            sample={sample}
            fontStack={fontStack}
          />
        );
      })}
    </div>
  );
}

function WeightChip({ active, onClick, weight, label, sample, fontStack }) {
  const [hov, setHov] = useState(false);
  return (
    <button
      onClick={onClick}
      onMouseEnter={() => setHov(true)}
      onMouseLeave={() => setHov(false)}
      style={{
        padding: '10px 12px', borderRadius: 9,
        border: `1px solid ${active ? ACCENT : (hov ? LINE_HOVER : LINE)}`,
        background: active ? ACCENT_SOFT : '#FFFFFF',
        cursor: 'pointer', fontFamily: 'inherit', textAlign: 'center',
        display: 'flex', flexDirection: 'column', gap: 4,
        transition: 'all 150ms ease',
      }}
    >
      <div style={{
        fontFamily: fontStack,
        fontSize: 16, fontWeight: weight,
        color: active ? ACCENT : TEXT, lineHeight: 1.1,
        letterSpacing: '-0.005em',
      }}>
        {sample}
      </div>
      <div style={{
        fontSize: 10, fontWeight: 600, color: active ? ACCENT : TEXT_FAINT,
        letterSpacing: '.04em', textTransform: 'uppercase',
        fontVariantNumeric: 'tabular-nums',
      }}>
        {label} · {weight}
      </div>
    </button>
  );
}
