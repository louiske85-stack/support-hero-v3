import React from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Save, Loader2, Info, AlertTriangle, Plus, X, ChevronRight } from 'lucide-react';
import { createPageUrl } from '@/utils';

/* ============================================================
   Design tokens — single source for ALL Retouren-Portal settings.
   ============================================================ */

export const T = {
  text:        '#0F172A',
  textBody:    '#1E293B',
  textMuted:   '#64748B',
  textFaint:   '#94A3B8',
  textSoft:    '#CBD5E1',

  // Borders
  line:        'rgba(226,232,240,0.8)',
  lineFaint:   '#F1F5F9',
  lineStrong:  '#E2E8F0',

  // Surfaces
  surface:     '#FFFFFF',
  canvas:      '#FAFBFC',
  soft:        '#F8FAFC',
  softer:      '#F1F5F9',

  // Brand / Accent
  accent:      '#6366F1',
  accentDark:  '#4F46E5',
  accentSoft:  '#EEF2FF',
  accentTint:  'rgba(99,102,241,0.08)',
  accentLine:  'rgba(99,102,241,0.22)',

  // Danger
  danger:      '#DC2626',
  dangerSoft:  '#FEE2E2',

  // Shadows
  shadowCard:  '0 1px 2px rgba(15,23,42,0.04)',
  shadowCardHover: '0 2px 8px rgba(15,23,42,0.06)',
  shadowBar:   '0 -4px 18px -6px rgba(15,23,42,0.1), 0 -1px 4px -1px rgba(15,23,42,0.04)',
};

/* ============================================================
   SettingsPageShell — Shopify-admin-style:
   Header (prominent) + sectioned body + sticky footer save bar.
   ============================================================ */

export default function SettingsPageShell({
  eyebrow = 'Einstellungen',
  title,
  description,
  onBack,
  onSave,
  isSaving = false,
  hasChanges = true,
  rightSlot,
  children,
}) {
  const navigate = useNavigate();
  const handleBack = () =>
    onBack ? onBack() : navigate(createPageUrl('ReturnsSettings'));

  const showFooter = !!onSave && hasChanges;

  return (
    <div style={{
      display: 'flex', flexDirection: 'column',
      gap: 0,
      paddingBottom: showFooter ? 84 : 40,
      minHeight: '100%',
    }}>
      {/* ─── HEADER ────────────────────────────────────────────── */}
      <header style={{
        padding: '4px 0 22px',
        borderBottom: `1px solid ${T.lineFaint}`,
        marginBottom: 28,
      }}>
        {/* Breadcrumb / back */}
        <div style={{
          display: 'flex', alignItems: 'center', gap: 6,
          marginBottom: 12,
        }}>
          <button
            type="button"
            onClick={handleBack}
            aria-label="Zurück"
            style={{
              display: 'inline-flex', alignItems: 'center', gap: 5,
              height: 24, padding: '0 8px 0 4px',
              marginLeft: -6,
              border: 'none', background: 'transparent', cursor: 'pointer',
              borderRadius: 5,
              fontFamily: 'inherit',
              fontSize: 12.5, fontWeight: 500, color: T.textMuted,
              letterSpacing: '-0.005em',
              transition: 'background 100ms ease, color 100ms ease',
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.background = T.softer;
              e.currentTarget.style.color = T.text;
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.background = 'transparent';
              e.currentTarget.style.color = T.textMuted;
            }}
          >
            <ArrowLeft size={13} strokeWidth={2} />
            {eyebrow}
          </button>
        </div>

        {/* Title row */}
        <div style={{
          display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between',
          gap: 24, flexWrap: 'wrap',
        }}>
          <div style={{ minWidth: 0, flex: 1 }}>
            <h1 style={{
              fontSize: 26, fontWeight: 600, color: T.text,
              letterSpacing: '-0.02em', lineHeight: 1.15, margin: 0,
            }}>
              {title}
            </h1>
            {description && (
              <p style={{
                fontSize: 13.5, color: T.textMuted,
                marginTop: 6, marginBottom: 0, lineHeight: 1.55, maxWidth: 680,
              }}>
                {description}
              </p>
            )}
          </div>

          {rightSlot && (
            <div style={{ display: 'inline-flex', alignItems: 'center', gap: 8, flexShrink: 0, marginTop: 2 }}>
              {rightSlot}
            </div>
          )}
        </div>
      </header>

      {/* ─── BODY ──────────────────────────────────────────────── */}
      <div style={{ display: 'flex', flexDirection: 'column' }}>
        {children}
      </div>

      {/* ─── STICKY SAVE BAR ──────────────────────────────────── */}
      {showFooter && (
        <SaveBar
          onSave={onSave}
          isSaving={isSaving}
        />
      )}
    </div>
  );
}

