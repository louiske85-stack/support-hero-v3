import React from 'react';

function formatTime(time) {
  if (!time) return '';
  if (time instanceof Date) {
    return time.toLocaleString('de-DE', { hour: '2-digit', minute: '2-digit' });
  }
  return String(time);
}

function CustomerMessage({ message }) {
  const name = message.senderName || 'Kunde';
  return (
    <div style={{ maxWidth: '80%' }}>
      <div style={{ display: 'flex', alignItems: 'baseline', gap: 6, marginBottom: 2 }}>
        <span style={{ fontSize: 12, fontWeight: 600, color: '#334155' }}>{name}</span>
        <span style={{ fontSize: 11, color: '#94A3B8' }}>{formatTime(message.time)}</span>
      </div>
      <div style={{
        fontSize: 13, lineHeight: 1.6, color: '#334155',
        background: '#F8FAFC', border: '1px solid #E2E8F0',
        borderRadius: 12, padding: '10px 14px',
      }}>
        {message.text}
      </div>
    </div>
  );
}

function OutboundMessage({ message }) {
  const isAI = message.sender === 'ai' || message.isAI;
  const name = isAI ? 'SupportHero' : (message.senderName || 'Agent');
  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end' }}>
      <div style={{ maxWidth: '80%' }}>
        <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'flex-end', gap: 6, marginBottom: 2 }}>
          <span style={{ fontSize: 11, color: '#94A3B8' }}>{formatTime(message.time)}</span>
          <span style={{ fontSize: 12, fontWeight: 600, color: '#334155' }}>{name}</span>
        </div>
        <div style={{
          fontSize: 13, lineHeight: 1.6, color: '#334155',
          background: '#FFFFFF', border: '1px solid #E2E8F0',
          borderRadius: 12, padding: '10px 14px',
        }}>
          {message.text}
        </div>
      </div>
    </div>
  );
}

function SystemEvent({ message }) {
  const text = message.text || message.label || '';
  return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6, padding: '8px 0' }}>
      <div style={{ flex: 1, height: 1, background: '#F1F5F9' }} />
      <span style={{ fontSize: 11, color: '#94A3B8', whiteSpace: 'nowrap', padding: '0 8px' }}>{text}</span>
      {message.time && <span style={{ fontSize: 11, color: '#94A3B8' }}>{formatTime(message.time)}</span>}
      <div style={{ flex: 1, height: 1, background: '#F1F5F9' }} />
    </div>
  );
}

function getSender(msg) {
  if (msg.type === 'event' || msg.type === 'system') return 'system';
  return msg.sender === 'customer' ? 'customer' : 'agent';
}

export default function ConversationMessages({ messages }) {
  if (!messages || messages.length === 0) {
    return (
      <div style={{
        flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center',
        color: '#94A3B8', fontSize: 13, background: '#FFFFFF',
      }}>
        Keine Nachrichten vorhanden
      </div>
    );
  }

  return (
    <div className="thin-scrollbar" style={{
      flex: 1, overflowY: 'auto', background: '#FFFFFF',
      padding: '16px 16px 12px',
    }}>
      <div style={{ display: 'flex', flexDirection: 'column' }}>
        {messages.map((msg, i) => {
          const prevSender = i > 0 ? getSender(messages[i - 1]) : null;
          const curSender = getSender(msg);
          const gap = prevSender && prevSender === curSender ? 4 : 12;

          if (msg.type === 'event' || msg.type === 'system') {
            return <div key={i} style={{ marginTop: i > 0 ? gap : 0 }}><SystemEvent message={msg} /></div>;
          }
          if (msg.sender === 'customer') {
            return <div key={i} style={{ marginTop: i > 0 ? gap : 0 }}><CustomerMessage message={msg} /></div>;
          }
          return <div key={i} style={{ marginTop: i > 0 ? gap : 0 }}><OutboundMessage message={msg} /></div>;
        })}
      </div>
    </div>
  );
}