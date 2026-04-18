import React, { useState, useRef, useEffect } from 'react';
import { Send, RotateCcw } from 'lucide-react';

const BRAND_NAME = 'Support Hero';

const QUICK_TESTS = [
  { id: 'rueckgabe', label: 'Rückgabe', prompt: 'Hallo, ich möchte meine Bestellung zurückgeben. Sie wurde vor 10 Tagen geliefert.' },
  { id: 'versand',   label: 'Versand',   prompt: 'Wo ist mein Paket? Tracking zeigt seit 3 Tagen keine Updates.' },
  { id: 'erstattung', label: 'Erstattung', prompt: 'Ich habe die Retoure vor 2 Wochen zurückgeschickt, aber noch keine Rückerstattung erhalten.' },
  { id: 'umtausch',  label: 'Umtausch',  prompt: 'Ich habe versehentlich Schwarz statt Navy bestellt. Ist ein Umtausch möglich?' },
  { id: 'vermisst',  label: 'Vermisst',  prompt: 'Ich habe heute mein Paket erhalten, aber es fehlen zwei Artikel.' },
  { id: 'falsch',    label: 'Falscher Artikel', prompt: 'Ich habe einen falschen Artikel bekommen. Was jetzt?' },
];

function TypingIndicator() {
  return (
    <div style={{ display: 'inline-flex', gap: 3, padding: '10px 14px', background: '#F1F5F9', borderRadius: 12 }}>
      {[0, 1, 2].map(i => (
        <span key={i} style={{
          width: 6, height: 6, borderRadius: '50%', background: '#94A3B8',
          animation: `tb 1.2s ${i * 0.15}s infinite`,
        }} />
      ))}
      <style>{`@keyframes tb { 0%, 60%, 100% { opacity: 0.3 } 30% { opacity: 1 } }`}</style>
    </div>
  );
}

export default function TestChatPanel({ messages, onSend, onReset, onSelectMessage, selectedId, typing, brandName = BRAND_NAME, knowledgeCount = null, knowledgeLoaded = true }) {
  const [input, setInput] = useState('');
  const scrollRef = useRef(null);
  const brandInitial = (brandName || 'S').trim().charAt(0).toUpperCase();

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: 99999, behavior: 'smooth' });
  }, [messages, typing]);

  const locked = knowledgeLoaded && knowledgeCount === 0;
  const send = (text) => {
    if (locked) return;
    if (!text.trim()) return;
    onSend(text.trim());
    setInput('');
  };

  return (
    <div style={{
      display: 'flex', flexDirection: 'column', height: '100%',
      background: '#FFF', border: '1px solid #E2E8F0', borderRadius: 12, overflow: 'hidden',
    }}>
      {/* Header */}
      <div style={{
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        padding: '14px 18px', borderBottom: '1px solid #F1F5F9',
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 11 }}>
          <div style={{
            position: 'relative',
            width: 34, height: 34, borderRadius: '50%',
            background: 'linear-gradient(135deg, #6366F1 0%, #818CF8 100%)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            color: '#FFF', fontSize: 13, fontWeight: 700,
          }}>
            {brandInitial}
            <span style={{
              position: 'absolute', bottom: -1, right: -1,
              width: 10, height: 10, borderRadius: '50%',
              background: '#10B981', border: '2px solid #FFF',
            }} />
          </div>
          <div>
            <div style={{ fontSize: 13, fontWeight: 600, color: '#0F172A' }}>{brandName} Kundensupport</div>
            <div style={{ fontSize: 11, color: '#64748B', marginTop: 1 }}>Live-Test · simuliert echte Kundenanfrage</div>
          </div>
        </div>
        <button onClick={onReset} title="Konversation zurücksetzen"
          style={{ display: 'inline-flex', alignItems: 'center', gap: 4, padding: '6px 10px', fontSize: 12, fontWeight: 500, color: '#64748B', background: '#FFF', border: '1px solid #E2E8F0', borderRadius: 6, cursor: 'pointer' }}>
          <RotateCcw size={13} /> Zurücksetzen
        </button>
      </div>

      {/* Quick tests */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap', padding: '12px 18px', borderBottom: '1px solid #F1F5F9', background: '#FAFBFC' }}>
        <span style={{ fontSize: 11, fontWeight: 600, color: '#94A3B8', textTransform: 'uppercase', letterSpacing: '0.05em', marginRight: 4 }}>Szenarien</span>
        {QUICK_TESTS.map(t => (
          <button key={t.id} onClick={() => send(t.prompt)} disabled={locked}
            onMouseEnter={e => { if (locked) return; e.currentTarget.style.background = '#EEF2FF'; e.currentTarget.style.borderColor = '#C7D2FE'; e.currentTarget.style.color = '#4338CA'; }}
            onMouseLeave={e => { if (locked) return; e.currentTarget.style.background = '#FFF'; e.currentTarget.style.borderColor = '#E2E8F0'; e.currentTarget.style.color = '#475569'; }}
            style={{
              padding: '5px 10px', fontSize: 12, fontWeight: 500,
              color: locked ? '#CBD5E1' : '#475569',
              background: '#FFF', border: '1px solid #E2E8F0', borderRadius: 999,
              cursor: locked ? 'not-allowed' : 'pointer', transition: 'all 100ms',
              opacity: locked ? 0.6 : 1,
            }}>
            {t.label}
          </button>
        ))}
      </div>

      {/* Messages */}
      <div ref={scrollRef} style={{ flex: 1, overflowY: 'auto', padding: '22px 20px', background: '#FAFBFC' }}>
        {messages.length === 0 && !typing && (
          <div style={{
            display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
            height: '100%', color: '#94A3B8', fontSize: 13, textAlign: 'center', gap: 6,
          }}>
            <div style={{ fontSize: 14, fontWeight: 500, color: '#64748B' }}>Starte einen Live-Test</div>
            <div>Schreibe eine Kundennachricht oder wähle ein Szenario oben.</div>
          </div>
        )}
        {messages.map(m => (
          <MessageBubble key={m.id} msg={m} brandName={brandName} brandInitial={brandInitial}
            selected={selectedId === m.id}
            onClick={() => m.role === 'assistant' && onSelectMessage(m.id)}
          />
        ))}
        {typing && (
          <div style={{ display: 'flex', gap: 10, alignItems: 'flex-end', marginTop: 10 }}>
            <BrandAvatar brandInitial={brandInitial} size={28} />
            <TypingIndicator />
          </div>
        )}
      </div>

      {/* Input */}
      <form onSubmit={e => { e.preventDefault(); send(input); }}
        style={{ display: 'flex', gap: 8, padding: 14, borderTop: '1px solid #F1F5F9', background: '#FFF' }}>
        <input
          value={input}
          onChange={e => setInput(e.target.value)}
          disabled={locked}
          placeholder={locked ? 'Füge zuerst Wissen hinzu, um den Agent zu testen…' : 'Kundennachricht eingeben…'}
          style={{
            flex: 1, padding: '10px 14px', fontSize: 13,
            border: '1px solid #E2E8F0', borderRadius: 8,
            background: locked ? '#F1F5F9' : '#F8FAFC',
            color: locked ? '#94A3B8' : '#0F172A',
            outline: 'none',
            cursor: locked ? 'not-allowed' : 'text',
          }}
        />
        <button type="submit" disabled={locked || !input.trim()}
          style={{
            display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: 6,
            padding: '10px 16px', fontSize: 13, fontWeight: 500,
            background: (!locked && input.trim()) ? '#6366F1' : '#CBD5E1',
            color: '#FFF', border: 'none', borderRadius: 8,
            cursor: (!locked && input.trim()) ? 'pointer' : 'not-allowed', transition: 'background 120ms',
          }}>
          <Send size={14} /> Senden
        </button>
      </form>
    </div>
  );
}

