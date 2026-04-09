import React, { useRef, useEffect } from 'react';
import { Mail, Zap } from 'lucide-react';
import { PanelShell, PanelHeader, VariablePill } from './UnifiedEmailEditor';

const ACCENT = '#7c3aed';
const ACCENT_BG = '#f3e8ff';
const ACCENT_BORDER = '#c4b5fd';
const GRAY_200 = '#e5e7eb';
const GRAY_400 = '#9ca3af';
const GRAY_500 = '#6b7280';
const GRAY_900 = '#111827';

const VARIABLES = [
  { label: '{{kunde_name}}', value: '{{kunde_name}}' },
  { label: '{{bestellnummer}}', value: '{{bestellnummer}}' },
  { label: '{{produkt}}', value: '{{produkt}}' },
];

function generateEmailBody(reason, photo, description) {
  let body = `Hallo {{kunde_name}},\n\nbevor wir Ihre Rücksendung für Bestellung {{bestellnummer}} bearbeiten, benötigen wir noch folgende Informationen:\n\n`;
  let n = 1;
  if (reason) {
    body += `${n}. RÜCKGABEGRUND\n   Bitte teilen Sie uns mit, warum Sie das Produkt zurückgeben möchten:\n   - Passt nicht / Falsche Größe\n   - Produkt defekt / beschädigt\n   - Nicht wie beschrieben\n   - Gefällt mir nicht\n   - Andere Gründe\n\n`;
    n++;
  }
  if (photo) {
    body += `${n}. FOTO/VIDEO\n   Bitte senden Sie uns ein Foto oder Video des Produkts als E-Mail-Anhang.\n\n`;
    n++;
  }
  if (description) {
    body += `${n}. BESCHREIBUNG\n   Bitte beschreiben Sie kurz das Problem mit dem Produkt.\n\n`;
  }
  body += `Antworten Sie einfach auf diese E-Mail mit den Informationen.\n\nBeste Grüße,\nIhr Kundenservice-Team`;
  return body;
}

function Checkbox({ checked, onChange, label }) {
  return (
    <button
      type="button"
      onClick={() => onChange(!checked)}
      className="flex items-center gap-3 w-full text-left transition-colors"
      style={{
        padding: '12px 14px', borderRadius: 8,
        border: `1px solid ${checked ? ACCENT : GRAY_200}`,
        backgroundColor: checked ? '#faf5ff' : '#fff',
      }}
    >
      <div style={{
        width: 20, height: 20, borderRadius: 4, flexShrink: 0,
        border: `2px solid ${checked ? ACCENT : '#d1d5db'}`,
        backgroundColor: checked ? ACCENT : 'transparent',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
      }}>
        {checked && <svg width="12" height="10" viewBox="0 0 12 10" fill="none"><path d="M1 5L4.5 8.5L11 1" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/></svg>}
      </div>
      <span style={{ fontSize: 14, fontWeight: 500, color: GRAY_900 }}>{label}</span>
    </button>
  );
}

