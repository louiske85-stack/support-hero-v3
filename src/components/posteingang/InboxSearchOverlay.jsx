import React, { useState, useMemo, useEffect, useRef } from 'react';
import { Search, X, Mail, MessageCircle, CornerDownLeft } from 'lucide-react';

export default function InboxSearchOverlay({ conversations, onClose, onPick }) {
  const [query, setQuery] = useState('');
  const [activeIdx, setActiveIdx] = useState(0);
  const inputRef = useRef(null);
  const listRef = useRef(null);

  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return conversations.slice(0, 12);
    return conversations.filter(c => {
      const hay = [
        c.customerName,
        c.customerEmail,
        c.subject,
        c.preview,
        ...(c.messages || []).map(m => m.text),
      ].join(' ').toLowerCase();
      return hay.includes(q);
    }).slice(0, 20);
  }, [query, conversations]);

  // Reset active row wenn Query sich ändert (Ergebnis-Liste neu).
  useEffect(() => { setActiveIdx(0); }, [query]);

  // Keyboard-Nav: ↑/↓ bewegt, Enter wählt, Esc schließt. Cmd+K-Pattern.
  useEffect(() => {
    const h = (e) => {
      if (e.key === 'Escape') { e.preventDefault(); onClose(); }
      if (e.key === 'ArrowDown') {
        e.preventDefault();
        setActiveIdx(i => Math.min(i + 1, Math.max(0, results.length - 1)));
      }
      if (e.key === 'ArrowUp') {
        e.preventDefault();
        setActiveIdx(i => Math.max(0, i - 1));
      }
      if (e.key === 'Enter') {
        e.preventDefault();
        const hit = results[activeIdx];
        if (hit) onPick(hit.id);
      }
    };
    document.addEventListener('keydown', h);
    return () => document.removeEventListener('keydown', h);
  }, [onClose, onPick, results, activeIdx]);

  // Aktive Zeile in den sichtbaren Bereich scrollen.
  useEffect(() => {
    const el = listRef.current?.querySelector(`[data-idx="${activeIdx}"]`);
    if (el && el.scrollIntoView) el.scrollIntoView({ block: 'nearest' });
  }, [activeIdx]);

  return (
    <>
      <div onClick={onClose}
        style={{ position: 'fixed', inset: 0, background: 'rgba(15,23,42,0.45)', zIndex: 90 }} />
      <div role="dialog" style={{
        position: 'fixed', top: 80, left: '50%', transform: 'translateX(-50%)',
        width: 'min(640px, 92vw)',
        background: '#FFFFFF', border: '1px solid #E2E8F0', borderRadius: 12,
        boxShadow: '0 1px 2px rgba(15,23,42,0.04), 0 12px 32px rgba(15,23,42,0.12)', zIndex: 91,
        overflow: 'hidden',
      }}>
        {/* Input */}
        <div style={{
          display: 'flex', alignItems: 'center', gap: 10,
          padding: '12px 16px', borderBottom: '1px solid #F1F5F9',
        }}>
          <Search size={15} color="#94A3B8" strokeWidth={1.8} />
          <input
            ref={inputRef}
            value={query}
            onChange={e => setQuery(e.target.value)}
            placeholder="Nach Kunde, Betreff oder Inhalt suchen …"
            style={{
              flex: 1, border: 'none', outline: 'none', background: 'transparent',
              fontSize: 14, color: '#0F172A', fontFamily: 'inherit',
            }}
          />
          <button onClick={onClose}
            style={{
              width: 24, height: 24, display: 'flex', alignItems: 'center', justifyContent: 'center',
              background: 'transparent', border: 'none', borderRadius: 5, cursor: 'pointer', color: '#94A3B8',
              transition: 'background 120ms',
            }}
            onMouseEnter={e => (e.currentTarget.style.background = '#F1F5F9')}
            onMouseLeave={e => (e.currentTarget.style.background = 'transparent')}
          >
            <X size={13} strokeWidth={1.8} />
          </button>
        </div>

        {/* Results */}
        <div ref={listRef} style={{ maxHeight: 420, overflowY: 'auto', padding: 6 }}>
          {results.length === 0 ? (
            <div style={{
              padding: '16px 16px', textAlign: 'center',
              fontSize: 13, color: '#94A3B8',
            }}>
              Keine Tickets gefunden
            </div>
          ) : (
            results.map((c, i) => {
              const active = i === activeIdx;
              return (
                <button
                  key={c.id}
                  data-idx={i}
                  onClick={() => onPick(c.id)}
                  onMouseEnter={() => setActiveIdx(i)}
                  style={{
                    display: 'flex', alignItems: 'center', gap: 12,
                    width: '100%', padding: '10px 12px',
                    background: active ? '#F1F5F9' : 'transparent',
                    border: 'none', cursor: 'pointer',
                    textAlign: 'left', borderRadius: 8,
                    fontFamily: 'inherit',
                    transition: 'background 100ms',
                  }}
                >
                  <div style={{
                    width: 28, height: 28, borderRadius: '50%',
                    background: '#F1F5F9', color: '#64748B',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    fontSize: 11, fontWeight: 600, flexShrink: 0,
                  }}>
                    {(c.customerName || '?').split(' ').map(p => p[0]).join('').slice(0, 2).toUpperCase()}
                  </div>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                      <span style={{
                        fontSize: 13, fontWeight: 500, color: '#0F172A',
                        whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis',
                      }}>
                        {c.customerName}
                      </span>
                      {c.channel === 'email'
                        ? <Mail size={10} color="#94A3B8" strokeWidth={1.8} />
                        : <MessageCircle size={10} color="#94A3B8" strokeWidth={1.8} />}
                    </div>
                    <div style={{
                      fontSize: 12, color: '#64748B', marginTop: 1,
                      whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis',
                    }}>
                      {c.subject}
                    </div>
                  </div>
                  <span style={{ fontSize: 11, color: '#94A3B8', flexShrink: 0, fontVariantNumeric: 'tabular-nums' }}>
                    #{c.ticketNr || c.id}
                  </span>
                </button>
              );
            })
          )}
        </div>

        {/* Footer hint */}
        {results.length > 0 && (
          <div style={{
            display: 'flex', alignItems: 'center', gap: 14,
            padding: '8px 16px', borderTop: '1px solid #F1F5F9',
            fontSize: 11, color: '#94A3B8',
          }}>
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
              <Kbd>↑</Kbd><Kbd>↓</Kbd> Navigieren
            </span>
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
              <Kbd><CornerDownLeft size={9} strokeWidth={2} /></Kbd> Öffnen
            </span>
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
              <Kbd>Esc</Kbd> Schließen
            </span>
          </div>
        )}
      </div>
    </>
  );
}

function Kbd({ children }) {
  return (
    <span style={{
      display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
      minWidth: 18, height: 18, padding: '0 4px',
      background: '#FFFFFF', border: '1px solid #E2E8F0', borderRadius: 4,
      fontSize: 10, fontWeight: 600, color: '#64748B',
      fontFamily: 'ui-monospace, SFMono-Regular, Menlo, monospace',
    }}>{children}</span>
  );
}
