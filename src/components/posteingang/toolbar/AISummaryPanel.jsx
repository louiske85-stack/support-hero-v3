import React, { useState } from 'react';
import { Sparkles, Copy, Check } from 'lucide-react';

export default function AISummaryPanel({ conversation }) {
  const [copied, setCopied] = useState(false);

  const summary = conversation?.messages
    ? `Kunde ${conversation.customerName} kontaktierte den Support bezüglich "${conversation.subject}". ` +
      `${conversation.messages.length} Nachricht${conversation.messages.length > 1 ? 'en' : ''} im Thread. ` +
      (conversation.messages[0]?.text?.slice(0, 120) + '…')
    : 'Keine Zusammenfassung verfügbar.';

  const handleCopy = () => {
    navigator.clipboard.writeText(summary);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  return (
    <div style={{
      padding: '10px 16px', background: '#F5F3FF',
      borderBottom: '1px solid #E2E8F0',
      display: 'flex', alignItems: 'flex-start', gap: 10,
    }}>
      <Sparkles size={14} color="#7C3AED" strokeWidth={1.8} style={{ marginTop: 2, flexShrink: 0 }} />
      <p style={{ flex: 1, margin: 0, fontSize: 12.5, lineHeight: 1.55, color: '#3B0764' }}>
        {summary}
      </p>
      <button
        onClick={handleCopy}
        style={{
          width: 28, height: 28, borderRadius: 6, border: 'none', cursor: 'pointer',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          background: copied ? '#EDE9FE' : 'transparent', flexShrink: 0,
          transition: 'background 100ms',
        }}
      >
        {copied
          ? <Check size={13} color="#7C3AED" strokeWidth={2} />
          : <Copy size={13} color="#7C3AED" strokeWidth={1.7} />}
      </button>
    </div>
  );
}