export default function TriggerNodePanel({ node, onUpdate, onClose, width, onResizeStart }) {
  const d = node.data || {};
  const textareaRef = useRef(null);
  const update = (patch) => onUpdate(patch);

  const reason = d.requireReason !== false;
  const photo = !!d.requirePhoto;
  const description = !!d.requireDescription;
  const wasEdited = !!d.emailBodyEdited;

  // Auto-generate email body when checkboxes change and user hasn't manually edited
  const handleCheckboxChange = (key, value) => {
    const next = { ...d, [key]: value };
    const r = key === 'requireReason' ? value : (next.requireReason !== false);
    const p = key === 'requirePhoto' ? value : !!next.requirePhoto;
    const desc = key === 'requireDescription' ? value : !!next.requireDescription;
    if (!wasEdited) {
      update({ [key]: value, emailBody: generateEmailBody(r, p, desc) });
    } else {
      update({ [key]: value });
    }
  };

  // Set default body on first render if empty
  useEffect(() => {
    if (!d.emailBody) {
      update({ emailBody: generateEmailBody(reason, photo, description) });
    }
  }, []);

  const insertVar = (val) => {
    const el = textareaRef.current;
    if (!el) return;
    const s = el.selectionStart;
    const e = el.selectionEnd;
    const current = d.emailBody || '';
    update({ emailBody: current.substring(0, s) + val + current.substring(e), emailBodyEdited: true });
    setTimeout(() => { el.focus(); el.setSelectionRange(s + val.length, s + val.length); }, 0);
  };

  return (
    <PanelShell width={width} onResizeStart={onResizeStart}>
      <PanelHeader icon={<Mail size={19} style={{ color: ACCENT }} />} title="Rückgabe-Check" onClose={onClose} />

      <div className="flex-1 overflow-y-auto px-5 py-5 space-y-5">
        {/* Info */}
        <div className="flex items-start gap-3" style={{ padding: '14px 16px', borderRadius: 12, backgroundColor: ACCENT_BG, border: `1px solid ${ACCENT_BORDER}` }}>
          <Zap size={16} className="flex-shrink-0 mt-0.5" style={{ color: ACCENT }} />
          <p style={{ fontSize: 13, color: '#6b21a8', lineHeight: 1.5 }}>
            Diese E-Mail wird automatisch verschickt, wenn der Kunde eine Retoure anmeldet.
          </p>
        </div>

        {/* Checkboxes */}
        <div>
          <p style={{ fontSize: 11, fontWeight: 700, color: ACCENT, letterSpacing: '0.5px', textTransform: 'uppercase', marginBottom: 10 }}>
            Was soll abgefragt werden?
          </p>
          <div className="space-y-2">
            <Checkbox label="Rückgabegrund" checked={reason} onChange={v => handleCheckboxChange('requireReason', v)} />
            <Checkbox label="Foto / Video" checked={photo} onChange={v => handleCheckboxChange('requirePhoto', v)} />
            <Checkbox label="Beschreibung" checked={description} onChange={v => handleCheckboxChange('requireDescription', v)} />
          </div>
        </div>

        {/* E-Mail config */}
        <div>
          <p style={{ fontSize: 11, fontWeight: 700, color: ACCENT, letterSpacing: '0.5px', textTransform: 'uppercase', marginBottom: 10 }}>
            E-Mail Konfiguration
          </p>

          {/* Subject */}
          <div style={{ marginBottom: 14 }}>
            <label style={{ display: 'block', fontSize: 13, fontWeight: 600, color: '#374151', marginBottom: 6 }}>Betreffzeile</label>
            <input
              value={d.emailSubject || 'Informationen zu Ihrer Rücksendung'}
              onChange={e => update({ emailSubject: e.target.value })}
              style={{ width: '100%', padding: '10px 12px', border: `1px solid ${GRAY_200}`, borderRadius: 8, fontSize: 14, outline: 'none', color: GRAY_900, transition: 'border-color 0.15s' }}
              onFocus={e => { e.target.style.borderColor = ACCENT; }}
              onBlur={e => { e.target.style.borderColor = GRAY_200; }}
            />
          </div>

          {/* Body */}
          <div>
            <label style={{ display: 'block', fontSize: 13, fontWeight: 600, color: '#374151', marginBottom: 6 }}>E-Mail-Text</label>
            <textarea
              ref={textareaRef}
              value={d.emailBody || ''}
              onChange={e => update({ emailBody: e.target.value, emailBodyEdited: true })}
              rows={14}
              style={{
                width: '100%', padding: '12px', border: `1px solid ${GRAY_200}`, borderRadius: 8,
                fontSize: 14, lineHeight: 1.6, outline: 'none', resize: 'vertical', color: GRAY_900,
                fontFamily: "-apple-system, BlinkMacSystemFont, 'Inter', sans-serif", transition: 'border-color 0.15s',
              }}
              onFocus={e => { e.target.style.borderColor = ACCENT; }}
              onBlur={e => { e.target.style.borderColor = GRAY_200; }}
            />
            {wasEdited && (
              <button
                type="button"
                onClick={() => update({ emailBody: generateEmailBody(reason, photo, description), emailBodyEdited: false })}
                style={{ fontSize: 12, color: ACCENT, fontWeight: 600, marginTop: 6, background: 'none', border: 'none', cursor: 'pointer', padding: 0 }}
              >
                ↻ Text automatisch generieren
              </button>
            )}
          </div>

          {/* Variables */}
          <div className="flex items-center gap-2 flex-wrap mt-3">
            <span style={{ fontSize: 12, color: GRAY_500, fontWeight: 500 }}>Variablen:</span>
            {VARIABLES.map(v => (
              <VariablePill key={v.value} label={v.label} onClick={() => insertVar(v.value)} />
            ))}
          </div>
        </div>
      </div>

      {/* Footer */}
      <div className="px-5 py-3.5" style={{ borderTop: `1px solid ${GRAY_200}` }}>
        <p style={{ fontSize: 11, color: GRAY_400, fontStyle: 'italic' }}>Änderungen werden automatisch übernommen</p>
      </div>
    </PanelShell>
  );
}