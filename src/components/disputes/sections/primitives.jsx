import React, { useState } from 'react';
import { Check, Info, Upload } from 'lucide-react';
import { T } from '@/components/returns-settings/SettingsPageShell';

/* ────────────────────────────────────────────────────────────
   Card — weiße Fläche mit sanftem Border, für jede Section-Box
   ──────────────────────────────────────────────────────────── */
export function Card({ children, style }) {
  return (
    <div
      style={{
        background: T.surface,
        border: `1px solid ${T.lineStrong}`,
        borderRadius: 12,
        padding: 24,
        boxShadow: T.shadowCard,
        marginBottom: 16,
        ...style,
      }}
    >
      {children}
    </div>
  );
}

/* Explainer-Card — bunte Info-Box oben in jeder Automation-Section */
export function Explainer({ title, body }) {
  return (
    <div
      style={{
        background: T.accentSoft,
        border: `1px solid ${T.accentLine}`,
        borderRadius: 10,
        padding: '14px 16px',
        display: 'flex',
        gap: 12,
        marginBottom: 20,
      }}
    >
      <div
        style={{
          width: 28, height: 28, flexShrink: 0,
          borderRadius: 8, background: T.accent,
          display: 'flex', alignItems: 'center', justifyContent: 'center',
        }}
      >
        <Info size={15} color="#fff" strokeWidth={2} />
      </div>
      <div>
        <div style={{ fontSize: 13.5, fontWeight: 600, color: T.text, marginBottom: 3 }}>{title}</div>
        <div style={{ fontSize: 13, color: T.textMuted, lineHeight: 1.55 }}>{body}</div>
      </div>
    </div>
  );
}

