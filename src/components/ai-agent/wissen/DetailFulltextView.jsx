import React, { useState, useMemo, useRef, useEffect, useCallback } from 'react';
import { Search, Download, RefreshCw, Loader2, FileText, Calendar, Type, Layers, ChevronUp, ChevronDown, Info } from 'lucide-react';
import { base44 } from '@/api/base44Client';
import { useToast } from '@/components/ui/use-toast';

const card = { background: '#FFF', border: '1px solid #E2E8F0', borderRadius: 12, boxShadow: '0 1px 3px rgba(0,0,0,0.04)', overflow: 'hidden' };

function formatCharCount(n) {
  if (!n) return '—';
  return n.toLocaleString('de-DE');
}

function formatDate(d) {
  if (!d) return '—';
  return new Date(d).toLocaleDateString('de-DE', { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' });
}

function MetaItem({ icon, label, value }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 13, color: '#64748B' }}>
      {icon}
      <span style={{ color: '#94A3B8' }}>{label}:</span>
      <span style={{ fontWeight: 500, color: '#334155' }}>{value}</span>
    </div>
  );
}

/* Sanitize HTML — allow only safe structural tags */
function sanitizeHtml(html) {
  if (!html) return '';
  const ALLOWED_TAGS = ['h1','h2','h3','h4','p','br','strong','b','em','i','u','ul','ol','li','table','thead','tbody','tfoot','tr','th','td','hr','blockquote','pre','code','sup','sub','span','div'];
  // Remove script/style/event handlers
  let clean = html
    .replace(/<script[\s\S]*?<\/script>/gi, '')
    .replace(/<style[\s\S]*?<\/style>/gi, '')
    .replace(/\son\w+\s*=\s*["'][^"']*["']/gi, '')
    .replace(/\son\w+\s*=\s*[^\s>]+/gi, '')
    .replace(/javascript\s*:/gi, '');
  // Remove tags not in allowlist
  clean = clean.replace(/<\/?([a-zA-Z][a-zA-Z0-9]*)\b[^>]*>/g, (match, tag) => {
    if (ALLOWED_TAGS.includes(tag.toLowerCase())) return match;
    return '';
  });
  return clean;
}

/* Highlight search matches within HTML string */
function highlightHtml(html, search) {
  if (!search || search.length < 2 || !html) return html;
  const escaped = search.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  // Only highlight text between tags, not inside tag attributes
  return html.replace(/>([^<]*)</g, (fullMatch, textContent) => {
    if (!textContent.trim()) return fullMatch;
    const highlighted = textContent.replace(new RegExp(`(${escaped})`, 'gi'), '<mark class="pdf-search-match" style="background:#FDE68A;border-radius:2px;padding:0 1px">$1</mark>');
    return `>${highlighted}<`;
  });
}

/* Count search matches in plain text */
function countMatches(text, search) {
  if (!search || search.length < 2 || !text) return 0;
  const escaped = search.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  return (text.match(new RegExp(escaped, 'gi')) || []).length;
}

/* Convert plain text to basic structured HTML as fallback */
function plainTextToHtml(text) {
  if (!text) return '';
  const paragraphs = text.split(/\n\s*\n/);
  return paragraphs
    .filter(p => p.trim())
    .map(p => `<p>${p.trim().replace(/\n/g, '<br>')}</p>`)
    .join('\n');
}

