import React, { useState, useRef, useEffect, useMemo } from 'react';
import { Hash, ArrowDown, ArrowUp, CornerDownLeft } from 'lucide-react';

const DEFAULT_MACROS = [
  {
    id: 'versand-hinweis',
    shortcut: 'versand',
    title: 'Versand-Hinweis · 3-5 Tage',
    body: 'Hallo {name},\n\ndanke für deine Nachricht. Deine Bestellung ist auf dem Weg — die Lieferung erfolgt in der Regel innerhalb von 3–5 Werktagen. Sobald dein Paket versendet wurde, bekommst du eine Tracking-Nummer per E-Mail.\n\nViele Grüße\n{agent}',
    category: 'Versand',
  },
  {
    id: 'versand-verzoegerung',
    shortcut: 'verzögerung',
    title: 'Versand-Verzögerung',
    body: 'Hallo {name},\n\nes tut uns leid, dass dein Paket länger als gewohnt unterwegs ist. Wir haben den Status beim Versanddienstleister geprüft — der nächste Update-Scan wird in den kommenden 1–2 Werktagen erwartet. Falls sich bis dann nichts bewegt, erhältst du automatisch eine volle Rückerstattung oder einen Neuversand.\n\nViele Grüße\n{agent}',
    category: 'Versand',
  },
  {
    id: 'retoure-anleitung',
    shortcut: 'retoure',
    title: 'Retouren-Anleitung',
    body: 'Hallo {name},\n\ndu kannst deine Retoure bequem über unser Retourenportal anmelden:\n{portal_link}\n\nNach Anmeldung erhältst du ein vorausgefülltes Rücksendeetikett per E-Mail. Das Retourenfenster beträgt 14 Tage ab Zustelldatum.\n\nViele Grüße\n{agent}',
    category: 'Retouren',
  },
  {
    id: 'retoure-eingegangen',
    shortcut: 'eingang',
    title: 'Retoure eingegangen — Erstattung folgt',
    body: 'Hallo {name},\n\ndeine Retoure ist bei uns eingegangen. Wir prüfen die Ware innerhalb von 1–3 Werktagen. Die Erstattung erfolgt danach auf dein ursprüngliches Zahlungsmittel — je nach Bank dauert die Gutschrift weitere 2–5 Werktage.\n\nViele Grüße\n{agent}',
    category: 'Retouren',
  },
  {
    id: 'umtausch',
    shortcut: 'umtausch',
    title: 'Umtausch erklären',
    body: 'Hallo {name},\n\nein Umtausch ist direkt über das Retourenportal möglich. Wähle dort statt "Geld zurück" die Option "Umtausch" und suche dir die neue Variante aus. Die Ersatzbestellung wird verschickt, sobald wir deine Rücksendung erhalten.\n\nViele Grüße\n{agent}',
    category: 'Retouren',
  },
  {
    id: 'fehlende-artikel',
    shortcut: 'fehlend',
    title: 'Fehlende Artikel — Foto anfragen',
    body: 'Hallo {name},\n\ndas tut uns sehr leid! Damit wir die fehlenden Artikel schnell nachsenden können, schick uns bitte ein Foto vom Paketinhalt und vom Versandkarton (innen). Wir klären das sofort mit dem Lager und versenden kostenlos nach.\n\nViele Grüße\n{agent}',
    category: 'Reklamation',
  },
  {
    id: 'falscher-artikel',
    shortcut: 'falsch',
    title: 'Falscher Artikel geliefert',
    body: 'Hallo {name},\n\nwir entschuldigen uns für den Fehler. Sende uns bitte ein Foto des erhaltenen Artikels mit deiner Bestellnummer, dann organisieren wir eine kostenlose Abholung und senden dir sofort den richtigen Artikel.\n\nViele Grüße\n{agent}',
    category: 'Reklamation',
  },
  {
    id: 'gruss-standard',
    shortcut: 'hallo',
    title: 'Standard-Begrüßung',
    body: 'Hallo {name},\n\nvielen Dank für deine Nachricht! Ich kümmere mich direkt darum und melde mich mit einem Update sobald möglich.\n\nViele Grüße\n{agent}',
    category: 'Allgemein',
  },
  {
    id: 'abschluss',
    shortcut: 'abschluss',
    title: 'Abschluss-Nachricht',
    body: 'Hallo {name},\n\ngibt es noch etwas, das ich für dich tun kann? Falls nicht, wünsche ich dir einen tollen Tag!\n\nViele Grüße\n{agent}',
    category: 'Allgemein',
  },
];