function BrandAvatar({ brandInitial, size = 30 }) {
  return (
    <div style={{
      width: size, height: size, borderRadius: '50%', flexShrink: 0,
      background: 'linear-gradient(135deg, #6366F1 0%, #818CF8 100%)',
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      color: '#FFF', fontSize: size * 0.42, fontWeight: 700,
    }}>
      {brandInitial}
    </div>
  );
}

function MessageBubble({ msg, selected, onClick, brandName, brandInitial }) {
  const isUser = msg.role === 'user';
  const clickable = !isUser;

  if (isUser) {
    return (
      <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: 14 }}>
        <div style={{ maxWidth: '76%', minWidth: 0 }}>
          <div style={{
            padding: '10px 14px',
            background: '#0F172A', color: '#FFF',
            borderRadius: '14px 14px 4px 14px',
            fontSize: 13, lineHeight: 1.55,
          }}>
            {msg.text}
          </div>
          <div style={{ fontSize: 10, color: '#94A3B8', marginTop: 4, textAlign: 'right' }}>{msg.time}</div>
        </div>
      </div>
    );
  }

  return (
    <div style={{ display: 'flex', gap: 10, alignItems: 'flex-start', marginBottom: 14 }}>
      <BrandAvatar brandInitial={brandInitial} size={30} />
      <div style={{ maxWidth: '76%', minWidth: 0 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 3 }}>
          <span style={{ fontSize: 12, fontWeight: 600, color: '#0F172A' }}>{brandName} Kundensupport</span>
          <span style={{ fontSize: 10, color: '#94A3B8' }}>{msg.time}</span>
        </div>
        <div
          onClick={clickable ? onClick : undefined}
          style={{
            padding: '10px 14px',
            background: '#FFF',
            color: '#0F172A',
            border: selected ? '1.5px solid #6366F1' : '1px solid #E2E8F0',
            borderRadius: '14px 14px 14px 4px',
            fontSize: 13, lineHeight: 1.55,
            cursor: clickable ? 'pointer' : 'default',
            boxShadow: selected ? '0 0 0 3px rgba(99,102,241,0.08)' : 'none',
            transition: 'border-color 120ms, box-shadow 120ms',
          }}>
          {msg.text}
        </div>
        {clickable && (
          <div style={{ fontSize: 10, color: selected ? '#6366F1' : '#94A3B8', marginTop: 4, fontWeight: selected ? 600 : 400 }}>
            {selected ? '● Details im Panel →' : `Klicken für Details${msg.responseMs ? ` · ${(msg.responseMs / 1000).toFixed(1)}s` : ''}`}
          </div>
        )}
      </div>
    </div>
  );
}
