import React, { useState } from 'react';
import {
  ChevronDown,
  Sparkles,
  Check,
  X,
  Plus,
  Trash2,
} from 'lucide-react';
import FlagIcon, { LANGUAGES as SHARED_LANGUAGES } from '@/components/returns-settings/FlagIcon';
import { T } from '@/components/returns-settings/SettingsPageShell';

/* ============================================================
   Sprach-Liste (lowercase codes) für alle Settings-Seiten.
   ============================================================ */
export const PORTAL_LANGUAGES = SHARED_LANGUAGES.map((l) => ({
  code: l.code.toLowerCase(),
  ccode: l.code,
  label: l.label,
}));

/* ============================================================
   FlagLanguageTabs — identisches Aussehen wie in Kundenangaben.
   ============================================================ */
export function FlagLanguageTabs({ value, onChange, translations = {}, size = 'md' }) {
  const h = size === 'sm' ? 24 : 26;
  return (
    <div style={{
      display: 'inline-flex',
      padding: 2,
      background: T.soft,
      border: `1px solid ${T.line}`,
      borderRadius: 8,
      gap: 1,
      flexWrap: 'nowrap',
      flexShrink: 0,
    }}>
      {PORTAL_LANGUAGES.map((lang) => {
        const active = value === lang.code;
        const hasContent = !!translations?.[lang.code];
        return (
          <button
            key={lang.code}
            type="button"
            onClick={() => onChange(lang.code)}
            title={lang.label}
            style={{
              position: 'relative',
              display: 'inline-flex', alignItems: 'center', gap: 7,
              height: h, padding: '0 10px',
              fontSize: 11.5, fontWeight: active ? 600 : 500,
              lineHeight: 1,
              color: active ? T.text : T.textMuted,
              background: active ? '#FFFFFF' : 'transparent',
              border: 'none', borderRadius: 6,
              cursor: 'pointer',
              boxShadow: active ? '0 1px 2px rgba(15,23,42,0.06)' : 'none',
              fontFamily: 'inherit',
            }}
          >
            <span style={{
              display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
              width: 14, height: 14, flexShrink: 0,
            }}>
              <FlagIcon code={lang.ccode} size={14} />
            </span>
            <span style={{ lineHeight: 1 }}>
              {lang.code.toUpperCase()}
            </span>
            {hasContent && !active && (
              <span style={{
                position: 'absolute',
                top: 5, right: 6,
                width: 5, height: 5, borderRadius: '50%',
                background: T.accent,
              }} />
            )}
          </button>
        );
      })}
    </div>
  );
}

/* ============================================================
   ToggleCheck — Toggle mit ✓-Icon im Thumb (wie Restrictions)
   ============================================================ */
export function ToggleCheck({ checked, onChange, disabled = false }) {
  const w = 36, h = 20, k = 16;
  const pad = (h - k) / 2;
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      disabled={disabled}
      onClick={() => onChange?.(!checked)}
      style={{
        width: w, height: h,
        borderRadius: h / 2,
        border: 'none',
        padding: 0,
        background: disabled ? T.softer : checked ? T.accent : '#CBD5E1',
        position: 'relative',
        cursor: disabled ? 'default' : 'pointer',
        transition: 'background 150ms ease',
        flexShrink: 0,
        opacity: disabled ? 0.5 : 1,
      }}
    >
      <span
        style={{
          position: 'absolute',
          top: pad,
          left: checked ? w - k - pad : pad,
          width: k, height: k,
          borderRadius: '50%',
          background: '#FFFFFF',
          boxShadow: '0 1px 2px rgba(15,23,42,0.15)',
          transition: 'left 150ms ease',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
        }}
      >
        {checked && <Check size={10} color={T.accent} strokeWidth={3.2} />}
      </span>
    </button>
  );
}

/* ============================================================
   RulePill — Row mit Toggle LINKS direkt am Label.
   ============================================================ */
export function RulePill({ title, description, checked, onChange, children }) {
  return (
    <div style={{
      display: 'flex', alignItems: 'flex-start', gap: 12,
      padding: '12px 14px',
      background: checked ? 'rgba(99,102,241,0.035)' : T.soft,
      border: `1px solid ${checked ? 'rgba(99,102,241,0.25)' : T.lineFaint}`,
      borderRadius: 9,
      transition: 'background 120ms ease, border-color 120ms ease',
    }}>
      <div style={{ marginTop: 1 }}>
        <ToggleCheck checked={checked} onChange={onChange} />
      </div>
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{
          fontSize: 13, fontWeight: 500,
          color: T.text, lineHeight: 1.35,
        }}>
          {title}
        </div>
        {description && (
          <div style={{
            fontSize: 11.5, color: T.textMuted,
            marginTop: 2, lineHeight: 1.45,
          }}>
            {description}
          </div>
        )}
        {checked && children && (
          <div style={{ marginTop: 10 }}>{children}</div>
        )}
      </div>
    </div>
  );
}