export default function MacroPicker({ open, onClose, onInsert, anchorRef, macros = DEFAULT_MACROS }) {
  const [query, setQuery] = useState('');
  const [activeIndex, setActiveIndex] = useState(0);
  const popRef = useRef(null);
  const inputRef = useRef(null);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return macros;
    return macros.filter(
      m => m.title.toLowerCase().includes(q)
        || m.shortcut.toLowerCase().includes(q)
        || m.category.toLowerCase().includes(q)
        || m.body.toLowerCase().includes(q)
    );
  }, [query, macros]);

  useEffect(() => {
    if (!open) {
      setQuery('');
      setActiveIndex(0);
      return;
    }
    requestAnimationFrame(() => inputRef.current?.focus());
    const handler = (e) => {
      if (popRef.current && !popRef.current.contains(e.target)
        && anchorRef?.current && !anchorRef.current.contains(e.target)) {
        onClose();
      }
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, [open, onClose, anchorRef]);

  useEffect(() => {
    setActiveIndex(0);
  }, [query]);

  if (!open) return null;

  const handleKeyDown = (e) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActiveIndex(i => Math.min(i + 1, filtered.length - 1));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActiveIndex(i => Math.max(i - 1, 0));
    } else if (e.key === 'Enter') {
      e.preventDefault();
      const m = filtered[activeIndex];
      if (m) { onInsert(m); onClose(); }
    } else if (e.key === 'Escape') {
      e.preventDefault();
      onClose();
    }
  };

  // Group by category for display
  const grouped = filtered.reduce((acc, m) => {
    (acc[m.category] = acc[m.category] || []).push(m);
    return acc;
  }, {});

  let flatIndex = 0;

  return (
    <div
      ref={popRef}
      style={{
        position: 'absolute',
        bottom: '100%',
        left: 0,
        marginBottom: 8,
        width: 420,
        maxHeight: 440,
        background: '#FFFFFF',
        border: '1px solid #E2E8F0',
        borderRadius: 12,
        boxShadow: '0 1px 2px rgba(15,23,42,0.04), 0 12px 32px rgba(15,23,42,0.12)',
        display: 'flex', flexDirection: 'column',
        overflow: 'hidden',
        zIndex: 60,
      }}
    >
      {/* Search header */}
      <div style={{
        display: 'flex', alignItems: 'center', gap: 8,
        padding: '10px 12px',
        borderBottom: '1px solid #F1F5F9',
      }}>
        <Hash size={14} color="#6366F1" strokeWidth={2.2} />
        <input
          ref={inputRef}
          value={query}
          onChange={e => setQuery(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="Vorlage suchen…"
          style={{
            flex: 1, border: 'none', outline: 'none',
            fontSize: 13, color: '#1E293B',
            background: 'transparent',
          }}
        />
        <span style={{ fontSize: 10, color: '#94A3B8' }}>
          {filtered.length} Vorlage{filtered.length !== 1 ? 'n' : ''}
        </span>
      </div>

      {/* List */}
      <div style={{ flex: 1, overflowY: 'auto', padding: '6px 0' }}>
        {Object.entries(grouped).map(([cat, items]) => (
          <div key={cat}>
            <div style={{
              fontSize: 10, fontWeight: 600, color: '#94A3B8',
              textTransform: 'uppercase', letterSpacing: '0.05em',
              padding: '8px 14px 4px',
            }}>
              {cat}
            </div>
            {items.map(m => {
              const myIndex = flatIndex++;
              const active = myIndex === activeIndex;
              return (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => { onInsert(m); onClose(); }}
                  onMouseEnter={() => setActiveIndex(myIndex)}
                  style={{
                    display: 'block', width: '100%', textAlign: 'left',
                    padding: '8px 14px',
                    background: active ? '#EEF2FF' : 'transparent',
                    border: 'none', cursor: 'pointer',
                    transition: 'background 80ms',
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 2 }}>
                    <span style={{
                      fontSize: 12.5, fontWeight: 600,
                      color: active ? '#4338CA' : '#1E293B',
                    }}>
                      {m.title}
                    </span>
                    <span style={{
                      fontSize: 10, fontWeight: 600,
                      color: '#6366F1',
                      background: '#EEF2FF',
                      padding: '1px 6px', borderRadius: 4,
                      fontFamily: 'ui-monospace, SFMono-Regular, Menlo, monospace',
                    }}>
                      #{m.shortcut}
                    </span>
                  </div>
                  <div style={{
                    fontSize: 11.5, color: '#64748B',
                    lineHeight: 1.45,
                    display: '-webkit-box',
                    WebkitLineClamp: 2,
                    WebkitBoxOrient: 'vertical',
                    overflow: 'hidden',
                  }}>
                    {m.body.split('\n')[0]}
                  </div>
                </button>
              );
            })}
          </div>
        ))}
        {filtered.length === 0 && (
          <div style={{
            padding: 24, textAlign: 'center',
            fontSize: 12, color: '#94A3B8',
          }}>
            Keine Vorlage passt zu „{query}".
          </div>
        )}
      </div>

      {/* Footer hints */}
      <div style={{
        display: 'flex', alignItems: 'center', gap: 14,
        padding: '8px 12px',
        borderTop: '1px solid #F1F5F9',
        fontSize: 10.5, color: '#94A3B8',
        background: '#FAFBFC',
      }}>
        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
          <ArrowUp size={10} /><ArrowDown size={10} /> Navigieren
        </span>
        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
          <CornerDownLeft size={10} /> Einfügen
        </span>
        <span>Esc Schließen</span>
      </div>
    </div>
  );
}

export { DEFAULT_MACROS };
