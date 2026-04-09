import React from 'react';
import { Check, MapPin, Gift, Minus, Plus } from 'lucide-react';
import UnifiedEmailEditor, { SectionHeader, FieldLabel, PanelShell, PanelHeader, PanelFooter } from './UnifiedEmailEditor';

const ACCENT = '#7c3aed';
const ACCENT_BG = '#f3e8ff';
const ACCENT_SURFACE = '#f5f3ff';
const GRAY_200 = '#e5e7eb';
const GRAY_300 = '#d1d5db';
const GRAY_400 = '#9ca3af';
const GRAY_500 = '#6b7280';
const GRAY_900 = '#1f2937';

const DEFAULT_RETURN_EMAIL = 'Hallo {kunde_name},\n\nvielen Dank für Ihre Geduld. Leider konnten wir keine passende Lösung finden.\n\nBitte senden Sie das Produkt an folgende Adresse zurück:\n\n{rücksenderadresse}\n\nNach Wareneingang erhalten Sie die volle Rückerstattung innerhalb von 3-5 Werktagen.\n\nBeste Grüße,\nKundenservice';
const DEFAULT_KEEP_EMAIL = 'Hallo {kunde_name},\n\nals Zeichen unserer Wertschätzung dürfen Sie das Produkt behalten und erhalten zusätzlich {prozent}% Rückerstattung ({betrag}).\n\nDer Betrag wird in den nächsten 3-5 Werktagen auf Ihr Konto überwiesen.\n\nVielen Dank für Ihr Verständnis und Ihre Treue!\n\nBeste Grüße,\nKundenservice';

const RETURN_VARIABLES = [
  { label: '{kunde_name}', value: '{kunde_name}' },
  { label: '{betrag}', value: '{betrag}' },
  { label: '{bestellnummer}', value: '{bestellnummer}' },
  { label: '{rücksenderadresse}', value: '{rücksenderadresse}' },
];

const KEEP_VARIABLES = [
  { label: '{kunde_name}', value: '{kunde_name}' },
  { label: '{betrag}', value: '{betrag}' },
  { label: '{prozent}', value: '{prozent}' },
  { label: '{produkt}', value: '{produkt}' },
  { label: '{bestellnummer}', value: '{bestellnummer}' },
];

export default function EndNodePanel({ node, onUpdate, onClose, onDelete, width, onResizeStart }) {
  const data = node.data || {};
  const update = (patch) => onUpdate(patch);

  const endType = data.endType || '';
  const returnAddress = data.returnAddress || '';
  const returnEmailBody = data.returnEmailBody || DEFAULT_RETURN_EMAIL;
  const returnEmailSubject = data.returnEmailSubject || 'Rücksendung – Adresse & Anleitung';
  const keepRefundPercent = data.keepRefundPercent ?? 100;
  const keepEmailBody = data.keepEmailBody || DEFAULT_KEEP_EMAIL;
  const keepEmailSubject = data.keepEmailSubject || 'Gute Nachrichten – Sie dürfen das Produkt behalten!';

  const isConfigured = endType === 'return_address' || endType === 'keep_product';

  return (
    <PanelShell width={width} onResizeStart={onResizeStart}>
      <PanelHeader
        icon={<Check size={19} style={{ color: isConfigured ? '#16a34a' : '#d97706' }} />}
        iconBg={isConfigured ? '#dcfce7' : '#fef3c7'}
        title="Ende"
        onClose={onClose}
      />

      <div className="flex-1 overflow-y-auto px-6 py-6 space-y-6">
        <SectionHeader label="Flow-Ende Konfiguration" />

        {/* Warning if not configured */}
        {!isConfigured && (
          <div className="flex items-start gap-3" style={{ padding: '12px 14px', borderRadius: 8, backgroundColor: '#fef3c7', border: '1px solid #fde68a' }}>
            <span style={{ fontSize: 16 }}>⚠️</span>
            <p style={{ fontSize: 12, color: '#92400e', lineHeight: 1.6 }}>
              <strong>Diese Einstellung ist Pflicht!</strong><br />
              Was passiert, wenn alle Angebote abgelehnt wurden?
            </p>
          </div>
        )}

        {/* Option A */}
        <OptionCard
          selected={endType === 'return_address'}
          onClick={() => update({ endType: 'return_address' })}
          icon={MapPin}
          iconColor="#7c3aed"
          iconBg={ACCENT_BG}
          title="Rücksenderadresse schicken"
          subtitle="Kunde schickt Produkt zurück, volle Rückerstattung nach Wareneingang"
        />

        {/* Option B */}
        <OptionCard
          selected={endType === 'keep_product'}
          onClick={() => update({ endType: 'keep_product' })}
          icon={Gift}
          iconColor="#16a34a"
          iconBg="#dcfce7"
          title="Produkt behalten lassen"
          subtitle="Kunde behält Produkt, finale Rückerstattung wird ausgezahlt"
        />

        {/* ── OPTION A DETAILS ── */}
        {endType === 'return_address' && (
          <>
            <SectionHeader label="Rücksenderadresse" />

            <div>
              <FieldLabel text="Rücksenderadresse" />
              <textarea
                value={returnAddress}
                onChange={e => update({ returnAddress: e.target.value })}
                rows={3}
                placeholder={'Musterstraße 123\n12345 Musterstadt\nDeutschland'}
                style={textareaStyle}
                onFocus={focusInput}
                onBlur={blurInput}
              />
            </div>

            <UnifiedEmailEditor
              subject={returnEmailSubject}
              onSubjectChange={val => update({ returnEmailSubject: val })}
              body={returnEmailBody}
              onBodyChange={val => update({ returnEmailBody: val })}
              senderName={data.returnSenderName || ''}
              onSenderNameChange={val => update({ returnSenderName: val })}
              variables={RETURN_VARIABLES}
              autoSendText="Diese E-Mail wird automatisch gesendet wenn alle Angebote abgelehnt wurden."
            />
          </>
        )}

        {/* ── OPTION B DETAILS ── */}
        {endType === 'keep_product' && (
          <>
            <SectionHeader label="Produkt behalten" />

            <div>
              <FieldLabel text="Finale Rückerstattung" />
              <div className="flex items-center justify-center gap-4 py-3">
                <RoundBtn onClick={() => update({ keepRefundPercent: Math.max(0, keepRefundPercent - 10) })} disabled={keepRefundPercent <= 0}>
                  <Minus size={16} />
                </RoundBtn>
                <div className="flex items-baseline gap-1">
                  <input
                    type="number"
                    min={0}
                    max={100}
                    value={keepRefundPercent}
                    onChange={e => update({ keepRefundPercent: Math.min(100, Math.max(0, parseInt(e.target.value) || 0)) })}
                    className="text-center font-bold"
                    style={{ width: 64, fontSize: 28, border: 'none', outline: 'none', color: ACCENT, background: 'transparent' }}
                  />
                  <span style={{ fontSize: 18, color: GRAY_400, fontWeight: 600 }}>%</span>
                </div>
                <RoundBtn onClick={() => update({ keepRefundPercent: Math.min(100, keepRefundPercent + 10) })} disabled={keepRefundPercent >= 100}>
                  <Plus size={16} />
                </RoundBtn>
              </div>
              <div className="flex items-center gap-2 py-2.5 px-4" style={{ borderRadius: 8, backgroundColor: ACCENT_SURFACE }}>
                <span>⚡</span>
                <span style={{ fontSize: 13, color: ACCENT, fontWeight: 600 }}>
                  Kunde erhält {keepRefundPercent}% zurück und behält das Produkt
                </span>
              </div>
            </div>

            <UnifiedEmailEditor
              subject={keepEmailSubject}
              onSubjectChange={val => update({ keepEmailSubject: val })}
              body={keepEmailBody}
              onBodyChange={val => update({ keepEmailBody: val })}
              senderName={data.keepSenderName || ''}
              onSenderNameChange={val => update({ keepSenderName: val })}
              variables={KEEP_VARIABLES}
              autoSendText="Diese E-Mail wird automatisch gesendet wenn der Kunde das Produkt behalten darf."
            />
          </>
        )}
      </div>

      <PanelFooter onDelete={onDelete} />
    </PanelShell>
  );
}

