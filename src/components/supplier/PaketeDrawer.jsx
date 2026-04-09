import React, { useState } from 'react';
import { X } from 'lucide-react';

const STATUS_MAP = {
  'Pickup Required': { bg: '#FEF7EC', color: '#E5993E', dot: '#E5993E' },
  'SLA-Verstoß':     { bg: '#FDF0F2', color: '#DF1B41', dot: '#DF1B41' },
  'Adressproblem':   { bg: '#FEF7EC', color: '#E5993E', dot: '#E5993E' },
  'Return-Risiko':   { bg: '#FEF7EC', color: '#E5993E', dot: '#E5993E' },
  'Defekt offen':    { bg: '#FDF0F2', color: '#DF1B41', dot: '#DF1B41' },
  'In Transit':      { bg: '#EFF4FE', color: '#367CED', dot: '#367CED' },
  'Zugestellt':      { bg: '#EEFBF4', color: '#0CBF64', dot: '#0CBF64' },
  'Info erhalten':   { bg: '#F6F8FA', color: '#8898AA', dot: '#8898AA' },
};

const EVENTS_BY_STATUS = {
  'Pickup Required': [
    { label: 'Package arrived at DHL station', date: '05.04. 09:14', note: 'DHL Hannover — Abholung erforderlich', color: '#E5993E' },
    { label: 'Sortiert im Depot',              date: '04.04. 22:00', note: null, color: '#367CED' },
    { label: 'Abgabe beim Carrier',            date: '24.03. 14:00', note: null, color: '#0CBF64' },
    { label: 'Order versendet',                date: '24.03. 10:00', note: null, color: '#0CBF64' },
  ],
  'SLA-Verstoß': [
    { label: 'In transit — kein Update',       date: '29.03. 08:00', note: 'Letztes bekanntes Event', color: '#DF1B41' },
    { label: 'Hand over to airline',           date: '27.03. 12:00', note: null, color: '#367CED' },
    { label: 'Order versendet',                date: '20.03. 09:00', note: null, color: '#0CBF64' },
  ],
  'default': [
    { label: 'Letztes Tracking-Event',         date: '05.04. 14:00', note: null, color: '#367CED' },
    { label: 'In Transit',                     date: '03.04. 08:00', note: null, color: '#367CED' },
    { label: 'Order versendet',                date: '24.03. 10:00', note: null, color: '#0CBF64' },
  ],
};

const EMAIL_TPLS = {
  'Pickup Required':  (r) => `Betreff: Ihr Paket wartet auf Abholung\n\nHallo ${r.customer},\n\nIhr Paket (Order ${r.order}) liegt bei der DHL-Station und wartet auf Ihre Abholung. Bitte holen Sie es innerhalb von 2 Tagen ab, sonst wird es zurückgesendet.\n\nMit freundlichen Grüßen`,
  'Adressproblem':    (r) => `Betreff: Adresskorrektur benötigt\n\nHallo ${r.customer},\n\nDie Zustellung Ihrer Bestellung ${r.order} ist fehlgeschlagen. Bitte teilen Sie uns Ihre korrekte Adresse + Telefonnummer mit.\n\nMit freundlichen Grüßen`,
  'SLA-Verstoß':      (r) => `Betreff: Update zu Ihrer Bestellung ${r.order}\n\nHallo ${r.customer},\n\nwir entschuldigen uns für die Verzögerung. Ihr Paket befindet sich noch auf dem Weg und wir klären den Status aktiv mit dem Carrier.\n\nMit freundlichen Grüßen`,
  'default':          (r) => `Betreff: Update zu Ihrer Bestellung ${r.order}\n\nHallo ${r.customer},\n\nhiermit informieren wir Sie über den aktuellen Stand Ihrer Bestellung.\n\nMit freundlichen Grüßen`,
};

const WA_TPLS = {
  'Defekt offen':   (r) => `Hi, Defektmeldung für Order ${r.order}: ${r.problem} Tracking: ${r.tracking}. Bitte Ersatz freigeben.`,
  'SLA-Verstoß':    (r) => `Hi, SLA-Verstoß bei Order ${r.order} — ${r.transit} Tage in Transit. Tracking: ${r.tracking}. Bitte Status prüfen.`,
  'default':        (r) => `Hi, bitte Update zu Order ${r.order}. Tracking: ${r.tracking}. Letztes Event: ${r.evText}.`,
};

