import React, { useState } from 'react';
import { Mail, ChevronDown } from 'lucide-react';
import UnifiedEmailEditor, { SectionHeader, FieldLabel, PanelShell, PanelHeader, PanelFooter } from './UnifiedEmailEditor';

const ACCENT = '#7c3aed';
const ACCENT_SURFACE = '#f5f3ff';
const GRAY_200 = '#e5e7eb';
const GRAY_400 = '#9ca3af';
const GRAY_900 = '#1f2937';

const EMAIL_TEMPLATES = [
  {
    id: 'standard',
    name: 'Förmlich',
    betreff: 'Rücksendeantrag – Zusätzliche Informationen erforderlich',
    absender: 'Kundenservice',
    inhalt: 'Sehr geehrte/r {kunde_name},\n\nwir haben Ihren Rücksendeantrag für Bestellung {bestellnummer} erhalten. Um diesen bearbeiten zu können, benötigen wir folgende Informationen:\n\n{{anforderungen}}\n\nBitte antworten Sie auf diese E-Mail mit den gewünschten Informationen.\n\nMit freundlichen Grüßen,\nKundenservice',
  },
  {
    id: 'friendly',
    name: 'Locker',
    betreff: 'Hey! Schnelle Frage zu deiner Rücksendung',
    absender: 'Support-Team',
    inhalt: 'Hi {kunde_name},\n\ndanke für deine Nachricht! Bevor wir weitermachen, brauchen wir kurz:\n\n{{anforderungen}}\n\nEinfach auf diese Mail antworten!\n\nCheers,\nSupport-Team',
  },
  {
    id: 'short',
    name: 'Kurz & Knapp',
    betreff: 'Rücksendung – Info benötigt',
    absender: 'Kundenservice',
    inhalt: 'Hallo {kunde_name},\n\nbitte teilen Sie uns mit:\n\n{{anforderungen}}\n\nAntworten Sie einfach auf diese E-Mail.\n\nVielen Dank!',
  },
];

const STATUS_OPTIONS = [
  { value: 'live', label: 'Live', color: '#22c55e' },
  { value: 'paused', label: 'Pausiert', color: '#f59e0b' },
  { value: 'draft', label: 'Entwurf', color: GRAY_400 },
];

const CONDITION_VARIABLES = [
  { label: '{kunde_name}', value: '{kunde_name}' },
  { label: '{bestellnummer}', value: '{bestellnummer}' },
  { label: '{produkt}', value: '{produkt}' },
  { label: '{betrag}', value: '{betrag}' },
  { label: '{{anforderungen}}', value: '{{anforderungen}}' },
];

const DEFAULT_INHALT = 'Hallo {kunde_name},\n\nvielen Dank für Ihre Nachricht zu Bestellung {bestellnummer}. Bevor wir Ihre Rücksendung bearbeiten können, benötigen wir noch folgende Informationen:\n\n{{anforderungen}}\n\nBitte antworten Sie auf diese E-Mail mit den Informationen.\n\nBeste Grüße,\nIhr Kundenservice-Team';

