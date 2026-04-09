import React, { useState, useRef, useMemo } from 'react';
import {
  Bold, Italic, Link, Code, Eye, ChevronDown, ChevronUp, Zap,
} from 'lucide-react';

const ACCENT = '#7c3aed';
const ACCENT_BG = '#f3e8ff';
const ACCENT_SURFACE = '#f5f3ff';
const ACCENT_BORDER = '#c4b5fd';
const GRAY_100 = '#f9fafb';
const GRAY_200 = '#e5e7eb';
const GRAY_300 = '#d1d5db';
const GRAY_400 = '#9ca3af';
const GRAY_500 = '#6b7280';
const GRAY_900 = '#1f2937';

const DEFAULT_VARIABLES = [
  { label: '{kunde_name}', value: '{kunde_name}' },
  { label: '{betrag}', value: '{betrag}' },
  { label: '{prozent}', value: '{prozent}' },
  { label: '{produkt}', value: '{produkt}' },
  { label: '{bestellnummer}', value: '{bestellnummer}' },
];

const PREVIEW_MAP = {
  '{kunde_name}': 'Max Mustermann',
  '{betrag}': '89,90 €',
  '{prozent}': '20%',
  '{produkt}': 'Premium Jacke',
  '{bestellnummer}': '#12345',
  '{{kunde_name}}': 'Max Mustermann',
  '{{betrag}}': '89,90 €',
  '{{prozent}}': '20%',
  '{{produkt_name}}': 'Premium Jacke',
  '{{bestellnummer}}': '#12345',
  '{{rücksenderadresse}}': 'Musterstraße 123\n12345 Musterstadt\nDeutschland',
};

/**
 * Unified E-Mail Editor used across all flow panels.
 * 
 * Props:
 * - subject: string
 * - onSubjectChange: (val) => void
 * - body: string
 * - onBodyChange: (val) => void
 * - senderName?: string
 * - onSenderNameChange?: (val) => void
 * - replyTo?: string
 * - onReplyToChange?: (val) => void
 * - variables?: array of {label, value}
 * - showAutoSendInfo?: boolean
 * - autoSendText?: string
 * - previewReplacements?: object (variable -> preview value)
 */