/* ============================================================
   Collapsible — Accordion-Sektion mit Header + Body.
   ============================================================ */
export function Collapsible({ title, hint, action, open, onToggle, children, padding = 16 }) {
  return (
    <div style={{
      background: '#FFFFFF',
      border: `1px solid ${T.line}`,
      borderRadius: 10,
      boxShadow: '0 1px 2px rgba(15,23,42,0.02)',
      overflow: 'hidden',
    }}>
      <button
        type="button"
        onClick={onToggle}
        style={{
          width: '100%',
          display: 'flex', alignItems: 'center', gap: 10,
          padding: '12px 16px',
          background: 'transparent', border: 'none',
          cursor: 'pointer',
          textAlign: 'left',
          fontFamily: 'inherit',
        }}
      >
        <ChevronDown
          size={14}
          color={T.textMuted}
          strokeWidth={2}
          style={{
            transform: open ? 'rotate(0deg)' : 'rotate(-90deg)',
            transition: 'transform 160ms ease',
            flexShrink: 0,
          }}
        />
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{
            display: 'inline-flex', alignItems: 'center', gap: 8,
            fontSize: 13, fontWeight: 600, color: T.text,
            letterSpacing: '-0.005em',
          }}>
            {title}
          </div>
          {hint && (
            <div style={{
              fontSize: 11.5, color: T.textMuted,
              marginTop: 2, lineHeight: 1.4,
            }}>
              {hint}
            </div>
          )}
        </div>
        {action && (
          <div onClick={(e) => e.stopPropagation()} style={{ flexShrink: 0 }}>
            {action}
          </div>
        )}
      </button>
      <div style={{
        display: 'grid',
        gridTemplateRows: open ? '1fr' : '0fr',
        transition: 'grid-template-rows 200ms ease',
      }}>
        <div style={{
          overflow: 'hidden',
          minHeight: 0,
        }}>
          <div style={{
            padding: open ? `0 ${padding}px ${padding}px` : '0',
            borderTop: open ? `1px solid ${T.lineFaint}` : 'none',
            paddingTop: open ? padding : 0,
          }}>
            {children}
          </div>
        </div>
      </div>
    </div>
  );
}

/* ============================================================
   AutoTranslateButton — nutzt Base44 InvokeLLM mit Fallback.
   ============================================================ */
export function AutoTranslateButton({ isTranslating, disabled, onClick, label = 'Alle Sprachen übersetzen' }) {
  const [hov, setHov] = useState(false);
  const interactive = !disabled && !isTranslating;
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled || isTranslating}
      onMouseEnter={() => setHov(true)}
      onMouseLeave={() => setHov(false)}
      title={disabled ? 'Bitte zuerst den deutschen Text eingeben' : label}
      style={{
        display: 'inline-flex', alignItems: 'center', gap: 7,
        height: 30, padding: '0 12px',
        fontSize: 12, fontWeight: 500, lineHeight: 1,
        whiteSpace: 'nowrap',
        flexShrink: 0,
        color: !interactive
          ? T.textFaint
          : hov ? T.text : T.textMuted,
        background: !interactive ? T.soft : hov ? '#FFFFFF' : T.soft,
        border: `1px solid ${T.line}`,
        borderRadius: 8,
        cursor: disabled ? 'not-allowed' : isTranslating ? 'progress' : 'pointer',
        opacity: disabled ? 0.6 : 1,
        fontFamily: 'inherit',
      }}
    >
      <style>{`
        @keyframes sh-spin { to { transform: rotate(360deg); } }
        .sh-spinner { animation: sh-spin 700ms linear infinite; transform-origin: center; }
      `}</style>
      {isTranslating ? (
        <svg className="sh-spinner" width="13" height="13" viewBox="0 0 24 24" aria-hidden="true">
          <circle cx="12" cy="12" r="9" stroke="currentColor" strokeWidth="2.5"
            strokeLinecap="round" fill="none" strokeDasharray="14 42" />
        </svg>
      ) : (
        <Sparkles size={13} strokeWidth={1.8} />
      )}
      {isTranslating ? 'Übersetze …' : label}
    </button>
  );
}

/* ============================================================
   Chip — kleines Pill mit Icon + Text + Delete.
   ============================================================ */