/* ============================================================
   SaveBar — sticky footer Shopify-style
   ============================================================ */

function SaveBar({ onSave, isSaving }) {
  // Use a full-width bar with inner content aligned to page gutter.
  // Measures main-content left offset dynamically via ref so we don't
  // drop behind the sidebar/sub-nav.
  const [offset, setOffset] = React.useState(0);
  React.useEffect(() => {
    const measure = () => {
      // Find the nearest <main> or scrollable parent and use its left edge.
      const main = document.querySelector('main');
      if (main) {
        const rect = main.getBoundingClientRect();
        setOffset(Math.max(0, rect.left));
      }
    };
    measure();
    window.addEventListener('resize', measure);
    return () => window.removeEventListener('resize', measure);
  }, []);

  return (
    <div style={{
      position: 'fixed',
      left: offset, right: 0, bottom: 0,
      padding: '12px 32px',
      background: 'rgba(15,23,42,0.96)',
      backdropFilter: 'blur(12px)',
      WebkitBackdropFilter: 'blur(12px)',
      color: '#FFFFFF',
      boxShadow: T.shadowBar,
      display: 'flex', alignItems: 'center', justifyContent: 'space-between',
      gap: 14,
      zIndex: 40,
      animation: 'sh-slide-up 200ms cubic-bezier(.2,.8,.2,1)',
    }}>
      <style>{`
        @keyframes sh-slide-up {
          from { transform: translateY(100%); opacity: 0; }
          to   { transform: translateY(0);    opacity: 1; }
        }
      `}</style>
      <div style={{ display: 'inline-flex', alignItems: 'center', gap: 10, fontSize: 13 }}>
        <span style={{
          width: 6, height: 6, borderRadius: '50%', background: '#FBBF24',
        }} />
        <span style={{ fontWeight: 500 }}>Ungespeicherte Änderungen</span>
      </div>

      <div style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>
        <button
          type="button"
          onClick={onSave}
          disabled={isSaving}
          style={{
            display: 'inline-flex', alignItems: 'center', gap: 6,
            height: 34, padding: '0 16px',
            fontSize: 13, fontWeight: 500,
            color: '#FFFFFF',
            background: isSaving ? '#4F46E5' : T.accent,
            border: 'none', borderRadius: 7,
            cursor: isSaving ? 'progress' : 'pointer',
            boxShadow: '0 1px 2px rgba(0,0,0,0.1)',
            transition: 'background 120ms ease',
            fontFamily: 'inherit',
          }}
          onMouseEnter={(e) => { if (!isSaving) e.currentTarget.style.background = T.accentDark; }}
          onMouseLeave={(e) => { if (!isSaving) e.currentTarget.style.background = T.accent; }}
        >
          {isSaving ? (
            <>
              <Loader2 size={14} strokeWidth={2} className="animate-spin" />
              Speichert …
            </>
          ) : (
            <>
              <Save size={14} strokeWidth={2} />
              Änderungen speichern
            </>
          )}
        </button>
      </div>
    </div>
  );
}

/* ============================================================
   SaveButton — inline variant (legacy, still used by some pages)
   ============================================================ */

export function SaveButton({ onSave, isSaving = false, hasChanges = true, label = 'Speichern' }) {
  const disabled = isSaving || !hasChanges;
  return (
    <button
      type="button"
      onClick={onSave}
      disabled={disabled}
      style={{
        display: 'inline-flex', alignItems: 'center', gap: 6,
        height: 32, padding: '0 12px',
        fontSize: 12, fontWeight: 500,
        color: disabled ? T.textFaint : '#FFFFFF',
        background: disabled ? T.softer : T.accent,
        border: 'none', borderRadius: 6,
        cursor: disabled ? 'not-allowed' : 'pointer',
        boxShadow: disabled ? 'none' : '0 1px 2px rgba(99,102,241,0.25)',
        transition: 'background 120ms ease, color 120ms ease',
        flexShrink: 0,
        fontFamily: 'inherit',
      }}
      onMouseEnter={(e) => { if (!disabled) e.currentTarget.style.background = T.accentDark; }}
      onMouseLeave={(e) => { if (!disabled) e.currentTarget.style.background = T.accent; }}
    >
      {isSaving ? (
        <>
          <Loader2 size={14} strokeWidth={1.8} className="animate-spin" />
          Speichert …
        </>
      ) : (
        <>
          <Save size={14} strokeWidth={1.8} />
          {label}
        </>
      )}
    </button>
  );
}

