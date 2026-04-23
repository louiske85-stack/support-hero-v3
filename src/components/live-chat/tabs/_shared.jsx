import React from 'react';
import {
  T,
  SettingsSection,
  SettingsIsland,
  SubHeader as _SubHeader,
  Toggle as _BaseToggle,
  ToggleRow as _ToggleRow,
  ToggleCard,
  FieldLabel,
  TextInput,
  TextArea,
  StatusPill,
  TabSegment,
  GhostButton,
  PrimaryButton,
  IconButton,
  InfoBanner as _InfoBanner,
  EmptyBox,
  Chip as _Chip,
  Divider as _Divider,
} from '@/components/returns-settings/SettingsPageShell';

/* =====================================================================
   Live-Chat Settings Primitives
   Alle Exports wirken wie dünne Wrapper um die Retouren-Portal-Primitives.
   Damit ist das Look-and-Feel 1:1 identisch mit ReturnsSettings/*.
   ===================================================================== */

// Re-exports direkt ans Live-Chat-Interface durchreichen
export {
  T,
  TextInput,
  TextArea,
  FieldLabel,
  StatusPill,
  TabSegment,
  IconButton,
  ToggleCard,
  EmptyBox,
};

// Backward-compat: inputStyle als Objekt für Inline-Verwendung
export const inputStyle = {
  width: '100%', height: 34, padding: '0 11px',
  fontSize: 13, color: T.text,
  background: '#FFFFFF',
  border: `1px solid ${T.lineStrong}`,
  borderRadius: 7,
  outline: 'none',
  fontFamily: 'inherit',
  boxSizing: 'border-box',
  transition: 'border-color 100ms ease, box-shadow 100ms ease',
};

/* ─── SECTION ────────────────────────────────────────────────────────────
   Layout analog ReturnsSettingsRestrictions: Titel links groß, Beschreibung
   darunter gemutet, Content rechts auf 1fr. Horizontaler Divider zwischen
   Sections für die saubere Split-Pane-Optik (wie "Grundregeln" / "Ausschlüsse"
   / "Ausnahmen" in den Retouren-Einschränkungen).
───────────────────────────────────────────────────────────────────────── */
export function Section({ title, hint, icon: Icon, children }) {
  return (
    <section style={{
      display: 'grid',
      gridTemplateColumns: 'minmax(0, 160px) minmax(0, 1fr)',
      gap: 24,
      padding: '24px 0',
      borderBottom: `1px solid ${T.lineFaint}`,
      alignItems: 'start',
    }}>
      {/* Left column — title + description (sticky bei langem Content) */}
      <div style={{ position: 'sticky', top: 16 }}>
        {Icon && (
          <div style={{
            width: 30, height: 30, borderRadius: 7,
            background: T.accentSoft,
            border: `1px solid ${T.accentLine}`,
            display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
            marginBottom: 10,
          }}>
            <Icon size={14} color={T.accent} strokeWidth={2} />
          </div>
        )}
        {title && (
          <h2 style={{
            fontSize: 14, fontWeight: 600, color: T.text,
            letterSpacing: '-0.01em', lineHeight: 1.3,
            margin: 0,
          }}>{title}</h2>
        )}
        {hint && (
          <p style={{
            fontSize: 12.5, color: T.textMuted,
            marginTop: 6, marginBottom: 0, lineHeight: 1.5,
          }}>{hint}</p>
        )}
      </div>

      {/* Right column — the actual form content */}
      <div style={{ minWidth: 0, display: 'flex', flexDirection: 'column', gap: 14 }}>
        {children}
      </div>
    </section>
  );
}

/* Compact-Variante (Full-Width ohne Split) — weiter verfügbar, falls ein
   Tab explizit compact will (z.B. bei sehr schmalem Platz). */
export function SectionCompact({ title, hint, icon, children }) {
  return (
    <SettingsSection compact title={title} description={hint} icon={icon}>
      {children}
    </SettingsSection>
  );
}

/* ─── FIELD (Label + Hint + Control) ─────────────────────────────────── */
/* Typografie + Farben synchron zu ReturnsSettings/* Form-Labels:
   - Label: 13 / 600 / T.text
   - Hint:  12.5 / T.textMuted                                                */
