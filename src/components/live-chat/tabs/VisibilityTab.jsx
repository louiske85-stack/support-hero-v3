import React, { useState, useEffect, useRef } from 'react';
import {
  Monitor, Smartphone, MessageCircle, Sparkles, HelpCircle,
  Plus, X, ChevronDown, Check, Upload, Image, Globe,
  Zap, Heart, Star, Smile, Phone, Mail, ShoppingBag, Package, Bot,
} from 'lucide-react';
import { loadVisibility, saveVisibility } from '../widgetStore';

/* Default + erweiterte Icon-Library für Launcher-Badge */
const DEFAULT_BADGE = { key: 'chat', Icon: MessageCircle, label: 'Chat-Bubble' };
const BADGE_LIBRARY = [
  { key: 'chat',      Icon: MessageCircle, label: 'Chat' },
  { key: 'sparkles',  Icon: Sparkles,       label: 'Sparkles' },
  { key: 'question',  Icon: HelpCircle,     label: 'Hilfe' },
  { key: 'zap',       Icon: Zap,            label: 'Blitz' },
  { key: 'heart',     Icon: Heart,          label: 'Herz' },
  { key: 'star',      Icon: Star,           label: 'Stern' },
  { key: 'smile',     Icon: Smile,          label: 'Smile' },
  { key: 'bot',       Icon: Bot,            label: 'Bot' },
  { key: 'phone',     Icon: Phone,          label: 'Telefon' },
  { key: 'mail',      Icon: Mail,           label: 'Mail' },
  { key: 'bag',       Icon: ShoppingBag,    label: 'Shop' },
  { key: 'package',   Icon: Package,        label: 'Paket' },
];

const COUNTRIES = [
  { code: 'DE', name: 'Deutschland', flag: '🇩🇪' },
  { code: 'AT', name: 'Österreich',   flag: '🇦🇹' },
  { code: 'CH', name: 'Schweiz',      flag: '🇨🇭' },
  { code: 'NL', name: 'Niederlande',  flag: '🇳🇱' },
  { code: 'FR', name: 'Frankreich',   flag: '🇫🇷' },
  { code: 'IT', name: 'Italien',       flag: '🇮🇹' },
  { code: 'ES', name: 'Spanien',       flag: '🇪🇸' },
  { code: 'PL', name: 'Polen',         flag: '🇵🇱' },
  { code: 'BE', name: 'Belgien',       flag: '🇧🇪' },
  { code: 'DK', name: 'Dänemark',      flag: '🇩🇰' },
  { code: 'SE', name: 'Schweden',      flag: '🇸🇪' },
  { code: 'GB', name: 'Großbritannien', flag: '🇬🇧' },
  { code: 'US', name: 'USA',           flag: '🇺🇸' },
];

