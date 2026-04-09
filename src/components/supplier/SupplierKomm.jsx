import React, { useState } from 'react';

const INIT_MSGS = [
  { from: 'Supplier CN', text: 'Order #DE-1070: recipient must pick it up themselves. DHL station Hannover. Tel: +49 511 123456.', self: false, time: '09:14' },
  { from: 'Support-Hero', text: 'Verstanden. Kunde wird automatisch benachrichtigt.', self: true, time: '09:16' },
  { from: 'Supplier CN', text: 'Order #DE-1044: wrong address, please provide correct address + phone number.', self: false, time: '11:30' },
];

const LAST_MAILS = [
  { date: '05.04 · 10:14', customer: 'Anna Schmidt', typ: 'Pickup-Erinnerung',      status: 'Gesendet' },
  { date: '04.04 · 08:00', customer: 'Max Müller',   typ: 'Verspätungs-Hinweis',   status: 'Gesendet' },
  { date: '04.04 · 07:55', customer: 'Klaus Bauer',  typ: 'Zustellungsbestätigung', status: 'Gesendet' },
  { date: '02.04 · 14:30', customer: 'Sandra Lange', typ: 'Rücksendungs-Warnung',  status: 'Offen' },
];

const TOGGLES_INIT = [
  { key: 'pickup',   label: 'Pickup-Erinnerung',       desc: 'Automatisch wenn Tracking = pickup_required', on: true,  hasInput: false },
  { key: 'versand',  label: 'Versandbestätigung',       desc: 'Bei Übergabe an Carrier',                    on: true,  hasInput: false },
  { key: 'verspaet', label: 'Verspätungs-Hinweis',      desc: 'Bei SLA-Überschreitung ab Tag',             on: false, hasInput: true, inputVal: '3', unit: 'Tagen' },
  { key: 'return',   label: 'Rücksendungs-Warnung',     desc: 'X Tage vor Return-Deadline',                on: true,  hasInput: true, inputVal: '2', unit: 'Tagen' },
  { key: 'delivered',label: 'Zustellungsbestätigung',   desc: 'Bei Status = delivered',                    on: true,  hasInput: false },
];

