import React, { useState } from 'react';
import { Paperclip, Wand2, ArrowUp, ChevronDown } from 'lucide-react';

export default function InboxReplyArea() {
  const [text, setText] = useState('');
  const [aiHov, setAiHov] = useState(false);
  const [sendHov, setSendHov] = useState(false);
  const [dropHov, setDropHov] = useState(false);
  const [clipHov, setClipHov] = useState(false);

  return (
    <div style={{ borderTop: '1px solid #E2E8F0', padding: '12px 16px 12px' }}>
      {/* Text area */}
      <textarea
        value={text}
        onChange={e => setText(e.target.value)}
        placeholder="Antwort schreiben…"
        style={{
          width: '100%', minHeight: 80, border: 'none', borderRadius: 0,
          padding: '8px 0', fontSize: 14, color: '#334155', resize: 'none', outline: 'none',
          background: '#FFFFFF', fontFamily: 'inherit', lineHeight: 1.6,
        }}
      />

      {/* Divider */}
      <div style={{ height: 1, background: '#F1F5F9', margin: '0 0 8px' }} />

      {/* Bottom row */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <button
          title="Anhang"
          onMouseEnter={() => setClipHov(true)}
          onMouseLeave={() => setClipHov(false)}
          style={{
            width: 28, height: 28, display: 'flex', alignItems: 'center', justifyContent: 'center',
            background: clipHov ? '#F1F5F9' : 'transparent', border: 'none', cursor: 'pointer',
            borderRadius: 6, transition: 'background 100ms',
          }}
        >
          <Paperclip size={16} color={clipHov ? '#64748B' : '#94A3B8'} strokeWidth={1.8} />
        </button>

        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <button
            onMouseEnter={() => setAiHov(true)}
            onMouseLeave={() => setAiHov(false)}
            style={{
              display: 'inline-flex', alignItems: 'center', gap: 5,
              padding: '6px 12px', borderRadius: 8,
              border: aiHov ? '1px solid #CBD5E1' : '1px solid #E2E8F0',
              cursor: 'pointer', fontSize: 12, fontWeight: 500,
              background: aiHov ? '#F8FAFC' : '#FFFFFF',
              color: '#64748B', transition: 'all 100ms',
            }}
          >
            <Wand2 size={14} color="#94A3B8" strokeWidth={1.8} />
            KI-Antwort
          </button>

          <div style={{ display: 'flex', alignItems: 'stretch' }}>
            <button
              onMouseEnter={() => setSendHov(true)}
              onMouseLeave={() => setSendHov(false)}
              style={{
                display: 'inline-flex', alignItems: 'center', gap: 6,
                padding: '6px 14px', borderRadius: '8px 0 0 8px',
                border: 'none', cursor: 'pointer',
                background: sendHov ? '#334155' : '#1E293B',
                color: '#FFFFFF', fontSize: 12, fontWeight: 500,
                transition: 'background 100ms',
              }}
            >
              <ArrowUp size={14} strokeWidth={2} />
              Senden
            </button>
            <button
              onMouseEnter={() => setDropHov(true)}
              onMouseLeave={() => setDropHov(false)}
              style={{
                display: 'inline-flex', alignItems: 'center',
                padding: '6px 7px', borderRadius: '0 8px 8px 0',
                border: 'none', borderLeft: '1px solid rgba(255,255,255,0.2)',
                cursor: 'pointer',
                background: dropHov ? '#334155' : '#1E293B',
                color: '#FFFFFF', transition: 'background 100ms',
              }}
            >
              <ChevronDown size={12} strokeWidth={2} />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}