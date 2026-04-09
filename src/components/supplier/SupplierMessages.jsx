import React, { useState } from 'react';

const INITIAL_MSGS = [
  { from: 'Supplier CN', text: 'Order #DE-1070: recipient must pick it up themselves. DHL station Hannover. Tel: +49 511 123456.', self: false, time: '02.04 · 09:14' },
  { from: 'Support-Hero', text: 'Verstanden. Kunde wird automatisch per Email benachrichtigt mit Abhol-Details.', self: true, time: '02.04 · 09:16' },
  { from: 'Supplier CN', text: 'Order #DE-1044: wrong address, please provide correct address + phone number to redeliver.', self: false, time: '03.04 · 11:30' },
  { from: 'Support-Hero', text: 'Wir fragen den Kunden nach der korrekten Adresse. Melden uns sobald wir eine Antwort haben.', self: true, time: '03.04 · 11:35' },
];

const SENT_MSGS = [
  { date: '05.04.2026', caseId: '#DE-1070', typ: 'Pickup-Hinweis', preview: 'Ihr Paket wartet auf Abholung bei DHL…', status: 'Gesendet' },
  { date: '03.04.2026', caseId: '#DE-1044', typ: 'Adresse anfragen', preview: 'Bitte teilen Sie uns Ihre korrekte Adresse…', status: 'Antwort erhalten' },
  { date: '02.04.2026', caseId: '#DE-1055', typ: 'Defekt melden', preview: 'Halterung defekt, Fotos angehängt…', status: 'Offen' },
];

const STATUS_COLORS = { 'Gesendet': { bg: '#EFF4FE', color: '#367CED' }, 'Antwort erhalten': { bg: '#EEFBF4', color: '#0CBF64' }, 'Offen': { bg: '#FEF7EC', color: '#E5993E' } };