/* ─── Content renderer styles ─── */
const contentStyles = `
  .pdf-content-rendered h1 { font-size: 24px; font-weight: 700; color: #0F172A; margin: 32px 0 16px 0; line-height: 1.3; }
  .pdf-content-rendered h1:first-child { margin-top: 0; }
  .pdf-content-rendered h2 { font-size: 20px; font-weight: 700; color: #0F172A; margin: 28px 0 12px 0; line-height: 1.35; }
  .pdf-content-rendered h3 { font-size: 16px; font-weight: 600; color: #0F172A; margin: 24px 0 10px 0; line-height: 1.4; }
  .pdf-content-rendered h4 { font-size: 15px; font-weight: 600; color: #1E293B; margin: 20px 0 8px 0; line-height: 1.4; }
  .pdf-content-rendered p { font-size: 15px; line-height: 1.7; color: #1E293B; margin: 0 0 12px 0; }
  .pdf-content-rendered ul, .pdf-content-rendered ol { margin: 8px 0 16px 0; padding-left: 24px; color: #1E293B; font-size: 15px; line-height: 1.7; }
  .pdf-content-rendered li { margin-bottom: 4px; }
  .pdf-content-rendered ul li { list-style-type: disc; }
  .pdf-content-rendered ol li { list-style-type: decimal; }
  .pdf-content-rendered table { width: 100%; border-collapse: collapse; margin: 16px 0; font-size: 14px; }
  .pdf-content-rendered thead th { background: #F8FAFC; font-weight: 600; color: #334155; text-align: left; padding: 10px 12px; border: 1px solid #E2E8F0; }
  .pdf-content-rendered tbody td { padding: 8px 12px; border: 1px solid #E2E8F0; color: #334155; vertical-align: top; }
  .pdf-content-rendered tbody tr:nth-child(even) { background: #FAFBFC; }
  .pdf-content-rendered hr { border: none; border-top: 1px solid #E2E8F0; margin: 32px 0; position: relative; }
  .pdf-content-rendered blockquote { border-left: 3px solid #E2E8F0; padding: 8px 16px; margin: 12px 0; color: #475569; font-style: italic; }
  .pdf-content-rendered pre { background: #F8FAFC; border: 1px solid #E2E8F0; border-radius: 6px; padding: 12px 16px; overflow-x: auto; font-size: 13px; margin: 12px 0; }
  .pdf-content-rendered code { font-size: 13px; background: #F1F5F9; padding: 1px 4px; border-radius: 3px; }
  .pdf-content-rendered strong, .pdf-content-rendered b { font-weight: 600; }
  .pdf-content-rendered em, .pdf-content-rendered i { font-style: italic; }
  .pdf-content-rendered mark.pdf-search-match { scroll-margin-top: 80px; }
  .pdf-content-rendered mark.pdf-search-current { background: #F97316 !important; color: #FFF; }
`;

