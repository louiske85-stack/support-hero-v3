import React, { useState, useEffect, useRef } from 'react';
import { Palette, Sparkles, Sun, Moon, Monitor, Upload, X, Wand2, RefreshCw, Trash2, Link2 } from 'lucide-react';
import { loadAppearance, saveAppearance } from '../widgetStore';
import { SectionCompact as Section, Field, Toggle, inputStyle } from './_shared.jsx';
import ColorPicker from '../ColorPicker';

/* ─── ThemeCard: Preview-Mockup + Titel + Radio ──────────────────────── */
function ThemeCard({ value, label, selected, onSelect }) {
  const [hov, setHov] = useState(false);
  return (
    <button
      onClick={onSelect}
      onMouseEnter={() => setHov(true)} onMouseLeave={() => setHov(false)}
      style={{
        padding: 12, borderRadius: 12,
        border: `2px solid ${selected ? '#0F172A' : '#E5E7EB'}`,
        background: '#FFFFFF',
        cursor: 'pointer', fontFamily: 'inherit',
        display: 'flex', flexDirection: 'column', gap: 10,
        transition: 'border-color 150ms ease, transform 150ms ease',
        transform: hov && !selected ? 'translateY(-1px)' : 'translateY(0)',
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <span style={{ fontSize: 13, fontWeight: 600, color: '#0F172A' }}>{label}</span>
        <span style={{
          width: 16, height: 16, borderRadius: '50%',
          border: `2px solid ${selected ? '#0F172A' : '#CBD5E1'}`,
          background: '#FFFFFF',
          display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
          flexShrink: 0,
        }}>
          {selected && <span style={{ width: 8, height: 8, borderRadius: '50%', background: '#0F172A' }} />}
        </span>
      </div>
      <ThemeMockup variant={value} />
    </button>
  );
}

function ThemeMockup({ variant }) {
  if (variant === 'match_system') {
    return (
      <svg viewBox="0 0 200 100" style={{ width: '100%', height: 'auto', display: 'block', borderRadius: 8 }}>
        <defs>
          <linearGradient id="ms-l" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#FFE3D5"/><stop offset="1" stopColor="#F3DCED"/></linearGradient>
          <linearGradient id="ms-d" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#3A2F5C"/><stop offset="1" stopColor="#1A1A30"/></linearGradient>
        </defs>
        <rect x="0" y="0" width="100" height="100" fill="url(#ms-l)" />
        <rect x="100" y="0" width="100" height="100" fill="url(#ms-d)" />
        <g transform="translate(8,10)">
          <rect x="0" y="0" width="70" height="78" rx="8" fill="#FFFFFF" />
          <rect x="8" y="10" width="36" height="3" rx="1.5" fill="#E2E8F0" />
          <rect x="8" y="18" width="28" height="3" rx="1.5" fill="#E2E8F0" />
          <rect x="8" y="30" width="54" height="16" rx="4" fill="#F1F5F9" />
          <rect x="8" y="50" width="54" height="8" rx="2" fill="#F1F5F9" />
          <rect x="8" y="62" width="40" height="8" rx="2" fill="#F1F5F9" />
        </g>
        <g transform="translate(122,10)">
          <rect x="0" y="0" width="70" height="78" rx="8" fill="#28283C" />
          <rect x="8" y="10" width="36" height="3" rx="1.5" fill="#42425A" />
          <rect x="8" y="18" width="28" height="3" rx="1.5" fill="#42425A" />
          <rect x="8" y="30" width="54" height="16" rx="4" fill="#393954" />
          <rect x="8" y="50" width="54" height="8" rx="2" fill="#393954" />
          <rect x="8" y="62" width="40" height="8" rx="2" fill="#393954" />
        </g>
      </svg>
    );
  }
  if (variant === 'dark') {
    return (
      <svg viewBox="0 0 200 100" style={{ width: '100%', height: 'auto', display: 'block', borderRadius: 8 }}>
        <defs>
          <linearGradient id="dark-bg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#3A2F5C"/><stop offset="1" stopColor="#1A1A1F"/></linearGradient>
        </defs>
        <rect x="0" y="0" width="200" height="100" fill="url(#dark-bg)" />
        <g transform="translate(65,10)">
          <rect x="0" y="0" width="70" height="78" rx="8" fill="#28283C" />
          <rect x="8" y="10" width="36" height="3" rx="1.5" fill="#42425A" />
          <rect x="8" y="18" width="28" height="3" rx="1.5" fill="#42425A" />
          <rect x="8" y="30" width="54" height="16" rx="4" fill="#393954" />
          <rect x="8" y="50" width="54" height="8" rx="2" fill="#393954" />
          <rect x="8" y="62" width="40" height="8" rx="2" fill="#393954" />
        </g>
      </svg>
    );
  }
  /* light */
  return (
    <svg viewBox="0 0 200 100" style={{ width: '100%', height: 'auto', display: 'block', borderRadius: 8 }}>
      <defs>
        <linearGradient id="light-bg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#FFE3D5"/><stop offset="1" stopColor="#F3DCED"/></linearGradient>
      </defs>
      <rect x="0" y="0" width="200" height="100" fill="url(#light-bg)" />
      <g transform="translate(65,10)">
        <rect x="0" y="0" width="70" height="78" rx="8" fill="#FFFFFF" />
        <rect x="8" y="10" width="36" height="3" rx="1.5" fill="#E2E8F0" />
        <rect x="8" y="18" width="28" height="3" rx="1.5" fill="#E2E8F0" />
        <rect x="8" y="30" width="54" height="16" rx="4" fill="#F1F5F9" />
        <rect x="8" y="50" width="54" height="8" rx="2" fill="#F1F5F9" />
        <rect x="8" y="62" width="40" height="8" rx="2" fill="#F1F5F9" />
      </g>
    </svg>
  );
}

/* ─── LogoDropzone — premium upload mit Drag-drop, Preview, Context-Previews ─── */
function LogoDropzone({ value, onChange, fallbackSrc, fallbackLabel = 'Brand-Logo übernehmen', accentColor = '#645CFF' }) {
  const [over, setOver] = useState(false);
  const [urlOpen, setUrlOpen] = useState(false);
  const [urlDraft, setUrlDraft] = useState('');
  const inputRef = useRef(null);
  const inputId = useRef(`logo-upload-${Math.random().toString(36).slice(2, 10)}`).current;

  const handleFile = (file) => {
    if (!file || !file.type.startsWith('image/')) return;
    const reader = new FileReader();
    reader.onload = (e) => onChange(e.target.result);
    reader.readAsDataURL(file);
  };

  const hasValue = !!value;
  const canUseFallback = !!fallbackSrc && fallbackSrc !== value;
  const browse = () => inputRef.current?.click();
  const previewRadius = 14; // Upload-UI ist immer rounded-square — pro-Surface-Shape lebt im Kontext-Preview unten

  return (
    <div>
      {/* Hidden file input — accessible via htmlFor für Labels (bulletproof ohne JS) */}
      <input
        ref={inputRef}
        id={inputId}
        type="file"
        accept="image/*"
        onChange={(e) => { handleFile(e.target.files?.[0]); e.target.value = ''; }}
        style={{
          position: 'absolute', width: 1, height: 1, padding: 0, margin: -1,
          overflow: 'hidden', clip: 'rect(0,0,0,0)', whiteSpace: 'nowrap', border: 0,
        }}
      />

      {/* Main Card */}
      <div
        onDragOver={(e) => { e.preventDefault(); setOver(true); }}
        onDragLeave={() => setOver(false)}
        onDrop={(e) => { e.preventDefault(); setOver(false); handleFile(e.dataTransfer.files?.[0]); }}
        style={{
          position: 'relative',
          borderRadius: 14,
          border: `1px solid ${over ? accentColor : '#E5E7EB'}`,
          background: '#FFFFFF',
          boxShadow: over
            ? `0 10px 28px -8px ${accentColor}33, 0 2px 6px -2px rgba(15,23,42,0.06)`
            : '0 1px 2px rgba(15,23,42,0.04)',
          overflow: 'hidden',
          transition: 'all 180ms cubic-bezier(.2,.8,.2,1)',
        }}
      >
        {/* Drop-Overlay */}
        {over && (
          <div style={{
            position: 'absolute', inset: 0, zIndex: 5,
            background: `${accentColor}0D`,
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            pointerEvents: 'none',
            backdropFilter: 'blur(1px)',
          }}>
            <div style={{
              padding: '10px 16px', borderRadius: 999,
              background: '#FFFFFF', border: `1px solid ${accentColor}`,
              color: accentColor, fontSize: 12.5, fontWeight: 600,
              boxShadow: `0 6px 18px -4px ${accentColor}40`,
              display: 'inline-flex', alignItems: 'center', gap: 6,
            }}>
              <Upload size={13} strokeWidth={2.2} /> Jetzt loslassen
            </div>
          </div>
        )}

        {!hasValue && fallbackSrc ? (
          /* EMPTY + Master-Fallback — zeigt geerbtes Logo transparent, klickt zum Customizen */
          <div style={{ padding: '22px 20px', display: 'flex', alignItems: 'center', gap: 16 }}>
            <div style={{
              width: 76, height: 76, borderRadius: previewRadius,
              background: '#FFFFFF',
              border: '1px dashed #CBD5E1',
              display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
              flexShrink: 0, padding: 10, overflow: 'hidden', opacity: 0.7,
            }}>
              <img src={fallbackSrc} alt="" style={{ maxWidth: '100%', maxHeight: '100%', objectFit: 'contain' }} />
            </div>
            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={{ display: 'inline-flex', alignItems: 'center', gap: 6, marginBottom: 2 }}>
                <span style={{ width: 6, height: 6, borderRadius: '50%', boxShadow: 'inset 0 0 0 1.5px #CBD5E1' }} />
                <span style={{ fontSize: 10.5, fontWeight: 700, color: '#94A3B8', letterSpacing: '.05em', textTransform: 'uppercase' }}>
                  Erbt vom Master
                </span>
              </div>
              <div style={{ fontSize: 14, fontWeight: 600, color: '#0F172A', letterSpacing: '-0.01em' }}>
                Master-Logo wird verwendet
              </div>
              <div style={{ fontSize: 11.5, color: '#94A3B8', marginTop: 1 }}>
                Lade hier ein eigenes Bild hoch, um es nur für diesen Slot zu überschreiben
              </div>
              <div style={{ display: 'flex', gap: 6, marginTop: 10 }}>
                <LogoChip htmlFor={inputId} icon={Upload}>Eigenes Logo hochladen</LogoChip>
              </div>
            </div>
          </div>
        ) : !hasValue ? (
          /* EMPTY — zentriertes Hero, nur wenn wirklich NICHTS gesetzt ist */
          <div style={{ padding: '34px 22px 26px', textAlign: 'center' }}>
            <div style={{
              width: 60, height: 60, margin: '0 auto 14px',
              borderRadius: previewRadius,
              background: '#F8F7FC',
              border: '1px dashed #CBD5E1',
              display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
              color: '#94A3B8',
            }}>
              <Upload size={22} strokeWidth={1.7} />
            </div>
            <div style={{ fontSize: 14, fontWeight: 600, color: '#0F172A', marginBottom: 4, letterSpacing: '-0.01em' }}>
              Logo hochladen
            </div>
            <div style={{ fontSize: 12, color: '#64748B', marginBottom: 16, lineHeight: 1.5 }}>
              Zieh dein Bild hierher oder durchsuche deine Dateien
            </div>
            <label
              htmlFor={inputId}
              style={{
                display: 'inline-flex', alignItems: 'center', gap: 6,
                padding: '9px 16px', borderRadius: 8,
                border: '1px solid #0F172A', background: '#0F172A', color: '#FFFFFF',
                fontSize: 13, fontWeight: 600, cursor: 'pointer', fontFamily: 'inherit',
                transition: 'all 150ms ease',
              }}
              onMouseEnter={(e) => { e.currentTarget.style.background = '#1E293B'; }}
              onMouseLeave={(e) => { e.currentTarget.style.background = '#0F172A'; }}
            >
              <Upload size={12} strokeWidth={2.2} /> Datei auswählen
            </label>
            <div style={{ fontSize: 10.5, color: '#94A3B8', marginTop: 14, letterSpacing: '.02em' }}>
              PNG · JPG · SVG · WebP — empfohlen 512×512 px
            </div>
          </div>
        ) : (
          /* FILLED — Preview links, Meta + Actions rechts */
          <div style={{ padding: '18px 20px', display: 'flex', alignItems: 'center', gap: 16 }}>
            <div style={{
              width: 76, height: 76, borderRadius: previewRadius,
              background: '#FFFFFF',
              border: '1px solid #F1F5F9',
              boxShadow: '0 2px 8px rgba(15,23,42,0.06), inset 0 0 0 1px rgba(15,23,42,0.02)',
              display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
              flexShrink: 0, padding: 10, overflow: 'hidden',
              position: 'relative',
            }}>
              {/* Schach-Muster-Hint für Transparenz */}
              <div style={{
                position: 'absolute', inset: 0,
                backgroundImage: 'conic-gradient(#F8FAFC 25%, transparent 0 50%, #F8FAFC 0 75%, transparent 0)',
                backgroundSize: '10px 10px', opacity: 0.4,
              }} />
              <img
                src={value}
                alt=""
                style={{ maxWidth: '100%', maxHeight: '100%', objectFit: 'contain', position: 'relative', zIndex: 1 }}
              />
            </div>
            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={{ display: 'inline-flex', alignItems: 'center', gap: 6, marginBottom: 2 }}>
                <span style={{
                  width: 6, height: 6, borderRadius: '50%', background: '#22C55E',
                  boxShadow: '0 0 0 2px rgba(34,197,94,0.16)',
                }} />
                <span style={{ fontSize: 10.5, fontWeight: 700, color: '#22C55E', letterSpacing: '.05em', textTransform: 'uppercase' }}>
                  Aktiv
                </span>
              </div>
              <div style={{ fontSize: 14, fontWeight: 600, color: '#0F172A', letterSpacing: '-0.01em' }}>
                Dein Logo
              </div>
              <div style={{ fontSize: 11.5, color: '#94A3B8', marginTop: 1 }}>
                Wird im Widget überall verwendet
              </div>
              <div style={{ display: 'flex', gap: 6, marginTop: 10 }}>
                <LogoChip htmlFor={inputId} icon={RefreshCw}>Ersetzen</LogoChip>
                <LogoChip onClick={() => onChange('')} icon={Trash2} danger>Entfernen</LogoChip>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Mini-Context-Preview — nur wenn Logo gesetzt */}
      {hasValue && (
        <div style={{
          marginTop: 10, padding: '12px 14px', borderRadius: 12,
          background: '#F8FAFC', border: '1px solid #F1F5F9',
          display: 'flex', alignItems: 'center', gap: 12,
        }}>
          <span style={{ fontSize: 10.5, fontWeight: 600, color: '#64748B', letterSpacing: '.05em', textTransform: 'uppercase', flexShrink: 0 }}>
            Vorschau
          </span>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12, flex: 1, minWidth: 0 }}>
            <ContextChip label="Launcher">
              <div style={{
                width: 34, height: 34, borderRadius: '50%',
                background: '#0F172A',
                display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
                boxShadow: '0 3px 8px rgba(15,23,42,0.22)', padding: 6,
                flexShrink: 0,
              }}>
                <img src={value} alt="" style={{ maxWidth: '100%', maxHeight: '100%', objectFit: 'contain', filter: 'brightness(1.5)' }} />
              </div>
            </ContextChip>
            <ContextChip label="Header">
              <div style={{
                width: 34, height: 34, borderRadius: 7,
                background: '#FFFFFF', border: '1px solid #E5E7EB',
                display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
                padding: 6, flexShrink: 0,
              }}>
                <img src={value} alt="" style={{ maxWidth: '100%', maxHeight: '100%', objectFit: 'contain' }} />
              </div>
            </ContextChip>
            <ContextChip label="Home">
              <div style={{
                width: 34, height: 34, borderRadius: 7,
                background: '#F8F7FC', border: '1px solid #E5E7EB',
                display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
                padding: 6, flexShrink: 0,
              }}>
                <img src={value} alt="" style={{ maxWidth: '100%', maxHeight: '100%', objectFit: 'contain' }} />
              </div>
            </ContextChip>
          </div>
        </div>
      )}

      {/* Secondary actions */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginTop: 10, flexWrap: 'wrap' }}>
        {canUseFallback && (
          <LogoChip onClick={() => onChange(fallbackSrc)} icon={Wand2} accent={accentColor}>
            {fallbackLabel}
          </LogoChip>
        )}
        <LogoChip onClick={() => setUrlOpen(o => !o)} icon={Link2} active={urlOpen}>
          URL einfügen
        </LogoChip>
      </div>

      {urlOpen && (
        <div style={{ display: 'flex', gap: 6, marginTop: 8 }}>
          <input
            value={urlDraft || value || ''}
            onChange={(e) => setUrlDraft(e.target.value)}
            placeholder="https://cdn.deine-domain.de/logo.png"
            style={{ ...inputStyle, flex: 1 }}
            autoFocus
          />
          <button
            type="button"
            onClick={() => { if (urlDraft) { onChange(urlDraft); setUrlOpen(false); setUrlDraft(''); } }}
            style={{
              padding: '0 14px', borderRadius: 7,
              border: '1px solid #0F172A', background: '#0F172A', color: '#FFFFFF',
              fontSize: 12, fontWeight: 600, cursor: 'pointer', fontFamily: 'inherit',
            }}
          >
            Übernehmen
          </button>
        </div>
      )}
    </div>
  );
}

