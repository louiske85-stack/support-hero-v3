import React, { useState, useRef, useEffect } from 'react';
import { Send, RotateCcw, Sparkles, Loader2, History, X } from 'lucide-react';

const BRAND_NAME = 'Support Hero';

const QUICK_TESTS = [
  { id: 'rueckgabe', label: 'Rückgabe', prompt: 'Hallo, ich möchte meine Bestellung zurückgeben. Sie wurde vor 10 Tagen geliefert.' },
  { id: 'versand',   label: 'Versand', prompt: 'Wo ist mein Paket? Tracking zeigt seit 3 Tagen keine Updates.' },
  { id: 'erstattung', label: 'Erstattung', prompt: 'Ich habe die Retoure vor 2 Wochen zurückgeschickt, aber noch keine Rückerstattung erhalten.' },
  { id: 'umtausch',  label: 'Umtausch', prompt: 'Ich habe versehentlich Schwarz statt Navy bestellt. Ist ein Umtausch möglich?' },
  { id: 'vermisst',  label: 'Vermisst', prompt: 'Ich habe heute mein Paket erhalten, aber es fehlen zwei Artikel.' },
  { id: 'falsch',    label: 'Falscher Artikel', prompt: 'Ich habe einen falschen Artikel bekommen. Was jetzt?' },
];

function TypingBubble() {
  return (
    <div style={{
      display: 'inline-flex', gap: 3,
      padding: '10px 14px',
      background: '#F8FAFC',
      border: '1px solid #E2E8F0',
      borderRadius: 12,
    }}>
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

function CustomerMessage({ msg }) {
  return (
    <div style={{ maxWidth: '80%' }}>
      <div style={{ display: 'flex', alignItems: 'baseline', gap: 6, marginBottom: 3 }}>
        <span style={{ fontSize: 12, fontWeight: 600, color: '#334155' }}>Kunde</span>
        <span style={{ fontSize: 11, color: '#94A3B8' }}>{msg.time}</span>
      </div>
      <div style={{
        fontSize: 13, lineHeight: 1.6, color: '#334155',
        background: '#F8FAFC', border: '1px solid #E2E8F0',
        borderRadius: 12, padding: '10px 14px',
      }}>
        {msg.text}
      </div>
    </div>
  );
}

function AgentMessage({ msg, selected, onClick, brandName }) {
  const clickable = typeof onClick === 'function';
  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end' }}>
      <div style={{ maxWidth: '80%' }}>
        <div style={{
          display: 'flex', alignItems: 'baseline', justifyContent: 'flex-end',
          gap: 6, marginBottom: 3,
        }}>
          <span style={{ fontSize: 11, color: '#94A3B8' }}>{msg.time}</span>
          <span style={{ fontSize: 12, fontWeight: 600, color: '#334155' }}>{brandName}</span>
        </div>
        <div
          onClick={clickable ? onClick : undefined}
          style={{
            fontSize: 13, lineHeight: 1.6, color: '#334155',
            background: '#FFFFFF',
            border: selected ? '1.5px solid #6366F1' : '1px solid #E2E8F0',
            borderRadius: 12, padding: '10px 14px',
            cursor: clickable ? 'pointer' : 'default',
            boxShadow: selected ? '0 0 0 3px rgba(99,102,241,0.08)' : 'none',
            transition: 'border-color 120ms, box-shadow 120ms',
          }}
        >
          {msg.text}
        </div>
        {clickable && (
          <div style={{
            fontSize: 10.5,
            color: selected ? '#6366F1' : '#94A3B8',
            marginTop: 4, textAlign: 'right',
            fontWeight: selected ? 600 : 400,
          }}>
            {selected ? '● Details im Panel →' : 'Für Details anklicken'}
          </div>
        )}
      </div>
    </div>
  );
}

function SystemEvent({ label }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8, padding: '8px 0' }}>
      <div style={{ flex: 1, height: 1, background: '#F1F5F9' }} />
      <span style={{ fontSize: 11, color: '#94A3B8', whiteSpace: 'nowrap', padding: '0 8px' }}>{label}</span>
      <div style={{ flex: 1, height: 1, background: '#F1F5F9' }} />
    </div>
  );
}

