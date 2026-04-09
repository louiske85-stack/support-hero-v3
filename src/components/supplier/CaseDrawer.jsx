import React, { useState } from 'react';
import { X } from 'lucide-react';

const EMAIL_TPLS = {
  'Pickup Required':      (c) => `Betreff: Ihr Paket wartet auf Abholung\n\nHallo ${c.customer},\n\nIhr Paket (${c.id}) liegt bei der DHL-Station. Bitte holen Sie es innerhalb von 2 Tagen ab, sonst wird es zurückgesendet.\n\nMit freundlichen Grüßen`,
  'Adressproblem':        (c) => `Betreff: Adresskorrektur benötigt\n\nHallo ${c.customer},\n\nDie Zustellung Ihrer Bestellung ${c.id} ist fehlgeschlagen. Bitte teilen Sie uns Ihre korrekte Adresse + Telefonnummer mit.\n\nMit freundlichen Grüßen`,
  'default':              (c) => `Betreff: Update zu Ihrer Bestellung ${c.id}\n\nHallo ${c.customer},\n\nwir informieren Sie über den aktuellen Stand Ihrer Bestellung.\n\nMit freundlichen Grüßen`,
};

const WA_TPLS = {
  'Defekt offen':         (c) => `Hi, Defektmeldung für Order ${c.id}: ${c.desc}. Tracking: ${c.tracking}. Bitte Ersatz freigeben.`,
  'Claim in Bearbeitung': (c) => `Hi, Claim ${c.id} — ${c.desc}. Tracking: ${c.tracking}. Bitte Freigabe bestätigen.`,
  'default':              (c) => `Hi, bitte Update zu Order ${c.id} — ${c.desc}. Tracking: ${c.tracking}.`,
};

const HISTORY = [
  { from: 'Supplier CN', text: 'Order {id}: Package dispatched, tracking active.', self: false, time: '09:14' },
  { from: 'Support-Hero', text: 'Danke, Kunde wird informiert.', self: true, time: '09:16' },
];

const TIMELINE = [
  { label: 'Order eingegangen',         date: '28.03.2026 · 10:00', color: '#635BFF' },
  { label: 'Übergabe an Carrier',       date: '29.03.2026 · 08:30', color: '#0CBF64' },
  { label: 'Tracking-Update',           date: '31.03.2026 · 14:00', color: '#367CED' },
  { label: 'Problem erkannt',           date: '02.04.2026 · 14:00', color: '#E5993E' },
  { label: 'Nachricht an Kunde',        date: '02.04.2026 · 14:05', color: '#367CED' },
  { label: 'Antwort vom Supplier',      date: '03.04.2026 · 09:20', color: '#0CBF64' },
];