/* ─── LogoChip — einheitliche Pill-Buttons, optional als label htmlFor für File-Upload ─── */
function LogoChip({ onClick, htmlFor, icon: Icon, children, danger, accent, active }) {
  const [hov, setHov] = useState(false);
  const color = danger ? '#DC2626' : accent || '#475569';
  const borderColor = danger
    ? '#FECACA'
    : accent
      ? `${accent}40`
      : hov ? '#CBD5E1' : '#E5E7EB';
  const bg = active
    ? (accent ? `${accent}14` : '#F1F5F9')
    : hov
      ? (danger ? '#FEF2F2' : accent ? `${accent}08` : '#F8FAFC')
      : '#FFFFFF';

  const Tag = htmlFor ? 'label' : 'button';
  const extraProps = htmlFor ? { htmlFor } : { type: 'button', onClick };

  return (
    <Tag
      {...extraProps}
      onMouseEnter={() => setHov(true)}
      onMouseLeave={() => setHov(false)}
      style={{
        display: 'inline-flex', alignItems: 'center', gap: 5,
        padding: '6px 11px', borderRadius: 7,
        border: `1px solid ${borderColor}`,
        background: bg, color,
        fontSize: 12, fontWeight: 500,
        cursor: 'pointer', fontFamily: 'inherit',
        transition: 'all 120ms ease',
      }}
    >
      {Icon && <Icon size={11} strokeWidth={2} />}
      {children}
    </Tag>
  );
}