export default function VisibilityTab({ onChange, device: deviceProp, onDeviceChange }) {
  const [viz, setViz] = useState(loadVisibility());
  const [localDevice, setLocalDevice] = useState('desktop');
  const device = deviceProp ?? localDevice;
  const setDevice = onDeviceChange ?? setLocalDevice;

  useEffect(() => { saveVisibility(viz); onChange?.(viz); }, [viz, onChange]);

  const d = viz[device];
  const setD = (patch) => setViz(prev => ({ ...prev, [device]: { ...prev[device], ...patch } }));

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 22 }}>
      {/* Device Tabs */}
      <div style={{ display: 'flex', gap: 8 }}>
        {[
          { key: 'desktop', label: 'Desktop', Icon: Monitor },
          { key: 'mobile',  label: 'Mobile',  Icon: Smartphone },
        ].map(t => {
          const active = device === t.key;
          const Icon = t.Icon;
          return (
            <button
              key={t.key}
              onClick={() => setDevice(t.key)}
              className="sh-smooth"
              style={{
                flex: 1, padding: '12px 16px', borderRadius: 10,
                border: `1px solid ${active ? '#645CFF' : '#E5E7EB'}`,
                background: active ? '#F8F7FC' : '#FFFFFF',
                cursor: 'pointer', fontFamily: 'inherit',
                display: 'inline-flex', alignItems: 'center', gap: 8, justifyContent: 'center',
                color: active ? '#645CFF' : '#64748B',
                fontSize: 13, fontWeight: active ? 600 : 500,
              }}
            >
              <Icon size={14} strokeWidth={1.9} />
              {t.label}
            </button>
          );
        })}
      </div>

      <Toggle
        label={`Widget auf ${device === 'desktop' ? 'Desktop' : 'Mobile'} anzeigen`}
        value={d.enabled}
        onChange={(v) => setD({ enabled: v })}
      />

      {d.enabled && (
        <>
          {/* Position */}
          <Section title="Position">
            <Field label="Widget-Seite">
              <div style={{ display: 'flex', gap: 8 }}>
                {['left', 'right'].map(p => {
                  const active = d.position === p;
                  return (
                    <button
                      key={p}
                      onClick={() => setD({ position: p })}
                      className="sh-smooth"
                      style={{
                        flex: 1, padding: '14px 12px', borderRadius: 8,
                        border: `1px solid ${active ? '#645CFF' : '#E5E7EB'}`,
                        background: active ? '#F8F7FC' : '#FFFFFF',
                        cursor: 'pointer', fontFamily: 'inherit',
                        display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8,
                      }}
                    >
                      <div style={{
                        width: 60, height: 44, position: 'relative',
                        background: '#F1F5F9', borderRadius: 4,
                      }}>
                        <div style={{
                          position: 'absolute', bottom: 4,
                          [p === 'left' ? 'left' : 'right']: 4,
                          width: 14, height: 14, borderRadius: '50%',
                          background: active ? '#645CFF' : '#CBD5E1',
                        }} />
                      </div>
                      <span style={{ fontSize: 12, fontWeight: 500, color: active ? '#0F172A' : '#64748B' }}>
                        {p === 'left' ? 'Links' : 'Rechts'}
                      </span>
                    </button>
                  );
                })}
              </div>
            </Field>

            <Field label="Button-Typ">
              <div style={{ display: 'flex', gap: 8 }}>
                {[
                  { key: 'corner',  label: 'Runde Bubble', hint: 'Standard, klassisch' },
                  { key: 'sidebar', label: 'Seiten-Tab',    hint: 'Schmales Label am Rand' },
                ].map(b => {
                  const active = d.buttonType === b.key;
                  return (
                    <button
                      key={b.key}
                      onClick={() => setD({ buttonType: b.key })}
                      className="sh-smooth"
                      style={{
                        flex: 1, padding: '12px 14px', borderRadius: 8, textAlign: 'left',
                        border: `1px solid ${active ? '#645CFF' : '#E5E7EB'}`,
                        background: active ? '#F8F7FC' : '#FFFFFF',
                        cursor: 'pointer', fontFamily: 'inherit',
                      }}
                    >
                      <div style={{ fontSize: 12.5, fontWeight: 500, color: active ? '#645CFF' : '#0F172A', whiteSpace: 'nowrap' }}>{b.label}</div>
                      <div style={{ fontSize: 11, color: '#94A3B8', marginTop: 2, whiteSpace: 'nowrap' }}>{b.hint}</div>
                    </button>
                  );
                })}
              </div>
            </Field>

            <Field label="Abstand vom Rand" hint="Abstand zum Viewport-Rand in Pixel.">
              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <input
                  type="range" min="0" max="60" value={d.spacing}
                  onChange={(e) => setD({ spacing: Number(e.target.value) })}
                  style={{ flex: 1, accentColor: '#645CFF' }}
                />
                <input
                  type="number" min="0" max="60" value={d.spacing}
                  onChange={(e) => setD({ spacing: Math.max(0, Math.min(60, Number(e.target.value) || 0)) })}
                  style={{ ...inputStyle, width: 64, textAlign: 'center' }}
                />
                <span style={{ fontSize: 11, color: '#94A3B8' }}>px</span>
              </div>
            </Field>
          </Section>

          {/* Seiten-Filter */}
          <Section title="Seiten-Filter">
            <PagesFilter d={d} setD={setD} />
          </Section>

          {/* Länder-Filter */}
          <Section title="Länder-Filter">
            <CountriesFilter d={d} setD={setD} />
          </Section>

          {/* Launcher-Icon */}
          <Section title="Launcher-Icon">
            <BadgePicker value={viz.badge} customIcon={viz.customBadgeUrl} onChange={(patch) => setViz(prev => ({ ...prev, ...patch }))} />
          </Section>

          {/* Erweitert — Verzögerung */}
          <ExpandableSection title="Erweitert">
            <Field
              label="Verzögerung beim Laden"
              hint="Widget erscheint erst X Sekunden nach Seitenaufruf. Sinnvoll bei langsamen Seiten: Inhalt kann zuerst rendern, das Widget schiebt sich danach ins Bild — reduziert Layout-Shift und beschleunigt das gefühlte Seitenladen. Bei 0 startet das Widget sofort mit."
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <input
                  type="range" min="0" max="30" value={d.delaySeconds}
                  onChange={(e) => setD({ delaySeconds: Number(e.target.value) })}
                  style={{ flex: 1, accentColor: '#645CFF' }}
                />
                <input
                  type="number" min="0" max="30" value={d.delaySeconds}
                  onChange={(e) => setD({ delaySeconds: Math.max(0, Math.min(30, Number(e.target.value) || 0)) })}
                  style={{ ...inputStyle, width: 64, textAlign: 'center' }}
                />
                <span style={{ fontSize: 11, color: '#94A3B8' }}>Sek.</span>
              </div>
            </Field>
          </ExpandableSection>
        </>
      )}
    </div>
  );
}