function SeedEmptyState({ onSeedDemo, seeding }) {
  return (
    <div style={{
      flex: 1,
      display: 'flex', flexDirection: 'column',
      alignItems: 'center', justifyContent: 'center',
      padding: '32px 28px', gap: 14, textAlign: 'center',
    }}>
      <div style={{ fontSize: 14, fontWeight: 500, color: '#64748B' }}>
        Es fehlt noch Wissen.
      </div>
      <button
        type="button"
        onClick={onSeedDemo}
        disabled={seeding || !onSeedDemo}
        style={{
          display: 'inline-flex', alignItems: 'center', gap: 6,
          height: 32, padding: '0 12px',
          fontSize: 12, fontWeight: 500,
          color: '#FFFFFF',
          background: seeding ? '#818CF8' : '#6366F1',
          border: 'none', borderRadius: 6,
          cursor: seeding ? 'default' : 'pointer',
          boxShadow: seeding ? 'none' : '0 1px 2px rgba(99,102,241,0.25)',
          transition: 'background 120ms ease',
        }}
        onMouseEnter={(e) => { if (!seeding) e.currentTarget.style.background = '#4F46E5'; }}
        onMouseLeave={(e) => { if (!seeding) e.currentTarget.style.background = '#6366F1'; }}
      >
        {seeding ? <><Loader2 size={13} className="animate-spin" /> Lädt …</>
          : 'Demo-Antworten hinzufügen'}
      </button>
    </div>
  );
}

function FreshEmptyState() {
  return (
    <div style={{
      flex: 1,
      display: 'flex', flexDirection: 'column',
      alignItems: 'center', justifyContent: 'center',
      padding: 28, gap: 8, textAlign: 'center',
    }}>
      <div style={{
        fontSize: 13, fontWeight: 500, color: '#64748B',
      }}>
        Starte einen Live-Test
      </div>
      <div style={{
        fontSize: 12.5, color: '#94A3B8', lineHeight: 1.5, maxWidth: 340,
      }}>
        Schreib eine Kundennachricht oder wähl unten ein Szenario. Der Agent antwortet basierend auf deinem Wissen.
      </div>
    </div>
  );
}

function formatHistoryTime(iso) {
  try {
    const d = new Date(iso);
    const today = new Date();
    const sameDay = d.toDateString() === today.toDateString();
    if (sameDay) return d.toLocaleTimeString('de-DE', { hour: '2-digit', minute: '2-digit' });
    return d.toLocaleDateString('de-DE', { day: '2-digit', month: '2-digit' });
  } catch {
    return '';
  }
}

function HistoryBar({ history, currentTestId, onLoadTest, onDeleteTest }) {
  if (!history || history.length === 0) return null;
  return (
    <div style={{
      display: 'flex', alignItems: 'center', gap: 6,
      padding: '8px 16px',
      background: '#FAFBFC',
      borderBottom: '1px solid #F1F5F9',
      flexShrink: 0,
      overflowX: 'auto',
    }}>
      <div style={{
        display: 'inline-flex', alignItems: 'center', gap: 5,
        fontSize: 11, fontWeight: 600, color: '#64748B',
        textTransform: 'uppercase', letterSpacing: '0.05em',
        flexShrink: 0, paddingRight: 4,
      }}>
        <History size={11} strokeWidth={2} />
        Historie
      </div>
      <div style={{ display: 'inline-flex', alignItems: 'center', gap: 6, flexShrink: 0 }}>
        {history.map(test => {
          const active = test.id === currentTestId;
          return (
            <HistoryPill
              key={test.id}
              test={test}
              active={active}
              onLoad={() => onLoadTest?.(test.id)}
              onDelete={() => onDeleteTest?.(test.id)}
            />
          );
        })}
      </div>
    </div>
  );
}

function HistoryPill({ test, active, onLoad, onDelete }) {
  const [hov, setHov] = useState(false);
  const count = (test.messages || []).filter(m => m.role === 'user').length;
  return (
    <div
      onMouseEnter={() => setHov(true)}
      onMouseLeave={() => setHov(false)}
      style={{
        display: 'inline-flex', alignItems: 'center', gap: 8,
        height: 26,
        padding: '0 10px 0 4px',
        background: active ? '#EEF2FF' : hov ? '#F1F5F9' : '#FFFFFF',
        border: `1px solid ${active ? '#C7D2FE' : '#E2E8F0'}`,
        borderRadius: 6,
        fontSize: 11.5, fontWeight: 500,
        color: active ? '#4338CA' : '#334155',
        cursor: 'pointer',
        transition: 'background 120ms, border-color 120ms, color 120ms',
        maxWidth: 260,
        flexShrink: 0,
      }}
    >
      <button
        type="button"
        onClick={(e) => { e.stopPropagation(); onDelete?.(); }}
        aria-label="Test löschen"
        title="Test löschen"
        style={{
          display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
          width: 18, height: 18, borderRadius: 4,
          border: 'none', background: 'transparent',
          color: '#94A3B8', cursor: 'pointer', flexShrink: 0,
          padding: 0, lineHeight: 0,
          transition: 'background 100ms, color 100ms',
        }}
        onMouseEnter={(e) => { e.currentTarget.style.background = '#FEE2E2'; e.currentTarget.style.color = '#DC2626'; }}
        onMouseLeave={(e) => { e.currentTarget.style.background = 'transparent'; e.currentTarget.style.color = '#94A3B8'; }}
      >
        <X size={11} strokeWidth={2.4} />
      </button>
      <span
        onClick={onLoad}
        title={`${count} Nachricht${count === 1 ? '' : 'en'} · ${formatHistoryTime(test.updatedAt)}`}
        style={{
          flex: 1, minWidth: 0,
          overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap',
          lineHeight: 1,
        }}
      >
        {test.title || 'Leerer Test'}
      </span>
      <span style={{
        fontSize: 10, color: '#94A3B8', flexShrink: 0,
        fontVariantNumeric: 'tabular-nums', lineHeight: 1,
      }}>
        {formatHistoryTime(test.updatedAt)}
      </span>
    </div>
  );
}

