import React, { useState, useEffect, useRef } from 'react';
import { Loader2, CheckCircle, AlertCircle, Globe } from 'lucide-react';
import api from '@/api/apiClient';
import { apiTry } from '@/api/apiTry';

const labelStyle = { fontSize: 11, fontWeight: 600, color: '#94A3B8', textTransform: 'uppercase', letterSpacing: '0.5px', marginBottom: 8 };
const inputStyle = { width: '100%', padding: '10px 12px', fontSize: 14, color: '#1E293B', border: '1px solid #E2E8F0', borderRadius: 8, outline: 'none', fontFamily: 'Inter, sans-serif', boxSizing: 'border-box' };

function ModeCard({ title, desc, selected, onClick }) {
  const [hov, setHov] = useState(false);
  return (
    <button onClick={onClick} onMouseEnter={() => setHov(true)} onMouseLeave={() => setHov(false)}
      style={{ flex: 1, textAlign: 'left', padding: 14, background: selected ? '#F8FAFC' : (hov ? '#F8FAFC' : '#FFF'), border: selected ? '2px solid #645CFF' : '1px solid #E2E8F0', borderRadius: 8, cursor: 'pointer', transition: 'all 100ms' }}>
      <div style={{ fontSize: 14, fontWeight: 600, color: '#1E293B', marginBottom: 4 }}>{title}</div>
      <div style={{ fontSize: 13, fontWeight: 400, color: '#64748B', lineHeight: 1.5 }}>{desc}</div>
    </button>
  );
}

function isValidUrl(str) {
  return /^https?:\/\/.+\..+/.test(str);
}

// Map raw errors to user-friendly messages
function friendlyError(raw) {
  if (!raw) return 'Beim Verarbeiten der Website ist ein Problem aufgetreten. Bitte versuche es erneut.';
  const msg = String(raw).toLowerCase();
  if (msg.includes('url') && (msg.includes('ungültig') || msg.includes('invalid'))) return raw;
  if (msg.includes('zu wenig') || msg.includes('keine fragen')) return raw;
  if (msg.includes('keine seiten')) return raw;
  if (msg.includes('nicht geladen') || msg.includes('prüfe die url')) return raw;
  // Already friendly messages pass through; technical ones get replaced
  if (msg.includes('litellm') || msg.includes('openai') || msg.includes('json') || msg.includes('api') || msg.includes('http') || msg.includes('parse') || msg.includes('error')) {
    return 'Beim Verarbeiten der Website ist ein Problem aufgetreten. Bitte versuche es erneut.';
  }
  return raw;
}

function DomainProgressBar({ domain, scanned, total, qaCount }) {
  const pct = total > 0 ? Math.round((scanned / total) * 100) : 0;
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '6px 0' }}>
      <div style={{ width: 180, fontSize: 13, color: '#334155', fontWeight: 500, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
        {domain}
      </div>
      <div style={{ flex: 1, height: 6, background: '#E2E8F0', borderRadius: 3, overflow: 'hidden' }}>
        <div style={{ height: '100%', width: `${pct}%`, background: '#645CFF', borderRadius: 3, transition: 'width 300ms' }} />
      </div>
      <span style={{ fontSize: 12, color: '#94A3B8', minWidth: 80, textAlign: 'right' }}>{scanned}/{total} Seiten</span>
      <span style={{ fontSize: 12, color: '#645CFF', minWidth: 55, textAlign: 'right' }}>{qaCount} Q&A</span>
    </div>
  );
}