export default function ConditionNodePanel({ node, onUpdate, onClose, onDelete, width, onResizeStart }) {
  const data = node.data || {};
  const [statusOpen, setStatusOpen] = useState(false);
  const [templateOpen, setTemplateOpen] = useState(false);

  const update = (patch) => onUpdate(patch);

  const emailName = data.emailName || 'Rückgabe-Check';
  const emailStatus = data.emailStatus || 'live';
  const emailBetreff = data.emailBetreff || 'Ihre Rücksendung – Weitere Informationen benötigt';
  const emailInhalt = data.emailInhalt || DEFAULT_INHALT;
  const emailAbsender = data.emailAbsender || '';

  const currentStatus = STATUS_OPTIONS.find(s => s.value === emailStatus) || STATUS_OPTIONS[0];

  const applyTemplate = (tpl) => {
    update({ emailBetreff: tpl.betreff, emailInhalt: tpl.inhalt, emailAbsender: tpl.absender });
    setTemplateOpen(false);
  };

  return (
    <PanelShell width={width} onResizeStart={onResizeStart}>
      <PanelHeader
        icon={<Mail size={19} style={{ color: ACCENT }} />}
        title="Rückgabe-Check"
        onClose={onClose}
      />

      <div className="flex-1 overflow-y-auto px-6 py-6 space-y-7">
        {/* ─── SECTION: Grundlagen ─── */}
        <SectionHeader label="Grundlagen" />

        <div className="flex gap-3">
          <div className="flex-1">
            <FieldLabel text="E-Mail Name" />
            <input
              value={emailName}
              onChange={e => update({ emailName: e.target.value })}
              style={inputStyle}
              onFocus={focusInput}
              onBlur={blurInput}
            />
          </div>
          <div style={{ width: 130, flexShrink: 0 }}>
            <FieldLabel text="Status" />
            <div className="relative">
              <button
                type="button"
                onClick={() => setStatusOpen(!statusOpen)}
                className="w-full flex items-center justify-between"
                style={{
                  padding: '10px 14px', borderRadius: 8,
                  border: `1px solid ${statusOpen ? ACCENT : GRAY_200}`,
                  backgroundColor: '#fff',
                }}
              >
                <div className="flex items-center gap-2">
                  <div style={{ width: 8, height: 8, borderRadius: '50%', backgroundColor: currentStatus.color }} />
                  <span style={{ fontSize: 14, color: GRAY_900 }}>{currentStatus.label}</span>
                </div>
                <ChevronDown size={14} style={{ color: GRAY_400 }} />
              </button>
              {statusOpen && (
                <div className="absolute top-full left-0 right-0 mt-1 bg-white z-30" style={{ borderRadius: 8, border: `1px solid ${GRAY_200}`, boxShadow: '0 8px 24px rgba(0,0,0,0.1)', overflow: 'hidden' }}>
                  {STATUS_OPTIONS.map(opt => (
                    <button
                      key={opt.value}
                      type="button"
                      onClick={() => { update({ emailStatus: opt.value }); setStatusOpen(false); }}
                      className="w-full flex items-center gap-2 text-left"
                      style={{ padding: '10px 14px', fontSize: 14, color: GRAY_900, backgroundColor: emailStatus === opt.value ? ACCENT_SURFACE : '#fff' }}
                      onMouseOver={e => { e.currentTarget.style.backgroundColor = '#f3f4f6'; }}
                      onMouseOut={e => { e.currentTarget.style.backgroundColor = emailStatus === opt.value ? ACCENT_SURFACE : '#fff'; }}
                    >
                      <div style={{ width: 8, height: 8, borderRadius: '50%', backgroundColor: opt.color }} />
                      {opt.label}
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Template selector */}
        <div>
          <FieldLabel text="Vorlage verwenden" optional />
          <div className="relative">
            <button
              type="button"
              onClick={() => setTemplateOpen(!templateOpen)}
              className="w-full flex items-center justify-between"
              style={{ padding: '10px 14px', borderRadius: 8, border: `1px solid ${GRAY_200}`, backgroundColor: '#fff', fontSize: 14, color: GRAY_400 }}
            >
              Vorlage auswählen...
              <ChevronDown size={14} />
            </button>
            {templateOpen && (
              <div className="absolute top-full left-0 right-0 mt-1 bg-white z-30" style={{ borderRadius: 8, border: `1px solid ${GRAY_200}`, boxShadow: '0 8px 24px rgba(0,0,0,0.1)', overflow: 'hidden' }}>
                {EMAIL_TEMPLATES.map(tpl => (
                  <button
                    key={tpl.id}
                    type="button"
                    onClick={() => applyTemplate(tpl)}
                    className="w-full text-left"
                    style={{ padding: '10px 14px', fontSize: 14, color: GRAY_900 }}
                    onMouseOver={e => { e.currentTarget.style.backgroundColor = '#f3f4f6'; }}
                    onMouseOut={e => { e.currentTarget.style.backgroundColor = '#fff'; }}
                  >
                    {tpl.name}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* ─── UNIFIED EMAIL EDITOR ─── */}
        <UnifiedEmailEditor
          subject={emailBetreff}
          onSubjectChange={val => update({ emailBetreff: val })}
          body={emailInhalt}
          onBodyChange={val => update({ emailInhalt: val })}
          senderName={emailAbsender}
          onSenderNameChange={val => update({ emailAbsender: val })}
          variables={CONDITION_VARIABLES}
          autoSendText="Diese E-Mail wird automatisch gesendet, sobald eine Retoure angemeldet wird."
        />
      </div>

      <PanelFooter onDelete={onDelete} />
    </PanelShell>
  );
}

/* ── Local helpers ── */

const inputStyle = {
  width: '100%', padding: '12px 16px', borderRadius: 8, fontSize: 14,
  border: '1px solid #e5e7eb', outline: 'none', color: '#1f2937',
  transition: 'border-color 0.15s, box-shadow 0.15s',
};

function focusInput(e) {
  e.target.style.borderColor = '#7c3aed';
  e.target.style.boxShadow = '0 0 0 3px rgba(124,58,237,0.1)';
}
function blurInput(e) {
  e.target.style.borderColor = '#e5e7eb';
  e.target.style.boxShadow = 'none';
}