export function Field({ label, hint, children }) {
  return (
    <div>
      {label && (
        <div style={{
          fontSize: 13, fontWeight: 600, color: T.text,
          marginBottom: hint ? 4 : 8, letterSpacing: '-0.005em',
          lineHeight: 1.3,
        }}>
          {label}
        </div>
      )}
      {hint && (
        <div style={{
          fontSize: 12.5, color: T.textMuted,
          marginBottom: 10, lineHeight: 1.5,
        }}>
          {hint}
        </div>
      )}
      {children}
    </div>
  );
}

/* ─── TOGGLE (card-style mit Label + Hint + Toggle) ──────────────────── */
export function Toggle({ label, hint, value, onChange, disabled = false }) {
  return (
    <ToggleCard
      title={label}
      description={hint}
      checked={!!value}
      onChange={(v) => onChange(v)}
      disabled={disabled}
    />
  );
}

/* ─── BUTTONS — Retouren-Portal-kompatibel ───────────────────────────── */
export function PrimaryBtn({ children, onClick, size = 'md', disabled, type = 'button', title, icon: Icon }) {
  return (
    <PrimaryButton
      icon={Icon}
      onClick={onClick}
      disabled={disabled}
      size={size}
      type={type}
    >
      <span title={title}>{children}</span>
    </PrimaryButton>
  );
}

export function GhostBtn({ children, onClick, size = 'md', disabled, type = 'button', title, icon: Icon }) {
  return (
    <GhostButton
      icon={Icon}
      onClick={onClick}
      disabled={disabled}
      size={size}
      type={type}
    >
      <span title={title}>{children}</span>
    </GhostButton>
  );
}

export function IconBtn({ icon: Icon, onClick, title, variant = 'ghost', size = 16 }) {
  return (
    <IconButton
      icon={Icon}
      onClick={onClick}
      title={title}
      size={variant === 'primary' ? 28 : 28}
    />
  );
}

/* ─── RADIO-CARD ─────────────────────────────────────────────────────── */
export function RadioCard({ active, label, hint, badge, onClick, children }) {
  return (
    <button
      onClick={onClick}
      style={{
        display: 'block', width: '100%', textAlign: 'left',
        padding: '13px 14px', borderRadius: 10,
        border: `1px solid ${active ? T.accent : T.line}`,
        background: active ? T.accentSoft : T.surface,
        boxShadow: T.shadowCard,
        cursor: 'pointer', fontFamily: 'inherit',
        transition: 'all 120ms ease',
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: hint ? 4 : 0 }}>
        <span style={{
          width: 16, height: 16, borderRadius: '50%', flexShrink: 0,
          border: `2px solid ${active ? T.accent : T.textSoft}`,
          background: active ? T.accent : T.surface,
          boxShadow: active ? 'inset 0 0 0 3px #FFFFFF' : 'none',
        }} />
        <span style={{ fontSize: 13, fontWeight: 500, color: T.text }}>{label}</span>
        {badge && (
          <span style={{
            fontSize: 9.5, fontWeight: 600, color: T.accent,
            padding: '2px 7px', borderRadius: 999,
            background: T.accentSoft,
            letterSpacing: '.04em', textTransform: 'uppercase',
          }}>{badge}</span>
        )}
      </div>
      {hint && (
        <div style={{ fontSize: 12, color: T.textMuted, marginLeft: 26, lineHeight: 1.5 }}>{hint}</div>
      )}
      {children}
    </button>
  );
}

/* ─── CHIP-TOGGLE ────────────────────────────────────────────────────── */
export function ChipToggle({ active, onClick, children, icon: Icon }) {
  return (
    <button
      onClick={onClick}
      style={{
        padding: '6px 12px', borderRadius: 999,
        border: `1px solid ${active ? T.accent : T.lineStrong}`,
        background: active ? T.accentSoft : T.surface,
        color: active ? T.accent : T.textMuted,
        fontSize: 12, fontWeight: active ? 600 : 500,
        cursor: 'pointer', fontFamily: 'inherit',
        display: 'inline-flex', alignItems: 'center', gap: 5,
        transition: 'all 120ms ease',
      }}
    >
      {Icon && <Icon size={12} strokeWidth={1.9} />}
      {children}
    </button>
  );
}

