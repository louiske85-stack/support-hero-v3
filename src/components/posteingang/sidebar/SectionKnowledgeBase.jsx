import React, { useMemo, useState } from 'react';
import { BookOpen, Search, ChevronRight, Sparkles } from 'lucide-react';
import AccordionSection from './AccordionSection';

const DEMO_ARTICLES = [
  {
    id: 'kb-retoure',
    category: 'Retouren',
    title: 'Wie kann ich eine Retoure anmelden?',
    snippet: 'Retouren können über das Retourenportal angemeldet werden. Nach Eingabe der Bestellnummer erhältst du ein vorausgefülltes Etikett …',
    link: '/AIAgentPage?wissenTab=sources',
  },
  {
    id: 'kb-versand',
    category: 'Versand',
    title: 'Wie lange dauert der Versand?',
    snippet: 'Die Standard-Lieferzeit beträgt 3–5 Werktage. Express-Lieferungen werden am nächsten Werktag zugestellt …',
    link: '/AIAgentPage?wissenTab=sources',
  },
  {
    id: 'kb-erstattung',
    category: 'Zahlung',
    title: 'Wann bekomme ich meine Rückerstattung?',
    snippet: 'Die Rückerstattung erfolgt innerhalb von 1–3 Werktagen nach Wareneingang auf das ursprüngliche Zahlungsmittel …',
    link: '/AIAgentPage?wissenTab=sources',
  },
  {
    id: 'kb-umtausch',
    category: 'Retouren',
    title: 'Kann ich einen Artikel umtauschen?',
    snippet: 'Umtausch wird direkt im Retourenportal abgewickelt — wähle statt "Geld zurück" die Option "Umtausch" …',
    link: '/AIAgentPage?wissenTab=sources',
  },
];

function ArticleRow({ article, onInsert, onOpen }) {
  const [hover, setHover] = useState(false);
  const [expanded, setExpanded] = useState(false);
  return (
    <div
      onMouseEnter={() => setHover(true)}
      onMouseLeave={() => setHover(false)}
      style={{
        padding: 10,
        background: '#FFFFFF',
        border: `1px solid ${hover ? '#C7D2FE' : '#E2E8F0'}`,
        borderRadius: 8,
        transition: 'border-color 120ms',
      }}
    >
      <div
        onClick={() => setExpanded(v => !v)}
        style={{
          display: 'flex', alignItems: 'center', gap: 6,
          cursor: 'pointer',
        }}
      >
        <div style={{
          width: 5, height: 5, borderRadius: '50%',
          background: '#6366F1', flexShrink: 0,
        }} />
        <div style={{
          fontSize: 12, fontWeight: 600,
          color: hover ? '#4338CA' : '#0F172A',
          flex: 1, minWidth: 0,
          overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap',
          transition: 'color 120ms',
        }}>
          {article.title}
        </div>
        <span style={{
          fontSize: 10, color: '#64748B',
          flexShrink: 0,
          background: '#F1F5F9',
          padding: '1px 5px', borderRadius: 4,
        }}>
          {article.category}
        </span>
        <ChevronRight
          size={12}
          color={hover ? '#6366F1' : '#CBD5E1'}
          strokeWidth={2}
          style={{
            flexShrink: 0,
            transition: 'transform 150ms, color 120ms',
            transform: expanded ? 'rotate(90deg)' : 'rotate(0deg)',
          }}
        />
      </div>
      {expanded && (
        <>
          <div style={{
            fontSize: 11.5, color: '#64748B',
            lineHeight: 1.5, marginTop: 6, paddingLeft: 11,
          }}>
            {article.snippet}
          </div>
          <div style={{ display: 'flex', gap: 6, marginTop: 8, paddingLeft: 11 }}>
            <button
              type="button"
              onClick={() => onInsert(article)}
              style={{
                display: 'inline-flex', alignItems: 'center', gap: 4,
                padding: '4px 9px',
                fontSize: 11, fontWeight: 500,
                color: '#FFFFFF',
                background: '#6366F1',
                border: 'none', borderRadius: 5,
                cursor: 'pointer',
              }}
            >
              <Sparkles size={10} strokeWidth={2.2} />
              In Antwort einfügen
            </button>
            <button
              type="button"
              onClick={() => onOpen(article)}
              style={{
                display: 'inline-flex', alignItems: 'center', gap: 4,
                padding: '4px 9px',
                fontSize: 11, fontWeight: 500,
                color: '#64748B',
                background: '#FFFFFF',
                border: '1px solid #E2E8F0',
                borderRadius: 5,
                cursor: 'pointer',
              }}
            >
              <BookOpen size={10} strokeWidth={2} />
              Artikel öffnen
            </button>
          </div>
        </>
      )}
    </div>
  );
}

export default function SectionKnowledgeBase({ onInsertToReply, onOpenArticle }) {
  const [query, setQuery] = useState('');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return DEMO_ARTICLES;
    return DEMO_ARTICLES.filter(a =>
      a.title.toLowerCase().includes(q)
      || a.snippet.toLowerCase().includes(q)
      || a.category.toLowerCase().includes(q));
  }, [query]);

  const grouped = filtered.reduce((acc, a) => {
    (acc[a.category] = acc[a.category] || []).push(a);
    return acc;
  }, {});

  const handleInsert = (article) => {
    if (onInsertToReply) {
      onInsertToReply(article.snippet);
    } else {
      navigator.clipboard?.writeText(article.snippet).catch(() => {});
    }
  };

  const handleOpen = (article) => {
    if (onOpenArticle) {
      onOpenArticle(article);
    } else {
      window.open(article.link, '_blank', 'noopener');
    }
  };

  return (
    <AccordionSection title="Wissensdatenbank" icon={BookOpen} count={DEMO_ARTICLES.length}>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
        {/* Search */}
        <div style={{
          display: 'flex', alignItems: 'center', gap: 7,
          padding: '6px 10px',
          background: '#F8FAFC',
          border: '1px solid #E2E8F0',
          borderRadius: 7,
        }}>
          <Search size={12} color="#94A3B8" />
          <input
            value={query}
            onChange={e => setQuery(e.target.value)}
            placeholder="Artikel durchsuchen…"
            style={{
              flex: 1, border: 'none', outline: 'none',
              fontSize: 12, color: '#1E293B',
              background: 'transparent',
            }}
          />
        </div>

        {/* List */}
        {Object.keys(grouped).length === 0 ? (
          <div style={{
            fontSize: 11.5, color: '#94A3B8',
            padding: 10, textAlign: 'center',
            fontStyle: 'italic',
          }}>
            Kein passender Artikel.
          </div>
        ) : (
          Object.entries(grouped).map(([cat, items]) => (
            <div key={cat} style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
              <div style={{
                fontSize: 10, fontWeight: 600, color: '#94A3B8',
                textTransform: 'uppercase', letterSpacing: '0.05em',
                padding: '2px 2px',
              }}>
                {cat}
              </div>
              {items.map(a => (
                <ArticleRow
                  key={a.id}
                  article={a}
                  onInsert={handleInsert}
                  onOpen={handleOpen}
                />
              ))}
            </div>
          ))
        )}

        <div style={{
          fontSize: 10.5, color: '#94A3B8',
          lineHeight: 1.5, paddingTop: 4,
        }}>
          Klick auf eine Frage → Antwort einfügen oder Artikel öffnen.
        </div>
      </div>
    </AccordionSection>
  );
}
