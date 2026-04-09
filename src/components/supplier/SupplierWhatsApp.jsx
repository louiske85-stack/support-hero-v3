import React, { useState } from 'react';

const initialMessages = [
  { from: 'Supplier CN', date: '02.04.2026 · 09:14', text: 'Order #DE-1070: recipient must pick it up themselves. DHL station Hannover. Tel: +49 511 123456.', self: false },
  { from: 'Support-Hero', date: '02.04.2026 · 09:16', text: 'Verstanden. Kunde wird automatisch per Email benachrichtigt mit Abhol-Details.', self: true },
  { from: 'Supplier CN', date: '03.04.2026 · 11:30', text: 'Order #DE-1044: wrong address, please provide correct address + phone number to redeliver.', self: false },
];

export default function SupplierWhatsApp() {
  const [messages, setMessages] = useState(initialMessages);
  const [input, setInput] = useState('');

  const send = () => {
    if (!input.trim()) return;
    setMessages(prev => [...prev, { from: 'Support-Hero', date: 'Jetzt', text: input, self: true }]);
    setInput('');
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      <div style={{ fontSize: 15, fontWeight: 600, color: '#0A2540' }}>WhatsApp — Supplier-Gruppe</div>
      <div style={{ background: '#fff', border: '1px solid #E3E3E0', borderRadius: 12, overflow: 'hidden' }}>
        {/* Chat header */}
        <div style={{ background: '#075E54', color: '#fff', padding: '14px 20px', display: 'flex', alignItems: 'center', gap: 12 }}>
          <div style={{ width: 36, height: 36, borderRadius: '50%', background: '#25D366', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 16 }}>💬</div>
          <div>
            <div style={{ fontWeight: 600, fontSize: 14 }}>Supplier CN Gruppe</div>
            <div style={{ fontSize: 12, opacity: 0.8 }}>+86 189 ****  · Aktiv</div>
          </div>
          <div style={{ marginLeft: 'auto', background: '#25D366', padding: '4px 12px', borderRadius: 20, fontSize: 11, fontWeight: 600 }}>● Verbunden</div>
        </div>

        {/* Messages */}
        <div style={{ padding: '20px 20px 12px', background: '#ECE5DD', minHeight: 300, maxHeight: 420, overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: 12 }}>
          {messages.map((m, i) => (
            <div key={i} style={{ display: 'flex', justifyContent: m.self ? 'flex-end' : 'flex-start' }}>
              <div style={{
                background: m.self ? '#DCF8C6' : '#fff',
                borderRadius: m.self ? '12px 12px 4px 12px' : '12px 12px 12px 4px',
                padding: '10px 14px',
                maxWidth: '70%',
                boxShadow: '0 1px 2px rgba(0,0,0,0.1)',
              }}>
                {!m.self && <div style={{ fontSize: 11, fontWeight: 700, color: '#075E54', marginBottom: 4 }}>{m.from}</div>}
                <div style={{ fontSize: 13, color: '#111', lineHeight: 1.5 }}>{m.text}</div>
                <div style={{ fontSize: 11, color: '#8898AA', marginTop: 4, textAlign: 'right' }}>{m.date}</div>
              </div>
            </div>
          ))}
        </div>

        {/* Input */}
        <div style={{ display: 'flex', gap: 10, padding: '12px 16px', borderTop: '1px solid #E3E3E0', background: '#F0F0EE' }}>
          <input
            value={input}
            onChange={e => setInput(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && send()}
            placeholder="Nachricht schreiben..."
            style={{ flex: 1, border: '1px solid #E3E3E0', borderRadius: 20, padding: '9px 16px', fontSize: 13, outline: 'none', background: '#fff' }}
          />
          <button onClick={send} style={{ background: '#25D366', color: '#fff', border: 'none', borderRadius: 20, padding: '9px 20px', fontSize: 13, fontWeight: 600, cursor: 'pointer' }}>
            Senden
          </button>
        </div>
      </div>
    </div>
  );
}