import React, { useState } from 'react';
import {
  Check, Copy, Eye, EyeOff, Plus, Trash2, AlertCircle, ExternalLink,
} from 'lucide-react';
import SectionShell from './SectionShell';
import { Card, Explainer, SectionGroup, Field } from './primitives';
import { T } from '@/components/returns-settings/SettingsPageShell';

/* ====================================================================
   Webhooks & API — Dispute-Events-only. Provider-Katalog lebt in
   /Integrations (zentral), daher nur API-Keys + Dispute-Webhooks hier.
   ==================================================================== */

const DISPUTE_EVENTS = [
  { key: 'dispute.created',        label: 'dispute.created',        desc: 'Neuer Chargeback eingegangen' },
  { key: 'dispute.updated',        label: 'dispute.updated',        desc: 'Status-Änderung (z. B. Bank-Review)' },
  { key: 'dispute.evidence.submitted', label: 'dispute.evidence.submitted', desc: 'Rebuttal an den Issuer verschickt' },
  { key: 'dispute.won',            label: 'dispute.won',            desc: 'Dispute zurückgewonnen' },
  { key: 'dispute.lost',           label: 'dispute.lost',           desc: 'Dispute verloren' },
  { key: 'alert.received',         label: 'alert.received',         desc: 'Pre-Chargeback-Alert (Ethoca/Verifi)' },
  { key: 'alert.refunded',         label: 'alert.refunded',         desc: 'Alert automatisch refundet' },
  { key: 'webhook.test',           label: 'webhook.test',           desc: 'Test-Event zum Verifizieren' },
];