export default function DetailFulltextView({ source, onConvertToQa }) {
  const [search, setSearch] = useState('');
  const [converting, setConverting] = useState(false);
  const [reExtracting, setReExtracting] = useState(false);
  const [currentMatch, setCurrentMatch] = useState(0);
  const contentRef = useRef(null);
  const { toast } = useToast();

  const fullText = source.full_text || source.content || '';
  const fullTextHtml = source.full_text_html || '';
  const charCount = source.character_count || fullText.length;
  const pageCount = source.page_count || 0;
  const rawUrl = source.url;
  const API_BASE = (import.meta.env.VITE_API_BASE_URL || 'http://localhost:3001/api').replace(/\/api$/, '');
  const fileUrl = rawUrl && rawUrl.startsWith('/api/') ? `${API_BASE}${rawUrl}` : rawUrl;
  const hasStructuredHtml = fullTextHtml.trim().length > 50;
  const isPlainFallback = !hasStructuredHtml;

  // Determine which HTML to render
  const renderedHtml = useMemo(() => {
    const baseHtml = hasStructuredHtml ? fullTextHtml : plainTextToHtml(fullText);
    const sanitized = sanitizeHtml(baseHtml);
    return highlightHtml(sanitized, search);
  }, [fullTextHtml, fullText, hasStructuredHtml, search]);

  const matchCount = useMemo(() => countMatches(fullText, search), [fullText, search]);

  // Navigate to match by index
  const navigateToMatch = useCallback((idx) => {
    if (!contentRef.current) return;
    const marks = contentRef.current.querySelectorAll('mark.pdf-search-match');
    if (marks.length === 0) return;
    // Remove previous current highlight
    marks.forEach(m => m.classList.remove('pdf-search-current'));
    const safeIdx = ((idx % marks.length) + marks.length) % marks.length;
    setCurrentMatch(safeIdx);
    marks[safeIdx].classList.add('pdf-search-current');
    marks[safeIdx].scrollIntoView({ behavior: 'smooth', block: 'center' });
  }, []);

  // Reset match navigation when search changes
  useEffect(() => {
    setCurrentMatch(0);
    if (search.length >= 2 && contentRef.current) {
      // Small delay to let HTML re-render
      const timer = setTimeout(() => navigateToMatch(0), 50);
      return () => clearTimeout(timer);
    }
  }, [search, navigateToMatch]);

  const handleConvertToQa = async () => {
    setConverting(true);
    try {
      await onConvertToQa();
    } catch {
      toast({ title: 'Fehler bei der Umwandlung', variant: 'destructive' });
    }
    setConverting(false);
  };

  const handleReExtract = async () => {
    if (!source.url || reExtracting) return;
    setReExtracting(true);
    try {
      // Re-upload isn't needed — use the existing full_text
      const text = fullText;
      if (!text || text.length < 50) {
        toast({ title: 'Kein Text vorhanden', variant: 'destructive' });
        setReExtracting(false);
        return;
      }

      const HTML_SCHEMA = {
        type: 'object',
        properties: { html: { type: 'string' } },
        required: ['html']
      };
      const htmlChunkSize = 12000;
      const textChunks = [];
      for (let i = 0; i < text.length; i += htmlChunkSize) {
        textChunks.push(text.substring(i, i + htmlChunkSize));
      }
      const htmlParts = [];
      for (const chunk of textChunks) {
        const htmlResult = await base44.integrations.Core.InvokeLLM({
          prompt: `Du bist ein Dokument-Formatierer. Wandle den folgenden extrahierten PDF-Text in sauberes, semantisches HTML um.

REGELN:
- Erkenne Ueberschriften (groessere/fettere Textteile, kurze alleinstehende Zeilen vor Abschnitten) und verwende <h1>, <h2>, <h3>
- Fasse zusammenhaengende Textzeilen zu <p>-Absaetzen zusammen
- Erkenne Aufzaehlungslisten (Zeilen die mit -, *, •, oder Nummern beginnen) und verwende <ul>/<ol>/<li>
- Erkenne tabellarische Daten (gleichmaessig ausgerichtete Spalten, Zeilen mit Trennzeichen) und verwende <table>/<thead>/<tbody>/<tr>/<th>/<td>
- Verwende <hr> fuer erkennbare Seitenumbrueche oder thematische Trennungen
- Verwende <strong> fuer erkennbar fetten Text, <em> fuer kursiven Text
- KEIN Markdown, KEIN CSS, KEINE Klassen — nur reines semantisches HTML
- KEINE <html>, <head>, <body> Tags — nur den Inhalts-HTML
- Gib NUR valides HTML zurueck, keinen anderen Text
- Bewahre den GESAMTEN Inhalt — nichts weglassen oder zusammenfassen

PDF-Text:
${chunk}`,
          response_json_schema: HTML_SCHEMA,
        });
        if (htmlResult?.html) htmlParts.push(htmlResult.html);
      }

      const newHtml = htmlParts.join('\n<hr>\n');
      if (newHtml && newHtml.trim().length > 50) {
        await base44.entities.KnowledgeSource.update(source.id, {
          full_text_html: newHtml,
        });
        toast({ title: 'Inhalt wurde neu formatiert' });
        // Reload parent — the source prop will update
        window.location.reload();
      } else {
        toast({ title: 'Formatierung konnte nicht verbessert werden', variant: 'destructive' });
      }
    } catch {
      toast({ title: 'Fehler bei der Neu-Extraktion', variant: 'destructive' });
    }
    setReExtracting(false);
  };

  return (
    <div>
      <style>{contentStyles}</style>
      <style>{`@keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }`}</style>

      {/* Metadata card */}
      <div style={{ ...card, padding: '16px 24px', marginBottom: 16 }}>
        <div style={{ display: 'flex', gap: 24, flexWrap: 'wrap', alignItems: 'center' }}>
          <MetaItem icon={<FileText size={14} color="#94A3B8" />} label="Typ" value="PDF · Volltext" />
          {pageCount > 0 && <MetaItem icon={<Layers size={14} color="#94A3B8" />} label="Seiten" value={pageCount} />}
          <MetaItem icon={<Type size={14} color="#94A3B8" />} label="Zeichen" value={formatCharCount(charCount)} />
          <MetaItem icon={<Calendar size={14} color="#94A3B8" />} label="Importiert" value={formatDate(source.created_date)} />
          <span style={{ display: 'inline-flex', alignItems: 'center', fontSize: 11, fontWeight: 600, color: '#645CFF', background: '#F5F3FF', padding: '2px 10px', borderRadius: 99 }}>Volltext</span>
        </div>
      </div>

      {/* Plain text fallback notice */}
      {isPlainFallback && fullText && (
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '10px 16px', background: '#FFFBEB', border: '1px solid #FDE68A', borderRadius: 8, marginBottom: 16, fontSize: 13, color: '#92400E', lineHeight: 1.5 }}>
          <Info size={14} style={{ flexShrink: 0 }} />
          <span>Hinweis: Die ursprüngliche Formatierung konnte nicht vollständig erhalten werden.</span>
          <button onClick={handleReExtract} disabled={reExtracting}
            style={{ marginLeft: 'auto', fontSize: 12, fontWeight: 600, color: '#645CFF', background: 'none', border: 'none', cursor: reExtracting ? 'default' : 'pointer', whiteSpace: 'nowrap', opacity: reExtracting ? 0.6 : 1 }}>
            {reExtracting ? 'Wird formatiert...' : 'Jetzt formatieren'}
          </button>
        </div>
      )}

      {/* Content section */}
      <div style={{ marginBottom: 16 }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12, flexWrap: 'wrap', gap: 8 }}>
          <div>
            <h3 style={{ fontSize: 18, fontWeight: 600, color: '#1E293B', margin: 0 }}>Inhalt</h3>
            <p style={{ fontSize: 13, color: '#94A3B8', margin: '2px 0 0' }}>Dieser Text dient dem KI-Agent als Kontext-Wissen</p>
          </div>
          <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
            {/* Search */}
            <div style={{ position: 'relative', display: 'flex', alignItems: 'center', gap: 4 }}>
              <div style={{ position: 'relative' }}>
                <Search size={14} style={{ position: 'absolute', left: 10, top: '50%', transform: 'translateY(-50%)', color: '#94A3B8' }} />
                <input
                  value={search} onChange={e => setSearch(e.target.value)}
                  placeholder="Im Inhalt suchen..."
                  style={{ padding: '8px 10px 8px 32px', fontSize: 13, border: '1px solid #E2E8F0', borderRadius: 8, outline: 'none', width: 220, color: '#334155', fontFamily: 'Inter, sans-serif', paddingRight: matchCount > 0 ? 75 : 10 }}
                />
                {search.length >= 2 && (
                  <span style={{ position: 'absolute', right: 10, top: '50%', transform: 'translateY(-50%)', fontSize: 11, color: '#94A3B8', whiteSpace: 'nowrap' }}>
                    {matchCount > 0 ? `${currentMatch + 1}/${matchCount}` : '0 Treffer'}
                  </span>
                )}
              </div>
              {matchCount > 1 && (
                <div style={{ display: 'flex', gap: 2 }}>
                  <button onClick={() => navigateToMatch(currentMatch - 1)} title="Vorheriger Treffer"
                    style={{ padding: '6px', background: '#FFF', border: '1px solid #E2E8F0', borderRadius: 6, cursor: 'pointer', display: 'flex', alignItems: 'center' }}>
                    <ChevronUp size={14} color="#64748B" />
                  </button>
                  <button onClick={() => navigateToMatch(currentMatch + 1)} title="Nächster Treffer"
                    style={{ padding: '6px', background: '#FFF', border: '1px solid #E2E8F0', borderRadius: 6, cursor: 'pointer', display: 'flex', alignItems: 'center' }}>
                    <ChevronDown size={14} color="#64748B" />
                  </button>
                </div>
              )}
            </div>

            {/* Download */}
            {fileUrl && (
              <a href={fileUrl} target="_blank" rel="noopener noreferrer"
                style={{ display: 'inline-flex', alignItems: 'center', gap: 6, padding: '8px 14px', fontSize: 13, fontWeight: 500, color: '#334155', background: '#FFF', border: '1px solid #E2E8F0', borderRadius: 8, textDecoration: 'none', cursor: 'pointer' }}>
                <Download size={14} /> PDF
              </a>
            )}

{/* Convert to Q&A */}
            <button onClick={handleConvertToQa} disabled={converting}
              style={{ display: 'inline-flex', alignItems: 'center', gap: 6, padding: '8px 14px', fontSize: 13, fontWeight: 500, color: '#645CFF', background: '#FFF', border: '1px solid #E2E8F0', borderRadius: 8, cursor: converting ? 'default' : 'pointer', opacity: converting ? 0.6 : 1 }}>
              {converting ? <Loader2 size={14} style={{ animation: 'spin 1s linear infinite' }} /> : <RefreshCw size={14} />}
              In Q&A umwandeln
            </button>
          </div>
        </div>

        {/* Rendered content container */}
        <div style={{ ...card, padding: 32 }}>
          <div
            ref={contentRef}
            className="pdf-content-rendered"
            style={{ maxWidth: 800, margin: '0 auto', wordBreak: 'break-word' }}
            dangerouslySetInnerHTML={{ __html: renderedHtml || '<p style="color:#94A3B8;font-style:italic">Kein Text verfügbar.</p>' }}
          />
        </div>
      </div>
    </div>
  );
}