/* ─── CARD-ROW ───────────────────────────────────────────────────────── */
export function CardRow({ children, active, onClick, hover = true }) {
  const [hov, setHov] = React.useState(false);
  return (
    <div
      onClick={onClick}
      onMouseEnter={() => hover && setHov(true)}
      onMouseLeave={() => hover && setHov(false)}
      style={{
        padding: '12px 14px', borderRadius: 10,
        border: `1px solid ${active ? T.accent : (hov ? T.lineStrong : T.line)}`,
        background: active ? T.accentSoft : T.surface,
        boxShadow: T.shadowCard,
        cursor: onClick ? 'pointer' : 'default',
        transition: 'all 120ms ease',
        display: 'flex', alignItems: 'center', gap: 12,
      }}
    >
      {children}
    </div>
  );
}

/* ─── INFO-BANNER — Retouren-Portal-Variante ─────────────────────────── */
export function InfoBanner({ icon: Icon, children, tone = 'lila' }) {
  // Map Live-Chat-Tone auf Retouren-Portal-Tone
  const mapped = tone === 'lila' ? 'accent' : tone === 'slate' ? 'info' : tone;
  return (
    <_InfoBanner tone={mapped} icon={Icon}>
      {children}
    </_InfoBanner>
  );
}

/* ─── EMPTY-STATE ────────────────────────────────────────────────────── */
export function EmptyState({ icon: Icon, title, description, action }) {
  return <EmptyBox icon={Icon} title={title} description={description} action={action} />;
}

/* ─── SETTINGS-SHELL (No-op — H1 kommt aus LiveChat.jsx) ─────────────── */
export function SettingsShell({ children }) {
  return <>{children}</>;
}

/* ─── ISLAND Wrapper — wenn Tabs weißen Card-Wrapper brauchen ─────────── */
export function Island({ padding = 16, children, style }) {
  return <SettingsIsland padding={padding} style={style}>{children}</SettingsIsland>;
}

/* ─── SUB-HEADER — Mini-Headline innerhalb einer Section ──────────────── */
export function SubHeader({ title, description, icon, action }) {
  return <_SubHeader title={title} description={description} icon={icon} action={action} />;
}

/* ─── DIVIDER ─────────────────────────────────────────────────────────── */
export function Divider({ spacing = 12 }) {
  return <_Divider spacing={spacing} />;
}

/* ─── CHIP (für Tags/Badges) ──────────────────────────────────────────── */
export function Chip({ children, onRemove, icon, mono = false }) {
  return <_Chip onRemove={onRemove} icon={icon} mono={mono}>{children}</_Chip>;
}

/* =====================================================================
   Intercom-Pattern: DrillRow + AccordionSection + AudienceToggle
   Genau die Bausteine, die Intercom's Messenger-Settings überall nutzt.
   ===================================================================== */

/* ─── DrillRow: Klickbare Zeile mit Title + Chevron (drill-in) ────────── */
export function DrillRow({ title, onClick, sub }) {
  const [hov, setHov] = React.useState(false);
  return (
    <button
      onClick={onClick}
      onMouseEnter={() => setHov(true)} onMouseLeave={() => setHov(false)}
      style={{
        display: 'flex', alignItems: 'center', width: '100%',
        padding: '18px 22px',
        background: hov ? '#FAFBFD' : '#FFFFFF',
        border: '1px solid #E5E7EB', borderRadius: 10,
        cursor: 'pointer', fontFamily: 'inherit', textAlign: 'left',
        transition: 'background 120ms ease',
        gap: 10,
      }}
    >
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ fontSize: 14.5, fontWeight: 600, color: '#0F172A' }}>{title}</div>
        {sub && <div style={{ fontSize: 12, color: '#64748B', marginTop: 2 }}>{sub}</div>}
      </div>
      <span style={{
        display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
        width: 24, height: 24,
      }}>
        <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="#94A3B8" strokeWidth="2" strokeLinecap="round">
          <polyline points="9 6 15 12 9 18" />
        </svg>
      </span>
    </button>
  );
}