/* ============================================================
   SettingsSection — Shopify-admin 2-column pattern:
   LEFT (280px): Section title + description + optional action
   RIGHT (flex): Content (cards, toggles, forms)

   Between sections: thin divider with generous vertical spacing.
   Narrow viewport falls back to single column stacking.

   Props:
     title, description, action  → left column
     compact (bool)              → use single-column layout (for split-pane)
     children                    → right column content
   ============================================================ */

export function SettingsSection({ icon: Icon, title, description, action, children, compact = false }) {
  if (compact) {
    return (
      <section style={{ marginBottom: 22 }}>
        {(title || action) && (
          <div style={{
            display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between',
            gap: 12, marginBottom: 10, paddingLeft: 2,
          }}>
            <div style={{ display: 'flex', alignItems: 'flex-start', gap: 10, minWidth: 0 }}>
              {Icon && (
                <div style={{
                  width: 30, height: 30, borderRadius: 7,
                  background: T.soft, border: `1px solid ${T.lineFaint}`,
                  display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
                  flexShrink: 0, marginTop: 2,
                }}>
                  <Icon size={14} color={T.textMuted} strokeWidth={1.8} />
                </div>
              )}
              <div style={{ minWidth: 0 }}>
                {title && (
                  <div style={{
                    fontSize: 14, fontWeight: 600, color: T.text,
                    letterSpacing: '-0.005em', lineHeight: 1.25,
                  }}>{title}</div>
                )}
                {description && (
                  <div style={{
                    fontSize: 12.5, color: T.textMuted,
                    marginTop: 2, lineHeight: 1.5,
                  }}>{description}</div>
                )}
              </div>
            </div>
            {action && <div style={{ flexShrink: 0 }}>{action}</div>}
          </div>
        )}
        {children}
      </section>
    );
  }

  // Full two-column layout (professional settings pattern)
  return (
    <section style={{
      display: 'grid',
      gridTemplateColumns: 'minmax(0, 260px) minmax(0, 1fr)',
      gap: 48,
      padding: '28px 0',
      borderBottom: `1px solid ${T.lineFaint}`,
      alignItems: 'start',
    }}>
      {/* Left — title + description */}
      <div style={{ position: 'sticky', top: 20 }}>
        {Icon && (
          <div style={{
            width: 32, height: 32, borderRadius: 8,
            background: T.accentSoft,
            border: `1px solid ${T.accentLine}`,
            display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
            marginBottom: 10,
          }}>
            <Icon size={15} color={T.accent} strokeWidth={2} />
          </div>
        )}
        <h2 style={{
          fontSize: 15, fontWeight: 600, color: T.text,
          letterSpacing: '-0.01em', lineHeight: 1.3,
          margin: 0,
        }}>
          {title}
        </h2>
        {description && (
          <p style={{
            fontSize: 13, color: T.textMuted,
            marginTop: 6, marginBottom: 0, lineHeight: 1.55,
          }}>
            {description}
          </p>
        )}
        {action && (
          <div style={{ marginTop: 12 }}>{action}</div>
        )}
      </div>

      {/* Right — content */}
      <div style={{
        minWidth: 0,
        display: 'flex', flexDirection: 'column', gap: 14,
      }}>
        {children}
      </div>
    </section>
  );
}

/* ============================================================
   SettingsIsland — white card wrapper
   ============================================================ */

export function SettingsIsland({ padding = 18, children, style }) {
  return (
    <div
      style={{
        background: T.surface,
        border: `1px solid ${T.line}`,
        borderRadius: 10,
        padding,
        boxShadow: T.shadowCard,
        ...style,
      }}
    >
      {children}
    </div>
  );
}

/* ============================================================
   SubHeader — mini heading inside a card
   ============================================================ */