export default function CaseDrawer({ c, onClose }) {
  const [tab, setTab] = useState('details');
  const [emailOpen, setEmailOpen] = useState(false);
  const [emailText, setEmailText] = useState('');
  const [waOpen, setWaOpen]   = useState(false);
  const [copied, setCopied]   = useState(false);

  const openEmail = () => {
    const fn = EMAIL_TPLS[c.status] || EMAIL_TPLS['default'];
    setEmailText(fn(c));
    setEmailOpen(true); setWaOpen(false);
  };
  const openWa = () => { setWaOpen(true); setEmailOpen(false); };
  const waMsg = () => { const fn = WA_TPLS[c.status] || WA_TPLS['default']; return fn(c); };
  const copy = () => { navigator.clipboard.writeText(waMsg()); setCopied(true); setTimeout(() => setCopied(false), 2000); };

  return (
    <>
      <div onClick={onClose} style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.04)', zIndex: 40 }} />
      <div style={{ position: 'fixed', top: 0, right: 0, bottom: 0, width: 400, background: '#FFFFFF', borderLeft: '1px solid #E3E3E0', zIndex: 50, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>

        {/* Header */}
        <div style={{ padding: '16px 20px', borderBottom: '1px solid #E3E3E0', flexShrink: 0 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
            <div>
              <span style={{ fontSize: 15, fontWeight: 700, color: '#0A2540' }}>{c.id}</span>
              <span style={{ fontSize: 13, color: '#8898AA', marginLeft: 8 }}>{c.shop}</span>
              <div style={{ marginTop: 8 }}>
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5, background: c.sBg, color: c.sColor, padding: '3px 8px', borderRadius: 4, fontSize: 12, fontWeight: 500 }}>
                  <span style={{ width: 6, height: 6, borderRadius: '50%', background: c.sDot }} />
                  {c.status}
                </span>
              </div>
            </div>
            <button onClick={onClose} style={{ background: 'none', border: 'none', cursor: 'pointer', padding: 4, color: '#8898AA' }}>
              <X size={16} strokeWidth={1.5} />
            </button>
          </div>
          {/* Tabs */}
          <div style={{ display: 'flex', marginTop: 14, borderBottom: '1px solid #E3E3E0' }}>
            {[['details','Details'],['komm','Kommunikation'],['verlauf','Verlauf']].map(([k, l]) => (
              <button key={k} onClick={() => setTab(k)} style={{ padding: '6px 12px', background: 'none', border: 'none', borderBottom: tab === k ? '2px solid #635BFF' : '2px solid transparent', color: tab === k ? '#635BFF' : '#697386', fontWeight: tab === k ? 600 : 400, fontSize: 13, cursor: 'pointer', marginBottom: -1 }}>
                {l}
              </button>
            ))}
          </div>
        </div>

        {/* Body */}
        <div style={{ flex: 1, overflowY: 'auto', padding: '20px' }}>

          {tab === 'details' && (
            <div>
              {[
                ['Order-ID', c.id],
                ['Tracking', c.tracking, true],
                ['Carrier', c.carrier],
                ['Lieferdatum', c.delivery],
                ['Vereinbarte Lieferzeit', '12 Tage'],
                ['SLA-Status', c.sla],
                ['Kundenname', c.customer],
                ['Kunden-Email', c.email],
              ].map(([label, val, link]) => (
                <div key={label} style={{ display: 'flex', justifyContent: 'space-between', padding: '9px 0', borderBottom: '1px solid #F6F8FA' }}>
                  <span style={{ fontSize: 13, color: '#697386' }}>{label}</span>
                  {link
                    ? <a href={`https://www.dhl.de/de/privatkunden/pakete-empfangen/verfolgen.html?idc=${val}`} target="_blank" rel="noreferrer" style={{ fontSize: 13, color: '#635BFF', fontFamily: 'monospace' }}>{val}</a>
                    : <span style={{ fontSize: 13, color: '#0A2540', fontWeight: 500 }}>{val}</span>}
                </div>
              ))}
              <div style={{ borderTop: '1px dashed #E3E3E0', marginTop: 12, paddingTop: 12 }}>
                <div style={{ fontSize: 12, color: '#697386', marginBottom: 6, textTransform: 'uppercase', letterSpacing: '0.05em', fontWeight: 600 }}>Problem</div>
                <div style={{ fontSize: 13, color: '#425466', lineHeight: 1.7 }}>{c.problem}</div>
              </div>
            </div>
          )}

          {tab === 'komm' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              <div style={{ display: 'flex', gap: 8 }}>
                <button onClick={openEmail} style={{ ...btnSec, flex: 1 }}>✉ Email an Kunde</button>
                <button onClick={openWa}    style={{ ...btnSec, flex: 1 }}>💬 An WhatsApp</button>
              </div>

              {emailOpen && (
                <div style={{ border: '1px solid #E3E3E0', borderRadius: 6, overflow: 'hidden' }}>
                  <div style={{ background: '#F6F8FA', padding: '7px 12px', fontSize: 12, color: '#697386', borderBottom: '1px solid #E3E3E0' }}>An: {c.email}</div>
                  <textarea value={emailText} onChange={e => setEmailText(e.target.value)} style={{ width: '100%', minHeight: 130, border: 'none', padding: '10px 12px', fontSize: 13, color: '#425466', resize: 'vertical', outline: 'none', boxSizing: 'border-box', fontFamily: 'inherit' }} />
                  <div style={{ padding: '8px 12px', borderTop: '1px solid #E3E3E0', display: 'flex', justifyContent: 'flex-end' }}>
                    <button style={btnPrimary}>Senden</button>
                  </div>
                </div>
              )}

              {waOpen && (
                <div style={{ border: '1px solid #E3E3E0', borderRadius: 6, overflow: 'hidden' }}>
                  <div style={{ background: '#F6F8FA', padding: '7px 12px', fontSize: 12, color: '#697386', borderBottom: '1px solid #E3E3E0' }}>Supplier CN Gruppe</div>
                  <div style={{ padding: '12px', fontSize: 13, color: '#425466', lineHeight: 1.7, fontFamily: 'monospace', whiteSpace: 'pre-wrap' }}>{waMsg()}</div>
                  <div style={{ padding: '8px 12px', borderTop: '1px solid #E3E3E0', display: 'flex', justifyContent: 'flex-end' }}>
                    <button onClick={copy} style={btnSec}>{copied ? '✓ Kopiert' : 'Kopieren'}</button>
                  </div>
                </div>
              )}

              <div style={{ borderTop: '1px solid #E3E3E0', paddingTop: 14, marginTop: 4 }}>
                <div style={{ fontSize: 12, fontWeight: 600, color: '#8898AA', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: 10 }}>Bisherige Nachrichten</div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                  {HISTORY.map((m, i) => (
                    <div key={i} style={{ display: 'flex', justifyContent: m.self ? 'flex-end' : 'flex-start' }}>
                      <div style={{ background: m.self ? '#F0EEFF' : '#F6F8FA', borderRadius: 8, padding: '8px 12px', maxWidth: '80%' }}>
                        {!m.self && <div style={{ fontSize: 11, color: '#8898AA', marginBottom: 2 }}>{m.from}</div>}
                        <div style={{ fontSize: 13, color: '#425466' }}>{m.text.replace('{id}', c.id)}</div>
                        <div style={{ fontSize: 11, color: '#8898AA', marginTop: 4, textAlign: 'right' }}>{m.time}</div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {tab === 'verlauf' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 0 }}>
              {TIMELINE.map((t, i) => (
                <div key={i} style={{ display: 'flex', gap: 12, paddingBottom: i < TIMELINE.length - 1 ? 20 : 0, position: 'relative' }}>
                  {i < TIMELINE.length - 1 && <div style={{ position: 'absolute', left: 7, top: 16, bottom: 0, width: 1, background: '#E3E3E0' }} />}
                  <div style={{ width: 15, height: 15, borderRadius: '50%', background: t.color, flexShrink: 0, marginTop: 1 }} />
                  <div>
                    <div style={{ fontSize: 13, color: '#425466', fontWeight: 500 }}>{t.label}</div>
                    <div style={{ fontSize: 12, color: '#8898AA', marginTop: 2 }}>{t.date}</div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {c.cta && (
          <div style={{ padding: '14px 20px', borderTop: '1px solid #E3E3E0', flexShrink: 0 }}>
            <button style={{ ...btnPrimary, width: '100%', padding: '10px', fontSize: 14 }}>{c.cta} →</button>
          </div>
        )}
      </div>
    </>
  );
}

const btnPrimary = { background: '#635BFF', color: '#fff', border: 'none', borderRadius: 6, padding: '7px 14px', fontSize: 13, fontWeight: 600, cursor: 'pointer' };
const btnSec     = { background: '#fff', color: '#425466', border: '1px solid #E3E3E0', borderRadius: 6, padding: '7px 12px', fontSize: 13, cursor: 'pointer' };