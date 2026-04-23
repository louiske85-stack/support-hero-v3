import React, { useState, useRef, useEffect } from 'react';
import { ChevronDown, Check, Pipette, ArrowLeft } from 'lucide-react';
import Saturation from '@uiw/react-color-saturation';
import Hue from '@uiw/react-color-hue';
import { hexToHsva, hsvaToHex } from '@uiw/color-convert';

/* ═══════════════════════════════════════════════════════════════════════
   Tidio-inspirierter Farbwähler für Widget-Config
   - Closed-State: Pill-Button mit Swatch + Farbname + Chevron
   - Open-State: Dropdown mit "Eigene Farbe" (HSV-Picker) + Preset-Grid
   ═══════════════════════════════════════════════════════════════════════ */

/** Kuratierte Farbpalette — bunt, modern, nicht nur brand-colors */
export const PRESET_PALETTE = [
  // ── Violets & Indigos
  { hex: '#645CFF', name: 'Support-Lila' },
  { hex: '#7C3AED', name: 'Violett' },
  { hex: '#8B5CF6', name: 'Helllila' },
  { hex: '#A855F7', name: 'Fuchsia' },
  { hex: '#4F46E5', name: 'Indigo' },
  { hex: '#3B82F6', name: 'Kornblume' },

  // ── Blues & Cyans
  { hex: '#2563EB', name: 'Royal-Blau' },
  { hex: '#0EA5E9', name: 'Himmelblau' },
  { hex: '#06B6D4', name: 'Cyan' },
  { hex: '#14B8A6', name: 'Türkis' },
  { hex: '#10B981', name: 'Smaragd' },
  { hex: '#22C55E', name: 'Grün' },

  // ── Warm tones
  { hex: '#84CC16', name: 'Limette' },
  { hex: '#EAB308', name: 'Gold' },
  { hex: '#F59E0B', name: 'Bernstein' },
  { hex: '#F97316', name: 'Orange' },
  { hex: '#EF4444', name: 'Rot' },
  { hex: '#DC2626', name: 'Dunkelrot' },

  // ── Pinks & Roses
  { hex: '#E11D48', name: 'Rose' },
  { hex: '#EC4899', name: 'Pink' },
  { hex: '#F43F5E', name: 'Koralle' },
  { hex: '#D946EF', name: 'Magenta' },

  // ── Pastels (light)
  { hex: '#93C5FD', name: 'Pastell-Blau' },
  { hex: '#86EFAC', name: 'Mintgrün' },
  { hex: '#FCA5A5', name: 'Pastell-Rot' },
  { hex: '#FDE68A', name: 'Pastell-Gelb' },

  // ── Neutrals
  { hex: '#0F172A', name: 'Anthrazit' },
  { hex: '#334155', name: 'Schiefer' },
  { hex: '#64748B', name: 'Stein' },
  { hex: '#FFFFFF', name: 'Weiß' },
];

function resolveColorName(hex) {
  if (!hex) return 'Keine Farbe';
  const found = PRESET_PALETTE.find(p => p.hex.toLowerCase() === hex.toLowerCase());
  return found ? found.name : 'Eigene Farbe';
}