export function SubHeader({ icon: Icon, title, description, action, logo = null }) {
  return (
    <div style={{
      display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between',
      gap: 10, marginBottom: 12,
    }}>
      <div style={{ display: 'flex', alignItems: 'flex-start', gap: 8, minWidth: 0 }}>
        {Icon && (
          <Icon size={14} color={T.textMuted} strokeWidth={1.8} style={{ marginTop: 2, flexShrink: 0 }} />
        )}
        <div style={{ minWidth: 0 }}>
          <div style={{
            display: 'inline-flex', alignItems: 'center', gap: 7,
            fontSize: 13, fontWeight: 600, color: T.text,
            letterSpacing: '-0.005em', lineHeight: 1.3,
          }}>
            {title}
            {logo}
          </div>
          {description && (
            <div style={{
              fontSize: 12, color: T.textMuted,
              marginTop: 3, lineHeight: 1.5,
            }}>{description}</div>
          )}
        </div>
      </div>
      {action && <div style={{ flexShrink: 0 }}>{action}</div>}
    </div>
  );
}

/* ============================================================
   IconTile — neutral icon container
   ============================================================ */

export function IconTile({ icon: Icon, size = 32 }) {
  return (
    <div style={{
      width: size, height: size, borderRadius: 8,
      background: T.soft, border: `1px solid ${T.lineFaint}`,
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      flexShrink: 0,
    }}>
      <Icon size={size < 32 ? 13 : 15} color={T.textMuted} strokeWidth={1.8} />
    </div>
  );
}

/* ============================================================
   Toggle
   ============================================================ */

export function Toggle({ checked, onChange, disabled = false, size = 'md' }) {
  const w = size === 'sm' ? 30 : 36;
  const h = size === 'sm' ? 17 : 20;
  const k = size === 'sm' ? 13 : 16;
  const pad = (h - k) / 2;
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      disabled={disabled}
      onClick={() => onChange?.(!checked)}
      style={{
        width: w, height: h, borderRadius: h / 2,
        border: 'none', padding: 0,
        background: disabled ? T.softer : checked ? T.accent : '#CBD5E1',
        position: 'relative',
        cursor: disabled ? 'default' : 'pointer',
        transition: 'background 150ms ease',
        flexShrink: 0,
        opacity: disabled ? 0.5 : 1,
      }}
    >
      <span style={{
        position: 'absolute',
        top: pad, left: checked ? w - k - pad : pad,
        width: k, height: k, borderRadius: '50%',
        background: '#FFFFFF',
        boxShadow: '0 1px 2px rgba(15,23,42,0.15)',
        transition: 'left 150ms ease',
      }} />
    </button>
  );
}

export function ToggleRow({ title, description, checked, onChange, disabled = false, children, size = 'md' }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column' }}>
      <div style={{ display: 'flex', alignItems: 'flex-start', gap: 16 }}>
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ fontSize: 13, fontWeight: 500, color: T.text, lineHeight: 1.4 }}>{title}</div>
          {description && (
            <div style={{ fontSize: 12.5, color: T.textMuted, marginTop: 2, lineHeight: 1.5 }}>{description}</div>
          )}
        </div>
        <Toggle checked={checked} onChange={onChange} disabled={disabled} size={size} />
      </div>
      {checked && children && (
        <div style={{ marginTop: 12 }}>{children}</div>
      )}
    </div>
  );
}

export function ToggleCard({ title, description, checked, onChange, icon: Icon, disabled = false }) {
  const [hov, setHov] = React.useState(false);
  return (
    <div
      onMouseEnter={() => setHov(true)}
      onMouseLeave={() => setHov(false)}
      style={{
        display: 'flex', alignItems: 'flex-start', gap: 12,
        padding: '13px 14px', borderRadius: 10,
        background: T.surface,
        border: `1px solid ${hov ? T.lineStrong : T.line}`,
        boxShadow: T.shadowCard,
        transition: 'border-color 120ms ease, box-shadow 120ms ease',
      }}
    >
      {Icon && <IconTile icon={Icon} size={30} />}
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ fontSize: 13, fontWeight: 600, color: T.text, lineHeight: 1.35, letterSpacing: '-0.005em' }}>{title}</div>
        {description && <div style={{ fontSize: 12, color: T.textMuted, marginTop: 3, lineHeight: 1.5 }}>{description}</div>}
      </div>
      <Toggle checked={checked} onChange={onChange} disabled={disabled} />
    </div>
  );
}