/* SectionGroup — Heading + Sub + Content (wie in Chargeflow-Wizard) */
export function SectionGroup({ title, sub, optional, children }) {
  return (
    <div style={{ marginBottom: 28 }}>
      <div style={{ marginBottom: 12 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <h3 style={{ fontSize: 14.5, fontWeight: 600, color: T.text, margin: 0 }}>{title}</h3>
          {optional && (
            <span
              style={{
                fontSize: 10, fontWeight: 600, letterSpacing: '.04em', textTransform: 'uppercase',
                color: T.textFaint,
                padding: '2px 6px',
                border: `1px solid ${T.lineStrong}`,
                borderRadius: 4,
              }}
            >
              Optional
            </span>
          )}
        </div>
        {sub && (
          <div style={{ fontSize: 12.5, color: T.textMuted, marginTop: 4, lineHeight: 1.5 }}>
            {sub}
          </div>
        )}
      </div>
      {children}
    </div>
  );
}

/* Chip-Toggle — für Multi-Select-Optionen */
export function Chip({ label, active, onToggle }) {
  const [hov, setHov] = useState(false);
  return (
    <button
      onClick={onToggle}
      onMouseEnter={() => setHov(true)}
      onMouseLeave={() => setHov(false)}
      style={{
        display: 'inline-flex', alignItems: 'center', gap: 8,
        padding: '7px 13px',
        borderRadius: 999,
        border: `1px solid ${active ? T.accent : T.lineStrong}`,
        background: active ? T.accentSoft : (hov ? T.soft : T.surface),
        color: active ? T.accentDark : T.textBody,
        fontSize: 13, fontWeight: active ? 600 : 500,
        cursor: 'pointer',
        transition: 'all 120ms ease',
        margin: '0 8px 8px 0',
      }}
    >
      {active && (
        <Check size={13} strokeWidth={2.5} style={{ color: T.accent }} />
      )}
      {label}
    </button>
  );
}

/* ChipGroup — nimmt selected-array und onChange */
export function ChipGroup({ options, selected, onChange }) {
  const toggle = (key) => {
    if (selected.includes(key)) onChange(selected.filter(s => s !== key));
    else onChange([...selected, key]);
  };
  return (
    <div style={{ display: 'flex', flexWrap: 'wrap' }}>
      {options.map(o => (
        <Chip key={o.key} label={o.label} active={selected.includes(o.key)} onToggle={() => toggle(o.key)} />
      ))}
    </div>
  );
}

/* Label + Input */
export function Field({ label, hint, children, required }) {
  return (
    <div style={{ marginBottom: 16 }}>
      <label
        style={{
          display: 'block',
          fontSize: 13, fontWeight: 500, color: T.text,
          marginBottom: 6,
        }}
      >
        {label}
        {required && <span style={{ color: T.accent, marginLeft: 3 }}>*</span>}
      </label>
      {children}
      {hint && (
        <div style={{ fontSize: 12, color: T.textMuted, marginTop: 4 }}>{hint}</div>
      )}
    </div>
  );
}

export function Input({ value, onChange, placeholder, type = 'text' }) {
  return (
    <input
      type={type}
      value={value || ''}
      onChange={(e) => onChange(e.target.value)}
      placeholder={placeholder}
      style={{
        width: '100%',
        padding: '9px 12px',
        fontSize: 13.5,
        color: T.text,
        background: T.surface,
        border: `1px solid ${T.lineStrong}`,
        borderRadius: 8,
        outline: 'none',
        transition: 'border 120ms',
      }}
      onFocus={(e) => { e.currentTarget.style.borderColor = T.accent; }}
      onBlur={(e) => { e.currentTarget.style.borderColor = T.lineStrong; }}
    />
  );
}

export function Textarea({ value, onChange, placeholder, maxLength = 1000, rows = 4 }) {
  const length = (value || '').length;
  return (
    <div>
      <textarea
        value={value || ''}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        maxLength={maxLength}
        rows={rows}
        style={{
          width: '100%',
          padding: '9px 12px',
          fontSize: 13.5, lineHeight: 1.5,
          color: T.text,
          background: T.surface,
          border: `1px solid ${T.lineStrong}`,
          borderRadius: 8,
          outline: 'none',
          resize: 'vertical',
          fontFamily: 'inherit',
          transition: 'border 120ms',
        }}
        onFocus={(e) => { e.currentTarget.style.borderColor = T.accent; }}
        onBlur={(e) => { e.currentTarget.style.borderColor = T.lineStrong; }}
      />
      <div style={{ fontSize: 11, color: T.textFaint, marginTop: 4, textAlign: 'right' }}>
        {length.toLocaleString('de-DE')} / {maxLength.toLocaleString('de-DE')}
      </div>
    </div>
  );
}

/* Upload-Drop-Zone */
export function UploadZone({ onFile, accept = '.png,.jpg,.jpeg', maxSizeMB = 1 }) {
  const [hov, setHov] = useState(false);
  const inputRef = React.useRef(null);
  return (
    <div>
      <div
        onClick={() => inputRef.current?.click()}
        onMouseEnter={() => setHov(true)}
        onMouseLeave={() => setHov(false)}
        style={{
          border: `1.5px dashed ${hov ? T.accent : T.lineStrong}`,
          borderRadius: 10,
          padding: '22px 18px',
          textAlign: 'center',
          cursor: 'pointer',
          background: hov ? T.accentSoft : T.soft,
          transition: 'all 120ms',
        }}
      >
        <Upload size={20} strokeWidth={1.7} style={{ color: hov ? T.accent : T.textMuted, marginBottom: 8 }} />
        <div style={{ fontSize: 13, color: T.text, fontWeight: 500 }}>
          Datei wählen oder per Drag & Drop hochladen
        </div>
        <div style={{ fontSize: 11.5, color: T.textMuted, marginTop: 4 }}>
          PNG, JPEG, JPG · max. {maxSizeMB} MB
        </div>
      </div>
      <input
        ref={inputRef}
        type="file"
        accept={accept}
        style={{ display: 'none' }}
        onChange={(e) => {
          const f = e.target.files?.[0];
          if (f) onFile?.(f);
        }}
      />
    </div>
  );
}

/* Save-Toolbar */
export function SaveBar({ savedAt, onSave, saving }) {
  return (
    <div
      style={{
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        padding: '16px 0 0',
        borderTop: `1px solid ${T.lineFaint}`,
        marginTop: 24,
      }}
    >
      <div style={{ fontSize: 12.5, color: T.textMuted, display: 'flex', alignItems: 'center', gap: 6 }}>
        <Check size={13} style={{ color: '#22C55E' }} />
        Automatisch gespeichert
        {savedAt && <span style={{ color: T.textFaint }}>· {savedAt}</span>}
      </div>
      {onSave && (
        <button
          onClick={onSave}
          disabled={saving}
          style={{
            padding: '8px 16px',
            fontSize: 13, fontWeight: 600,
            background: T.accent, color: '#fff',
            border: 'none', borderRadius: 8, cursor: saving ? 'wait' : 'pointer',
            opacity: saving ? 0.6 : 1,
          }}
        >
          {saving ? 'Speichern…' : 'Speichern'}
        </button>
      )}
    </div>
  );
}