export default function WissenAddFormWebsite({ onSuccess, onCancel, onSourceCreated }) {
  const [mode, setMode] = useState('single');
  const [url, setUrl] = useState('');
  const [loading, setLoading] = useState(false);
  const [progressText, setProgressText] = useState('');
  const [domainProgress, setDomainProgress] = useState([]);
  const [totalStats, setTotalStats] = useState({ pages: 0, qa: 0 });
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(null);
  const pollingRef = useRef(null);

  useEffect(() => {
    return () => {
      if (pollingRef.current) clearInterval(pollingRef.current);
    };
  }, []);

  // Normalisiere die User-Eingabe: https:// wird transparent ergänzt,
  // führende Slashes/Spaces werden entfernt.
  const normalizeUrl = (raw) => {
    const trimmed = (raw || '').trim().replace(/^\/+/, '');
    if (!trimmed) return '';
    if (/^https?:\/\//i.test(trimmed)) return trimmed;
    return `https://${trimmed}`;
  };

  const handleScan = async () => {
    setError('');
    const fullUrl = normalizeUrl(url);
    if (!isValidUrl(fullUrl)) {
      setError('Bitte gib eine gültige Domain ein (z.B. example.com)');
      return;
    }

    const hostname = new URL(fullUrl).hostname;
    const scanMode = mode === 'single' ? 'single_page' : 'full_crawl';

    // Optimistische Source sofort in der Tabelle anzeigen —
    // unabhängig davon, ob das Backend gerade antwortet.
    const optimisticId = `optimistic-${Date.now()}`;
    const optimisticRecord = {
      id: optimisticId,
      name: hostname,
      type: 'websites',
      url: fullUrl,
      status: 'Scannt...',
      scan_mode: scanMode,
      qa_pairs: [],
      scanned_domains: [],
      page_count: 0,
      created_date: new Date().toISOString(),
      _optimistic: true,
    };
    try {
      window.dispatchEvent(new CustomEvent('wissen:source-added', { detail: optimisticRecord }));
    } catch {}

    // Close dialog immediately — create + scan run in background
    runScanInBackground({
      hostname,
      fullUrl,
      scanMode,
      mode,
      optimisticId,
      onSourceCreated,
    });

    onSuccess && onSuccess(null);
  };

  if (success) {
    return (
      <div style={{ textAlign: 'center', padding: '30px 0' }}>
        <CheckCircle size={48} color="#22C55E" style={{ margin: '0 auto 16px' }} />
        <div style={{ fontSize: 18, fontWeight: 600, color: '#1E293B', marginBottom: 6 }}>
          Scan abgeschlossen!
        </div>
        <div style={{ fontSize: 14, color: '#64748B', lineHeight: 1.6 }}>
          {success.pages} Seiten gescannt · {success.qa} Q&A-Paare extrahiert
          {success.domains > 1 && ` · ${success.domains} Domains`}
        </div>
        {success.partialMsg && (
          <div style={{ marginTop: 10, padding: '8px 14px', background: '#FFF7ED', border: '1px solid #FED7AA', borderRadius: 8, fontSize: 13, color: '#92400E', lineHeight: 1.5 }}>
            {success.partialMsg}
          </div>
        )}
      </div>
    );
  }

  return (
    <div>
      <p style={{ fontSize: 14, fontWeight: 400, color: '#64748B', margin: '0 0 20px' }}>
        Gib die URL deiner Website an. Der Agent scannt den Inhalt und erstellt daraus Fragen und Antworten.
      </p>

      <div style={{ display: 'flex', gap: 12, marginBottom: 20 }}>
        <ModeCard title="Nur diese Seite" desc="Scannt nur die angegebene URL." selected={mode === 'single'} onClick={() => setMode('single')} />
        <ModeCard title="Ganze Website crawlen" desc="Scannt automatisch alle Unterseiten der Domain." selected={mode === 'full'} onClick={() => setMode('full')} />
      </div>

<div style={{ marginBottom: 20 }}>
        <div style={labelStyle}>Website-URL</div>
        <div
          style={{
            display: 'flex',
            alignItems: 'stretch',
            width: '100%',
            border: `1px solid ${error ? '#EF4444' : url ? '#6366F1' : '#E2E8F0'}`,
            borderRadius: 8,
            background: '#FFFFFF',
            overflow: 'hidden',
            transition: 'border-color 120ms ease',
          }}
        >
          <span
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              padding: '0 12px',
              fontSize: 13.5,
              color: '#94A3B8',
              background: '#F8FAFC',
              borderRight: '1px solid #E2E8F0',
              fontFamily: 'Inter, sans-serif',
              userSelect: 'none',
              flexShrink: 0,
            }}
          >
            https://
          </span>
          <input
            value={url}
            onChange={e => {
              // Falls der User trotzdem https:// hineinkopiert, entfernen.
              const cleaned = e.target.value.replace(/^https?:\/\//i, '');
              setUrl(cleaned);
              setError('');
            }}
            onPaste={e => {
              const pasted = (e.clipboardData.getData('text') || '').replace(/^https?:\/\//i, '');
              if (pasted !== e.clipboardData.getData('text')) {
                e.preventDefault();
                setUrl(pasted);
                setError('');
              }
            }}
            placeholder="example.com"
            disabled={loading}
            style={{
              flex: 1,
              minWidth: 0,
              padding: '10px 12px',
              fontSize: 14,
              color: '#1E293B',
              border: 'none',
              outline: 'none',
              background: 'transparent',
              fontFamily: 'Inter, sans-serif',
            }}
          />
        </div>
        {error && (
          <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginTop: 8, color: '#EF4444', fontSize: 13 }}>
            <AlertCircle size={14} /> {error}
          </div>
        )}
      </div>

      {loading && (
        <div style={{ padding: '16px', background: '#F8FAFC', borderRadius: 8, marginBottom: 20, border: '1px solid #E2E8F0' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 8 }}>
            <Loader2 size={18} color="#645CFF" style={{ animation: 'spin 1s linear infinite' }} />
            <span style={{ fontSize: 14, color: '#64748B' }}>{progressText}</span>
            <style>{`@keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }`}</style>
          </div>
          <div style={{ fontSize: 12, color: '#94A3B8', marginBottom: domainProgress.length > 0 ? 12 : 0, lineHeight: 1.5 }}>
            Der Scan läuft im Hintergrund weiter, auch wenn du dieses Fenster schließt. Du findest die Quelle danach in der Liste.
          </div>

          {domainProgress.length > 0 && (
            <div>
              {domainProgress.map(d => (
                <DomainProgressBar key={d.domain} domain={d.domain} scanned={d.page_count} total={d.page_count} qaCount={d.qa_count} />
              ))}
              <div style={{ marginTop: 8, paddingTop: 8, borderTop: '1px solid #E2E8F0', fontSize: 13, color: '#64748B', fontWeight: 500 }}>
                Insgesamt: {totalStats.pages} Seiten gescannt · {totalStats.qa} Q&A-Paare extrahiert
              </div>
            </div>
          )}
        </div>
      )}

      <div style={{ display: 'flex', gap: 10 }}>
        <button onClick={() => {
          if (loading && pollingRef.current) { clearInterval(pollingRef.current); pollingRef.current = null; }
          // Re-use onSuccess to close dialog + refresh list; scan continues on server
          if (loading) { onSuccess && onSuccess(null); return; }
          onCancel();
        }}
          style={{ flex: 1, padding: '10px 20px', fontSize: 14, fontWeight: 500, color: '#64748B', background: '#FFF', border: '1px solid #E2E8F0', borderRadius: 8, cursor: 'pointer' }}>
          {loading ? 'Im Hintergrund weiterlaufen lassen' : 'Abbrechen'}
        </button>
        <button onClick={handleScan} disabled={loading || !url}
          style={{ flex: 1, padding: '10px 20px', fontSize: 14, fontWeight: 500, color: '#FFF', background: (loading || !url) ? '#CBD5E1' : '#645CFF', border: 'none', borderRadius: 8, cursor: (loading || !url) ? 'default' : 'pointer' }}>
          {loading ? 'Scanne Website...' : 'Scan starten'}
        </button>
      </div>
      {!loading && (
        <div style={{ fontSize: 13, color: '#94A3B8', marginTop: 10, textAlign: 'center' }}>
          Der Scan dauert je nach Größe der Webseite 1–2 Minuten.
        </div>
      )}
    </div>
  );
}