export default function ColorPicker({ value, onChange, presets = PRESET_PALETTE }) {
  const [open, setOpen] = useState(false);
  const [customOpen, setCustomOpen] = useState(false);
  const [hexInput, setHexInput] = useState(value || '');
  const [hsva, setHsva] = useState(() => hexToHsva(value || '#645CFF'));
  const ref = useRef(null);

  useEffect(() => { setHexInput(value || ''); }, [value]);
  useEffect(() => {
    if (value) setHsva(hexToHsva(value));
  }, [value]);

  useEffect(() => {
    if (!open) return;
    const onDocClick = (e) => { if (ref.current && !ref.current.contains(e.target)) setOpen(false); };
    document.addEventListener('mousedown', onDocClick);
    return () => document.removeEventListener('mousedown', onDocClick);
  }, [open]);

  const name = resolveColorName(value);

  const commitHex = (raw) => {
    let v = (raw || '').trim();
    if (!v.startsWith('#')) v = '#' + v;
    if (/^#[0-9a-fA-F]{6}$/.test(v) || /^#[0-9a-fA-F]{3}$/.test(v)) {
      onChange(v.toUpperCase());
    }
  };

  return (
    <div ref={ref} style={{ position: 'relative', display: 'inline-block', minWidth: 200 }}>
      {/* Trigger */}
      <button
        type="button"
        onClick={() => setOpen(o => !o)}
        style={{
          display: 'inline-flex', alignItems: 'center', gap: 10,
          width: '100%', height: 36, padding: '0 10px 0 8px',
          borderRadius: 8,
          border: `1px solid ${open ? '#645CFF' : '#E5E7EB'}`,
          background: '#FFFFFF', cursor: 'pointer', fontFamily: 'inherit',
          transition: 'border-color 150ms ease',
          boxShadow: open ? '0 0 0 3px rgba(100,92,255,0.12)' : 'none',
        }}
      >
        <span style={{
          width: 22, height: 22, borderRadius: '50%',
          background: value || '#FFFFFF',
          border: value?.toUpperCase() === '#FFFFFF' ? '1px solid #E5E7EB' : 'none',
          flexShrink: 0,
          boxShadow: '0 1px 2px rgba(15,23,42,0.08)',
        }} />
        <span style={{
          flex: 1, textAlign: 'left', fontSize: 12.5, color: '#0F172A', fontWeight: 500,
          overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap',
        }}>{name}</span>
        <ChevronDown size={13} color="#94A3B8" strokeWidth={1.9}
          style={{ transform: open ? 'rotate(180deg)' : 'rotate(0)', transition: 'transform 150ms ease' }} />
      </button>

      {/* Dropdown */}
      {open && (
        <div
          className="sh-slide-in-bottom"
          style={{
            position: 'absolute', top: 'calc(100% + 6px)', left: 0,
            width: 260,
            background: '#FFFFFF', border: '1px solid #E5E7EB', borderRadius: 12,
            boxShadow: '0 12px 32px -8px rgba(15,23,42,0.14), 0 4px 8px -4px rgba(15,23,42,0.06)',
            padding: 10, zIndex: 40,
          }}
        >
          {customOpen ? (
            /* ── Custom HSV Picker ────────────────────────────────────── */
            <div>
              <button
                type="button"
                onClick={() => setCustomOpen(false)}
                style={{
                  display: 'inline-flex', alignItems: 'center', gap: 6,
                  fontSize: 12, color: '#475569', fontWeight: 500,
                  border: 'none', background: 'transparent', cursor: 'pointer',
                  padding: '4px 6px', marginBottom: 8, fontFamily: 'inherit',
                }}
              >
                <ArrowLeft size={12} strokeWidth={2} /> Zurück zur Palette
              </button>

              {/* Saturation area */}
              <div style={{ borderRadius: 8, overflow: 'hidden', marginBottom: 10 }}>
                <Saturation
                  hsva={hsva}
                  onChange={(c) => {
                    const next = { ...hsva, s: c.s, v: c.v, a: c.a ?? 1 };
                    setHsva(next);
                    onChange(hsvaToHex(next).toUpperCase());
                  }}
                  style={{ width: 240, height: 140 }}
                />
              </div>

              {/* Hue slider */}
              <div style={{ padding: '0 4px 10px' }}>
                <Hue
                  hue={hsva.h}
                  onChange={(c) => {
                    const next = { ...hsva, h: c.h };
                    setHsva(next);
                    onChange(hsvaToHex(next).toUpperCase());
                  }}
                  style={{ width: 232, height: 14, borderRadius: 999 }}
                />
              </div>

              {/* Hex field */}
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '4px 0' }}>
                <span style={{
                  width: 28, height: 28, borderRadius: 6,
                  background: value || '#645CFF',
                  boxShadow: '0 1px 2px rgba(15,23,42,0.1)',
                  flexShrink: 0,
                }} />
                <div style={{ flex: 1, display: 'flex', alignItems: 'center', gap: 4 }}>
                  <span style={{ fontSize: 11, color: '#94A3B8', fontWeight: 600 }}>HEX</span>
                  <input
                    value={hexInput}
                    onChange={(e) => setHexInput(e.target.value)}
                    onBlur={() => commitHex(hexInput)}
                    onKeyDown={(e) => { if (e.key === 'Enter') { commitHex(hexInput); e.target.blur(); } }}
                    placeholder="#645CFF"
                    style={{
                      flex: 1, height: 28, fontSize: 12, fontFamily: 'ui-monospace, monospace',
                      border: '1px solid #E5E7EB', borderRadius: 6, padding: '0 8px',
                      color: '#0F172A', outline: 'none', textTransform: 'uppercase', minWidth: 0,
                    }}
                  />
                </div>
              </div>

              {/* RGB Fields */}
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 6, marginTop: 6 }}>
                {(() => {
                  const hex = (value || '#645CFF').replace('#', '');
                  const r = parseInt(hex.substring(0, 2), 16);
                  const g = parseInt(hex.substring(2, 4), 16);
                  const b = parseInt(hex.substring(4, 6), 16);
                  const updateRgb = (channel, v) => {
                    const vv = Math.max(0, Math.min(255, Number(v) || 0));
                    const hexes = [r, g, b];
                    hexes[channel] = vv;
                    const hex2 = '#' + hexes.map(x => x.toString(16).padStart(2, '0')).join('').toUpperCase();
                    onChange(hex2);
                  };
                  return [
                    { label: 'R', v: r, i: 0 },
                    { label: 'G', v: g, i: 1 },
                    { label: 'B', v: b, i: 2 },
                  ].map(ch => (
                    <div key={ch.label}>
                      <input
                        type="number" min={0} max={255} value={ch.v}
                        onChange={(e) => updateRgb(ch.i, e.target.value)}
                        style={{
                          width: '100%', height: 26, fontSize: 11.5, fontFamily: 'ui-monospace, monospace',
                          border: '1px solid #E5E7EB', borderRadius: 6, padding: '0 6px',
                          color: '#0F172A', outline: 'none', boxSizing: 'border-box', textAlign: 'center',
                        }}
                      />
                      <div style={{ fontSize: 10, color: '#94A3B8', textAlign: 'center', marginTop: 2 }}>{ch.label}</div>
                    </div>
                  ));
                })()}
              </div>
            </div>
          ) : (
            /* ── Palette + Custom Link ────────────────────────────────── */
            <>
              <button
                type="button"
                onClick={() => setCustomOpen(true)}
                style={{
                  display: 'flex', alignItems: 'center', gap: 10,
                  width: '100%', padding: '8px 10px', borderRadius: 8,
                  border: 'none', background: 'transparent', cursor: 'pointer',
                  fontFamily: 'inherit', textAlign: 'left',
                  transition: 'background 120ms ease',
                }}
                onMouseEnter={(e) => e.currentTarget.style.background = '#F8FAFC'}
                onMouseLeave={(e) => e.currentTarget.style.background = 'transparent'}
              >
                <span style={{
                  width: 22, height: 22, borderRadius: 6,
                  background: 'conic-gradient(from 180deg, #EF4444, #F59E0B, #EAB308, #22C55E, #06B6D4, #3B82F6, #8B5CF6, #EC4899, #EF4444)',
                  display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
                  flexShrink: 0,
                }}>
                  <Pipette size={11} color="#FFFFFF" strokeWidth={2} />
                </span>
                <span style={{ flex: 1, fontSize: 12.5, color: '#0F172A', fontWeight: 500 }}>
                  Eigene Farbe wählen
                </span>
                <ChevronDown size={12} color="#94A3B8" strokeWidth={1.9} style={{ transform: 'rotate(-90deg)' }} />
              </button>

              {/* Hex field */}
              <div style={{ display: 'flex', alignItems: 'center', gap: 6, padding: '6px 10px 8px' }}>
                <span style={{ fontSize: 10.5, fontWeight: 600, color: '#94A3B8', textTransform: 'uppercase', letterSpacing: '.05em' }}>Hex</span>
                <input
                  value={hexInput}
                  onChange={(e) => setHexInput(e.target.value)}
                  onBlur={() => commitHex(hexInput)}
                  onKeyDown={(e) => { if (e.key === 'Enter') { commitHex(hexInput); e.target.blur(); } }}
                  placeholder="#645CFF"
                  style={{
                    flex: 1, height: 26, fontSize: 11.5, fontFamily: 'ui-monospace, monospace',
                    border: '1px solid #E5E7EB', borderRadius: 5, padding: '0 8px',
                    color: '#0F172A', outline: 'none', textTransform: 'uppercase',
                  }}
                />
              </div>

              <div style={{ height: 1, background: '#F1F5F9', margin: '4px 0 8px' }} />

              {/* Themes header */}
              <div style={{ fontSize: 10.5, fontWeight: 600, color: '#94A3B8', textTransform: 'uppercase', letterSpacing: '.05em', padding: '0 10px 6px' }}>
                Farbpalette
              </div>

              {/* Preset grid */}
              <div style={{
                display: 'grid', gridTemplateColumns: 'repeat(6, 1fr)', gap: 6,
                padding: '0 6px 4px',
              }}>
                {presets.map(p => {
                  const isActive = value?.toUpperCase() === p.hex.toUpperCase();
                  return (
                    <button
                      key={p.hex}
                      type="button"
                      title={`${p.name} · ${p.hex}`}
                      onClick={() => { onChange(p.hex); setOpen(false); }}
                      style={{
                        width: 32, height: 32, borderRadius: '50%',
                        background: p.hex,
                        border: p.hex.toUpperCase() === '#FFFFFF' ? '1px solid #E5E7EB' : 'none',
                        cursor: 'pointer', padding: 0,
                        boxShadow: isActive
                          ? `0 0 0 2px #FFFFFF, 0 0 0 4px ${p.hex}`
                          : '0 1px 2px rgba(15,23,42,0.08)',
                        display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
                        transform: isActive ? 'scale(1.05)' : 'scale(1)',
                        transition: 'transform 150ms cubic-bezier(.2,.8,.2,1), box-shadow 150ms ease',
                      }}
                      onMouseEnter={(e) => !isActive && (e.currentTarget.style.transform = 'scale(1.08)')}
                      onMouseLeave={(e) => !isActive && (e.currentTarget.style.transform = 'scale(1)')}
                    >
                      {isActive && (
                        <Check
                          size={13} strokeWidth={3}
                          color={isLight(p.hex) ? '#0F172A' : '#FFFFFF'}
                        />
                      )}
                    </button>
                  );
                })}
              </div>
            </>
          )}
        </div>
      )}
    </div>
  );
}

function isLight(hex) {
  const c = hex.replace('#', '');
  const r = parseInt(c.substring(0, 2), 16);
  const g = parseInt(c.substring(2, 4), 16);
  const b = parseInt(c.substring(4, 6), 16);
  return (r * 299 + g * 587 + b * 114) / 1000 > 155;
}
