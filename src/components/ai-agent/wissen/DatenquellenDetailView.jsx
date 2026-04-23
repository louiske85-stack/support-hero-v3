import React, { useState, useEffect, useCallback, useRef } from 'react';
import { ArrowLeft, Search, RefreshCw, Loader2, Globe, Calendar, FileText, Layers, Plus, AlertCircle, MessageSquare } from 'lucide-react';
import DetailSourceHeader from './DetailSourceHeader';
import UnifiedFilterDropdown from './UnifiedFilterDropdown';
import api from '@/api/apiClient';
import { TypeBadge, StatusBadge } from './DetailHeaderBadge';
import DetailDomainChips from './DetailDomainChips';
import DetailQaAccordionItem from './DetailQaAccordionItem';
import DetailQaEditModal from './DetailQaEditModal';
import DetailDeleteQaDialog from './DetailDeleteQaDialog';
import DatenquellenDeleteDialog from './DatenquellenDeleteDialog';
import QaBulkActionBar from './QaBulkActionBar';
import QaBulkDeleteDialog from './QaBulkDeleteDialog';
import CrawlStatsPanel from './CrawlStatsPanel';
import DetailFulltextView from './DetailFulltextView';
import DetailTableView from './DetailTableView';
import { useToast } from '@/components/ui/use-toast';

const card = { background: '#FFF', border: '1px solid #E2E8F0', borderRadius: 12, boxShadow: '0 1px 3px rgba(0,0,0,0.04)', overflow: 'hidden' };

function cleanAnswer(text) {
  return text
    .replace(/\[([^\]]*)\]\([^)]*\)/g, '$1')
    .replace(/\s*\([^)]*https?:\/\/[^)]*\)/g, '')
    .replace(/https?:\/\/[^\s)]+/g, '')
    .replace(/\s{2,}/g, ' ')
    .trim();
}

function friendlyErrorMsg(raw) {
  if (!raw) return 'Beim Verarbeiten ist ein Problem aufgetreten. Bitte versuche es erneut.';
  const msg = String(raw).toLowerCase();
  if (msg.includes('litellm') || msg.includes('openai') || msg.includes('json') || msg.includes('api') || msg.includes('http') || msg.includes('parse') || msg.includes('badrequesterror')) {
    return 'Beim Verarbeiten der Website ist ein Problem aufgetreten. Bitte versuche es erneut.';
  }
  return raw;
}

function timeAgo(dateStr) {
  if (!dateStr) return '—';
  const diff = Date.now() - new Date(dateStr).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return 'gerade eben';
  if (mins < 60) return `vor ${mins} Min.`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `vor ${hrs} Std.`;
  const days = Math.floor(hrs / 24);
  return `vor ${days} Tag${days > 1 ? 'en' : ''}`;
}