export default function SupplierMessages() {
  const [msgs, setMsgs] = useState(INITIAL_MSGS);
  const [input, setInput] = useState('');
  const [defektOpen, setDefektOpen] = useState(false);

  const send = () => {
    if (!input.trim()) return;
    setMsgs(p => [...p, { from: 'Support-Hero', text: input, self: true, time: 'Jetzt' }]);
    setInput('');
  };

  return (
    <div style={{ padding: '24px 28px', display: 'flex', flexDirection: 'column', gap: 24 }}>
      <div style={{ fontSize: 16, fontWeight: 700, color: '#0A2540' }}>Nachrichten / WhatsApp</div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20, alignItems: 'start' }}>
        {/* WhatsApp Chat */}
        <div style={card}>
          <div style={{ fontSize: 13, fontWeight: 600, color: '#0A2540', marginBottom: 12 }}>WhatsApp Supplier-Gruppe</div>
          <div style={{ background: '#ECE5DD', borderRadius: 8, minHeight: 280, maxHeight: 340, overflowY: 'auto', padding: '12px', display: 'flex', flexDirection: 'column', gap: 10, marginBottom: 12 }}>
            {msgs.map((m, i) => (
              <div key={i} style={{ display: 'flex', justifyContent: m.self ? 'flex-end' : 'flex-start' }}>
                <div style={{ background: m.self ? '#F0EEFF' : '#fff', borderRadius: m.self ? '10px 10px 4px 10px' : '10px 10px 10px 4px', padding: '8px 12px', maxWidth: '80%', boxShadow: '0 1px 2px rgba(0,0,0,0.06)' }}>
                  {!m.self && <div style={{ fontSize: 11, fontWeight: 700, color: '#635BFF', marginBottom: 2 }}>{m.from}</div>}
                  <div style={{ fontSize: 13, color: '#0A2540', lineHeight: 1.5 }}>{m.text}</div>
                  <div style={{ fontSize: 11, color: '#8898AA', marginTop: 3, textAlign: 'right' }}>{m.time}</div>
                </div>
              </div>
            ))}
          </div>
          <div style={{ display: 'flex', gap: 8 }}>
            <input value={input} onChange={e => setInput(e.target.value)} onKeyDown={e => e.key === 'Enter' && send()} placeholder="Nachricht…" style={{ flex: 1, border: '1px solid #E3E3E0', borderRadius: 6, padding: '8px 12px', fontSize: 13, outline: 'none' }} />
            <button onClick={send} style={btnPrimary}>Senden</button>
          </div>
        </div>

        {/* Quick Actions */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <div style={card}>
            <div style={{ fontSize: 13, fontWeight: 600, color: '#0A2540', marginBottom: 12 }}>Schnell-Aktionen</div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              <QuickAction label="Pickup-Hinweis senden" sub="3 offene Pickup-Cases" onClick={() => alert('Pickup-Nachricht generiert für #DE-1070, #DE-1083, #DE-1091')} />
              <QuickAction label="Defekt melden" sub="Formular für neuen Defekt" onClick={() => setDefektOpen(p => !p)} />
              <QuickAction label="Adresse anfragen" sub="2 offene Adress-Cases" onClick={() => alert('Adress-Nachricht generiert für #DE-1044, #DE-1078')} />
            </div>
          </div>

          {defektOpen && (
            <div style={card}>
              <div style={{ fontSize: 13, fontWeight: 600, color: '#0A2540', marginBottom: 12 }}>Defekt melden</div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                <input placeholder="Order-ID (z.B. #DE-1090)" style={inputStyle} />
                <textarea placeholder="Problem-Beschreibung…" style={{ ...inputStyle, minHeight: 70, resize: 'vertical' }} />
                <div style={{ border: '2px dashed #E3E3E0', borderRadius: 6, padding: '12px', textAlign: 'center', fontSize: 13, color: '#8898AA', cursor: 'pointer' }}>📎 Foto / Video hochladen</div>
                <button style={btnPrimary}>An WhatsApp senden</button>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Sent messages table */}
      <div style={card}>
        <div style={{ fontSize: 13, fontWeight: 600, color: '#0A2540', marginBottom: 14 }}>Gesendete Nachrichten</div>
        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
          <thead>
            <tr style={{ background: '#F6F8FA' }}>
              {['Datum', 'Case-ID', 'Typ', 'Nachricht-Vorschau', 'Status'].map(h => <th key={h} style={thStyle}>{h}</th>)}
            </tr>
          </thead>
          <tbody>
            {SENT_MSGS.map((m, i) => (
              <tr key={i}>
                <td style={tdStyle}>{m.date}</td>
                <td style={{ ...tdStyle, fontWeight: 600, color: '#0A2540' }}>{m.caseId}</td>
                <td style={tdStyle}>{m.typ}</td>
                <td style={{ ...tdStyle, color: '#8898AA', maxWidth: 200, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{m.preview}</td>
                <td style={tdStyle}>
                  <span style={{ ...STATUS_COLORS[m.status], padding: '3px 9px', borderRadius: 20, fontSize: 12, fontWeight: 500 }}>{m.status}</span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function QuickAction({ label, sub, onClick }) {
  return (
    <button onClick={onClick} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', width: '100%', border: '1px solid #E3E3E0', borderRadius: 6, padding: '10px 14px', background: '#fff', cursor: 'pointer', textAlign: 'left' }}>
      <div>
        <div style={{ fontSize: 13, fontWeight: 600, color: '#0A2540' }}>{label}</div>
        <div style={{ fontSize: 12, color: '#8898AA', marginTop: 2 }}>{sub}</div>
      </div>
      <span style={{ color: '#635BFF', fontSize: 16 }}>→</span>
    </button>
  );
}

const card      = { background: '#fff', border: '1px solid #E3E3E0', borderRadius: 8, padding: '16px 20px' };
const btnPrimary = { background: '#635BFF', color: '#fff', border: 'none', borderRadius: 6, padding: '8px 14px', fontSize: 13, fontWeight: 600, cursor: 'pointer', whiteSpace: 'nowrap' };
const inputStyle = { width: '100%', border: '1px solid #E3E3E0', borderRadius: 6, padding: '8px 10px', fontSize: 13, outline: 'none', boxSizing: 'border-box', fontFamily: 'inherit' };
const thStyle   = { textAlign: 'left', fontSize: 11, fontWeight: 600, color: '#8898AA', textTransform: 'uppercase', letterSpacing: '0.05em', padding: '8px 12px', borderBottom: '1px solid #E3E3E0' };
const tdStyle   = { padding: '10px 12px', fontSize: 13, color: '#425466', borderBottom: '1px solid #F0F0EE' };