function Section({ title, children }) {
  return (
    <div>
      <div style={{
        fontSize: 11, fontWeight: 600, color: '#6B7280',
        textTransform: 'uppercase', letterSpacing: '.05em',
        marginBottom: 14, paddingBottom: 8, borderBottom: '1px solid #F1F5F9',
      }}>{title}</div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>{children}</div>
    </div>
  );
}

function Field({ label, hint, children }) {
  return (
    <div>
      <div style={{ fontSize: 12, fontWeight: 500, color: '#334155', marginBottom: 4, whiteSpace: 'nowrap' }}>{label}</div>
      {hint && <div style={{ fontSize: 11, color: '#94A3B8', marginBottom: 8, lineHeight: 1.45, whiteSpace: 'nowrap' }}>{hint}</div>}
      {children}
    </div>
  );
}

function Toggle({ label, value, onChange }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
      <button
        onClick={() => onChange(!value)}
        className="sh-smooth"
        style={{
          width: 32, height: 18, borderRadius: 999, flexShrink: 0,
          background: value ? '#645CFF' : '#CBD5E1',
          position: 'relative', border: 'none', cursor: 'pointer',
        }}
      >
        <span style={{
          position: 'absolute', top: 2, left: value ? 16 : 2,
          width: 14, height: 14, borderRadius: '50%', background: '#FFFFFF',
          transition: 'left 150ms ease', boxShadow: '0 1px 2px rgba(15,23,42,0.15)',
        }} />
      </button>
      <span style={{ fontSize: 13, color: '#334155', fontWeight: 500 }}>{label}</span>
    </div>
  );
}

const inputStyle = {
  height: 32, padding: '0 10px',
  border: '1px solid #E5E7EB', borderRadius: 6,
  fontSize: 12.5, color: '#334155', outline: 'none',
  fontFamily: 'inherit', boxSizing: 'border-box',
  background: '#FFFFFF', width: '100%',
  transition: 'border-color 150ms ease',
};

/* ═══ Pill (Posteingang-Stil) ═══════════════════════════════════════════ */
function Pill({ label, icon, active, onClick }) {
  const [hov, setHov] = useState(false);
  return (
    <button
      onClick={onClick}
      onMouseEnter={() => setHov(true)} onMouseLeave={() => setHov(false)}
      type="button"
      style={{
        display: 'inline-flex', alignItems: 'center', gap: 5,
        padding: '5px 12px', borderRadius: 9999,
        fontSize: 11.5, fontWeight: 500, lineHeight: 1,
        cursor: 'pointer', transition: 'all 120ms ease',
        border: active ? '1px solid #1E293B' : `1px solid ${hov ? '#CBD5E1' : '#E2E8F0'}`,
        background: active ? '#1E293B' : hov ? '#F8FAFC' : '#FFFFFF',
        color: active ? '#FFFFFF' : '#475569',
        fontFamily: 'inherit',
      }}
    >
      {icon}
      {label}
    </button>
  );
}