export default function UnifiedEmailEditor({
  subject,
  onSubjectChange,
  body,
  onBodyChange,
  senderName,
  onSenderNameChange,
  replyTo,
  onReplyToChange,
  variables = DEFAULT_VARIABLES,
  showAutoSendInfo = true,
  autoSendText = 'Diese E-Mail wird automatisch gesendet wenn der Flow diesen Schritt erreicht.',
  previewReplacements,
}) {
  const [previewOpen, setPreviewOpen] = useState(false);
  const textareaRef = useRef(null);
  const subjectRef = useRef(null);

  const insertVariable = (varText, targetRef) => {
    const el = targetRef?.current;
    if (!el) return;
    const start = el.selectionStart;
    const end = el.selectionEnd;
    const isSubject = targetRef === subjectRef;
    const current = isSubject ? (subject || '') : (body || '');
    const newVal = current.substring(0, start) + varText + current.substring(end);
    if (isSubject) onSubjectChange(newVal);
    else onBodyChange(newVal);
    setTimeout(() => { el.focus(); el.setSelectionRange(start + varText.length, start + varText.length); }, 0);
  };

  const resolvedPreview = useMemo(() => {
    if (!body) return '';
    let text = body;
    const replacements = previewReplacements || PREVIEW_MAP;
    Object.entries(replacements).forEach(([key, val]) => {
      text = text.replace(new RegExp(key.replace(/[{}]/g, m => '\\' + m), 'g'), val);
    });
    return text;
  }, [body, previewReplacements]);

  const renderHighlightedPreview = (text) => {
    if (!text) return <span style={{ color: GRAY_400, fontStyle: 'italic' }}>Kein Inhalt</span>;
    const parts = text.split(/(\{\{?[^}]+\}?\})/g);
    return parts.map((part, i) =>
      (part.startsWith('{') && part.endsWith('}'))
        ? <span key={i} style={{ backgroundColor: ACCENT_BG, color: ACCENT, padding: '1px 6px', borderRadius: 4, fontWeight: 600, fontSize: 13, fontFamily: 'Monaco, Consolas, monospace' }}>{part}</span>
        : <span key={i}>{part}</span>
    );
  };

  return (
    <div className="space-y-5">
      {/* ── Betreffzeile ── */}
      <div>
        <SectionHeader label="E-MAIL INHALT" />
      </div>

      <div>
        <FieldLabel text="Betreffzeile" />
        <input
          ref={subjectRef}
          value={subject || ''}
          onChange={e => onSubjectChange(e.target.value)}
          placeholder="Alternative zu deiner Rücksendung – {percentage}"
          style={inputStyle}
          onFocus={e => focusInput(e)}
          onBlur={e => blurInput(e)}
        />
        <div className="flex flex-wrap gap-1.5 mt-2.5">
          <span style={{ fontSize: 11, color: GRAY_400, alignSelf: 'center', marginRight: 2 }}>Variablen:</span>
          {variables.slice(0, 3).map(v => (
            <VariablePill key={v.value} label={v.label} onClick={() => insertVariable(v.value, subjectRef)} />
          ))}
        </div>
      </div>

      {/* ── Absender Name (optional) ── */}
      {onSenderNameChange && (
        <div>
          <FieldLabel text="Absender Name" optional />
          <input
            value={senderName || ''}
            onChange={e => onSenderNameChange(e.target.value)}
            placeholder="z.B. Kundenservice"
            style={inputStyle}
            onFocus={e => focusInput(e)}
            onBlur={e => blurInput(e)}
          />
        </div>
      )}

      {/* ── Antwort-an E-Mail (optional) ── */}
      {onReplyToChange && (
        <div>
          <FieldLabel text="Antwort-an E-Mail" optional />
          <input
            value={replyTo || ''}
            onChange={e => onReplyToChange(e.target.value)}
            placeholder="z.B. support@shop.de"
            style={inputStyle}
            onFocus={e => focusInput(e)}
            onBlur={e => blurInput(e)}
          />
        </div>
      )}

      {/* ── Toolbar + Editor ── */}
      <div>
        {/* Toolbar */}
        <div
          className="flex items-center gap-1.5 px-3 py-2"
          style={{ backgroundColor: GRAY_100, border: `1px solid ${GRAY_200}`, borderBottom: 'none', borderRadius: '8px 8px 0 0' }}
        >
          <ToolbarButton icon={<Bold size={14} />} label="Text fett formatieren" />
          <ToolbarButton icon={<Italic size={14} />} label="Text kursiv formatieren" />
          <ToolbarButton icon={<Link size={14} />} label="Link einfügen" />
          <div style={{ width: 1, height: 18, backgroundColor: GRAY_200, margin: '0 4px' }} />
          <button
            type="button"
            onClick={() => insertVariable(variables[0]?.value || '{variable}', textareaRef)}
            className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg transition-colors"
            style={{ backgroundColor: ACCENT_SURFACE, color: ACCENT, fontSize: 12, fontWeight: 600 }}
            onMouseOver={e => { e.currentTarget.style.backgroundColor = ACCENT_BG; }}
            onMouseOut={e => { e.currentTarget.style.backgroundColor = ACCENT_SURFACE; }}
            aria-label="Variable einfügen"
          >
            <Code size={13} /> {'{ }'}
          </button>
        </div>

        {/* Textarea */}
        <textarea
          ref={textareaRef}
          value={body || ''}
          onChange={e => onBodyChange(e.target.value)}
          placeholder="Schreibe den E-Mail-Text hier..."
          style={{
            width: '100%',
            minHeight: 240,
            padding: '16px',
            borderRadius: '0 0 8px 8px',
            border: `1px solid ${GRAY_200}`,
            borderTop: 'none',
            fontSize: 14,
            lineHeight: 1.6,
            outline: 'none',
            resize: 'vertical',
            color: '#374151',
            fontFamily: "-apple-system, BlinkMacSystemFont, 'Inter', 'Helvetica Neue', Arial, sans-serif",
          }}
          onFocus={e => { e.target.style.borderColor = ACCENT; e.target.style.boxShadow = '0 0 0 3px rgba(124,58,237,0.1)'; }}
          onBlur={e => { e.target.style.borderColor = GRAY_200; e.target.style.boxShadow = 'none'; }}
          aria-label="E-Mail-Inhalt bearbeiten"
        />

        {/* Variable pills below editor */}
        <div className="flex flex-wrap gap-2 mt-3">
          {variables.map(v => (
            <VariablePill key={v.value} label={v.label} onClick={() => insertVariable(v.value, textareaRef)} />
          ))}
        </div>
      </div>

      {/* ── Vorschau Accordion ── */}
      <div>
        <button
          onClick={() => setPreviewOpen(!previewOpen)}
          className="w-full flex items-center justify-between py-3"
        >
          <div className="flex items-center gap-2">
            <Eye size={16} style={{ color: ACCENT }} />
            <span style={{ fontSize: 14, fontWeight: 600, color: GRAY_900 }}>Vorschau</span>
          </div>
          {previewOpen
            ? <ChevronUp size={17} style={{ color: GRAY_400, transition: 'transform 0.2s' }} />
            : <ChevronDown size={17} style={{ color: GRAY_400, transition: 'transform 0.2s' }} />}
        </button>

        {previewOpen && (
          <div style={{ borderRadius: 8, border: `1px solid ${GRAY_200}`, overflow: 'hidden' }}>
            <div style={{ padding: '10px 16px', backgroundColor: GRAY_100, borderBottom: `1px solid ${GRAY_200}`, fontSize: 11, textTransform: 'uppercase', fontWeight: 700, color: GRAY_400, letterSpacing: '0.5px' }}>
              Vorschau
            </div>
            <div style={{ padding: '12px 16px', backgroundColor: GRAY_100, borderBottom: `1px solid ${GRAY_200}` }}>
              <div style={{ fontSize: 12, color: GRAY_400, marginBottom: 4 }}>
                <strong style={{ color: GRAY_500 }}>An:</strong> kunde@beispiel.de
              </div>
              <div style={{ fontSize: 12, color: GRAY_400 }}>
                <strong style={{ color: GRAY_500 }}>Betreff:</strong> {subject || <span style={{ fontStyle: 'italic' }}>Kein Betreff</span>}
              </div>
            </div>
            <div style={{ padding: '16px', fontSize: 14, lineHeight: 1.6, color: GRAY_900, fontFamily: 'Georgia, serif', minHeight: 80 }}>
              {resolvedPreview ? (
                <pre style={{ whiteSpace: 'pre-wrap', fontFamily: 'Georgia, serif', margin: 0, fontSize: 14, lineHeight: 1.6 }}>{resolvedPreview}</pre>
              ) : (
                <span style={{ color: GRAY_400, fontStyle: 'italic' }}>Kein Inhalt</span>
              )}
            </div>
          </div>
        )}
      </div>

      {/* ── Auto-Send Info Box ── */}
      {showAutoSendInfo && (
        <div
          className="flex items-start gap-3"
          style={{ padding: '12px 16px', borderRadius: 8, backgroundColor: ACCENT_BG, border: `1px solid ${ACCENT_BORDER}` }}
        >
          <span style={{ fontSize: 20 }}>⚡</span>
          <p style={{ fontSize: 13, color: GRAY_500, lineHeight: 1.5 }}>
            {autoSendText}
          </p>
        </div>
      )}
    </div>
  );
}