export default function DatenquellenDetailView({ source, onBack, onDelete, highlightQaIndex = null, onHighlightConsumed }) {
  const [dbSource, setDbSource] = useState(null);
  const [search, setSearch] = useState('');
  const [rescanning, setRescanning] = useState(false);
  const [editIdx, setEditIdx] = useState(null); // number = edit, 'new' = add
  const [deleteIdx, setDeleteIdx] = useState(null);
  const [deleteSource, setDeleteSource] = useState(false);
  const [activeDomain, setActiveDomain] = useState(null);
  const [rescanProgress, setRescanProgress] = useState('');
  const pollRef = useRef(null);
  const [checkedQa, setCheckedQa] = useState({});
  const [bulkDeleteOpen, setBulkDeleteOpen] = useState(false);
  const [statusFilter, setStatusFilter] = useState('all');
  const [retrying, setRetrying] = useState(false);
  const { toast } = useToast();

  const sourceId = source._raw ? source._raw.id : source.id;

  const loadSource = useCallback(async () => {
    const all = await api.entities.KnowledgeSource.list('-created_date', 200);
    const found = all.find(s => s.id === sourceId) || null;
    // Self-healing: if status is Fehler but we have QA pairs, fix to Aktiv
    if (found && found.status === 'Fehler' && (found.qa_pairs || []).length > 0) {
      found.status = 'Aktiv';
      found.error_message = '';
      api.entities.KnowledgeSource.update(found.id, { status: 'Aktiv', error_message: '' }).catch(() => {});
    }
    setDbSource(found);
  }, [sourceId]);

  useEffect(() => { loadSource(); }, [loadSource]);

  const handleRescan = async () => {
    if (!dbSource || !dbSource.url) return;
    setRescanning(true);
    setRescanProgress('');
    await api.entities.KnowledgeSource.update(dbSource.id, { status: 'Scannt...', qa_pairs: [], page_count: 0, scan_errors: [], error_message: '' });
    setDbSource(prev => ({ ...prev, status: 'Scannt...', qa_pairs: [], page_count: 0 }));

    if (dbSource.scan_mode === 'full_crawl') {
      pollRef.current = setInterval(async () => {
        const all = await api.entities.KnowledgeSource.list('-created_date', 200);
        const current = all.find(s => s.id === dbSource.id);
        if (current) {
          const pages = current.page_count || 0;
          const qas = (current.qa_pairs || []).length;
          if (pages > 0 || qas > 0) setRescanProgress(`${pages} Seiten gescannt \u2014 ${qas} Q&A-Paare extrahiert`);
        }
      }, 3000);
    }

    try {
      const resp = await api.functions.invoke('scanWebsite', {
        url: dbSource.url,
        mode: dbSource.scan_mode === 'full_crawl' ? 'full' : 'single',
        sourceId: dbSource.id,
      });
      const result = resp.data;
      if (pollRef.current) clearInterval(pollRef.current);

      if (result?.success && result?.qa_pairs?.length > 0) {
        const cleanedPairs = result.qa_pairs.map(p => ({
          frage: p.frage, antwort: cleanAnswer(p.antwort), source_domain: p.source_domain, is_active: p.is_active !== false
        }));
        const failedCount = result.failed_pages || 0;
        const totalCount = result.total_pages || 0;
        const failedInfo = failedCount > 0 ? `${totalCount - failedCount} von ${totalCount} Seiten wurden erfolgreich gescannt. ${failedCount} Seiten konnten nicht verarbeitet werden.` : '';
        await api.entities.KnowledgeSource.update(dbSource.id, {
          status: 'Aktiv', qa_pairs: cleanedPairs, page_count: result.page_count || 1,
          scanned_domains: result.scanned_domains || [],
          last_scanned_at: new Date().toISOString(),
          error_message: failedInfo,
          scan_errors: result.scan_errors || [],
          crawl_stats: result.crawl_stats || {},
        });
      } else {
        const msg = friendlyErrorMsg(result?.error);
        await api.entities.KnowledgeSource.update(dbSource.id, { status: 'Fehler', error_message: msg, crawl_stats: result?.crawl_stats || {} });
      }
    } catch (err) {
      if (pollRef.current) clearInterval(pollRef.current);
      const msg = friendlyErrorMsg(err?.response?.data?.error || err?.message);
      const current = await api.entities.KnowledgeSource.list('-created_date', 200).then(all => all.find(s => s.id === dbSource.id)).catch(() => null);
      if (current && (current.qa_pairs || []).length > 0) {
        await api.entities.KnowledgeSource.update(dbSource.id, {
          status: 'Aktiv', last_scanned_at: new Date().toISOString(),
          error_message: 'Einige Seiten konnten nicht verarbeitet werden.',
        });
      } else {
        await api.entities.KnowledgeSource.update(dbSource.id, { status: 'Fehler', error_message: msg });
      }
    }

    await loadSource();
    setRescanning(false);
    setRescanProgress('');
  };

  const handleRetryFailed = async () => {
    if (!dbSource || !dbSource.url) return;
    setRetrying(true);
    try {
      const resp = await api.functions.invoke('scanWebsite', {
        url: dbSource.url,
        sourceId: dbSource.id,
        retryFailedOnly: true,
      });
      const result = resp.data;
      if (result?.retry_recovered > 0) {
        toast({ title: `${result.retry_recovered} Q&A-Paare aus fehlgeschlagenen Seiten wiederhergestellt` });
      } else {
        toast({ title: 'Keine weiteren Daten konnten wiederhergestellt werden' });
      }
    } catch {
      toast({ title: 'Erneuter Versuch fehlgeschlagen', variant: 'destructive' });
    }
    await loadSource();
    setRetrying(false);
  };

  const handleSaveQa = async (qa) => {
    const pairs = [...(dbSource.qa_pairs || [])];
    if (editIdx === 'new') {
      pairs.push(qa);
    } else {
      pairs[editIdx] = qa;
    }
    await api.entities.KnowledgeSource.update(dbSource.id, { qa_pairs: pairs });
    setEditIdx(null);
    loadSource();
  };

  const handleDeleteQa = async () => {
    const pairs = [...(dbSource.qa_pairs || [])];
    pairs.splice(deleteIdx, 1);
    await api.entities.KnowledgeSource.update(dbSource.id, { qa_pairs: pairs });
    setDeleteIdx(null);
    setCheckedQa({});
    loadSource();
  };

  const handleBulkDeleteQa = async () => {
    const pairs = (dbSource.qa_pairs || []).filter((_, i) => !checkedQa[i]);
    const deletedCount = (dbSource.qa_pairs || []).length - pairs.length;
    await api.entities.KnowledgeSource.update(dbSource.id, { qa_pairs: pairs });
    setBulkDeleteOpen(false);
    setCheckedQa({});
    toast({ title: `${deletedCount} ${deletedCount === 1 ? 'Frage' : 'Fragen'} gelöscht` });
    loadSource();
  };

  const handleToggleActive = async (idx) => {
    const pairs = [...(dbSource.qa_pairs || [])];
    const current = pairs[idx].is_active !== false;
    pairs[idx] = { ...pairs[idx], is_active: !current };
    await api.entities.KnowledgeSource.update(dbSource.id, { qa_pairs: pairs });
    toast({ title: current ? 'Frage deaktiviert' : 'Frage aktiviert' });
    loadSource();
  };

  const handleBulkActivate = async () => {
    const pairs = (dbSource.qa_pairs || []).map((p, i) => checkedQa[i] ? { ...p, is_active: true } : p);
    await api.entities.KnowledgeSource.update(dbSource.id, { qa_pairs: pairs });
    setCheckedQa({});
    toast({ title: 'Ausgewählte Fragen aktiviert' });
    loadSource();
  };

  const handleBulkDeactivate = async () => {
    const pairs = (dbSource.qa_pairs || []).map((p, i) => checkedQa[i] ? { ...p, is_active: false } : p);
    await api.entities.KnowledgeSource.update(dbSource.id, { qa_pairs: pairs });
    setCheckedQa({});
    toast({ title: 'Ausgewählte Fragen deaktiviert' });
    loadSource();
  };

  const handleDeleteSource = async () => {
    await api.entities.KnowledgeSource.delete(dbSource.id);
    onBack();
  };

  if (!dbSource) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', padding: 60 }}>
        <div style={{ width: 24, height: 24, border: '3px solid #E2E8F0', borderTopColor: '#645CFF', borderRadius: '50%', animation: 'spin 0.8s linear infinite' }} />
        <style>{`@keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }`}</style>
      </div>
    );
  }

  const isFulltextMode = dbSource.extraction_mode === 'fulltext' || (dbSource.type === 'files' && dbSource.full_text && (!dbSource.qa_pairs || dbSource.qa_pairs.length === 0));
  const isTableMode = dbSource.import_mode === 'table' && dbSource.table_data;

  const qaPairs = dbSource.qa_pairs || [];
  const scannedDomains = dbSource.scanned_domains || [];
  const hasMultipleDomains = scannedDomains.length > 1;
  const activeCount = qaPairs.filter(q => q.is_active !== false).length;
  const inactiveCount = qaPairs.length - activeCount;
  const filtered = qaPairs.map((qa, idx) => ({ ...qa, _idx: idx })).filter(qa => {
    const matchSearch = !search || qa.frage.toLowerCase().includes(search.toLowerCase()) || qa.antwort.toLowerCase().includes(search.toLowerCase());
    const matchDomain = !activeDomain || qa.source_domain === activeDomain;
    const matchStatus = statusFilter === 'all' || (statusFilter === 'active' ? qa.is_active !== false : qa.is_active === false);
    return matchSearch && matchDomain && matchStatus;
  });
  const selectedCount = filtered.filter(qa => checkedQa[qa._idx]).length;
  const allFilteredChecked = filtered.length > 0 && filtered.every(qa => checkedQa[qa._idx]);
  const someFilteredChecked = filtered.some(qa => checkedQa[qa._idx]) && !allFilteredChecked;
  const selectedItems = filtered.filter(qa => checkedQa[qa._idx]);
  const allSelectedActive = selectedItems.length > 0 && selectedItems.every(q => q.is_active !== false);
  const allSelectedInactive = selectedItems.length > 0 && selectedItems.every(q => q.is_active === false);
  const showActivateBtn = !allSelectedActive;
  const showDeactivateBtn = !allSelectedInactive;
  const isScanning = dbSource.status === 'Scannt...';
  const isError = dbSource.status === 'Fehler';
  const scanModeLabel = dbSource.scan_mode === 'full_crawl' ? 'Ganzes Website-Crawl' : 'Einzelseite';

  return (
    <div style={{ flex: 1, minWidth: 0 }}>
      {/* === HEADER === */}
      <div style={{ marginBottom: 16 }}>
        <DetailSourceHeader
          source={dbSource}
          onBack={onBack}
          onDelete={() => setDeleteSource(true)}
          onRescan={handleRescan}
          rescanning={rescanning || isScanning}
        />
      </div>
      <style>{`@keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }`}</style>

      {/* === TABLE MODE — render table view for CSV table imports === */}
      {isTableMode && (
        <DetailTableView source={dbSource} />
      )}

      {/* === FULLTEXT MODE — render separate view === */}
      {isFulltextMode && !isTableMode && (
        <DetailFulltextView
          source={dbSource}
          onConvertToQa={async () => {
            // Convert fulltext to Q&A extraction
            await api.entities.KnowledgeSource.update(dbSource.id, {
              extraction_mode: 'qa_extraction',
              status: 'Scannt...',
            });
            await loadSource();
            // Trigger re-extraction via scanWebsite or LLM
            try {
              const text = dbSource.full_text || dbSource.content || '';
              if (!text || text.length < 50) {
                toast({ title: 'Kein Text vorhanden für Q&A-Extraktion', variant: 'destructive' });
                return;
              }
              const { qa_pairs } = await api.integrations.Core.ExtractQAFromText({ text, source: dbSource.name });
              const finalPairs = (qa_pairs || []).map(p => ({
                frage: (p.frage || '').trim(),
                antwort: (p.antwort || '').trim(),
                source_domain: 'PDF',
                is_active: true,
              })).filter(p => p.frage && p.antwort);
              await api.entities.KnowledgeSource.update(dbSource.id, {
                extraction_mode: 'qa_extraction',
                qa_pairs: finalPairs,
                status: 'Aktiv',
                last_scanned_at: new Date().toISOString(),
              });
              toast({ title: `${finalPairs.length} Q&A-Paare aus Volltext extrahiert` });
              await loadSource();
            } catch {
              await api.entities.KnowledgeSource.update(dbSource.id, { status: 'Fehler', extraction_mode: 'fulltext' });
              toast({ title: 'Fehler bei der Q&A-Extraktion', variant: 'destructive' });
              await loadSource();
            }
          }}
        />
      )}

      {/* === Q&A MODE — all existing sections === */}
      {!isFulltextMode && !isTableMode && (
      <>

      {/* Rescan button moved to DetailSourceHeader */}

      {/* === ERROR STATE — only when truly 0 results === */}
      {isError && qaPairs.length === 0 && (
        <div style={{ ...card, padding: '24px', marginBottom: 16, borderColor: '#FCA5A5' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, color: '#EF4444', fontSize: 14, fontWeight: 500, marginBottom: 10 }}>
            <AlertCircle size={16} /> Die Website konnte nicht gescannt werden.
          </div>
          <p style={{ fontSize: 13, color: '#64748B', margin: '0 0 16px', lineHeight: 1.6 }}>
            Bitte versuche es erneut. Wenn das Problem weiterhin besteht, prüfe ob die Website öffentlich erreichbar ist.
          </p>
          {dbSource.url && (
            <button onClick={handleRescan} disabled={rescanning}
              style={{ display: 'inline-flex', alignItems: 'center', gap: 8, padding: '10px 20px', fontSize: 14, fontWeight: 600, color: '#FFF', background: '#645CFF', border: 'none', borderRadius: 8, cursor: rescanning ? 'default' : 'pointer', opacity: rescanning ? 0.7 : 1 }}>
              {rescanning ? <Loader2 size={16} style={{ animation: 'spin 1s linear infinite' }} /> : <RefreshCw size={16} />}
              Erneut versuchen
            </button>
          )}
        </div>
      )}

      {/* === PARTIAL FAILURE — some pages failed, retry button === */}
      {!isScanning && !rescanning && !retrying && (dbSource.scan_errors || []).length > 0 && qaPairs.length > 0 && (
        <div style={{ ...card, padding: '16px 20px', marginBottom: 16, borderColor: '#E2E8F0', background: '#F8FAFC' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 13, color: '#64748B', lineHeight: 1.5, flex: 1 }}>
              <Globe size={14} style={{ flexShrink: 0, color: '#94A3B8' }} />
              <span>{dbSource.error_message || `${(dbSource.scan_errors || []).length} Seiten konnten nicht verarbeitet werden.`}</span>
            </div>
            <button onClick={handleRetryFailed} disabled={retrying}
              style={{ display: 'inline-flex', alignItems: 'center', gap: 6, padding: '8px 16px', fontSize: 13, fontWeight: 600, color: '#FFF', background: '#645CFF', border: 'none', borderRadius: 8, cursor: retrying ? 'default' : 'pointer', flexShrink: 0, opacity: retrying ? 0.7 : 1, whiteSpace: 'nowrap' }}>
              {retrying ? <Loader2 size={14} style={{ animation: 'spin 1s linear infinite' }} /> : <RefreshCw size={14} />}
              Fehlgeschlagene Seiten erneut versuchen
            </button>
          </div>
        </div>
      )}

      {/* === PARTIAL INFO — error message without scan_errors === */}
      {!isScanning && !rescanning && !retrying && dbSource.error_message && (dbSource.scan_errors || []).length === 0 && qaPairs.length > 0 && (
        <div style={{ ...card, padding: '14px 20px', marginBottom: 16, borderColor: '#E2E8F0', background: '#F8FAFC' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 13, color: '#64748B', lineHeight: 1.5 }}>
            <Globe size={14} style={{ flexShrink: 0, color: '#94A3B8' }} />
            <span>{dbSource.error_message}</span>
          </div>
        </div>
      )}

      {/* === CRAWL STATS PANEL === */}
      {!isScanning && !rescanning && dbSource.crawl_stats && (
        <CrawlStatsPanel stats={dbSource.crawl_stats} scannedDomains={scannedDomains} />
      )}

      {/* === SCANNING STATE === */}
      {(isScanning || rescanning) && (
        <div style={{ ...card, padding: '40px 24px', marginBottom: 16, textAlign: 'center' }}>
          <Loader2 size={32} color="#645CFF" style={{ animation: 'spin 1s linear infinite', margin: '0 auto 12px' }} />
          <div style={{ fontSize: 15, fontWeight: 500, color: '#1E293B', marginBottom: 4 }}>Webseite wird gescannt — das dauert ca. 1–2 Minuten.</div>
          {rescanProgress && <div style={{ fontSize: 14, color: '#64748B', marginTop: 4 }}>{rescanProgress}</div>}
        </div>
      )}


      {/* === Q&A SECTION === */}
      {!isScanning && !rescanning && (
        <div>
          {/* Section title */}
          <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between', marginBottom: 16 }}>
            <h3 style={{ fontSize: 18, fontWeight: 600, color: '#1E293B', margin: 0, display: 'flex', alignItems: 'baseline', gap: 6 }}>
              Extrahierte Fragen & Antworten
              {qaPairs.length > 0 && (
                <span style={{ fontSize: 16, fontWeight: 400, color: '#64748B' }}>({(activeDomain || statusFilter !== 'all') ? `${filtered.length}/${qaPairs.length}` : qaPairs.length})</span>
              )}
            </h3>
          </div>

          {/* Toolbar */}
          {qaPairs.length > 0 && (
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 12 }}>
              <div style={{ position: 'relative', flex: 1, maxWidth: 400 }}>
                <Search size={14} style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: '#94A3B8' }} />
                <input value={search} onChange={e => setSearch(e.target.value)} placeholder="In Fragen & Antworten suchen..."
                  style={{ width: '100%', padding: '9px 12px 9px 34px', fontSize: 13, border: '1px solid #E2E8F0', borderRadius: 8, outline: 'none', color: '#334155', background: '#FFF', fontFamily: 'Inter, sans-serif' }} />
              </div>
              <UnifiedFilterDropdown
                label="Status"
                options={[
                  { value: 'all', label: 'Alle' },
                  { value: 'active', label: 'Aktiv' },
                  { value: 'inactive', label: 'Inaktiv' },
                ]}
                value={statusFilter}
                onChange={v => { setStatusFilter(v); setCheckedQa({}); }}
              />
              {hasMultipleDomains && (
                <UnifiedFilterDropdown
                  label="Domain"
                  options={[
                    { value: '', label: 'Alle Domains' },
                    ...scannedDomains.map(d => ({ value: d.domain, label: d.domain })),
                  ]}
                  value={activeDomain || ''}
                  onChange={v => { setActiveDomain(v || null); setCheckedQa({}); }}
                />
              )}
              <div style={{ flex: '0 0 auto', marginLeft: 'auto' }}>
                <button onClick={() => setEditIdx('new')}
                  style={{ display: 'inline-flex', alignItems: 'center', gap: 6, background: '#645CFF', color: '#FFF', border: 'none', borderRadius: 8, padding: '9px 16px', fontSize: 13, fontWeight: 600, cursor: 'pointer', whiteSpace: 'nowrap' }}>
                  <Plus size={14} /> Neue Frage
                </button>
              </div>
            </div>
          )}

          {/* Bulk Action Bar */}
          <QaBulkActionBar count={selectedCount} onDelete={() => setBulkDeleteOpen(true)} onDeselectAll={() => setCheckedQa({})} onActivate={handleBulkActivate} onDeactivate={handleBulkDeactivate} showActivate={showActivateBtn} showDeactivate={showDeactivateBtn} />

          {/* Q&A List */}
          {qaPairs.length > 0 ? (
            <div style={card}>
              {/* List header row */}
              <div style={{ display: 'flex', alignItems: 'center', padding: '10px 20px', borderBottom: '1px solid #E2E8F0', background: '#FAFBFC' }}>
                <div style={{ width: 28, flexShrink: 0, display: 'flex', alignItems: 'center' }} title="Alle auswählen">
                  <input
                    type="checkbox"
                    checked={allFilteredChecked}
                    ref={el => { if (el) el.indeterminate = someFilteredChecked; }}
                    onChange={() => {
                      if (allFilteredChecked) { setCheckedQa({}); }
                      else { const next = {}; filtered.forEach(qa => { next[qa._idx] = true; }); setCheckedQa(next); }
                    }}
                    style={{ width: 15, height: 15, accentColor: '#645CFF', cursor: 'pointer' }}
                  />
                </div>
                <div style={{ width: 24, flexShrink: 0 }} />
                <span style={{ fontSize: 11, fontWeight: 600, color: '#64748B', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Frage</span>
              </div>

              {/* Items */}
              {filtered.map(qa => (
                <DetailQaAccordionItem
                  key={qa._idx}
                  qa={qa}
                  index={qa._idx}
                  onEdit={idx => setEditIdx(idx)}
                  onDelete={idx => setDeleteIdx(idx)}
                  showDomain={hasMultipleDomains && !activeDomain}
                  checked={!!checkedQa[qa._idx]}
                  onCheck={idx => setCheckedQa(prev => ({ ...prev, [idx]: !prev[idx] }))}
                  onToggleActive={handleToggleActive}
                  highlight={highlightQaIndex === qa._idx}
                  onHighlightConsumed={onHighlightConsumed}
                />
              ))}

              {/* No filter results */}
              {filtered.length === 0 && (
                <div style={{ padding: '40px 24px', textAlign: 'center' }}>
                  <div style={{ fontSize: 14, fontWeight: 500, color: '#64748B', marginBottom: 10 }}>Keine Fragen entsprechen deinen Filtern</div>
                  <button
                    onClick={() => { setSearch(''); setStatusFilter('all'); setActiveDomain(null); }}
                    style={{ fontSize: 13, fontWeight: 500, color: '#645CFF', background: 'none', border: 'none', cursor: 'pointer', padding: '6px 12px' }}>
                    Filter zurücksetzen
                  </button>
                </div>
              )}
            </div>
          ) : (
            /* Empty state — no Q&A at all */
            <div style={{ ...card, padding: '52px 24px', textAlign: 'center' }}>
              <div style={{ width: 48, height: 48, borderRadius: '50%', background: '#F1F5F9', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 14px' }}>
                <MessageSquare size={22} color="#94A3B8" />
              </div>
              <div style={{ fontSize: 15, fontWeight: 600, color: '#1E293B', marginBottom: 6 }}>Noch keine Fragen extrahiert</div>
              <div style={{ fontSize: 13, color: '#94A3B8', marginBottom: 20, lineHeight: 1.5 }}>Starte einen Scan oder füge manuell Fragen hinzu.</div>
              <div style={{ display: 'flex', gap: 8, justifyContent: 'center' }}>
                {dbSource.url && (
                  <button onClick={handleRescan} disabled={rescanning}
                    style={{ display: 'inline-flex', alignItems: 'center', gap: 6, padding: '9px 18px', fontSize: 13, fontWeight: 600, color: '#FFF', background: '#645CFF', border: 'none', borderRadius: 8, cursor: 'pointer' }}>
                    <RefreshCw size={14} /> Erneut scannen
                  </button>
                )}
                <button onClick={() => setEditIdx('new')}
                  style={{ padding: '9px 18px', fontSize: 13, fontWeight: 500, color: '#334155', background: '#FFF', border: '1px solid #E2E8F0', borderRadius: 8, cursor: 'pointer' }}>
                  Manuell hinzufügen
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* === MODALS === */}
      {editIdx !== null && (
        <DetailQaEditModal
          qa={editIdx === 'new' ? null : qaPairs[editIdx]}
          isNew={editIdx === 'new'}
          onSave={handleSaveQa}
          onCancel={() => setEditIdx(null)}
        />
      )}
      {deleteIdx !== null && (
        <DetailDeleteQaDialog
          onConfirm={handleDeleteQa}
          onCancel={() => setDeleteIdx(null)}
        />
      )}
      {deleteSource && (
        <DatenquellenDeleteDialog
          count={1}
          qaCount={qaPairs.length}
          onConfirm={handleDeleteSource}
          onCancel={() => setDeleteSource(false)}
        />
      )}
      {bulkDeleteOpen && (
        <QaBulkDeleteDialog
          count={selectedCount}
          onConfirm={handleBulkDeleteQa}
          onCancel={() => setBulkDeleteOpen(false)}
        />
      )}

      </> /* end Q&A mode */
      )}
    </div>
  );
}