/**
 * Im Hintergrund: KnowledgeSource anlegen, Scan starten, bei Fehler Status=Fehler.
 * Keine UI-Interaktion — Feedback via Custom-Events an DatenquellenTable / Detail-View
 * und Toast über apiTry.
 */
async function runScanInBackground({ hostname, fullUrl, scanMode, mode, optimisticId, onSourceCreated }) {
  const { data: sourceRecord, error: createErr } = await apiTry(
    () => api.entities.KnowledgeSource.create({
      name: hostname,
      type: 'websites',
      url: fullUrl,
      status: 'Scannt...',
      scan_mode: scanMode,
      qa_pairs: [],
      scanned_domains: [],
      page_count: 0,
    }),
    { context: 'Quelle anlegen' }
  );

  if (createErr || !sourceRecord) {
    // Optimistischen Eintrag wieder entfernen
    window.dispatchEvent(new CustomEvent('wissen:source-removed', { detail: { id: optimisticId } }));
    return;
  }

  // Optimistischen Eintrag durch echten ersetzen
  window.dispatchEvent(new CustomEvent('wissen:source-replaced', {
    detail: { optimisticId, realRecord: sourceRecord },
  }));
  onSourceCreated && onSourceCreated(sourceRecord.id);

  // Scan starten
  const { data: scanResp, error: scanErr } = await apiTry(
    () => api.functions.invoke('scanWebsite', {
      url: fullUrl,
      mode: mode === 'single' ? 'single' : 'full',
      sourceId: sourceRecord.id,
    }),
    { context: 'Scan' }
  );

  if (scanErr) {
    const friendlyMsg = friendlyError(scanErr?.message);
    await apiTry(
      () => api.entities.KnowledgeSource.update(sourceRecord.id, {
        status: 'Fehler',
        error_message: friendlyMsg,
      }),
      { silent: true, context: 'Quelle aktualisieren' }
    );
    window.dispatchEvent(new CustomEvent('wissen:source-updated', { detail: { id: sourceRecord.id } }));
    return;
  }

  // Scan erfolgreich — Source mit Ergebnissen updaten
  const result = scanResp?.data || scanResp || {};
  const { qa_pairs = [], page_count = 0, scanned_domains = [], failed_pages = 0, total_pages = 0 } = result;

  if (result.error) {
    const friendlyMsg = friendlyError(result.error);
    await apiTry(
      () => api.entities.KnowledgeSource.update(sourceRecord.id, { status: 'Fehler', error_message: friendlyMsg }),
      { silent: true, context: 'Quelle aktualisieren' }
    );
    window.dispatchEvent(new CustomEvent('wissen:source-updated', { detail: { id: sourceRecord.id } }));
    return;
  }

  const partialMsg = (failed_pages > 0 && total_pages > 0)
    ? `${total_pages - failed_pages} von ${total_pages} Seiten wurden erfolgreich verarbeitet. ${failed_pages} Seiten konnten nicht gelesen werden.`
    : '';

  await apiTry(
    () => api.entities.KnowledgeSource.update(sourceRecord.id, {
      status: 'Aktiv',
      qa_pairs,
      page_count,
      scanned_domains,
      last_scanned_at: new Date().toISOString(),
      error_message: partialMsg,
      scan_errors: result.scan_errors || [],
    }),
    { silent: true, context: 'Quelle aktualisieren' }
  );
  window.dispatchEvent(new CustomEvent('wissen:source-updated', { detail: { id: sourceRecord.id } }));
}