/* ═══ ExpandableSection ══════════════════════════════════════════════════ */
function ExpandableSection({ title, defaultOpen = false, children }) {
  const [open, setOpen] = useState(defaultOpen);
  return (
    <div>
      <button
        type="button"
        onClick={() => setOpen(o => !o)}
        style={{
          display: 'flex', alignItems: 'center', gap: 6, width: '100%',
          padding: '0 0 8px', border: 'none', background: 'transparent',
          borderBottom: '1px solid #F1F5F9', cursor: 'pointer',
          fontFamily: 'inherit', textAlign: 'left', marginBottom: open ? 14 : 0,
          fontSize: 11, fontWeight: 600, color: '#6B7280',
          textTransform: 'uppercase', letterSpacing: '.05em',
          transition: 'margin-bottom 150ms ease',
        }}
      >
        <ChevronDown
          size={11} strokeWidth={2.2}
          style={{ transform: open ? 'rotate(0)' : 'rotate(-90deg)', transition: 'transform 150ms ease' }} />
        {title}
      </button>
      {open && <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>{children}</div>}
    </div>
  );
}

/* ═══ PagesFilter ═══════════════════════════════════════════════════════ */
function PagesFilter({ d, setD }) {
  const [input, setInput] = useState('');
  const chips = (d.pagesList || '').split(',').map(s => s.trim()).filter(Boolean);

  const addChip = () => {
    const v = input.trim();
    if (!v || chips.includes(v)) { setInput(''); return; }
    const next = [...chips, v];
    setD({ pagesList: next.join(', '), pagesMode: d.pagesMode === 'all' ? 'show_on' : d.pagesMode });
    setInput('');
  };
  const removeChip = (chip) => {
    const next = chips.filter(c => c !== chip);
    setD({ pagesList: next.join(', ') });
  };

  return (
    <>
      <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 10 }}>
        {[
          { key: 'all',      label: 'Alle Seiten' },
          { key: 'show_on',  label: 'Nur auf …' },
          { key: 'hide_on',  label: 'Ausschließen' },
        ].map(m => (
          <Pill key={m.key} label={m.label}
            active={d.pagesMode === m.key}
            onClick={() => setD({ pagesMode: m.key })} />
        ))}
      </div>

      {d.pagesMode !== 'all' && (
        <>
          <div style={{
            display: 'flex', flexWrap: 'wrap', gap: 6, alignItems: 'center',
            minHeight: 36, padding: 6, borderRadius: 8,
            border: '1px solid #E5E7EB', background: '#FFFFFF',
          }}>
            {chips.map(c => (
              <span key={c} style={{
                display: 'inline-flex', alignItems: 'center', gap: 4,
                padding: '3px 4px 3px 10px', borderRadius: 999,
                background: '#F1F5F9', color: '#334155',
                fontSize: 11.5, fontFamily: 'ui-monospace, monospace',
              }}>
                {c}
                <button type="button" onClick={() => removeChip(c)} style={{
                  width: 18, height: 18, borderRadius: '50%', border: 'none',
                  background: 'transparent', cursor: 'pointer',
                  display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
                  color: '#94A3B8',
                }}
                  onMouseEnter={(e) => { e.currentTarget.style.background = '#E2E8F0'; e.currentTarget.style.color = '#475569'; }}
                  onMouseLeave={(e) => { e.currentTarget.style.background = 'transparent'; e.currentTarget.style.color = '#94A3B8'; }}
                >
                  <X size={10} strokeWidth={2} />
                </button>
              </span>
            ))}
            <input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') { e.preventDefault(); addChip(); }
                if (e.key === 'Backspace' && !input && chips.length) removeChip(chips[chips.length - 1]);
              }}
              placeholder={chips.length === 0 ? '/faq, /hilfe — Enter zum Hinzufügen' : '+ weitere Seite'}
              style={{
                flex: 1, minWidth: 160,
                height: 24, padding: '0 6px', border: 'none',
                fontSize: 12, color: '#0F172A', outline: 'none',
                fontFamily: 'inherit', background: 'transparent',
              }}
            />
          </div>
          <div style={{ fontSize: 11, color: '#94A3B8', marginTop: 6, lineHeight: 1.5 }}>
            Tipp: Wildcards mit <code style={{ background: '#F1F5F9', padding: '1px 4px', borderRadius: 3, fontFamily: 'ui-monospace, monospace' }}>*</code> erlaubt — z.B. <code style={{ background: '#F1F5F9', padding: '1px 4px', borderRadius: 3, fontFamily: 'ui-monospace, monospace' }}>/faq*</code> für alle FAQ-Unterseiten.
          </div>
        </>
      )}
    </>
  );
}