/* ─── ContextChip — Label + Preview nebeneinander im Preview-Strip ────── */
function ContextChip({ label, children }) {
  return (
    <div style={{ display: 'inline-flex', flexDirection: 'column', alignItems: 'center', gap: 4 }}>
      {children}
      <span style={{ fontSize: 9.5, fontWeight: 600, color: '#94A3B8', letterSpacing: '.05em', textTransform: 'uppercase' }}>
        {label}
      </span>
    </div>
  );
}

/* ─── LogoStudio — ein Editor, vier Kontexte ──────────────────────────── */
function LogoStudio({ app, set, onPreviewHint }) {
  const [ctx, setCtx] = useState('master');
  const accent = app.accentColor || '#645CFF';

  const SLOTS = [
    { key: 'master',   label: 'Master',    field: 'logoUrl',          preview: 'home',        hint: 'Fallback für alle Slots — hier lädt man das "offizielle" Logo einmal hoch.' },
    { key: 'launcher', label: 'Launcher',  field: 'launcherLogoUrl',  preview: 'minimalized', hint: 'Bubble am Bildschirmrand. Meist ein Symbol ohne Wortmarke.' },
    { key: 'header',   label: 'Header',    field: 'headerLogoUrl',    preview: 'home',        hint: 'Oben im geöffneten Widget — hier wirkt ein Wortmark am besten.' },
    { key: 'chat',     label: 'KI-Avatar', field: 'chatLogoUrl',      preview: 'chat',        hint: 'Avatar neben KI-Nachrichten. Klein, am besten monochrom.' },
  ];

  const pickCtx = (key) => {
    setCtx(key);
    const slot = SLOTS.find(s => s.key === key);
    if (slot?.preview) onPreviewHint?.(slot.preview);
  };

  const active = SLOTS.find(s => s.key === ctx) || SLOTS[0];
  const activeValue = app[active.field] || '';
  const isMaster = active.key === 'master';
  const masterValue = app.logoUrl || '';

  return (
    <div>
      {/* Tabs */}
      <div style={{
        display: 'flex', gap: 4, padding: 3,
        background: '#F1F5F9', borderRadius: 10,
        marginBottom: 10,
      }}>
        {SLOTS.map(s => {
          const isActive = ctx === s.key;
          const ownValue = !!app[s.field];                          // eigener Upload
          const inheritsFromMaster = !ownValue && s.key !== 'master' && !!masterValue;
          return (
            <button
              key={s.key}
              type="button"
              onClick={() => pickCtx(s.key)}
              style={{
                flex: 1, padding: '8px 10px', borderRadius: 7,
                border: 'none',
                background: isActive ? '#FFFFFF' : 'transparent',
                color: isActive ? '#0F172A' : '#64748B',
                fontSize: 12, fontWeight: isActive ? 600 : 500,
                cursor: 'pointer', fontFamily: 'inherit',
                boxShadow: isActive ? '0 1px 2px rgba(15,23,42,0.08), 0 0 0 1px rgba(15,23,42,0.04)' : 'none',
                display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: 6,
                transition: 'all 120ms ease',
              }}
            >
              {/* Dot: grün = eigener Wert, Ring = erbt vom Master, leer = nichts */}
              <span style={{
                width: 7, height: 7, borderRadius: '50%',
                background: ownValue
                  ? '#22C55E'
                  : inheritsFromMaster
                    ? 'transparent'
                    : (isActive ? '#CBD5E1' : '#E5E7EB'),
                boxShadow: inheritsFromMaster ? 'inset 0 0 0 1.5px #CBD5E1' : 'none',
              }} />
              {s.label}
            </button>
          );
        })}
      </div>

      {/* Context-Hint */}
      <div style={{
        fontSize: 11.5, color: '#64748B', marginBottom: 10,
        lineHeight: 1.5,
      }}>
        {active.hint}
      </div>

      {/* Dropzone für den aktiven Slot */}
      <LogoDropzone
        key={active.key}
        value={activeValue}
        onChange={(v) => set(active.field, v)}
        fallbackSrc={!isMaster ? masterValue : undefined}
        fallbackLabel="Master übernehmen"
        accentColor={accent}
      />
    </div>
  );
}

