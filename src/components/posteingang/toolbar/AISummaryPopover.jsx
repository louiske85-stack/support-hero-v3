import React, { useState } from 'react';
import { Sparkles, Copy, Check } from 'lucide-react';

export default function AISummaryPopover({ conversation, onClose }) {
  const [copied, setCopied] = useState(false);

  const summary = conversation.messages?.[0]
    ? `Der Kunde "${conversation.customerName}" hat sich bezüglich "${conversation.subject}" gemeldet. ${conversation.messages[0].text.substring(0, 180)}${conversation.messages[0].text.length > 180 ? '...' : ''}`
    : 'Keine Nachrichten vorhanden.';

  const handleCopy = () => {
    navigator.clipboard.writeText(summary);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div style={{ width: 340, padding: 12 }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 10 }}>
        <Sparkles size={14} color="#7C3AED" strokeWidth={2} />
        <span style={{ fontSize: 13, fontWeight: 600, color: '#1E293B' }}>KI-Zusammenfassung</span>
      </div>
      <div style={{
        background: '#F5F3FF', borderRadius: 8, padding: 12, marginBottom: 10,
      }}>
        <p style={{ fontSize: 13, color: '#475569', lineHeight: 1.6, margin: 0 }}>{summary}</p>
      </div>
      <button
        onClick={handleCopy}
        style={{
          display: 'inline-flex', alignItems: 'center', gap: 5,
          padding: '5px 12px', borderRadius: 6, border: '1px solid #E2E8F0',
          background: '#FFFFFF', cursor: 'pointer',
          fontSize: 12, fontWeight: 500, color: '#64748B',
          transition: 'background 100ms',
        }}
        onMouseEnter={e => e.currentTarget.style.background = '#F8FAFC'}
        onMouseLeave={e => e.currentTarget.style.background = '#FFFFFF'}
      >
        {copied ? <Check size={12} color="#16A34A" /> : <Copy size={12} />}
        {copied ? 'Kopiert!' : 'Kopieren'}
      </button>
    </div>
  );
}