export function Divider({ spacing = 12 }) {
  return <div style={{ height: 1, background: T.lineFaint, margin: `${spacing}px 0` }} />;
}

/* ============================================================
   Form primitives
   ============================================================ */

export function FieldLabel({ children, hint }) {
  return (
    <label style={{
      display: 'block',
      fontSize: 11, fontWeight: 500, color: T.textMuted,
      letterSpacing: '-0.005em', marginBottom: 6,
    }}>
      {children}
      {hint && <span style={{ color: T.textFaint, marginLeft: 6, fontWeight: 400 }}>{hint}</span>}
    </label>
  );
}

export function TextInput({ value, onChange, placeholder, type = 'text', ...rest }) {
  return (
    <input
      type={type}
      value={value ?? ''}
      onChange={(e) => onChange?.(e.target.value)}
      placeholder={placeholder}
      style={{
        width: '100%', height: 34, padding: '0 11px',
        fontSize: 13, color: T.text,
        background: '#FFFFFF',
        border: `1px solid ${T.lineStrong}`,
        borderRadius: 7, outline: 'none',
        transition: 'border-color 100ms ease, box-shadow 100ms ease',
      }}
      onFocus={(e) => {
        e.currentTarget.style.borderColor = '#94A3B8';
        e.currentTarget.style.boxShadow = `0 0 0 3px ${T.softer}`;
      }}
      onBlur={(e) => {
        e.currentTarget.style.borderColor = T.lineStrong;
        e.currentTarget.style.boxShadow = 'none';
      }}
      {...rest}
    />
  );
}

export function TextArea({ value, onChange, placeholder, rows = 3, ...rest }) {
  return (
    <textarea
      value={value ?? ''}
      onChange={(e) => onChange?.(e.target.value)}
      placeholder={placeholder}
      rows={rows}
      style={{
        width: '100%', padding: '9px 11px',
        fontSize: 13, color: T.text,
        background: '#FFFFFF',
        border: `1px solid ${T.lineStrong}`,
        borderRadius: 7, outline: 'none',
        resize: 'vertical', fontFamily: 'inherit', lineHeight: 1.55,
        transition: 'border-color 100ms ease, box-shadow 100ms ease',
      }}
      onFocus={(e) => {
        e.currentTarget.style.borderColor = '#94A3B8';
        e.currentTarget.style.boxShadow = `0 0 0 3px ${T.softer}`;
      }}
      onBlur={(e) => {
        e.currentTarget.style.borderColor = T.lineStrong;
        e.currentTarget.style.boxShadow = 'none';
      }}
      {...rest}
    />
  );
}

/* ============================================================
   StatusPill
   ============================================================ */

const PILL_STYLES = {
  active:  { bg: '#ECFDF5', text: '#047857', border: '#A7F3D0', dot: '#10B981' },
  draft:   { bg: '#FEF3C7', text: '#92400E', border: '#FDE68A', dot: '#D97706' },
  neutral: { bg: T.softer,  text: '#475569', border: T.lineStrong, dot: T.textFaint },
  accent:  { bg: T.accentSoft, text: '#4338CA', border: 'rgba(99,102,241,0.2)', dot: T.accent },
  warn:    { bg: '#FFF7ED', text: '#9A3412', border: '#FED7AA', dot: '#EA580C' },
};

export function StatusPill({ children, tone = 'neutral', showDot = true }) {
  const s = PILL_STYLES[tone] || PILL_STYLES.neutral;
  return (
    <span style={{
      display: 'inline-flex', alignItems: 'center', gap: 5,
      fontSize: 10.5, fontWeight: 600,
      color: s.text, background: s.bg,
      border: `1px solid ${s.border}`,
      padding: '3px 8px', borderRadius: 4,
      letterSpacing: '0.04em', textTransform: 'uppercase',
    }}>
      {showDot && (
        <span style={{ width: 5, height: 5, borderRadius: '50%', background: s.dot, flexShrink: 0 }} />
      )}
      {children}
    </span>
  );
}

/* ============================================================
   TabSegment
   ============================================================ */

