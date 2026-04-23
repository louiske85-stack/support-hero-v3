import React, { useRef, useEffect, memo } from 'react';
import { Paperclip } from 'lucide-react';

function formatTime(time) {
  if (!time) return '';
  const d = time instanceof Date ? time : new Date(time);
  if (Number.isNaN(d.getTime())) return String(time);
  return d.toLocaleTimeString('de-DE', { hour: '2-digit', minute: '2-digit' });
}

function dayKey(time) {
  if (!time) return 'unknown';
  const d = time instanceof Date ? time : new Date(time);
  if (Number.isNaN(d.getTime())) return 'unknown';
  return `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`;
}

function formatDaySeparator(time) {
  if (!time) return '';
  const d = time instanceof Date ? time : new Date(time);
  if (Number.isNaN(d.getTime())) return '';
  const today = new Date();
  const yesterday = new Date(Date.now() - 86400000);
  if (dayKey(d) === dayKey(today)) return 'Heute';
  if (dayKey(d) === dayKey(yesterday)) return 'Gestern';
  return d.toLocaleDateString('de-DE', { weekday: 'long', day: '2-digit', month: '2-digit', year: 'numeric' });
}

// Einfacher, sicherer URL-Linkifier: zerlegt den Text in Text/URL-Chunks.
// Nur http/https wird akzeptiert (Fix Sec2 — kein javascript:-URL möglich, da Regex
// nur http(s) matched).
function renderWithLinks(text) {
  if (!text) return null;
  const re = /(https?:\/\/[^\s<]+[^\s<.,;:!?()])/g;
  const parts = text.split(re);
  return parts.map((part, i) => {
    if (i % 2 === 1) {
      return (
        <a
          key={i}
          href={part}
          target="_blank"
          rel="noopener noreferrer"
          style={{ color: '#6366F1', textDecoration: 'underline', wordBreak: 'break-all' }}
        >
          {part}
        </a>
      );
    }
    return part;
  });
}

function AttachmentChip({ name }) {
  return (
    <span style={{
      display: 'inline-flex', alignItems: 'center', gap: 5,
      padding: '3px 7px 3px 6px',
      background: '#F1F5F9', border: '1px solid #E2E8F0',
      borderRadius: 6,
      fontSize: 11, color: '#334155',
      marginTop: 6, marginRight: 4,
    }}>
      <Paperclip size={10} color="#94A3B8" strokeWidth={1.8} />
      {name}
    </span>
  );
}

const CustomerMessage = memo(function CustomerMessage({ message }) {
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
        {renderWithLinks(message.text)}
        {message.attachments?.length > 0 && (
          <div style={{ marginTop: 2 }}>
            {message.attachments.map((a, i) => (
              <AttachmentChip key={i} name={typeof a === 'string' ? a : a.name} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
});

const OutboundMessage = memo(function OutboundMessage({ message }) {
  const isAI = message.sender === 'ai' || message.isAI;
  const name = isAI ? 'SupportHero' : (message.senderName || 'Agent');
  // F17: CC/BCC/From anzeigen wenn bekannt — transparent machen wer die Mail bekam.
  const hasHeaders = message.cc || message.bcc || message.from;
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
          {hasHeaders && (
            <div style={{
              fontSize: 10.5, color: '#94A3B8',
              paddingBottom: 6, marginBottom: 6,
              borderBottom: '1px dashed #F1F5F9',
              display: 'flex', flexDirection: 'column', gap: 1,
            }}>
              {message.from && <span><strong style={{ fontWeight: 600, color: '#64748B' }}>Von:</strong> {message.from}</span>}
              {message.cc && <span><strong style={{ fontWeight: 600, color: '#64748B' }}>CC:</strong> {message.cc}</span>}
              {message.bcc && <span><strong style={{ fontWeight: 600, color: '#64748B' }}>BCC:</strong> {message.bcc}</span>}
            </div>
          )}
          {renderWithLinks(message.text)}
          {message.attachments?.length > 0 && (
            <div style={{ marginTop: 2 }}>
              {message.attachments.map((a, i) => (
                <AttachmentChip key={i} name={typeof a === 'string' ? a : a.name} />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
});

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

function DaySeparator({ label }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '10px 0 4px' }}>
      <div style={{ flex: 1, height: 1, background: '#F1F5F9' }} />
      <span style={{
        fontSize: 10, fontWeight: 600, color: '#94A3B8',
        textTransform: 'uppercase', letterSpacing: '0.05em',
      }}>{label}</span>
      <div style={{ flex: 1, height: 1, background: '#F1F5F9' }} />
    </div>
  );
}

function getSender(msg) {
  if (msg.type === 'event' || msg.type === 'system') return 'system';
  return msg.sender === 'customer' ? 'customer' : 'agent';
}

export default function ConversationMessages({ messages }) {
  const scrollRef = useRef(null);
  const lastCountRef = useRef(0);
  const userScrolledUpRef = useRef(false);

  // Auto-scroll zum Ende — aber nur wenn der User nicht selbst nach oben gescrollt hat.
  // Threshold: 120px vom Boden → "user ist unten", auto-scroll greift.
  useEffect(() => {
    const el = scrollRef.current;
    if (!el) return;
    const prevCount = lastCountRef.current;
    const newCount = messages?.length || 0;
    if (newCount > prevCount) {
      const nearBottom = el.scrollHeight - el.scrollTop - el.clientHeight < 120;
      if (nearBottom || !userScrolledUpRef.current || prevCount === 0) {
        el.scrollTop = el.scrollHeight;
        userScrolledUpRef.current = false;
      }
    }
    lastCountRef.current = newCount;
  }, [messages]);

  const onScroll = (e) => {
    const el = e.currentTarget;
    const nearBottom = el.scrollHeight - el.scrollTop - el.clientHeight < 120;
    userScrolledUpRef.current = !nearBottom;
  };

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

  // Gruppieren für Day-Separator.
  const rendered = [];
  let lastDay = null;
  messages.forEach((msg, i) => {
    const thisDay = dayKey(msg.time);
    if (thisDay !== lastDay && thisDay !== 'unknown') {
      const label = formatDaySeparator(msg.time);
      if (label) rendered.push(<DaySeparator key={`sep-${thisDay}-${i}`} label={label} />);
      lastDay = thisDay;
    }
    const prevSender = i > 0 ? getSender(messages[i - 1]) : null;
    const curSender = getSender(msg);
    const gap = prevSender && prevSender === curSender ? 4 : 12;
    const keyId = msg.id || `m-${i}`;
    if (msg.type === 'event' || msg.type === 'system') {
      rendered.push(<div key={keyId} style={{ marginTop: i > 0 ? gap : 0 }}><SystemEvent message={msg} /></div>);
    } else if (msg.sender === 'customer') {
      rendered.push(<div key={keyId} style={{ marginTop: i > 0 ? gap : 0 }}><CustomerMessage message={msg} /></div>);
    } else {
      rendered.push(<div key={keyId} style={{ marginTop: i > 0 ? gap : 0 }}><OutboundMessage message={msg} /></div>);
    }
  });

  return (
    <div
      ref={scrollRef}
      onScroll={onScroll}
      className="thin-scrollbar"
      style={{
        flex: 1, overflowY: 'auto', background: '#FFFFFF',
        padding: '16px 16px 12px',
      }}
    >
      <div style={{ display: 'flex', flexDirection: 'column' }}>
        {rendered}
      </div>
    </div>
  );
}
