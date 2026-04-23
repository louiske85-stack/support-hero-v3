import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight, ArrowRight, CircleAlert, Wand2 } from 'lucide-react';
import SectionShell from './SectionShell';
import { Card, Explainer, SaveBar } from './primitives';
import { T } from '@/components/returns-settings/SettingsPageShell';

/* ============================================================
   Policy-Mapping — welche Shop-Policy zitiert die AI bei welchem
   Chargeback-Grund? Dispute-exklusiv, nicht in Settings.
   ============================================================ */

const REASON_CODES = [
  { code: '4855', label: 'Goods or Services Not Provided',   short: 'Nicht erhalten',        defaultPolicy: 'shipping' },
  { code: '4853', label: 'Not as Described or Defective',    short: 'Nicht wie beschrieben', defaultPolicy: 'return' },
  { code: '4841', label: 'Canceled Recurring Transaction',   short: 'Abo nicht storniert',   defaultPolicy: 'subscription' },
  { code: '4859', label: 'Services Not Rendered',            short: 'Service nicht erbracht', defaultPolicy: 'tc' },
  { code: '4837', label: 'No Cardholder Authorization',      short: 'Unautorisiert',          defaultPolicy: 'tc' },
  { code: '4834', label: 'Duplicate Processing',             short: 'Doppelbelastung',        defaultPolicy: 'refund' },
  { code: '4863', label: 'Cardholder Does Not Recognize',    short: 'Nicht wiedererkannt',    defaultPolicy: 'tc' },
  { code: '4860', label: 'Credit Not Processed',             short: 'Kein Refund erhalten',   defaultPolicy: 'refund' },
];

const POLICY_TYPES = [
  { key: 'tc',            label: 'AGB / T&C',           defaultUrl: '' },
  { key: 'shipping',      label: 'Versand-Policy',      defaultUrl: '' },
  { key: 'return',        label: 'Rückgabe-Policy',     defaultUrl: '' },
  { key: 'refund',        label: 'Rückerstattung',      defaultUrl: '' },
  { key: 'subscription',  label: 'Abo-Bedingungen',     defaultUrl: '' },
  { key: 'cancellation',  label: 'Widerrufsrecht',      defaultUrl: '' },
];