export function TabSegment({ value, onChange, options, size = 'md' }) {
  const h = size === 'sm' ? 24 : 28;
  const pad = size === 'sm' ? 9 : 11;
  return (
    <div style={{
      display: 'inline-flex', alignItems: 'center', gap: 2,
      padding: 2,
      background: T.soft,
      border: `1px solid ${T.line}`,
      borderRadius: 7,
      flexShrink: 0,
    }}>
      {options.map((opt) => {
        const active = value === opt.value;
        const Icon = opt.icon;
        return (
          <button
            key={opt.value}
            type="button"
            onClick={() => onChange?.(opt.value)}
            title={opt.label}
            style={{
              display: 'inline-flex', alignItems: 'center', gap: 5,
              height: h, padding: `0 ${pad}px`,
              background: active ? '#FFFFFF' : 'transparent',
              color: active ? T.text : T.textMuted,
              border: 'none', borderRadius: 5,
              fontSize: size === 'sm' ? 11 : 11.5,
              fontWeight: active ? 600 : 500,
              cursor: 'pointer', fontFamily: 'inherit',
              boxShadow: active ? '0 1px 2px rgba(15,23,42,0.05)' : 'none',
              transition: 'background 100ms ease, color 100ms ease',
            }}
          >
            {Icon && <Icon size={11} strokeWidth={2} />}
            {opt.label}
          </button>
        );
      })}
    </div>
  );
}

export function LanguageTabs({ value, onChange, languages }) {
  return (
    <TabSegment
      value={value}
      onChange={onChange}
      options={languages.map(l => ({
        value: l.code,
        label: l.flag ? `${l.flag} ${l.label}` : l.label,
      }))}
    />
  );
}

/* ============================================================
   Buttons
   ============================================================ */

export function GhostButton({ icon: Icon, children, onClick, disabled = false, size = 'md', danger = false, type = 'button' }) {
  const h = size === 'sm' ? 28 : 32;
  const fs = size === 'sm' ? 11.5 : 12;
  const px = size === 'sm' ? 10 : 12;
  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled}
      style={{
        display: 'inline-flex', alignItems: 'center', gap: 6,
        height: h, padding: `0 ${px}px`,
        fontSize: fs, fontWeight: 500,
        color: disabled ? T.textFaint : (danger ? T.danger : T.textBody),
        background: T.surface,
        border: `1px solid ${T.lineStrong}`,
        borderRadius: 6,
        cursor: disabled ? 'not-allowed' : 'pointer',
        fontFamily: 'inherit',
        transition: 'background 100ms ease, border-color 100ms ease, color 100ms ease',
      }}
      onMouseEnter={(e) => {
        if (disabled) return;
        e.currentTarget.style.background = T.soft;
        e.currentTarget.style.borderColor = '#CBD5E1';
      }}
      onMouseLeave={(e) => {
        if (disabled) return;
        e.currentTarget.style.background = T.surface;
        e.currentTarget.style.borderColor = T.lineStrong;
      }}
    >
      {Icon && <Icon size={size === 'sm' ? 12 : 13} strokeWidth={1.8} />}
      {children}
    </button>
  );
}

export function PrimaryButton({ icon: Icon, children, onClick, disabled = false, size = 'md', type = 'button' }) {
  const h = size === 'sm' ? 28 : 32;
  const fs = size === 'sm' ? 11.5 : 12;
  const px = size === 'sm' ? 10 : 12;
  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled}
      style={{
        display: 'inline-flex', alignItems: 'center', gap: 6,
        height: h, padding: `0 ${px}px`,
        fontSize: fs, fontWeight: 500,
        color: disabled ? T.textFaint : '#FFFFFF',
        background: disabled ? T.softer : T.accent,
        border: 'none', borderRadius: 6,
        cursor: disabled ? 'not-allowed' : 'pointer',
        boxShadow: disabled ? 'none' : '0 1px 2px rgba(99,102,241,0.22)',
        fontFamily: 'inherit',
        transition: 'background 120ms ease',
      }}
      onMouseEnter={(e) => { if (!disabled) e.currentTarget.style.background = T.accentDark; }}
      onMouseLeave={(e) => { if (!disabled) e.currentTarget.style.background = T.accent; }}
    >
      {Icon && <Icon size={size === 'sm' ? 12 : 13} strokeWidth={1.8} />}
      {children}
    </button>
  );
}