export default function TestChatPanel({
  messages, onSend, onReset, onSelectMessage, selectedId, typing,
  brandName = BRAND_NAME,
  knowledgeCount = null, knowledgeLoaded = true,
  onSeedDemo, seeding = false,
  history = [], currentTestId = null, onLoadTest, onDeleteTest,
}) {
  const [input, setInput] = useState('');
  const scrollRef = useRef(null);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: 99999, behavior: 'smooth' });
  }, [messages, typing]);

  const locked = knowledgeLoaded && knowledgeCount === 0;
  const empty = messages.length === 0 && !typing;

  const send = (text) => {
    if (locked) return;
    if (!text.trim()) return;
    onSend(text.trim());
    setInput('');
  };

  return (
    <div style={{
      flex: 1, display: 'flex', flexDirection: 'column',
      minWidth: 0, height: '100%',
      background: '#FFFFFF',
      border: '1px solid #E2E8F0',
      borderRadius: 12,
      overflow: 'hidden',
    }}>
      {/* Toolbar — wie im Posteingang */}
      <div style={{
        flexShrink: 0,
        padding: '10px 16px',
        background: '#FFFFFF',
        borderBottom: '1px solid #F1F5F9',
        display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12,
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, minWidth: 0 }}>
          <div style={{
            width: 28, height: 28, borderRadius: '50%',
            background: 'linear-gradient(135deg, #6366F1 0%, #818CF8 100%)',
            color: '#FFF', fontSize: 12, fontWeight: 700,
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            flexShrink: 0,
          }}>
            {(brandName || 'S').trim().charAt(0).toUpperCase()}
          </div>
          <div style={{ minWidth: 0 }}>
            <div style={{ fontSize: 13, fontWeight: 600, color: '#1E293B', lineHeight: 1.3 }}>
              Live-Test · {brandName}
            </div>
            <div style={{ fontSize: 11, color: '#64748B', marginTop: 1 }}>
              {locked
                ? 'Wissensdatenbank leer — füge Einträge hinzu, um zu testen'
                : 'Simuliert eine echte Kundenanfrage an deinen Agent'}
            </div>
          </div>
        </div>
        <button
          type="button"
          onClick={onReset}
          disabled={empty}
          title="Konversation zurücksetzen"
          style={{
            display: 'inline-flex', alignItems: 'center', gap: 5,
            padding: '6px 10px', fontSize: 12, fontWeight: 500,
            color: empty ? '#CBD5E1' : '#64748B',
            background: '#FFFFFF',
            border: '1px solid #E2E8F0',
            borderRadius: 6,
            cursor: empty ? 'default' : 'pointer',
            flexShrink: 0,
            transition: 'background 100ms, color 100ms',
          }}
          onMouseEnter={e => { if (!empty) e.currentTarget.style.background = '#F8FAFC'; }}
          onMouseLeave={e => { if (!empty) e.currentTarget.style.background = '#FFFFFF'; }}
        >
          <RotateCcw size={12} strokeWidth={2} /> Neuer Chat
        </button>
      </div>

      {/* Test-Historie — horizontal scrollbar, nur wenn welche vorhanden */}
      <HistoryBar
        history={history}
        currentTestId={currentTestId}
        onLoadTest={onLoadTest}
        onDeleteTest={onDeleteTest}
      />

      {/* Subject bar — nur wenn Messages vorhanden */}
      {!empty && (
        <div style={{
          padding: '8px 16px',
          borderBottom: '1px solid #F1F5F9',
          background: '#FFFFFF',
          flexShrink: 0,
        }}>
          <div style={{ fontSize: 13, fontWeight: 500, color: '#334155', lineHeight: 1.4 }}>
            Konversation mit Demo-Kunde
          </div>
        </div>
      )}

      {/* Messages area */}
      <div
        ref={scrollRef}
        className="thin-scrollbar"
        style={{
          flex: 1, minHeight: 0, overflowY: 'auto',
          background: '#FFFFFF',
        }}
      >
        {empty && locked && <SeedEmptyState onSeedDemo={onSeedDemo} seeding={seeding} />}
        {empty && !locked && <FreshEmptyState />}

        {!empty && (
          <div style={{
            padding: '16px 16px 12px',
            display: 'flex', flexDirection: 'column',
          }}>
            {messages.map((m, i) => {
              const prev = i > 0 ? messages[i - 1] : null;
              const sameSender = prev && prev.role === m.role;
              const gap = sameSender ? 4 : 14;
              return (
                <div key={m.id} style={{ marginTop: i > 0 ? gap : 0 }}>
                  {m.role === 'user' ? (
                    <CustomerMessage msg={m} />
                  ) : (
                    <AgentMessage
                      msg={m}
                      brandName={brandName}
                      selected={selectedId === m.id}
                      onClick={() => onSelectMessage?.(m.id)}
                    />
                  )}
                </div>
              );
            })}
            {typing && (
              <div style={{ marginTop: 14, display: 'flex', justifyContent: 'flex-end' }}>
                <div>
                  <div style={{
                    display: 'flex', alignItems: 'baseline', justifyContent: 'flex-end',
                    gap: 6, marginBottom: 3,
                  }}>
                    <span style={{ fontSize: 11, color: '#94A3B8' }}>tippt …</span>
                    <span style={{ fontSize: 12, fontWeight: 600, color: '#334155' }}>{brandName}</span>
                  </div>
                  <TypingBubble />
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Reply area — wie ConversationReplyArea */}
      <div style={{
        flexShrink: 0,
        borderTop: '1px solid #F1F5F9',
        background: '#FFFFFF',
        padding: '10px 16px 14px',
      }}>
        {/* Szenario-Chips */}
        <div style={{
          display: 'flex', flexWrap: 'wrap', gap: 6, marginBottom: 10,
        }}>
          <span style={{
            fontSize: 10.5, fontWeight: 600, color: '#94A3B8',
            textTransform: 'uppercase', letterSpacing: '0.06em',
            alignSelf: 'center', marginRight: 2,
          }}>
            Szenarien
          </span>
          {QUICK_TESTS.map(t => (
            <button
              key={t.id}
              type="button"
              onClick={() => send(t.prompt)}
              disabled={locked}
              style={{
                padding: '4px 10px', fontSize: 11.5, fontWeight: 500,
                color: locked ? '#CBD5E1' : '#475569',
                background: '#FFFFFF',
                border: '1px solid #E2E8F0',
                borderRadius: 999,
                cursor: locked ? 'not-allowed' : 'pointer',
                opacity: locked ? 0.6 : 1,
                transition: 'all 100ms ease',
              }}
              onMouseEnter={e => {
                if (locked) return;
                e.currentTarget.style.background = '#EEF2FF';
                e.currentTarget.style.borderColor = '#C7D2FE';
                e.currentTarget.style.color = '#4338CA';
              }}
              onMouseLeave={e => {
                if (locked) return;
                e.currentTarget.style.background = '#FFFFFF';
                e.currentTarget.style.borderColor = '#E2E8F0';
                e.currentTarget.style.color = '#475569';
              }}
            >
              {t.label}
            </button>
          ))}
        </div>

        {/* Input row */}
        <form
          onSubmit={e => { e.preventDefault(); send(input); }}
          style={{
            display: 'flex', alignItems: 'center', gap: 8,
            background: '#F8FAFC',
            border: '1px solid #E2E8F0',
            borderRadius: 10,
            padding: '6px 6px 6px 12px',
          }}
        >
          <input
            value={input}
            onChange={e => setInput(e.target.value)}
            disabled={locked}
            placeholder={locked ? 'Erst Wissen hinzufügen …' : 'Nachricht als Kunde schreiben …'}
            style={{
              flex: 1, minWidth: 0,
              fontSize: 13, lineHeight: 1.5,
              border: 'none', outline: 'none',
              background: 'transparent',
              color: locked ? '#94A3B8' : '#1E293B',
              padding: '6px 0',
              cursor: locked ? 'not-allowed' : 'text',
            }}
          />
          <button
            type="submit"
            disabled={locked || !input.trim()}
            style={{
              display: 'inline-flex', alignItems: 'center', gap: 5,
              padding: '7px 13px', fontSize: 12.5, fontWeight: 500,
              color: '#FFFFFF',
              background: (!locked && input.trim()) ? '#6366F1' : '#CBD5E1',
              border: 'none', borderRadius: 7,
              cursor: (!locked && input.trim()) ? 'pointer' : 'not-allowed',
              transition: 'background 120ms',
              flexShrink: 0,
            }}
          >
            <Send size={13} strokeWidth={2.2} /> Senden
          </button>
        </form>
      </div>
    </div>
  );
}