const CHAT = [
  { from: 'Supplier CN', text: 'Order {order}: package dispatched, tracking active.', self: false, time: '09:14' },
  { from: 'Support-Hero', text: 'Danke, wir informieren den Kunden.', self: true, time: '09:16' },
];

export default function PaketeDrawer({ row: r, onClose }) {
  const [tab, setTab]       = useState('details');
  const [emailOpen, setEO]  = useState(false);
  const [emailText, setET]  = useState('');
  const [waOpen, setWO]     = useState(false);
  const [copied, setCopied] = useState(false);

  const ss = STATUS_MAP[r.status] || { bg: '#F6F8FA', color: '#697386', dot: '#697386' };
  const events = EVENTS_BY_STATUS[r.status] || EVENTS_BY_STATUS['default'];

  const openEmail = () => {
    const fn = EMAIL_TPLS[r.status] || EMAIL_TPLS['default'];
    setET(fn(r)); setEO(true); setWO(false);
  };
  const openWA = () => { setWO(true); setEO(false); };
  const waMsg = () => { const fn = WA_TPLS[r.status] || WA_TPLS['default']; return fn(r); };
  const copy = () => { navigator.clipboard.writeText(waMsg()); setCopied(true); setTimeout(() => setCopied(false), 2000); };

  return (
    <>
      <div onClick={onClose} style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.04)', zIndex: 40 }} />
      <div style={{ position: 'fixed', top: 0, right: 0, bottom: 0, width: 480, background: '#FFFFFF', borderLeft: '1px solid #E3E3E0', zIndex: 50, display: 'flex', flexDirection: 'column', overflow: 'hidden', fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif' }}>

        {/* Header */}
        <div style={{ padding: '18px 20px', borderBottom: '1px solid #E3E3E0', flexShrink: 0 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
            <div>
              <div style={{ fontSize: 18, fontWeight: 700, color: '#0A2540' }}>{r.order}</div>
              <div style={{ fontSize: 13, color: '#697386', marginTop: 2 }}>{r.shop} · {r.customer}</div>
            </div>
            <button onClick={onClose} style={{ border: '1px solid #E3E3E0', borderRadius: 6, background: '#fff', cursor: 'pointer', width: 32, height: 32, display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#697386', flexShrink: 0 }}>
              <X size={15} strokeWidth={1.5} />
            </button>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginTop: 10 }}>
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4, padding: '3px 9px', borderRadius: 4, background: ss.bg, color: ss.color, fontSize: 12, fontWeight: 500 }}>
              <span style={{ width: 6, height: 6, borderRadius: '50%', background: ss.dot }} />{r.status}
            </span>
            <span style={{ background: '#F6F8FA', color: '#697386', fontSize: 11, fontWeight: 600, padding: '3px 9px', borderRadius: 4, border: '1px solid #E3E3E0' }}>{r.carrier}</span>
            <span style={{ fontSize: 12, color: '#425466' }}>{r.transit} Tage in Transit</span>
          </div>

          {/* Tabs */}
          <div style={{ display: 'flex', marginTop: 14, borderBottom: '1px solid #E3E3E0' }}>
            {[['details','Sendungsdetails'],['events','Ereignisse'],['komm','Kommunikation']].map(([k,l]) => (
              <button key={k} onClick={() => setTab(k)} style={{ padding: '7px 14px', background: 'none', border: 'none', borderBottom: tab===k ? '2px solid #635BFF' : '2px solid transparent', color: tab===k ? '#635BFF' : '#697386', fontWeight: tab===k ? 600 : 400, fontSize: 13, cursor: 'pointer', fontFamily: 'inherit', marginBottom: -1 }}>{l}</button>
            ))}
          </div>
        </div>

        {/* Body */}
        <div style={{ flex: 1, overflowY: 'auto', padding: 20 }}>

          {tab === 'details' && (
            <div>
              {[
                ['Tracking-Nr.', r.tracking, 'mono'],
                ['Carrier',      r.carrier],
                ['Shop',         r.shop],
                ['Kunde',        r.customer],
                ['Versanddatum', '24.03.2026'],
                ['Zugestellt / ETA', r.status === 'Zugestellt' ? r.evDate : 'ca. ' + (new Date(Date.now() + 3*86400000).toLocaleDateString('de-DE'))],
                ['Transit Tage', r.transit + ' Tage'],
                ['Vereinbarte Lieferzeit', '12 Tage'],
                ['SLA-Status', r.sla || '—'],
                ['Deadline', r.deadline !== '—' && r.deadline ? r.deadline : null],
              ].filter(row => row[2] !== null && row[1] !== null).map(([label, val, mono]) => val && (
                <div key={label} style={{ display: 'flex', justifyContent: 'space-between', padding: '9px 0', borderBottom: '1px solid #F6F8FA' }}>
                  <span style={{ fontSize: 12, color: '#697386' }}>{label}</span>
                  <span style={{ fontSize: 13, color: '#0A2540', fontWeight: 500, fontFamily: mono ? 'monospace' : 'inherit', textAlign: 'right', maxWidth: '60%', wordBreak: 'break-all' }}>{val}</span>
                </div>
              ))}

              {r.problem && (
                <div style={{ borderTop: '1px dashed #E3E3E0', marginTop: 14, paddingTop: 14 }}>
                  <div style={{ fontSize: 11, fontWeight: 600, color: '#697386', textTransform: 'uppercase', letterSpacing: '.05em', marginBottom: 8 }}>Problem</div>
                  <div style={{ background: '#F6F8FA', borderRadius: 6, padding: '12px', fontSize: 12, color: '#425466', lineHeight: 1.7 }}>{r.problem}</div>
                </div>
              )}

              <div style={{ display: 'flex', gap: 8, marginTop: 20 }}>
                <button onClick={openEmail} style={{ ...btnP, flex: 1 }}>Email an Kunde</button>
                <button onClick={openWA}    style={{ ...btnS, flex: 1 }}>An WhatsApp</button>
              </div>
              {emailOpen && (
                <div style={{ marginTop: 12, border: '1px solid #E3E3E0', borderRadius: 6, overflow: 'hidden' }}>
                  <div style={{ background: '#F6F8FA', padding: '7px 12px', fontSize: 12, color: '#697386', borderBottom: '1px solid #E3E3E0' }}>An: {r.customer}</div>
                  <textarea value={emailText} onChange={e => setET(e.target.value)} style={{ width: '100%', minHeight: 120, border: 'none', padding: '10px 12px', fontSize: 13, color: '#425466', resize: 'vertical', outline: 'none', boxSizing: 'border-box', fontFamily: 'inherit' }} />
                  <div style={{ padding: '8px 12px', borderTop: '1px solid #E3E3E0', display: 'flex', justifyContent: 'flex-end' }}><button style={btnP}>Senden</button></div>
                </div>
              )}
              {waOpen && (
                <div style={{ marginTop: 12, border: '1px solid #E3E3E0', borderRadius: 6, overflow: 'hidden' }}>
                  <div style={{ background: '#F6F8FA', padding: '7px 12px', fontSize: 12, color: '#697386', borderBottom: '1px solid #E3E3E0' }}>WhatsApp — Supplier CN</div>
                  <div style={{ padding: '12px', fontSize: 12, fontFamily: 'monospace', color: '#425466', lineHeight: 1.7, whiteSpace: 'pre-wrap' }}>{waMsg()}</div>
                  <div style={{ padding: '8px 12px', borderTop: '1px solid #E3E3E0', display: 'flex', justifyContent: 'flex-end' }}><button onClick={copy} style={btnS}>{copied ? '✓ Kopiert' : 'Kopieren'}</button></div>
                </div>
              )}
            </div>
          )}

          {tab === 'events' && (
            <div>
              {events.map((ev, i) => (
                <div key={i} style={{ display: 'flex', gap: 12, paddingBottom: i < events.length-1 ? 20 : 0, position: 'relative' }}>
                  {i < events.length-1 && <div style={{ position: 'absolute', left: 9, top: 18, bottom: 0, width: 1, background: '#E3E3E0' }} />}
                  <div style={{ width: 20, height: 20, borderRadius: '50%', background: ev.color, flexShrink: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', marginTop: 1 }}>
                    <span style={{ width: 8, height: 8, borderRadius: '50%', background: '#fff', display: 'block' }} />
                  </div>
                  <div>
                    <div style={{ fontSize: 13, fontWeight: 600, color: '#0A2540' }}>{ev.label}</div>
                    <div style={{ fontSize: 11, color: '#8898AA', marginTop: 2 }}>{ev.date}</div>
                    {ev.note && <div style={{ fontSize: 12, color: '#697386', marginTop: 3 }}>{ev.note}</div>}
                  </div>
                </div>
              ))}
            </div>
          )}

          {tab === 'komm' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              <div style={{ display: 'flex', gap: 8 }}>
                <button onClick={openEmail} style={{ ...btnS, flex: 1 }}>✉ Email an Kunde</button>
                <button onClick={openWA}    style={{ ...btnS, flex: 1 }}>💬 An WhatsApp</button>
              </div>
              {emailOpen && (
                <div style={{ border: '1px solid #E3E3E0', borderRadius: 6, overflow: 'hidden' }}>
                  <div style={{ background: '#F6F8FA', padding: '7px 12px', fontSize: 12, color: '#697386', borderBottom: '1px solid #E3E3E0' }}>An: {r.customer}</div>
                  <textarea value={emailText} onChange={e => setET(e.target.value)} style={{ width: '100%', minHeight: 130, border: 'none', padding: '10px 12px', fontSize: 13, color: '#425466', resize: 'vertical', outline: 'none', boxSizing: 'border-box', fontFamily: 'inherit' }} />
                  <div style={{ padding: '8px 12px', borderTop: '1px solid #E3E3E0', display: 'flex', justifyContent: 'flex-end' }}><button style={btnP}>Senden</button></div>
                </div>
              )}
              {waOpen && (
                <div style={{ border: '1px solid #E3E3E0', borderRadius: 6, overflow: 'hidden' }}>
                  <div style={{ background: '#F6F8FA', padding: '7px 12px', fontSize: 12, color: '#697386', borderBottom: '1px solid #E3E3E0' }}>Supplier CN Gruppe</div>
                  <div style={{ padding: '12px', fontSize: 12, fontFamily: 'monospace', color: '#425466', lineHeight: 1.7, whiteSpace: 'pre-wrap' }}>{waMsg()}</div>
                  <div style={{ padding: '8px 12px', borderTop: '1px solid #E3E3E0', display: 'flex', justifyContent: 'flex-end' }}><button onClick={copy} style={btnS}>{copied ? '✓ Kopiert' : 'Kopieren'}</button></div>
                </div>
              )}
              <div style={{ borderTop: '1px solid #E3E3E0', paddingTop: 14, marginTop: 4 }}>
                <div style={{ fontSize: 11, fontWeight: 600, color: '#8898AA', textTransform: 'uppercase', letterSpacing: '.05em', marginBottom: 10 }}>Verlauf</div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                  {CHAT.map((m, i) => (
                    <div key={i} style={{ display: 'flex', justifyContent: m.self ? 'flex-end' : 'flex-start' }}>
                      <div style={{ background: m.self ? '#F0EEFF' : '#F6F8FA', border: `1px solid ${m.self ? '#E3D9FF' : '#EDEDEB'}`, borderRadius: 8, padding: '8px 10px', maxWidth: '82%' }}>
                        {!m.self && <div style={{ fontSize: 10, color: '#8898AA', marginBottom: 2 }}>{m.from}</div>}
                        <div style={{ fontSize: 12, color: '#425466', lineHeight: 1.5 }}>{m.text.replace('{order}', r.order)}</div>
                        <div style={{ fontSize: 10, color: '#8898AA', marginTop: 3, textAlign: 'right' }}>{m.time}</div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </>
  );
}

const btnP = { background: '#635BFF', color: '#fff', border: 'none', borderRadius: 6, padding: '8px 14px', fontSize: 13, fontWeight: 500, cursor: 'pointer', fontFamily: 'inherit' };
const btnS = { background: '#fff', color: '#425466', border: '1px solid #E3E3E0', borderRadius: 6, padding: '8px 14px', fontSize: 13, cursor: 'pointer', fontFamily: 'inherit' };