/* ── Shared sub-components ── */

export function SectionHeader({ label }) {
  return (
    <div className="flex items-center gap-3">
      <span style={{ fontSize: 11, fontWeight: 700, color: ACCENT, letterSpacing: '0.5px', textTransform: 'uppercase', whiteSpace: 'nowrap' }}>
        {label}
      </span>
      <div style={{ flex: 1, height: 1, backgroundColor: '#e5e7eb' }} />
    </div>
  );
}

export function FieldLabel({ text, optional }) {
  return (
    <label style={{ display: 'block', fontSize: 13, color: '#6b7280', marginBottom: 8 }}>
      {text}
      {optional && <span style={{ color: '#9ca3af', fontWeight: 400, marginLeft: 4 }}>(optional)</span>}
    </label>
  );
}

export function VariablePill({ label, onClick }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="transition-all"
      style={{
        padding: '4px 10px',
        borderRadius: 6,
        backgroundColor: ACCENT_BG,
        color: ACCENT,
        fontSize: 13,
        fontWeight: 500,
        fontFamily: 'Monaco, Consolas, monospace',
        border: 'none',
        cursor: 'pointer',
      }}
      onMouseOver={e => { e.currentTarget.style.backgroundColor = '#e9d5ff'; e.currentTarget.style.transform = 'translateY(-1px)'; }}
      onMouseOut={e => { e.currentTarget.style.backgroundColor = ACCENT_BG; e.currentTarget.style.transform = 'translateY(0)'; }}
      aria-label={`Variable ${label} einfügen`}
    >
      {label}
    </button>
  );
}