export function PolicyMappingSection() {
  const [policies, setPolicies] = useState(Object.fromEntries(POLICY_TYPES.map(p => [p.key, ''])));
  const [mapping, setMapping] = useState(
    Object.fromEntries(REASON_CODES.map(r => [r.code, r.defaultPolicy]))
  );

  const updatePolicy = (key, url) => setPolicies(p => ({ ...p, [key]: url }));
  const updateMapping = (code, pol) => setMapping(m => ({ ...m, [code]: pol }));

  const missingCount = POLICY_TYPES.filter(p => !policies[p.key]).length;

  return (
    <SectionShell
      activeKey="policies"
      title="Policy-Mapping"
      hint="Pro Chargeback-Grund: welche deiner Policies zitiert die AI im Rebuttal? Einmal konfigurieren, 100% Coverage."
      maxWidth={940}
    >
      <Explainer
        title="Warum diese Zuordnung so mächtig ist"
        body={'Ein Chargeback mit Reason 4853 („Not as described") ist ohne Rückgabe-Policy-Zitat fast nicht zu gewinnen. Mit direktem Link in den Brief steigt die Win-Rate um ~40 %.'}
      />

      {/* ─── Schritt 1: Policy-URLs ─── */}
      <Card>
        <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between', marginBottom: 4 }}>
          <h3 style={{ fontSize: 15, fontWeight: 600, color: T.text, margin: 0 }}>1. Deine Policy-URLs</h3>
          {missingCount > 0 && (
            <span
              style={{
                fontSize: 11, fontWeight: 600, letterSpacing: '.03em',
                color: '#B45309', background: '#FEF3C7',
                padding: '2px 7px', borderRadius: 999,
                display: 'inline-flex', alignItems: 'center', gap: 4,
              }}
            >
              <CircleAlert size={11} /> {missingCount} ausstehend
            </span>
          )}
        </div>
        <div style={{ fontSize: 12.5, color: T.textMuted, marginBottom: 14 }}>
          Die URLs deiner öffentlichen Policy-Seiten — werden als Beleg in jedem Rebuttal zitiert.
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '200px 1fr', gap: 8, rowGap: 8 }}>
          {POLICY_TYPES.map(p => (
            <React.Fragment key={p.key}>
              <div
                style={{
                  display: 'flex', alignItems: 'center',
                  fontSize: 13, fontWeight: 500, color: T.text,
                  padding: '8px 0',
                }}
              >
                {p.label}
              </div>
              <input
                value={policies[p.key]}
                onChange={(e) => updatePolicy(p.key, e.target.value)}
                placeholder={`https://deinshop.de/${p.key === 'tc' ? 'agb' : p.key}`}
                style={{
                  padding: '8px 12px',
                  fontSize: 13,
                  color: T.text,
                  background: policies[p.key] ? T.surface : T.soft,
                  border: `1px solid ${T.lineStrong}`,
                  borderRadius: 8,
                  outline: 'none',
                  fontFamily: 'ui-monospace, monospace',
                }}
                onFocus={(e) => { e.currentTarget.style.borderColor = T.accent; }}
                onBlur={(e) => { e.currentTarget.style.borderColor = T.lineStrong; }}
              />
            </React.Fragment>
          ))}
        </div>
      </Card>

      {/* ─── Schritt 2: Mapping-Tabelle ─── */}
      <Card style={{ padding: 0, overflow: 'hidden' }}>
        <div style={{ padding: '18px 24px 14px', borderBottom: `1px solid ${T.lineFaint}` }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12 }}>
            <div>
              <h3 style={{ fontSize: 15, fontWeight: 600, color: T.text, margin: 0 }}>2. Reason-Code-Mapping</h3>
              <div style={{ fontSize: 12.5, color: T.textMuted, marginTop: 3 }}>
                Welcher Chargeback-Grund triggert welche Policy-Zitierung?
              </div>
            </div>
            <button
              style={{
                display: 'inline-flex', alignItems: 'center', gap: 6,
                padding: '7px 12px',
                fontSize: 12.5, fontWeight: 500,
                color: T.accentDark,
                background: T.accentSoft,
                border: `1px solid ${T.accentLine}`,
                borderRadius: 8,
                cursor: 'pointer',
              }}
            >
              <Wand2 size={13} /> Defaults anwenden
            </button>
          </div>
        </div>

        <div>
          {/* Header */}
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: '70px 1.2fr 1.5fr 24px 1fr',
              gap: 12,
              padding: '10px 24px',
              fontSize: 11, fontWeight: 600, color: T.textFaint,
              textTransform: 'uppercase', letterSpacing: '.04em',
              borderBottom: `1px solid ${T.lineFaint}`,
              background: T.soft,
            }}
          >
            <span>Code</span>
            <span>Chargeback-Grund</span>
            <span>Kurzform</span>
            <span />
            <span>Zitierte Policy</span>
          </div>

          {/* Rows */}
          {REASON_CODES.map((r, i) => {
            const mapped = mapping[r.code];
            const hasUrl = mapped && policies[mapped];
            return (
              <div
                key={r.code}
                style={{
                  display: 'grid',
                  gridTemplateColumns: '70px 1.2fr 1.5fr 24px 1fr',
                  gap: 12, alignItems: 'center',
                  padding: '12px 24px',
                  fontSize: 13,
                  borderBottom: i === REASON_CODES.length - 1 ? 'none' : `1px solid ${T.lineFaint}`,
                }}
              >
                <code
                  style={{
                    fontSize: 11.5, fontWeight: 600,
                    color: T.text,
                    background: T.softer,
                    padding: '2px 7px',
                    borderRadius: 4,
                    fontFamily: 'ui-monospace, monospace',
                    width: 'fit-content',
                  }}
                >
                  {r.code}
                </code>
                <span style={{ color: T.textBody, fontSize: 12.5 }}>{r.label}</span>
                <span style={{ color: T.textMuted, fontSize: 12.5 }}>{r.short}</span>
                <ArrowRight size={13} color={T.textFaint} />
                <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                  <select
                    value={mapped}
                    onChange={(e) => updateMapping(r.code, e.target.value)}
                    style={{
                      flex: 1,
                      padding: '6px 10px',
                      fontSize: 12.5,
                      color: T.text,
                      background: T.surface,
                      border: `1px solid ${T.lineStrong}`,
                      borderRadius: 6,
                      outline: 'none',
                      cursor: 'pointer',
                    }}
                  >
                    {POLICY_TYPES.map(p => (
                      <option key={p.key} value={p.key}>{p.label}</option>
                    ))}
                  </select>
                  <span
                    style={{
                      width: 8, height: 8, borderRadius: 999,
                      background: hasUrl ? '#22C55E' : '#CBD5E1',
                      flexShrink: 0,
                    }}
                    title={hasUrl ? 'Policy-URL hinterlegt' : 'Policy-URL fehlt'}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </Card>

      <div
        style={{
          display: 'flex', alignItems: 'center', gap: 10,
          padding: '10px 14px',
          background: T.soft,
          border: `1px solid ${T.lineFaint}`,
          borderRadius: 8,
          marginTop: 16,
          fontSize: 12.5, color: T.textMuted,
        }}
      >
        <span>Neue Chargeback-Reasons? Unsere Engine erkennt automatisch Visa- und Mastercard-Codes — Mappings werden bei Bedarf ergänzt.</span>
        <Link
          to="/Integrations"
          style={{
            marginLeft: 'auto',
            color: T.accent, textDecoration: 'none', fontWeight: 500,
            display: 'inline-flex', alignItems: 'center', gap: 4,
            whiteSpace: 'nowrap',
          }}
        >
          Card-Netzwerke <ArrowUpRight size={12} />
        </Link>
      </div>

      <SaveBar savedAt="gerade eben" />
    </SectionShell>
  );
}