/* ═══ Sub-components ═══ */

const textareaStyle = {
  width: '100%', padding: '12px 16px', borderRadius: 8,
  border: '1px solid #e5e7eb', fontSize: 14, color: '#1f2937',
  outline: 'none', resize: 'vertical', lineHeight: 1.6,
};

function focusInput(e) {
  e.target.style.borderColor = '#7c3aed';
  e.target.style.boxShadow = '0 0 0 3px rgba(124,58,237,0.1)';
}
function blurInput(e) {
  e.target.style.borderColor = '#e5e7eb';
  e.target.style.boxShadow = 'none';
}

function OptionCard({ selected, onClick, icon: Icon, iconColor, iconBg, title, subtitle }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="w-full flex items-start gap-3 text-left transition-all"
      style={{
        padding: '16px', borderRadius: 12,
        border: `2px solid ${selected ? '#7c3aed' : '#e5e7eb'}`,
        backgroundColor: selected ? '#f5f3ff' : '#fff',
        cursor: 'pointer',
      }}
      onMouseOver={e => { if (!selected) e.currentTarget.style.borderColor = '#d1d5db'; }}
      onMouseOut={e => { if (!selected) e.currentTarget.style.borderColor = '#e5e7eb'; }}
    >
      <div className="flex-shrink-0 mt-0.5" style={{ width: 20, height: 20, borderRadius: '50%', border: `2px solid ${selected ? '#7c3aed' : '#d1d5db'}`, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        {selected && <div style={{ width: 10, height: 10, borderRadius: '50%', backgroundColor: '#7c3aed' }} />}
      </div>
      <div className="flex items-start gap-3 flex-1">
        <div className="flex-shrink-0" style={{ width: 36, height: 36, borderRadius: '50%', backgroundColor: iconBg, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <Icon size={18} style={{ color: iconColor }} />
        </div>
        <div>
          <p style={{ fontSize: 14, fontWeight: 600, color: '#1f2937' }}>{title}</p>
          <p style={{ fontSize: 12, color: '#9ca3af', marginTop: 2, lineHeight: 1.5 }}>{subtitle}</p>
        </div>
      </div>
    </button>
  );
}

function RoundBtn({ onClick, disabled, children }) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      className="flex items-center justify-center transition-all"
      style={{
        width: 40, height: 40, borderRadius: '50%',
        border: '1.5px solid #e5e7eb', backgroundColor: '#fff',
        color: disabled ? '#d1d5db' : '#6b7280',
        cursor: disabled ? 'not-allowed' : 'pointer',
      }}
      onMouseOver={e => { if (!disabled) { e.currentTarget.style.borderColor = '#7c3aed'; e.currentTarget.style.color = '#7c3aed'; } }}
      onMouseOut={e => { e.currentTarget.style.borderColor = '#e5e7eb'; e.currentTarget.style.color = disabled ? '#d1d5db' : '#6b7280'; }}
    >
      {children}
    </button>
  );
}