/* ═══ CountriesFilter ═══════════════════════════════════════════════════ */
function CountriesFilter({ d, setD }) {
  const [dropOpen, setDropOpen] = useState(false);
  const dropRef = useRef(null);
  const selected = (d.countriesList || '').split(',').map(s => s.trim().toUpperCase()).filter(Boolean);

  useEffect(() => {
    if (!dropOpen) return;
    const handler = (e) => { if (dropRef.current && !dropRef.current.contains(e.target)) setDropOpen(false); };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, [dropOpen]);

  const toggle = (code) => {
    const next = selected.includes(code) ? selected.filter(c => c !== code) : [...selected, code];
    setD({ countriesList: next.join(', '), countriesMode: d.countriesMode === 'all' ? 'include' : d.countriesMode });
  };

  return (
    <>
      <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 10 }}>
        {[
          { key: 'all',     label: 'Alle Länder' },
          { key: 'include', label: 'Nur in …' },
          { key: 'exclude', label: 'Ausschließen' },
        ].map(m => (
          <Pill key={m.key} label={m.label}
            active={d.countriesMode === m.key}
            onClick={() => setD({ countriesMode: m.key })} />
        ))}
      </div>

      {d.countriesMode !== 'all' && (
        <div ref={dropRef} style={{ position: 'relative' }}>
          <button
            type="button"
            onClick={() => setDropOpen(o => !o)}
            style={{
              display: 'flex', alignItems: 'center', gap: 8,
              width: '100%', minHeight: 36, padding: '5px 10px',
              borderRadius: 8,
              border: `1px solid ${dropOpen ? '#645CFF' : '#E5E7EB'}`,
              background: '#FFFFFF', cursor: 'pointer', fontFamily: 'inherit',
              transition: 'border-color 150ms ease',
              boxShadow: dropOpen ? '0 0 0 3px rgba(100,92,255,0.12)' : 'none',
              flexWrap: 'wrap',
            }}
          >
            {selected.length === 0 ? (
              <>
                <Globe size={13} color="#94A3B8" strokeWidth={1.9} />
                <span style={{ fontSize: 12.5, color: '#94A3B8', flex: 1, textAlign: 'left' }}>Länder auswählen</span>
              </>
            ) : (
              selected.map(code => {
                const c = COUNTRIES.find(x => x.code === code);
                if (!c) return null;
                return (
                  <span key={code} style={{
                    display: 'inline-flex', alignItems: 'center', gap: 5,
                    padding: '3px 4px 3px 8px', borderRadius: 999,
                    background: '#F1F5F9', color: '#334155',
                    fontSize: 11.5, fontWeight: 500,
                  }}>
                    <span style={{ fontSize: 13 }}>{c.flag}</span>
                    {c.code}
                    <button type="button"
                      onClick={(e) => { e.stopPropagation(); toggle(code); }}
                      style={{
                        width: 18, height: 18, borderRadius: '50%', border: 'none',
                        background: 'transparent', cursor: 'pointer',
                        display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
                        color: '#94A3B8',
                      }}
                    >
                      <X size={10} strokeWidth={2} />
                    </button>
                  </span>
                );
              })
            )}
            <ChevronDown size={13} color="#94A3B8" strokeWidth={1.9}
              style={{ marginLeft: 'auto', transform: dropOpen ? 'rotate(180deg)' : 'rotate(0)', transition: 'transform 150ms ease' }} />
          </button>

          {dropOpen && (
            <div
              className="sh-slide-in-bottom"
              style={{
                position: 'absolute', top: 'calc(100% + 6px)', left: 0, right: 0,
                background: '#FFFFFF', border: '1px solid #E5E7EB', borderRadius: 12,
                boxShadow: '0 12px 32px -8px rgba(15,23,42,0.14), 0 4px 8px -4px rgba(15,23,42,0.06)',
                padding: 6, zIndex: 40, maxHeight: 280, overflowY: 'auto',
              }}
            >
              {COUNTRIES.map(c => {
                const active = selected.includes(c.code);
                return (
                  <button
                    key={c.code}
                    type="button"
                    onClick={() => toggle(c.code)}
                    style={{
                      display: 'flex', alignItems: 'center', gap: 10,
                      width: '100%', padding: '7px 10px', borderRadius: 6,
                      border: 'none',
                      background: active ? '#F8F7FC' : 'transparent',
                      cursor: 'pointer', fontFamily: 'inherit', textAlign: 'left',
                      transition: 'background 120ms ease',
                    }}
                    onMouseEnter={(e) => !active && (e.currentTarget.style.background = '#F8FAFC')}
                    onMouseLeave={(e) => !active && (e.currentTarget.style.background = 'transparent')}
                  >
                    <span style={{ fontSize: 16 }}>{c.flag}</span>
                    <span style={{ flex: 1, fontSize: 12.5, color: '#0F172A', fontWeight: 500 }}>{c.name}</span>
                    <span style={{ fontSize: 11, color: '#94A3B8', fontFamily: 'ui-monospace, monospace' }}>{c.code}</span>
                    {active && <Check size={13} color="#645CFF" strokeWidth={2.4} />}
                  </button>
                );
              })}
            </div>
          )}
        </div>
      )}
    </>
  );
}

