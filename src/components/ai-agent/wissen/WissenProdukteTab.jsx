import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { Search, RefreshCw, Loader2, Package, ShoppingBag, Sparkles } from 'lucide-react';
import UnifiedFilterDropdown from './UnifiedFilterDropdown';
import api from '@/api/apiClient';
import { useToast } from '@/components/ui/use-toast';
import ShopifyConnectModal from '@/components/shopify/ShopifyConnectModal';
import { syncShopifyProducts } from '@/components/shopify/ShopifySyncService';
import ProductDetailSlideOver from '@/components/shopify/ProductDetailSlideOver';
import { useNavigate } from 'react-router-dom';

const card = { background: '#FFF', border: '1px solid #E2E8F0', borderRadius: 8, boxShadow: '0 1px 2px rgba(0,0,0,0.05)' };
const PAGE_SIZES = [25, 50, 100];

function formatPriceEur(p) {
  if (p == null) return '—';
  return p.toLocaleString('de-DE', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + ' €';
}

function timeAgo(d) {
  if (!d) return 'Nie';
  const diff = Date.now() - new Date(d).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return 'gerade eben';
  if (mins < 60) return `vor ${mins} Min.`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `vor ${hrs} Std.`;
  return `vor ${Math.floor(hrs / 24)} Tagen`;
}

function inventoryColor(qty, tracked) {
  // tracked=false oder qty=null/undefined → nicht verfolgt → grau
  if (tracked === false || qty === null || qty === undefined) return '#94A3B8';
  // qty=0 → ausverkauft → rot
  if (qty <= 0) return '#EF4444';
  // qty 1-9 → wenig → gelb
  if (qty <= 10) return '#F59E0B';
  // qty > 10 → normal → schwarz
  return '#0F172A';
}

function displayInventory(qty, tracked) {
  // tracked=false oder qty=null/undefined → ∞
  if (tracked === false || qty === null || qty === undefined) return '∞';
  // qty=0 → "0"
  if (qty <= 0) return '0';
  return qty;
}

async function generateProductQA(product, apiClient) {
  const bodyText = (product.body_html || '').replace(/<[^>]+>/g, '').substring(0, 800);
  const variants = (product.variants || []).slice(0, 10);
  const variantInfo = variants.map(v => {
    const opts = [v.option1, v.option2, v.option3].filter(Boolean).join(' / ');
    return `${opts || v.title}`;
  }).join('\n');

  // Determine complexity for dynamic question count
  const variantCount = variants.length;
  const descLength = bodyText.length;
  const isComplex = variantCount > 5 || descLength > 400;
  const isSimple = variantCount <= 1 && descLength < 150;
  const qaRange = isSimple ? '3–4' : isComplex ? '7–10' : '5–6';

  const prompt = `Du bist ein Kundenservice-Experte. Erstelle aus folgenden Produktdaten ${qaRange} typische Kundenfragen mit präzisen Antworten. Antworten in Du-Form, freundlich, ohne URLs.

WICHTIG: Generiere KEINE Fragen über die aktuelle Verfügbarkeit, den Lagerbestand oder den aktuellen Preis des Produkts. Diese Informationen ändern sich ständig und werden vom KI-Agenten live aus der Datenbank abgerufen. Konzentriere dich stattdessen auf: Produkteigenschaften, Anwendungsgebiete, Materialien, Vorteile, Lieferinformationen, Größen, Pflege, Kompatibilität, Unterschiede zwischen Varianten, und häufige Kundenfragen zum Produkt selbst.

Produktdaten:
Titel: ${product.title}
Beschreibung: ${bodyText}
Varianten:
${variantInfo}
Tags: ${(product.tags || []).join(', ')}

Antworte als JSON: { "qa_pairs": [{ "frage": "...", "antwort": "..." }] }`;

  const result = await apiClient.integrations.Core.InvokeLLM({
    prompt,
    response_json_schema: {
      type: 'object',
      properties: { qa_pairs: { type: 'array', items: { type: 'object', properties: { frage: { type: 'string' }, antwort: { type: 'string' } }, required: ['frage', 'antwort'] } } },
      required: ['qa_pairs'],
    },
  });
  return result?.qa_pairs || [];
}

export default function WissenProdukteTab() {
  const [account, setAccount] = useState(null);
  const [products, setProducts] = useState([]);
  const [knowledgeSources, setKnowledgeSources] = useState([]);
  const [loading, setLoading] = useState(true);
  const [syncing, setSyncing] = useState(false);
  const [syncProgress, setSyncProgress] = useState(0);
  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState('Alle');
  const [invFilter, setInvFilter] = useState('Alle');
  const [sortBy, setSortBy] = useState('title_az');
  const [pageSize, setPageSize] = useState(25);
  const [page, setPage] = useState(0);
  const [checked, setChecked] = useState({});
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [showConnect, setShowConnect] = useState(false);
  const [generatingIds, setGeneratingIds] = useState({});

  const { toast } = useToast();
  const navigate = useNavigate();

  const loadData = useCallback(async () => {
    try {
      const accounts = await api.entities.IntegrationAccount.filter({ provider: 'Shopify' }, '-created_date', 1);
      const acc = accounts.length > 0 ? accounts[0] : null;
      if (acc && !acc.last_sync_status) acc.last_sync_status = 'never';
      setAccount(acc);

      if (acc && acc.status === 'Connected') {
        const [prods, sources] = await Promise.all([
          api.entities.ShopifyProduct.filter({ workspace_id: acc.workspace_id, deleted_in_shopify: false }, '-updated_date', 5000),
          api.entities.KnowledgeSource.filter({ type: 'qna' }),
        ]);
        setProducts(prods);
        setKnowledgeSources(sources.filter(s => s.name?.startsWith('Produkt: ')));
      } else {
        setProducts([]);
        setKnowledgeSources([]);
      }
    } catch {
      setProducts([]);
    }
    setLoading(false);
  }, []);

  useEffect(() => { loadData(); }, [loadData]);

  // Summary-Card ("Neu synchronisieren") kann Sync anstoßen
  useEffect(() => {
    const onRequest = () => handleSync();
    window.addEventListener('shopify:sync-request', onRequest);
    return () => window.removeEventListener('shopify:sync-request', onRequest);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [account, syncing]);

  const productKnowledgeMap = useMemo(() => {
    const map = {};
    for (const ks of knowledgeSources) {
      const matchedProduct = products.find(p => ks.name === `Produkt: ${p.title}`);
      if (matchedProduct) map[matchedProduct.id] = ks;
    }
    return map;
  }, [knowledgeSources, products]);

  const handleSync = async () => {
    if (!account || syncing) return;
    setSyncing(true);
    setSyncProgress(0);
    try {
      await api.entities.IntegrationAccount.update(account.id, { sync_in_progress: true });
      const result = await syncShopifyProducts({
        shopDomain: account.shop_domain, token: account.storefront_access_token,
        integrationId: account.id, workspaceId: account.workspace_id, api,
        onProgress: c => setSyncProgress(c),
      });
      await api.entities.IntegrationAccount.update(account.id, {
        sync_in_progress: false, last_sync_at: new Date().toISOString(),
        last_sync_status: 'success', product_count: result.total, sync_error_message: '',
      });
      toast({ title: `Sync abgeschlossen: ${result.total} Produkte` });
    } catch (err) {
      await api.entities.IntegrationAccount.update(account.id, {
        sync_in_progress: false, last_sync_status: 'failed', sync_error_message: err.message,
      });
      toast({ title: err.message || 'Sync fehlgeschlagen', variant: 'destructive' });
    }
    setSyncing(false);
    await loadData();
    window.dispatchEvent(new CustomEvent('shopify:sync-done'));
  };

  const handleBulkAction = async (action) => {
    const ids = Object.keys(checked).filter(id => checked[id]);
    if (action === 'generate') {
      await handleBulkGenerate(ids);
    }
    setChecked({});
    await loadData();
  };

  const handleGenerateKnowledge = async (prod) => {
    setGeneratingIds(prev => ({ ...prev, [prod.id]: true }));
    try {
      const qaPairs = await generateProductQA(prod, api);
      // Check for existing KnowledgeSource by name + type to prevent duplicates
      let existing = productKnowledgeMap[prod.id];
      if (!existing) {
        const allSources = await api.entities.KnowledgeSource.filter({ type: 'qna' });
        existing = allSources.find(s => s.name === `Produkt: ${prod.title}`) || null;
      }
      if (existing) {
        await api.entities.KnowledgeSource.update(existing.id, {
          qa_pairs: qaPairs.map(qa => ({ ...qa, is_active: true })),
        });
      } else {
        await api.entities.KnowledgeSource.create({
          type: 'qna',
          name: `Produkt: ${prod.title}`,
          status: 'Aktiv',
          qa_pairs: qaPairs.map(qa => ({ ...qa, is_active: true })),
        });
      }
      toast({ title: `✓ ${qaPairs.length} Fragen für „${prod.title}" generiert` });
      await loadData();
    } catch {
      toast({ title: 'Fehler beim Generieren', variant: 'destructive' });
    }
    setGeneratingIds(prev => ({ ...prev, [prod.id]: false }));
  };

  const handleBulkGenerate = async (ids) => {
    const prods = products.filter(p => ids.includes(p.id));
    for (const prod of prods) {
      await handleGenerateKnowledge(prod);
    }
  };

  const productTypes = useMemo(() => {
    const types = [...new Set(products.map(p => p.product_type).filter(Boolean))];
    return types.sort();
  }, [products]);

  const filtered = useMemo(() => {
    let list = products;
    if (search) {
      const q = search.toLowerCase();
      list = list.filter(p => p.title?.toLowerCase().includes(q) || (p.tags || []).some(t => t.toLowerCase().includes(q)) || p.vendor?.toLowerCase().includes(q) || p.product_type?.toLowerCase().includes(q));
    }
    if (typeFilter !== 'Alle') list = list.filter(p => p.product_type === typeFilter);
    if (invFilter === 'in_stock') list = list.filter(p => p.inventory_tracked !== false && p.total_inventory != null && p.total_inventory > 0);
    else if (invFilter === 'out_of_stock') list = list.filter(p => p.inventory_tracked !== false && p.total_inventory != null && p.total_inventory <= 0);
    else if (invFilter === 'low_stock') list = list.filter(p => p.inventory_tracked !== false && p.total_inventory != null && p.total_inventory > 0 && p.total_inventory < 10);
    else if (invFilter === 'untracked') list = list.filter(p => p.inventory_tracked === false || p.total_inventory == null);

    return [...list].sort((a, b) => {
      switch (sortBy) {
        case 'title_az': return (a.title || '').localeCompare(b.title || '');
        case 'title_za': return (b.title || '').localeCompare(a.title || '');
        case 'price_asc': return (a.price_min || 0) - (b.price_min || 0);
        case 'price_desc': return (b.price_min || 0) - (a.price_min || 0);
        case 'inventory': return (a.total_inventory || 0) - (b.total_inventory || 0);
        case 'updated': return new Date(b.last_synced_at || 0) - new Date(a.last_synced_at || 0);
        default: return 0;
      }
    });
  }, [products, search, typeFilter, invFilter, sortBy]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const safePage = Math.min(page, totalPages - 1);
  const pageItems = filtered.slice(safePage * pageSize, (safePage + 1) * pageSize);
  const selectedCount = Object.values(checked).filter(Boolean).length;

  if (loading) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', padding: 60 }}>
        <div style={{ width: 24, height: 24, border: '3px solid #E2E8F0', borderTopColor: '#645CFF', borderRadius: '50%', animation: 'spin 0.8s linear infinite' }} />
        <style>{`@keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }`}</style>
      </div>
    );
  }

  if (!account || account.status !== 'Connected') {
    const FEATURES = [
      { icon: Package, title: 'Produktkatalog', desc: 'Alle Produkte mit Preisen, Varianten und Beschreibungen.' },
      { icon: RefreshCw, title: 'Automatischer Sync', desc: 'Änderungen im Shop werden laufend übernommen.' },
      { icon: Sparkles, title: 'KI-Antworten', desc: 'Der Agent beantwortet Produktfragen aus Echtdaten.' },
    ];
    return (
      <>
        <div style={{ maxWidth: 640, margin: '40px auto', padding: '0 24px' }}>
          <div style={{
            background: '#FFF', border: '1px solid #E2E8F0', borderRadius: 16,
            boxShadow: '0 1px 3px rgba(15,23,42,0.04)', overflow: 'hidden',
          }}>
            {/* Hero */}
            <div style={{
              padding: '40px 32px 28px',
              background: 'linear-gradient(180deg, #F8FAFC 0%, #FFFFFF 100%)',
              textAlign: 'center', borderBottom: '1px solid #F1F5F9',
            }}>
              <div style={{
                width: 60, height: 60, borderRadius: 16,
                background: '#FFF', border: '1px solid #E2E8F0',
                boxShadow: '0 2px 8px rgba(15,23,42,0.06)',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                margin: '0 auto 20px',
              }}>
                <img src="https://cdn.worldvectorlogo.com/logos/shopify.svg" alt="Shopify"
                  width={34} height={34} style={{ objectFit: 'contain' }}
                  onError={(e) => { e.currentTarget.style.display = 'none'; e.currentTarget.insertAdjacentHTML('afterend', '<div style=\"width:34px;height:34px;border-radius:8px;background:#95BF47;color:#FFF;display:flex;align-items:center;justify-content:center;font-weight:700;font-size:15px\">S</div>'); }} />
              </div>
              <h3 style={{ fontSize: 19, fontWeight: 600, color: '#0F172A', margin: '0 0 8px', letterSpacing: '-0.01em' }}>
                Verbinde deinen Shopify-Store
              </h3>
              <p style={{ fontSize: 14, color: '#64748B', lineHeight: 1.6, maxWidth: 440, margin: '0 auto' }}>
                In unter 2&nbsp;Minuten eingerichtet — dein Agent kennt danach dein komplettes Sortiment.
              </p>
            </div>

            {/* Features */}
            <div style={{ padding: '24px 32px' }}>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                {FEATURES.map((f, i) => (
                  <div key={i} style={{ display: 'flex', alignItems: 'flex-start', gap: 12 }}>
                    <div style={{
                      width: 32, height: 32, borderRadius: 8,
                      background: '#EEF2FF', color: '#645CFF',
                      display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0,
                    }}>
                      <f.icon size={15} strokeWidth={1.8} />
                    </div>
                    <div style={{ minWidth: 0 }}>
                      <div style={{ fontSize: 13, fontWeight: 600, color: '#0F172A', lineHeight: 1.3 }}>{f.title}</div>
                      <div style={{ fontSize: 13, color: '#64748B', lineHeight: 1.5, marginTop: 2 }}>{f.desc}</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* CTA */}
            <div style={{ padding: '0 32px 28px', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 10 }}>
              <button onClick={() => setShowConnect(true)}
                style={{
                  width: '100%', padding: '12px 24px', fontSize: 14, fontWeight: 600,
                  color: '#FFF', background: '#645CFF', border: 'none', borderRadius: 8,
                  cursor: 'pointer', boxShadow: '0 1px 2px rgba(100,92,255,0.3)',
                  transition: 'background 120ms, transform 80ms',
                }}
                onMouseEnter={e => e.currentTarget.style.background = '#5046E5'}
                onMouseLeave={e => e.currentTarget.style.background = '#645CFF'}>
                Shopify verbinden
              </button>
              <span style={{ fontSize: 12, color: '#94A3B8' }}>
                Sichere Verbindung über Storefront API · Nur Lesezugriff
              </span>
            </div>
          </div>
        </div>
        {showConnect && <ShopifyConnectModal onClose={() => setShowConnect(false)} onConnected={() => { try { localStorage.setItem('shopify_connected', 'true'); } catch {} setShowConnect(false); loadData(); }} />}
      </>
    );
  }

  const typeOptions = [{ value: 'Alle', label: 'Alle Typen' }, ...productTypes.map(t => ({ value: t, label: t }))];
  const invOptions = [
    { value: 'Alle', label: 'Alle' },
    { value: 'in_stock', label: 'Auf Lager (>0)' },
    { value: 'out_of_stock', label: 'Ausverkauft (0)' },
    { value: 'low_stock', label: 'Wenige (<10)' },
    { value: 'untracked', label: 'Nicht verfolgt (∞)' },
  ];
  const sortOptions = [
    { value: 'title_az', label: 'Titel A–Z' },
    { value: 'title_za', label: 'Titel Z–A' },
    { value: 'price_asc', label: 'Preis aufsteigend' },
    { value: 'price_desc', label: 'Preis absteigend' },
    { value: 'inventory', label: 'Bestand' },
    { value: 'updated', label: 'Zuletzt synchronisiert' },
  ];

  const sortLabel = sortOptions.find(o => o.value === sortBy)?.label || 'Titel A–Z';

  return (
    <div>
      {/* Info line */}
      <div style={{ fontSize: 13, color: '#94A3B8', marginBottom: 16, display: 'flex', alignItems: 'center', gap: 4, flexWrap: 'wrap' }}>
        <span>{products.length} Produkte</span>
        <span>·</span>
        <span>Letzter Sync: {timeAgo(account?.last_sync_at)}</span>
      </div>

      {/* Toolbar */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 12, flexWrap: 'wrap' }}>
        <div style={{ position: 'relative', width: 240 }}>
          <Search size={14} style={{ position: 'absolute', left: 10, top: '50%', transform: 'translateY(-50%)', color: '#94A3B8' }} />
          <input value={search} onChange={e => { setSearch(e.target.value); setPage(0); }}
            placeholder="Produkte suchen..."
            style={{ width: '100%', height: 36, padding: '0 10px 0 32px', fontSize: 13, border: '1px solid #E2E8F0', borderRadius: 6, outline: 'none', color: '#334155', background: '#FFF' }} />
        </div>
        <UnifiedFilterDropdown label="Typ" options={typeOptions} value={typeFilter} onChange={v => { setTypeFilter(v); setPage(0); }} />
        <UnifiedFilterDropdown label="Bestand" options={invOptions} value={invFilter} onChange={v => { setInvFilter(v); setPage(0); }} />
        <UnifiedFilterDropdown label="Sortierung" options={sortOptions} value={sortBy} onChange={setSortBy} />
        <div style={{ marginLeft: 'auto' }}>
          <SyncButton onClick={handleSync} syncing={syncing} syncProgress={syncProgress} />
        </div>
      </div>

      {/* Bulk action bar */}
      {selectedCount > 0 && (
        <div style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '8px 16px', marginBottom: 12, background: '#F8FAFC', border: '1px solid #E2E8F0', borderRadius: 6, fontSize: 13, color: '#64748B' }}>
          <span style={{ fontWeight: 500 }}>{selectedCount} Produkte ausgewählt</span>
          <button onClick={() => handleBulkAction('generate')} style={{ ...bulkBtnStyle, color: '#645CFF', borderColor: '#645CFF' }}>
            <Sparkles size={12} /> Wissen generieren
          </button>
        </div>
      )}

      {/* Table */}
      <div style={{ ...card, overflow: 'hidden' }}>
        <div style={{ display: 'grid', gridTemplateColumns: '32px 1fr 120px 70px 110px', padding: '10px 16px', background: '#F8FAFC', borderBottom: '1px solid #E2E8F0', gap: 8, alignItems: 'center' }}>
          <div><input type="checkbox" style={{ accentColor: '#645CFF' }} checked={pageItems.length > 0 && pageItems.every(p => checked[p.id])} onChange={() => {
            const allChecked = pageItems.every(p => checked[p.id]);
            const next = { ...checked };
            pageItems.forEach(p => { next[p.id] = !allChecked; });
            setChecked(next);
          }} /></div>
          <ColHeader>Produkt</ColHeader>
          <ColHeader>Preis</ColHeader>
          <ColHeader style={{ textAlign: 'center' }}>Bestand</ColHeader>
          <ColHeader>Wissen</ColHeader>
        </div>

        {pageItems.length === 0 && (
          <div style={{ padding: 40, textAlign: 'center', color: '#94A3B8', fontSize: 14 }}>
            {search || typeFilter !== 'Alle' || invFilter !== 'Alle' ? 'Keine Produkte gefunden.' : 'Noch keine Produkte synchronisiert.'}
          </div>
        )}

        {pageItems.map(p => {
          const ks = productKnowledgeMap[p.id];
          const qaCount = ks?.qa_pairs?.length || 0;
          const isGenerating = generatingIds[p.id];
          const tracked = p.inventory_tracked === true && p.total_inventory !== null && p.total_inventory !== undefined;
          return (
            <div key={p.id} onClick={() => setSelectedProduct(p)}
              style={{ display: 'grid', gridTemplateColumns: '32px 1fr 120px 70px 110px', padding: '10px 16px', gap: 8, alignItems: 'center', borderBottom: '1px solid #F1F5F9', cursor: 'pointer', background: 'transparent', transition: 'background 80ms' }}
              onMouseEnter={e => e.currentTarget.style.background = '#F8FAFC'}
              onMouseLeave={e => e.currentTarget.style.background = 'transparent'}>
              <div onClick={e => e.stopPropagation()}>
                <input type="checkbox" checked={!!checked[p.id]} onChange={() => setChecked(prev => ({ ...prev, [p.id]: !prev[p.id] }))} style={{ accentColor: '#645CFF' }} />
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10, minWidth: 0 }}>
                <div style={{ width: 40, height: 40, borderRadius: 6, overflow: 'hidden', background: '#F8FAFC', flexShrink: 0, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  {p.featured_image_url ? <img src={p.featured_image_url} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} /> : <Package size={16} color="#CBD5E1" />}
                </div>
                <div style={{ minWidth: 0 }}>
                  <div style={{ fontSize: 14, fontWeight: 600, color: '#0F172A', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{p.title}</div>
                  <div style={{ fontSize: 12, color: '#94A3B8', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{p.vendor || ''}</div>
                </div>
              </div>
              <PriceCell product={p} />
              <span
                style={{ fontSize: 13, fontWeight: 600, color: inventoryColor(p.total_inventory, tracked), textAlign: 'center', display: 'block' }}
                title={!tracked ? 'Bestand wird in Shopify nicht verfolgt' : undefined}
              >
                {displayInventory(p.total_inventory, tracked)}
              </span>
              <div onClick={e => e.stopPropagation()}>
                {isGenerating ? (
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4, fontSize: 12, color: '#94A3B8' }}>
                    <Loader2 size={12} style={{ animation: 'spin 1s linear infinite' }} /> Generiert…
                  </span>
                ) : qaCount > 0 ? (
                  <span style={{ fontSize: 12, color: '#64748B' }}>{qaCount} Q&As</span>
                ) : (
                  <button onClick={() => handleGenerateKnowledge(p)}
                    style={{ fontSize: 12, fontWeight: 500, color: '#645CFF', background: 'transparent', border: '1px solid #645CFF', borderRadius: 4, padding: '3px 10px', cursor: 'pointer', whiteSpace: 'nowrap' }}>
                    Generieren
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Pagination */}
      {filtered.length > pageSize && (
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginTop: 12 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <span style={{ fontSize: 13, color: '#64748B' }}>{safePage * pageSize + 1}–{Math.min((safePage + 1) * pageSize, filtered.length)} von {filtered.length}</span>
            <select value={pageSize} onChange={e => { setPageSize(Number(e.target.value)); setPage(0); }}
              style={{ padding: '4px 8px', fontSize: 12, border: '1px solid #E2E8F0', borderRadius: 6, color: '#64748B', background: '#FFF', cursor: 'pointer' }}>
              {PAGE_SIZES.map(s => <option key={s} value={s}>{s} pro Seite</option>)}
            </select>
          </div>
          <div style={{ display: 'flex', gap: 4 }}>
            <button onClick={() => setPage(Math.max(0, safePage - 1))} disabled={safePage === 0}
              style={{ padding: '6px 12px', fontSize: 13, color: safePage === 0 ? '#CBD5E1' : '#334155', background: '#FFF', border: '1px solid #E2E8F0', borderRadius: 6, cursor: safePage === 0 ? 'default' : 'pointer' }}>Zurück</button>
            <button onClick={() => setPage(Math.min(totalPages - 1, safePage + 1))} disabled={safePage >= totalPages - 1}
              style={{ padding: '6px 12px', fontSize: 13, color: safePage >= totalPages - 1 ? '#CBD5E1' : '#334155', background: '#FFF', border: '1px solid #E2E8F0', borderRadius: 6, cursor: safePage >= totalPages - 1 ? 'default' : 'pointer' }}>Weiter</button>
          </div>
        </div>
      )}

      {selectedProduct && (
        <ProductDetailSlideOver
          product={selectedProduct}
          knowledgeSource={productKnowledgeMap[selectedProduct.id]}
          onClose={() => setSelectedProduct(null)}
          onUpdate={() => loadData()}
          onGenerateKnowledge={() => handleGenerateKnowledge(selectedProduct)}
        />
      )}

      <style>{`@keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }`}</style>
    </div>
  );
}

function ColHeader({ children, style: extraStyle }) {
  return <span style={{ fontSize: 11, fontWeight: 600, color: '#94A3B8', textTransform: 'uppercase', letterSpacing: '0.03em', ...extraStyle }}>{children}</span>;
}

function PriceCell({ product }) {
  const p = product;
  const hasRange = p.price_max != null && p.price_min != null && Math.abs(p.price_max - p.price_min) > 0.01;
  const comparePrice = (p.variants || []).reduce((max, v) => {
    const cp = v.compare_at_price;
    return cp && cp > (v.price || 0) ? Math.max(max, cp) : max;
  }, 0);
  const hasCompare = comparePrice > 0;

  return (
    <div style={{ fontSize: 13, color: '#0F172A', fontWeight: 500 }}>
      {hasRange ? (
        <span>ab {formatPriceEur(p.price_min)}</span>
      ) : (
        <>
          {formatPriceEur(p.price_min)}
          {hasCompare && (
            <span style={{ fontSize: 11, color: '#94A3B8', textDecoration: 'line-through', marginLeft: 4 }}>{formatPriceEur(comparePrice)}</span>
          )}
        </>
      )}
    </div>
  );
}

function SyncButton({ onClick, syncing, syncProgress }) {
  const [hov, setHov] = useState(false);
  return (
    <button onClick={onClick} disabled={syncing}
      onMouseEnter={() => setHov(true)} onMouseLeave={() => setHov(false)}
      style={{
        display: 'inline-flex', alignItems: 'center', gap: 6, height: 36, padding: '0 14px',
        fontSize: 13, fontWeight: 500, background: '#FFF',
        border: `1px solid ${hov && !syncing ? '#645CFF' : '#E2E8F0'}`,
        color: hov && !syncing ? '#645CFF' : '#64748B',
        borderRadius: 6, cursor: syncing ? 'default' : 'pointer', transition: 'all 150ms', whiteSpace: 'nowrap',
      }}>
      {syncing ? <Loader2 size={14} style={{ animation: 'spin 1s linear infinite' }} /> : <RefreshCw size={14} />}
      {syncing ? `${syncProgress} geladen...` : 'Jetzt synchronisieren'}
    </button>
  );
}

const bulkBtnStyle = {
  display: 'inline-flex', alignItems: 'center', gap: 4, height: 32, padding: '0 12px',
  fontSize: 12, fontWeight: 500, color: '#64748B', background: '#FFF',
  border: '1px solid #E2E8F0', borderRadius: 6, cursor: 'pointer', whiteSpace: 'nowrap',
};