export function ApiSection() {
  const [showSecret, setShowSecret] = useState(false);
  const [keyGenerated, setKeyGenerated] = useState(false);
  const [copied, setCopied] = useState('');
  const [webhooks, setWebhooks] = useState([
    { id: 'wh_1', url: 'https://acme.de/webhooks/disputes', events: ['dispute.created', 'dispute.won'], status: 'active' },
  ]);

  const ACCESS_KEY = 'sh_pub_42ktPz9a8f4CuQwLmXrDnEvHs3Yb6Jk1';
  const SECRET_KEY = 'sh_sec_7BnR3TpW9QxVkLcYmEfGhJuN4S2D8PaZ';

  const handleCopy = (label, value) => {
    navigator.clipboard?.writeText(value);
    setCopied(label);
    setTimeout(() => setCopied(''), 1500);
  };

  return (
    <SectionShell
      activeKey="api"
      title="Webhooks & API"
      hint="Technische Integration für Dispute-Events. Alle Zahlungsanbieter und Shop-Systeme werden zentral in den Integrationen verwaltet."
      maxWidth={940}
    >
      <Explainer
        title="Nur Dispute-spezifische Events"
        body="Hier konfigurierst du API-Keys und Webhook-Endpoints für Chargeback- und Alert-Events. Payment-Processor-Connects gehören in die Integrationen-Seite."
      />

      {/* API Keys */}
      <Card>
        <SectionGroup
          title="API-Keys"
          sub="Für Aufrufe an die Dispute-API — Secret nur einmal sichtbar, sicher ablegen."
        >
          {!keyGenerated ? (
            <button
              onClick={() => setKeyGenerated(true)}
              style={{
                padding: '9px 16px',
                fontSize: 13, fontWeight: 600,
                color: '#fff', background: T.accent,
                border: 'none', borderRadius: 8,
                cursor: 'pointer',
              }}
            >
              Keys generieren
            </button>
          ) : (
            <div>
              <Field label="Access Key">
                <div
                  style={{
                    display: 'flex', alignItems: 'center', gap: 6,
                    padding: '9px 12px',
                    border: `1px solid ${T.lineStrong}`,
                    borderRadius: 8, background: T.soft,
                    fontFamily: 'ui-monospace, monospace', fontSize: 13, color: T.text,
                  }}
                >
                  <span style={{ flex: 1, overflow: 'hidden', textOverflow: 'ellipsis' }}>{ACCESS_KEY}</span>
                  <button
                    onClick={() => handleCopy('access', ACCESS_KEY)}
                    style={{ background: 'none', border: 'none', cursor: 'pointer', padding: 4 }}
                  >
                    {copied === 'access'
                      ? <Check size={14} color="#22C55E" />
                      : <Copy size={14} color={T.textMuted} />}
                  </button>
                </div>
              </Field>

              <Field label="Secret Key">
                <div
                  style={{
                    display: 'flex', alignItems: 'center', gap: 6,
                    padding: '9px 12px',
                    border: `1px solid ${T.lineStrong}`,
                    borderRadius: 8, background: T.soft,
                    fontFamily: 'ui-monospace, monospace', fontSize: 13, color: T.text,
                  }}
                >
                  <span style={{ flex: 1, overflow: 'hidden', textOverflow: 'ellipsis' }}>
                    {showSecret ? SECRET_KEY : '•'.repeat(40)}
                  </span>
                  <button
                    onClick={() => setShowSecret(s => !s)}
                    style={{ background: 'none', border: 'none', cursor: 'pointer', padding: 4 }}
                  >
                    {showSecret ? <EyeOff size={14} color={T.textMuted} /> : <Eye size={14} color={T.textMuted} />}
                  </button>
                  <button
                    onClick={() => handleCopy('secret', SECRET_KEY)}
                    style={{ background: 'none', border: 'none', cursor: 'pointer', padding: 4 }}
                  >
                    {copied === 'secret'
                      ? <Check size={14} color="#22C55E" />
                      : <Copy size={14} color={T.textMuted} />}
                  </button>
                </div>
              </Field>

              <div
                style={{
                  display: 'flex', alignItems: 'flex-start', gap: 10,
                  padding: '12px 14px',
                  background: '#FEF3C7',
                  border: '1px solid #FDE68A',
                  borderRadius: 8,
                  marginTop: 8,
                }}
              >
                <AlertCircle size={15} color="#A16207" style={{ marginTop: 1 }} />
                <div>
                  <div style={{ fontSize: 12.5, fontWeight: 600, color: '#78350F' }}>Keys sicher ablegen</div>
                  <div style={{ fontSize: 12, color: '#92400E', marginTop: 2 }}>
                    Speichere die Keys in einem Password-Manager oder Secret-Store. Nach Schließen dieser Seite ist der Secret-Key nicht mehr einsehbar.
                  </div>
                </div>
              </div>

              <div style={{ marginTop: 14, display: 'flex', alignItems: 'center', gap: 12 }}>
                <label style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 13, color: T.textBody, cursor: 'pointer' }}>
                  <input type="checkbox" />
                  HMAC-Signing für API-Requests erzwingen
                </label>
              </div>

              <div style={{ marginTop: 16 }}>
                <button
                  onClick={() => setKeyGenerated(false)}
                  style={{
                    padding: '7px 14px',
                    fontSize: 12.5, fontWeight: 500,
                    color: T.danger, background: T.surface,
                    border: `1px solid ${T.dangerSoft}`,
                    borderRadius: 8, cursor: 'pointer',
                  }}
                >
                  Widerrufen
                </button>
              </div>
            </div>
          )}
        </SectionGroup>

        <div style={{ fontSize: 12.5, color: T.textMuted, marginTop: 6 }}>
          <a
            href="https://docs.support-hero.io/api"
            target="_blank" rel="noreferrer"
            style={{ color: T.accent, textDecoration: 'none', display: 'inline-flex', alignItems: 'center', gap: 4 }}
          >
            API-Referenz öffnen <ExternalLink size={11} />
          </a>
        </div>
      </Card>

      {/* Webhooks */}
      <Card>
        <SectionGroup
          title="Webhook-Endpoints"
          sub="Empfange Chargeback- und Alert-Events in deinem Backend."
        >
          {webhooks.map(wh => (
            <div
              key={wh.id}
              style={{
                display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                padding: '12px 14px',
                border: `1px solid ${T.lineStrong}`,
                borderRadius: 8,
                marginBottom: 8,
              }}
            >
              <div style={{ overflow: 'hidden' }}>
                <div style={{ fontSize: 13, fontWeight: 500, color: T.text, fontFamily: 'ui-monospace, monospace' }}>
                  {wh.url}
                </div>
                <div style={{ fontSize: 11.5, color: T.textMuted, marginTop: 3, display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                  {wh.events.map(e => (
                    <span
                      key={e}
                      style={{
                        background: T.softer, padding: '1px 6px', borderRadius: 4,
                        fontFamily: 'ui-monospace, monospace',
                      }}
                    >
                      {e}
                    </span>
                  ))}
                </div>
              </div>
              <button
                onClick={() => setWebhooks(whs => whs.filter(w => w.id !== wh.id))}
                style={{ background: 'none', border: 'none', cursor: 'pointer', padding: 6 }}
              >
                <Trash2 size={14} color={T.textFaint} />
              </button>
            </div>
          ))}

          <button
            disabled={!keyGenerated}
            style={{
              padding: '9px 14px', marginTop: 4,
              fontSize: 13, fontWeight: 500,
              color: keyGenerated ? T.text : T.textFaint,
              background: T.surface,
              border: `1px dashed ${T.lineStrong}`,
              borderRadius: 8,
              cursor: keyGenerated ? 'pointer' : 'not-allowed',
              width: '100%',
              display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8,
            }}
          >
            <Plus size={14} /> Webhook hinzufügen
          </button>

          {!keyGenerated && (
            <div style={{ fontSize: 11.5, color: T.textFaint, marginTop: 6, textAlign: 'center' }}>
              Zuerst API-Keys generieren.
            </div>
          )}

          <div style={{ marginTop: 18 }}>
            <div style={{ fontSize: 12.5, fontWeight: 600, color: T.textBody, marginBottom: 8 }}>
              Verfügbare Dispute-Events
            </div>
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: '1fr 1fr',
                gap: 8,
              }}
            >
              {DISPUTE_EVENTS.map(e => (
                <div
                  key={e.key}
                  style={{
                    padding: '8px 10px',
                    border: `1px solid ${T.lineFaint}`,
                    borderRadius: 6,
                    background: T.soft,
                  }}
                >
                  <code
                    style={{
                      fontSize: 11.5, fontWeight: 600,
                      color: T.text,
                      fontFamily: 'ui-monospace, monospace',
                    }}
                  >
                    {e.label}
                  </code>
                  <div style={{ fontSize: 11.5, color: T.textMuted, marginTop: 2 }}>{e.desc}</div>
                </div>
              ))}
            </div>
          </div>
        </SectionGroup>
      </Card>
    </SectionShell>
  );
}