export function Chip({ icon: Icon, children, onRemove, color = 'neutral', title }) {
  const palette = {
    neutral: { bg: T.soft,         border: T.line, text: T.textBody, icon: T.textMuted },
    accent:  { bg: '#EEF2FF',      border: 'rgba(99,102,241,0.22)', text: '#4338CA', icon: '#6366F1' },
    green:   { bg: '#DCFCE7',      border: 'rgba(5,150,105,0.22)',  text: '#065F46', icon: '#047857' },
    amber:   { bg: '#FEF3C7',      border: 'rgba(180,83,9,0.22)',   text: '#92400E', icon: '#B45309' },
  };
  const p = palette[color] || palette.neutral;
  return (
    <span
      title={title}
      style={{
        display: 'inline-flex', alignItems: 'center', gap: 5,
        padding: '3px 4px 3px 7px',
        background: p.bg,
        border: `1px solid ${p.border}`,
        borderRadius: 6,
        fontSize: 12,
        color: p.text,
      }}
    >
      {Icon && <Icon size={11} strokeWidth={2} color={p.icon} />}
      <span>{children}</span>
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
          onMouseEnter={(e) => (e.currentTarget.style.color = '#DC2626')}
          onMouseLeave={(e) => (e.currentTarget.style.color = T.textFaint)}
        >
          <X size={11} strokeWidth={2.4} />
        </button>
      )}
    </span>
  );
}

/* ============================================================
   Badge — nicht-klickbarer Mini-Indikator (statt StatusPill
   Variante für kürzere Status wie „Aktiv", „3 Gründe").
   ============================================================ */
export function Badge({ children, tone = 'neutral' }) {
  const palette = {
    neutral: { bg: T.soft,    border: T.lineFaint, text: T.textMuted },
    green:   { bg: '#ECFDF5', border: 'rgba(5,150,105,0.22)',  text: '#047857' },
    accent:  { bg: '#EEF2FF', border: 'rgba(99,102,241,0.22)', text: '#4338CA' },
    amber:   { bg: '#FEF3C7', border: 'rgba(180,83,9,0.22)',   text: '#92400E' },
  };
  const p = palette[tone] || palette.neutral;
  return (
    <span style={{
      display: 'inline-flex', alignItems: 'center', gap: 4,
      padding: '2px 7px',
      background: p.bg,
      border: `1px solid ${p.border}`,
      borderRadius: 4,
      fontSize: 10.5, fontWeight: 600,
      color: p.text,
      letterSpacing: '-0.005em',
    }}>
      {children}
    </span>
  );
}

/* ============================================================
   Built-in Dictionary für Portal-Standard-Texte — verwendet als
   Fallback, wenn der LLM-Dienst nicht erreichbar ist.
   ============================================================ */
export const PORTAL_DICT = {
  'retoure anmelden': { en: 'Start a return', fr: 'Demander un retour', es: 'Iniciar una devolución', it: 'Avvia un reso', nl: 'Retour aanmelden' },
  'weiter': { en: 'Continue', fr: 'Continuer', es: 'Continuar', it: 'Continua', nl: 'Verder' },
  'zurück': { en: 'Back', fr: 'Retour', es: 'Atrás', it: 'Indietro', nl: 'Terug' },
  'absenden': { en: 'Submit', fr: 'Envoyer', es: 'Enviar', it: 'Invia', nl: 'Verzenden' },
  'abbrechen': { en: 'Cancel', fr: 'Annuler', es: 'Cancelar', it: 'Annulla', nl: 'Annuleren' },
  'bestätigen': { en: 'Confirm', fr: 'Confirmer', es: 'Confirmar', it: 'Conferma', nl: 'Bevestigen' },
};

export function tryDictionaryTranslate(de, targets) {
  const key = String(de || '').trim().toLowerCase();
  if (!key) return null;
  const hit = PORTAL_DICT[key];
  if (!hit) return null;
  const out = {};
  targets.forEach((code) => {
    if (hit[code]) out[code] = hit[code];
  });
  return Object.keys(out).length ? out : null;
}

/* ============================================================
   Helper: Completeness-Ratio für Sprach-Progress.
   ============================================================ */
export function translationCompleteness(allFields, translations) {
  // allFields = { de: {a: 'x', b: 'y'}, ... } (vollständige Struktur)
  // translations[lang] = { a: '...', b: '...' }
  const deKeys = Object.keys(allFields?.de || {});
  if (deKeys.length === 0) return 100;
  const filled = deKeys.filter((k) => (translations?.[k] || '').trim()).length;
  return Math.round((filled / deKeys.length) * 100);
}