export function IconButton({ icon: Icon, onClick, title, size = 24, danger = false, disabled = false }) {
  return (
    <button
      type="button"
      onClick={onClick}
      title={title}
      disabled={disabled}
      style={{
        width: size, height: size, borderRadius: 5,
        display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
        border: 'none', background: 'transparent',
        color: disabled ? T.textSoft : (danger ? T.danger : T.textMuted),
        cursor: disabled ? 'not-allowed' : 'pointer',
        transition: 'background 100ms ease',
        flexShrink: 0,
      }}
      onMouseEnter={(e) => {
        if (disabled) return;
        e.currentTarget.style.background = danger ? T.dangerSoft : T.softer;
      }}
      onMouseLeave={(e) => {
        if (disabled) return;
        e.currentTarget.style.background = 'transparent';
      }}
    >
      <Icon size={size < 28 ? 12 : 14} strokeWidth={1.8} />
    </button>
  );
}

/* ============================================================
   InfoBanner
   ============================================================ */

const BANNER_STYLES = {
  info:   { bg: T.soft,        border: T.line,        text: T.textBody, iconColor: T.textMuted },
  accent: { bg: T.accentSoft,  border: T.accentLine,  text: '#4338CA',  iconColor: T.accent },
  warn:   { bg: '#FFF7ED',     border: '#FED7AA',     text: '#9A3412',  iconColor: '#EA580C' },
};

export function InfoBanner({ children, tone = 'info', icon: Icon }) {
  const s = BANNER_STYLES[tone] || BANNER_STYLES.info;
  const IconCmp = Icon || (tone === 'warn' ? AlertTriangle : Info);
  return (
    <div style={{
      display: 'flex', alignItems: 'flex-start', gap: 10,
      padding: '10px 12px', borderRadius: 7,
      background: s.bg,
      border: `1px solid ${s.border}`,
      fontSize: 12.5, lineHeight: 1.5, color: s.text,
    }}>
      <IconCmp size={14} color={s.iconColor} strokeWidth={1.8} style={{ marginTop: 1, flexShrink: 0 }} />
      <div style={{ flex: 1, minWidth: 0 }}>{children}</div>
    </div>
  );
}

export function EmptyBox({ icon: Icon, title, description, action }) {
  return (
    <div style={{
      padding: '28px 20px',
      display: 'flex', flexDirection: 'column', alignItems: 'center',
      textAlign: 'center', gap: 4,
      border: `1px dashed ${T.lineStrong}`,
      borderRadius: 8,
      background: T.soft,
    }}>
      {Icon && (
        <div style={{
          width: 36, height: 36, borderRadius: 10,
          background: T.surface, border: `1px solid ${T.line}`,
          display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
          color: T.textMuted, marginBottom: 6,
        }}>
          <Icon size={16} strokeWidth={1.8} />
        </div>
      )}
      {title && <div style={{ fontSize: 13, fontWeight: 600, color: T.text }}>{title}</div>}
      {description && (
        <div style={{ fontSize: 12, color: T.textMuted, lineHeight: 1.5, maxWidth: 340 }}>{description}</div>
      )}
      {action && <div style={{ marginTop: 10 }}>{action}</div>}
    </div>
  );
}

/* ============================================================
   SplitPane — settings + preview
   ============================================================ */

export function SplitPane({ left, right, rightMinWidth = 360, rightMaxWidth = 460, sticky = true }) {
  return (
    <div style={{
      display: 'grid',
      gridTemplateColumns: `minmax(0, 1fr) minmax(${rightMinWidth}px, ${rightMaxWidth}px)`,
      gap: 20,
      alignItems: 'start',
    }}>
      <div style={{ minWidth: 0, display: 'flex', flexDirection: 'column', gap: 22 }}>
        {left}
      </div>
      <aside style={{
        position: sticky ? 'sticky' : 'static',
        top: 20, alignSelf: 'start',
      }}>
        {right}
      </aside>
    </div>
  );
}

export function PreviewFrame({ title, children, actions }) {
  return (
    <div style={{
      background: T.surface,
      border: `1px solid ${T.line}`,
      borderRadius: 10,
      boxShadow: T.shadowCard,
      overflow: 'hidden',
      display: 'flex', flexDirection: 'column',
    }}>
      {(title || actions) && (
        <div style={{
          display: 'flex', alignItems: 'center', justifyContent: 'space-between',
          padding: '10px 14px',
          borderBottom: `1px solid ${T.lineFaint}`,
          gap: 10,
        }}>
          {title && (
            <div style={{
              fontSize: 11.5, fontWeight: 600, color: T.textMuted,
              letterSpacing: '0.06em', textTransform: 'uppercase',
            }}>{title}</div>
          )}
          {actions && <div style={{ display: 'inline-flex', gap: 6 }}>{actions}</div>}
        </div>
      )}
      <div>{children}</div>
    </div>
  );
}