/* ═══ BadgePicker ═══════════════════════════════════════════════════════ */
function BadgePicker({ value, customIcon, onChange }) {
  const [tab, setTab] = useState(customIcon ? 'custom' : (value && value !== 'chat' ? 'library' : 'default'));
  const fileRef = useRef(null);

  const handleFile = (file) => {
    if (!file || !file.type.startsWith('image/')) return;
    const reader = new FileReader();
    reader.onload = (e) => onChange({ badge: 'custom', customBadgeUrl: e.target.result });
    reader.readAsDataURL(file);
  };

  return (
    <>
      <div style={{ display: 'flex', gap: 6, marginBottom: 12 }}>
        <Pill label="Standard"  active={tab === 'default'} onClick={() => setTab('default')} />
        <Pill label="Library"   active={tab === 'library'} onClick={() => setTab('library')} />
        <Pill label="Eigenes Bild" active={tab === 'custom'}  onClick={() => setTab('custom')} />
      </div>

      {tab === 'default' && (
        <div style={{
          display: 'flex', alignItems: 'center', gap: 14,
          padding: 14, borderRadius: 10,
          background: '#FAFBFD', border: '1px solid #E5E7EB',
        }}>
          <div style={{
            width: 52, height: 52, borderRadius: '50%',
            background: '#645CFF', color: '#FFFFFF',
            display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
            boxShadow: '0 8px 20px -4px rgba(100,92,255,0.35)',
          }}>
            <MessageCircle size={22} strokeWidth={1.9} />
          </div>
          <div>
            <div style={{ fontSize: 13, fontWeight: 600, color: '#0F172A' }}>Chat-Bubble</div>
            <div style={{ fontSize: 11.5, color: '#64748B', marginTop: 2, maxWidth: 300 }}>
              Das Standard-Icon — universell verständlich für „hier ist der Chat".
            </div>
          </div>
          <button
            type="button"
            onClick={() => onChange({ badge: 'chat', customBadgeUrl: '' })}
            style={{
              marginLeft: 'auto',
              padding: '6px 12px', borderRadius: 6,
              border: `1px solid ${value === 'chat' && !customIcon ? '#645CFF' : '#E5E7EB'}`,
              background: value === 'chat' && !customIcon ? '#F8F7FC' : '#FFFFFF',
              color: value === 'chat' && !customIcon ? '#645CFF' : '#475569',
              fontSize: 12, fontWeight: 500, cursor: 'pointer', fontFamily: 'inherit',
            }}
          >
            {value === 'chat' && !customIcon ? '✓ Aktiv' : 'Auswählen'}
          </button>
        </div>
      )}

      {tab === 'library' && (
        <div style={{
          display: 'grid', gridTemplateColumns: 'repeat(6, 1fr)', gap: 8,
        }}>
          {BADGE_LIBRARY.map(b => {
            const active = value === b.key && !customIcon;
            const Icon = b.Icon;
            return (
              <button
                key={b.key}
                type="button"
                onClick={() => onChange({ badge: b.key, customBadgeUrl: '' })}
                title={b.label}
                style={{
                  display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6,
                  padding: '12px 6px', borderRadius: 10,
                  border: `1px solid ${active ? '#645CFF' : '#E5E7EB'}`,
                  background: active ? '#F8F7FC' : '#FFFFFF',
                  cursor: 'pointer', fontFamily: 'inherit',
                  transition: 'all 150ms ease',
                }}
                onMouseEnter={(e) => !active && (e.currentTarget.style.background = '#F8FAFC')}
                onMouseLeave={(e) => !active && (e.currentTarget.style.background = '#FFFFFF')}
              >
                <span style={{
                  width: 36, height: 36, borderRadius: '50%',
                  background: active ? '#645CFF' : '#F1F5F9',
                  color: active ? '#FFFFFF' : '#64748B',
                  display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
                  boxShadow: active ? '0 4px 12px rgba(100,92,255,0.3)' : 'none',
                  transition: 'all 150ms ease',
                }}>
                  <Icon size={16} strokeWidth={1.9} />
                </span>
                <span style={{ fontSize: 10.5, fontWeight: 500, color: active ? '#645CFF' : '#64748B' }}>{b.label}</span>
              </button>
            );
          })}
        </div>
      )}

      {tab === 'custom' && (
        <label
          onDragOver={(e) => e.preventDefault()}
          onDrop={(e) => { e.preventDefault(); handleFile(e.dataTransfer.files?.[0]); }}
          style={{
            display: 'flex', alignItems: 'center', gap: 14,
            padding: 14, borderRadius: 12,
            border: '1.5px dashed #CBD5E1', background: '#FAFBFD',
            cursor: 'pointer', position: 'relative',
          }}
        >
          <input
            ref={fileRef}
            type="file"
            accept="image/*"
            onChange={(e) => { handleFile(e.target.files?.[0]); e.target.value = ''; }}
            style={{ position: 'absolute', inset: 0, opacity: 0, cursor: 'pointer', width: '100%', height: '100%' }}
          />
          <div style={{
            width: 52, height: 52, borderRadius: '50%',
            background: customIcon ? '#645CFF' : '#F1F5F9',
            color: customIcon ? '#FFFFFF' : '#94A3B8',
            display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
            boxShadow: customIcon ? '0 8px 20px -4px rgba(100,92,255,0.35)' : 'none',
            pointerEvents: 'none', zIndex: 1,
            overflow: 'hidden',
          }}>
            {customIcon
              ? <img src={customIcon} alt="" style={{ width: 28, height: 28, objectFit: 'contain' }} />
              : <Upload size={20} strokeWidth={1.9} />}
          </div>
          <div style={{ flex: 1, pointerEvents: 'none', zIndex: 1 }}>
            <div style={{ fontSize: 13, fontWeight: 500, color: '#0F172A' }}>
              {customIcon ? 'Eigenes Icon hochgeladen' : 'Eigenes Icon hochladen'}
            </div>
            <div style={{ fontSize: 11.5, color: '#64748B', marginTop: 2 }}>
              {customIcon ? 'Klick oder reinziehen, um zu ersetzen.' : 'PNG/SVG/WebP · quadratisch, min. 64×64 px'}
            </div>
          </div>
          {customIcon && (
            <button
              type="button"
              onClick={(e) => { e.preventDefault(); e.stopPropagation(); onChange({ customBadgeUrl: '', badge: 'chat' }); }}
              style={{
                width: 28, height: 28, borderRadius: 6,
                border: '1px solid #E5E7EB', background: '#FFFFFF', cursor: 'pointer',
                display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
                position: 'relative', zIndex: 2,
              }}
            >
              <X size={13} color="#64748B" strokeWidth={1.9} />
            </button>
          )}
        </label>
      )}
    </>
  );
}