/* ─── AccordionSection: DrillRow mit aufklappbarem Body ──────────────── */
export function AccordionSection({ title, sub, defaultOpen = true, children }) {
  const [open, setOpen] = React.useState(defaultOpen);
  return (
    <div style={{
      border: '1px solid #E5E7EB', borderRadius: 10,
      background: '#FFFFFF', overflow: 'hidden',
    }}>
      <button
        onClick={() => setOpen(o => !o)}
        style={{
          display: 'flex', alignItems: 'center', width: '100%',
          padding: '14px 18px', background: 'transparent', border: 'none',
          cursor: 'pointer', fontFamily: 'inherit', textAlign: 'left', gap: 10,
        }}
      >
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ fontSize: 14, fontWeight: 600, color: '#0F172A', letterSpacing: '-0.005em' }}>{title}</div>
          {sub && <div style={{ fontSize: 12.5, color: '#64748B', marginTop: 2, lineHeight: 1.45 }}>{sub}</div>}
        </div>
        <svg
          width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="#94A3B8" strokeWidth="2" strokeLinecap="round"
          style={{ transform: open ? 'rotate(90deg)' : 'rotate(0deg)', transition: 'transform 150ms ease' }}
        >
          <polyline points="9 6 15 12 9 18" />
        </svg>
      </button>
      {open && <div style={{ padding: '2px 18px 18px' }}>{children}</div>}
    </div>
  );
}

/* ─── AudienceToggle: Visitors / Users Pill ──────────────────────────── */
export function AudienceToggle({ value, onChange, options }) {
  const opts = options || [
    { key: 'visitors', label: 'Besucher' },
    { key: 'users',    label: 'Eingeloggt' },
  ];
  return (
    <div style={{
      display: 'inline-flex', padding: 3, borderRadius: 999,
      background: '#F1F5F9', border: '1px solid #E5E7EB',
      marginBottom: 16,
    }}>
      {opts.map(o => {
        const act = value === o.key;
        return (
          <button
            key={o.key}
            onClick={() => onChange(o.key)}
            style={{
              padding: '5px 14px', borderRadius: 999,
              border: 'none', cursor: 'pointer', fontFamily: 'inherit',
              background: act ? '#FFFFFF' : 'transparent',
              color: act ? '#0F172A' : '#64748B',
              fontSize: 12, fontWeight: act ? 600 : 500,
              boxShadow: act ? '0 1px 2px rgba(15,23,42,0.08)' : 'none',
              transition: 'all 150ms ease',
            }}
          >
            {o.label}
          </button>
        );
      })}
    </div>
  );
}

/* ─── ToggleRow (Intercom Style — inline text + toggle + "Learn more") ─── */
export function InlineToggleRow({ label, description, learnMore, value, onChange }) {
  return (
    <div style={{
      display: 'flex', alignItems: 'flex-start', gap: 12,
      padding: '10px 0',
      borderBottom: '1px solid #F1F5F9',
    }}>
      <InlineSwitch value={value} onChange={onChange} />
      <div style={{ flex: 1, minWidth: 0, paddingTop: 1 }}>
        <div style={{ fontSize: 13, color: '#0F172A', lineHeight: 1.55, fontWeight: 500 }}>
          {label}
          {learnMore && (
            <> · <a href={learnMore} target="_blank" rel="noopener noreferrer" style={{ color: '#645CFF', textDecoration: 'none', fontWeight: 500 }}>Mehr erfahren</a></>
          )}
        </div>
        {description && (
          <div style={{ fontSize: 12, color: '#64748B', marginTop: 3, lineHeight: 1.5 }}>{description}</div>
        )}
      </div>
    </div>
  );
}

export function InlineSwitch({ value, onChange }) {
  return (
    <button
      onClick={() => onChange(!value)}
      style={{
        width: 36, height: 20, borderRadius: 999, flexShrink: 0,
        background: value ? '#F97316' : '#CBD5E1',
        position: 'relative', border: 'none', cursor: 'pointer',
        transition: 'background 150ms ease',
        marginTop: 1,
      }}
    >
      <span style={{
        position: 'absolute', top: 2, left: value ? 18 : 2,
        width: 16, height: 16, borderRadius: '50%', background: '#FFFFFF',
        transition: 'left 150ms ease',
        boxShadow: '0 1px 2px rgba(15,23,42,0.2)',
      }} />
    </button>
  );
}

/* ─── IntercomHeading: Title + Hint oben in einem Tab ──────────────── */
export function IntercomHeading({ title, hint }) {
  return (
    <div style={{ marginBottom: 14 }}>
      <h2 style={{ fontSize: 17, fontWeight: 600, color: '#0F172A', margin: 0, letterSpacing: '-0.01em' }}>{title}</h2>
      {hint && <p style={{ fontSize: 13, color: '#64748B', marginTop: 4, marginBottom: 0, lineHeight: 1.5 }}>{hint}</p>}
    </div>
  );
}