/* ─── AppearanceTab ───────────────────────────────────────────────── */
export default function AppearanceTab({ onChange, onPreviewHint }) {
  const [app, setApp] = useState(loadAppearance());
  useEffect(() => { saveAppearance(app); onChange?.(app); }, [app, onChange]);
  const set = (k, v) => setApp(prev => ({ ...prev, [k]: v }));

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 28 }}>
      <Section title="Theme" icon={Palette}>
        <Field label="Messenger-Theme" hint="Passt sich an die System-Einstellung des Besuchers an oder nutzt einen festen Modus.">
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 12 }}>
            {[
              { key: 'match_system', label: 'System folgen' },
              { key: 'dark',          label: 'Dark theme' },
              { key: 'light',         label: 'Light theme' },
            ].map(t => (
              <ThemeCard
                key={t.key}
                value={t.key}
                label={t.label}
                selected={app.theme === t.key}
                onSelect={() => set('theme', t.key)}
              />
            ))}
          </div>
        </Field>
      </Section>

      <Section title="Farben" icon={Palette}>
        <Field label="Akzent-Farbe" hint="Wird für den Launcher, Header-Akzent und Links verwendet.">
          <ColorPicker
            value={app.accentColor}
            onChange={(v) => set('accentColor', v)}
          />
        </Field>

        <Field label="Send-Button-Farbe" hint="Runder Send-Button im Chat-Footer.">
          <ColorPicker
            value={app.sendButtonColor}
            onChange={(v) => set('sendButtonColor', v)}
          />
        </Field>

        <Field label="Header-Gradient" hint="Sanfter Farbton am Widget-Kopf, verblasst zu Weiß. Nur im Light-Theme sichtbar.">
          <ColorPicker
            value={app.headerGradientColor}
            onChange={(v) => set('headerGradientColor', v)}
          />
        </Field>
      </Section>

      <Section title="Brand & Logo" icon={Upload}>
        <Field label="Marken-Name" hint="Wird als Absender-Name im Chat angezeigt.">
          <input value={app.brandName} onChange={(e) => set('brandName', e.target.value)} style={inputStyle} />
        </Field>

        <LogoStudio app={app} set={set} onPreviewHint={onPreviewHint} />

        <Field label="Home-Bild" hint="Was oben im Widget-Home groß erscheint — das Team oder dein Logo.">
          <div style={{ display: 'flex', gap: 8 }}>
            {[
              { key: 'agents', label: 'Team-Avatare', hint: 'Mitarbeiter-Fotos' },
              { key: 'logo',   label: 'Logo',          hint: 'Dein Brand-Logo' },
            ].map(o => {
              const active = app.welcomeImage === o.key;
              return (
                <button
                  key={o.key}
                  onClick={() => set('welcomeImage', o.key)}
                  style={{
                    flex: 1, padding: '12px 14px', borderRadius: 10,
                    border: `1px solid ${active ? '#645CFF' : '#E5E7EB'}`,
                    background: active ? '#F8F7FC' : '#FFFFFF',
                    cursor: 'pointer', fontFamily: 'inherit', textAlign: 'left',
                  }}
                >
                  <div style={{ fontSize: 13, fontWeight: 600, color: active ? '#645CFF' : '#0F172A' }}>{o.label}</div>
                  <div style={{ fontSize: 11, color: '#94A3B8', marginTop: 2 }}>{o.hint}</div>
                </button>
              );
            })}
          </div>
        </Field>
      </Section>

      <Section title="Texte" icon={Sparkles}>
        <Field label="Greeting / Header-Text" hint="Die große Überschrift oben im Widget.">
          <input value={app.headerText} onChange={(e) => set('headerText', e.target.value)} style={{ ...inputStyle, fontSize: 14, fontWeight: 500 }} />
        </Field>
        <Field label="Untertext / Einladung">
          <textarea
            value={app.welcomeMessage}
            onChange={(e) => set('welcomeMessage', e.target.value)}
            rows={2}
            style={{ ...inputStyle, height: 'auto', padding: '8px 10px', resize: 'vertical', lineHeight: 1.5 }}
          />
        </Field>
        <Field label="Online-Status" hint="Wird im Chat-Widget angezeigt, wenn das Team online ist.">
          <input value={app.onlineStatus} onChange={(e) => set('onlineStatus', e.target.value)} style={inputStyle} />
        </Field>
        <Field label="Offline-Status" hint="Nachricht, wenn niemand online ist.">
          <input value={app.offlineStatus} onChange={(e) => set('offlineStatus', e.target.value)} style={inputStyle} />
        </Field>
      </Section>
    </div>
  );
}