export function PanelShell({ children, width, onResizeStart, borderColor = '#e5e7eb' }) {
  return (
    <div
      className="bg-white border-r flex flex-col h-full relative"
      style={{ width: `${width}px`, minWidth: 280, maxWidth: 520, borderColor }}
    >
      <div
        className="absolute top-0 right-0 w-1 h-full cursor-ew-resize hover:bg-violet-400 transition-colors z-10"
        onMouseDown={onResizeStart}
      />
      {children}
    </div>
  );
}

export function PanelHeader({ icon, title, onClose, iconBg = ACCENT_BG, iconColor = ACCENT }) {
  return (
    <div className="px-6 py-5 flex items-center justify-between" style={{ borderBottom: '1px solid #e5e7eb' }}>
      <div className="flex items-center gap-3">
        <div
          className="flex items-center justify-center flex-shrink-0"
          style={{ width: 40, height: 40, borderRadius: '50%', backgroundColor: iconBg }}
        >
          {icon}
        </div>
        <h2 style={{ fontSize: 17, fontWeight: 700, color: '#1f2937' }}>{title}</h2>
      </div>
      <button onClick={onClose} className="p-2 rounded-full transition-colors" style={{ color: '#9ca3af' }}
        onMouseOver={e => { e.currentTarget.style.backgroundColor = '#f3f4f6'; }}
        onMouseOut={e => { e.currentTarget.style.backgroundColor = 'transparent'; }}
      >
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M18 6 6 18"/><path d="m6 6 12 12"/></svg>
      </button>
    </div>
  );
}

export function PanelFooter({ onDelete }) {
  return (
    <div className="px-6 py-4 flex items-center" style={{ borderTop: '1px solid #e5e7eb' }}>
      <button
        onClick={onDelete}
        className="flex items-center gap-2 px-5 py-2.5 rounded-lg transition-colors text-sm font-semibold"
        style={{ color: '#ef4444', border: '1px solid #ef4444' }}
        onMouseOver={e => { e.currentTarget.style.backgroundColor = '#fee2e2'; }}
        onMouseOut={e => { e.currentTarget.style.backgroundColor = 'transparent'; }}
      >
        🗑️ Löschen
      </button>
    </div>
  );
}

/* ── Internal helpers ── */

const inputStyle = {
  width: '100%',
  padding: '12px 16px',
  borderRadius: 8,
  fontSize: 14,
  border: '1px solid #e5e7eb',
  outline: 'none',
  color: '#1f2937',
  transition: 'border-color 0.15s, box-shadow 0.15s',
};

function focusInput(e) {
  e.target.style.borderColor = ACCENT;
  e.target.style.boxShadow = '0 0 0 3px rgba(124,58,237,0.1)';
}

function blurInput(e) {
  e.target.style.borderColor = '#e5e7eb';
  e.target.style.boxShadow = 'none';
}

function ToolbarButton({ icon, label }) {
  return (
    <button
      type="button"
      className="flex items-center justify-center transition-colors rounded-md"
      style={{ width: 32, height: 32, backgroundColor: '#fff', border: '1px solid #e5e7eb', color: '#6b7280' }}
      onMouseOver={e => { e.currentTarget.style.backgroundColor = '#f3f4f6'; e.currentTarget.style.borderColor = '#d1d5db'; }}
      onMouseOut={e => { e.currentTarget.style.backgroundColor = '#fff'; e.currentTarget.style.borderColor = '#e5e7eb'; }}
      aria-label={label}
    >
      {icon}
    </button>
  );
}