export default function SupplierKomm() {
  const [msgs, setMsgs] = useState(INIT_MSGS);
  const [input, setInput] = useState('');
  const [toggles, setToggles] = useState(TOGGLES_INIT);
  const [openQuick, setOpenQuick] = useState(null); // 'pickup' | 'defekt' | 'adresse'
  const [defektId, setDefektId] = useState('');
  const [defektDesc, setDefektDesc] = useState('');

  const send = () => {
    if (!input.trim()) return;
    setMsgs(p => [...p, { from: 'Support-Hero', text: input, self: true, time: 'Jetzt' }]);
    setInput('');
  };

  const toggleT = (key) => setToggles(p => p.map(t => t.key === key ? { ...t, on: !t.on } : t));
  const setInputVal = (key, val) => setToggles(p => p.map(t => t.key === key ? { ...t, inputVal: val } : t));

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%', overflow: 'hidden' }}>
      {/* Topbar */}
      <div style={{ height: 64, borderBottom: '1px solid #E3E3E0', padding: '0 28px', display: 'flex', flexDirection: 'column', justifyContent: 'center', flexShrink: 0 }}>
        <div style={{ fontSize: 16, fontWeight: 600, color: '#0A2540' }}>Kommunikation</div>
        <div style={{ fontSize: 13, color: '#697386', marginTop: 2 }}>WhatsApp-Gruppe und automatische Kunden-Mails</div>
      </div>

      <div style={{ flex: 1, overflowY: 'auto', padding: '24px 28px' }}>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20, alignItems: 'start' }}>

          {/* Card links — WhatsApp */}
          <div style={card}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 14 }}>
              <span style={{ fontSize: 13, fontWeight: 600, color: '#0A2540' }}>WhatsApp — Supplier CN</span>
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5, background: '#EEFBF4', color: '#0CBF64', padding: '2px 8px', borderRadius: 4, fontSize: 12, fontWeight: 500 }}>
                <span style={{ width: 5, height: 5, borderRadius: '50%', background: '#0CBF64' }} /> Verbunden
              </span>
            </div>

            {/* Chat */}
            <div style={{ background: '#F6F8FA', borderRadius: 6, minHeight: 280, maxHeight: 340, overflowY: 'auto', padding: '12px', display: 'flex', flexDirection: 'column', gap: 8, marginBottom: 12 }}>
              {msgs.map((m, i) => (
                <div key={i} style={{ display: 'flex', justifyContent: m.self ? 'flex-end' : 'flex-start' }}>
                  <div style={{ background: m.self ? '#F0EEFF' : '#FFFFFF', border: `1px solid ${m.self ? '#E3D9FF' : '#E3E3E0'}`, borderRadius: 8, padding: '8px 10px', maxWidth: '82%' }}>
                    {!m.self && <div style={{ fontSize: 11, color: '#8898AA', marginBottom: 2 }}>{m.from}</div>}
                    <div style={{ fontSize: 13, color: '#425466', lineHeight: 1.5 }}>{m.text}</div>
                    <div style={{ fontSize: 11, color: '#8898AA', marginTop: 3, textAlign: 'right' }}>{m.time}</div>
                  </div>
                </div>
              ))}
            </div>

            {/* Input */}
            <div style={{ display: 'flex', gap: 8, marginBottom: 16 }}>
              <input value={input} onChange={e => setInput(e.target.value)} onKeyDown={e => e.key === 'Enter' && send()} placeholder="Nachricht..." style={{ flex: 1, border: '1px solid #E3E3E0', borderRadius: 6, height: 36, padding: '0 10px', fontSize: 13, outline: 'none' }} />
              <button onClick={send} style={btnPrimary}>Senden</button>
            </div>

            {/* Schnell-Aktionen */}
            <div style={{ borderTop: '1px solid #E3E3E0', paddingTop: 14 }}>
              <div style={{ fontSize: 13, fontWeight: 600, color: '#0A2540', marginBottom: 10 }}>Schnell-Aktionen</div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                {[
                  { key: 'pickup',  label: 'Alle Pickup-Cases melden (3)',  preview: 'Hi, offene Pickup-Cases: #DE-1070, #DE-1083, #DE-1091. Bitte Kunden-Kontakt bestätigen.' },
                  { key: 'defekt',  label: 'Defekt melden' },
                  { key: 'adresse', label: 'Adresse anfragen (2)',           preview: 'Hi, für Orders #DE-1044, #DE-1078 benötigen wir die korrekte Adresse + Telefonnummer.' },
                ].map(qa => (
                  <div key={qa.key}>
                    <button onClick={() => setOpenQuick(openQuick === qa.key ? null : qa.key)} style={{ ...btnSec, width: '100%', textAlign: 'left' }}>{qa.label}</button>
                    {openQuick === qa.key && qa.preview && (
                      <div style={{ marginTop: 8, border: '1px solid #E3E3E0', borderRadius: 6, overflow: 'hidden' }}>
                        <div style={{ background: '#F6F8FA', padding: '8px 12px', fontSize: 13, color: '#425466' }}>{qa.preview}</div>
                        <div style={{ padding: '8px 12px', borderTop: '1px solid #E3E3E0', display: 'flex', justifyContent: 'flex-end' }}>
                          <button style={btnPrimary}>Senden</button>
                        </div>
                      </div>
                    )}
                    {openQuick === 'defekt' && qa.key === 'defekt' && (
                      <div style={{ marginTop: 8, border: '1px solid #E3E3E0', borderRadius: 6, padding: 12, display: 'flex', flexDirection: 'column', gap: 8 }}>
                        <input value={defektId} onChange={e => setDefektId(e.target.value)} placeholder="Order-ID" style={inputSt} />
                        <textarea value={defektDesc} onChange={e => setDefektDesc(e.target.value)} placeholder="Problem-Beschreibung..." style={{ ...inputSt, minHeight: 60, resize: 'vertical' }} />
                        {defektId && <div style={{ background: '#F6F8FA', borderRadius: 6, padding: '8px 10px', fontSize: 12, color: '#425466', fontFamily: 'monospace' }}>Hi, Defekt bei Order {defektId}: {defektDesc || '...'}</div>}
                        <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
                          <button style={btnPrimary}>An WhatsApp senden</button>
                        </div>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Card rechts — Auto-Mails */}
          <div style={card}>
            <div style={{ fontSize: 13, fontWeight: 600, color: '#0A2540', marginBottom: 4 }}>Automatische Kunden-Mails</div>
            <div style={{ fontSize: 13, color: '#697386', marginBottom: 14 }}>Werden automatisch ausgelöst — ohne manuelle Aktion</div>

            {toggles.map((t, i) => (
              <div key={t.key} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '12px 0', borderBottom: i < toggles.length - 1 ? '1px solid #EDEDEB' : 'none' }}>
                <div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                    <span style={{ fontSize: 13, fontWeight: 600, color: '#0A2540' }}>{t.label}</span>
                    {t.hasInput && (
                      <>
                        <input value={t.inputVal} onChange={e => setInputVal(t.key, e.target.value)} style={{ width: 36, border: '1px solid #E3E3E0', borderRadius: 5, padding: '2px 6px', fontSize: 13, textAlign: 'center', outline: 'none' }} />
                        <span style={{ fontSize: 12, color: '#697386' }}>{t.unit}</span>
                      </>
                    )}
                  </div>
                  <div style={{ fontSize: 12, color: '#697386', marginTop: 2 }}>{t.desc}</div>
                </div>
                <Toggle on={t.on} onToggle={() => toggleT(t.key)} />
              </div>
            ))}

            {/* Last mails */}
            <div style={{ borderTop: '1px solid #E3E3E0', marginTop: 14, paddingTop: 14 }}>
              <div style={{ fontSize: 13, fontWeight: 600, color: '#0A2540', marginBottom: 10 }}>Letzte gesendete Mails</div>
              <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                <thead>
                  <tr style={{ background: '#F6F8FA' }}>
                    {['Datum', 'Kunde', 'Typ', 'Status'].map(h => <th key={h} style={thSt}>{h}</th>)}
                  </tr>
                </thead>
                <tbody>
                  {LAST_MAILS.map((m, i) => (
                    <tr key={i}>
                      <td style={{ ...tdSt, color: '#8898AA', whiteSpace: 'nowrap' }}>{m.date}</td>
                      <td style={{ ...tdSt, color: '#0A2540', fontWeight: 500 }}>{m.customer}</td>
                      <td style={tdSt}>{m.typ}</td>
                      <td style={tdSt}>
                        <span style={{ background: m.status === 'Gesendet' ? '#EEFBF4' : '#FEF7EC', color: m.status === 'Gesendet' ? '#0CBF64' : '#E5993E', padding: '2px 8px', borderRadius: 4, fontSize: 12, fontWeight: 500 }}>{m.status}</span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function Toggle({ on, onToggle }) {
  return (
    <div onClick={onToggle} style={{ width: 38, height: 20, borderRadius: 10, background: on ? '#635BFF' : '#D1D5DB', cursor: 'pointer', position: 'relative', flexShrink: 0, transition: 'background 0.2s' }}>
      <div style={{ position: 'absolute', top: 2, left: on ? 20 : 2, width: 16, height: 16, borderRadius: '50%', background: '#fff', transition: 'left 0.2s', boxShadow: '0 1px 2px rgba(0,0,0,0.2)' }} />
    </div>
  );
}

const card     = { background: '#fff', border: '1px solid #E3E3E0', borderRadius: 8, padding: '18px 20px' };
const btnPrimary = { background: '#635BFF', color: '#fff', border: 'none', borderRadius: 6, padding: '7px 14px', fontSize: 13, fontWeight: 600, cursor: 'pointer', whiteSpace: 'nowrap' };
const btnSec   = { background: '#fff', color: '#425466', border: '1px solid #E3E3E0', borderRadius: 6, padding: '7px 12px', fontSize: 13, cursor: 'pointer' };
const inputSt  = { width: '100%', border: '1px solid #E3E3E0', borderRadius: 6, padding: '7px 10px', fontSize: 13, outline: 'none', boxSizing: 'border-box', fontFamily: 'inherit' };
const thSt     = { textAlign: 'left', fontSize: 11, fontWeight: 600, color: '#8898AA', textTransform: 'uppercase', letterSpacing: '0.04em', padding: '6px 8px', borderBottom: '1px solid #E3E3E0' };
const tdSt     = { padding: '8px 8px', fontSize: 12, color: '#425466', borderBottom: '1px solid #F0F0EE' };