export function Accordion({ title, description, icon: Icon, right, open, onToggle, children }) {
  return (
    <div style={{
      background: T.surface,
      border: `1px solid ${T.line}`,
      borderRadius: 10,
      boxShadow: T.shadowCard,
      overflow: 'hidden',
    }}>
      <button
        type="button"
        onClick={onToggle}
        style={{
          width: '100%',
          display: 'flex', alignItems: 'center', gap: 10,
          padding: '12px 14px',
          background: 'transparent', border: 'none', cursor: 'pointer',
          textAlign: 'left', fontFamily: 'inherit',
        }}
      >
        <ChevronRight
          size={14} color={T.textMuted} strokeWidth={1.8}
          style={{
            transform: open ? 'rotate(90deg)' : 'none',
            transition: 'transform 180ms ease',
            flexShrink: 0,
          }}
        />
        {Icon && <Icon size={14} color={T.textMuted} strokeWidth={1.8} style={{ flexShrink: 0 }} />}
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ fontSize: 13, fontWeight: 600, color: T.text, letterSpacing: '-0.005em' }}>{title}</div>
          {description && (
            <div style={{ fontSize: 12, color: T.textMuted, marginTop: 2, lineHeight: 1.45 }}>{description}</div>
          )}
        </div>
        {right && <div style={{ flexShrink: 0 }}>{right}</div>}
      </button>
      {open && (
        <div style={{ padding: '4px 14px 14px', borderTop: `1px solid ${T.lineFaint}` }}>
          {children}
        </div>
      )}
    </div>
  );
}

export function Chip({ children, onRemove, icon: Icon, mono = false }) {
  return (
    <span style={{
      display: 'inline-flex', alignItems: 'center', gap: 5,
      padding: onRemove ? '3px 4px 3px 7px' : '3px 8px',
      background: T.soft,
      border: `1px solid ${T.line}`,
      borderRadius: 6,
      fontSize: 12, color: T.textBody,
      fontFamily: mono ? 'ui-monospace, SFMono-Regular, Menlo, monospace' : 'inherit',
    }}>
      {Icon && <Icon size={11} strokeWidth={2} color={T.textMuted} />}
      {children}
      {onRemove && (
        <button
          type="button"
          onClick={onRemove}
          title="Entfernen"
          style={{
            width: 16, height: 16,
            display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
            background: 'transparent', border: 'none', padding: 0,
            color: T.textFaint, cursor: 'pointer', marginLeft: 2,
          }}
          onMouseEnter={(e) => (e.currentTarget.style.color = T.danger)}
          onMouseLeave={(e) => (e.currentTarget.style.color = T.textFaint)}
        >
          <X size={11} strokeWidth={2.4} />
        </button>
      )}
    </span>
  );
}

export function AddBar({ types = [], addType, setAddType, addValue, setAddValue, onAdd, placeholder, disabled = false }) {
  const current = types.find((t) => t.key === addType) || types[0];
  const canSubmit = !disabled && String(addValue || '').trim().length > 0;

  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
      {types.length > 1 && (
        <TabSegment
          value={addType}
          onChange={setAddType}
          options={types.map(t => ({ value: t.key, label: t.label, icon: t.icon }))}
          size="sm"
        />
      )}
      <input
        type="text"
        value={addValue || ''}
        onChange={(e) => setAddValue(e.target.value)}
        onKeyDown={(e) => { if (e.key === 'Enter' && canSubmit) { e.preventDefault(); onAdd(); } }}
        placeholder={placeholder || current?.placeholder || 'Wert …'}
        disabled={disabled}
        style={{
          flex: 1, minWidth: 140,
          height: 28, padding: '0 10px',
          background: '#FFFFFF',
          border: `1px solid ${T.lineStrong}`,
          borderRadius: 6,
          fontSize: 12.5,
          fontFamily: current?.monospace
            ? 'ui-monospace, SFMono-Regular, Menlo, monospace' : 'inherit',
          color: T.text, outline: 'none',
        }}
      />
      <PrimaryButton icon={Plus} onClick={onAdd} disabled={!canSubmit} size="sm">
        Hinzufügen
      </PrimaryButton>
    </div>
  );
}
