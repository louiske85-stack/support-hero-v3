import React, { useState, useCallback, useEffect, useMemo, useRef } from 'react';
import api from '@/api/apiClient';
import { apiTry } from '@/api/apiTry';
import { Plus } from 'lucide-react';
import WissenDatenquellenTab from './WissenDatenquellenTab';
import WissenVorschlaegeTab from './WissenVorschlaegeTab';
import WissenProdukteTab from './WissenProdukteTab';
import WissenAddModal from './WissenAddModal';


function timeAgo(d) {
  if (!d) return null;
  const diff = Date.now() - new Date(d).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return 'gerade eben';
  if (mins < 60) return `vor ${mins} Min.`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `vor ${hrs} Std.`;
  return `vor ${Math.floor(hrs / 24)} Tagen`;
}

const TABS = [
  { key: 'sources', label: 'Datenquellen', desc: 'Websites, PDFs, CSVs und manuell erstellte Q&A-Paare, aus denen der Agent sein Wissen bezieht.' },
  { key: 'suggestions', label: 'Vorschläge', desc: 'Fragen, die der Agent nicht beantworten konnte — mit Antwortvorschlägen zum Prüfen und Übernehmen.' },
  { key: 'products', label: 'Produkte', desc: 'Produkte aus deinem Shopify-Store, die der Agent bei Kundenanfragen nutzen kann.' },
];

export default function WissenPageContent({ initialTab, initialSourceId, initialQaIndex }) {
  const [activeTab, setActiveTab] = useState(initialTab || 'sources');
  const [showModal, setShowModal] = useState(false);
  const [refreshKey, setRefreshKey] = useState(0);

  const [sourceCount, setSourceCount] = useState(0);
  const [qaCount, setQaCount] = useState(0);
  const [lastSourceUpdate, setLastSourceUpdate] = useState(null);
  const [suggestionCount, setSuggestionCount] = useState(0);
  const [acceptedCount, setAcceptedCount] = useState(0);
  const [discardedCount, setDiscardedCount] = useState(0);
  const [productCount, setProductCount] = useState(0);
  const [activeProductCount, setActiveProductCount] = useState(0);
  const [lastProductSync, setLastProductSync] = useState(null);

  useEffect(() => {
    (async () => {
      const { data: sources } = await apiTry(
        () => api.entities.KnowledgeSource.list('-created_date', 200),
        { silent: true, fallback: [], context: 'Wissensquellen' }
      );
      const list = Array.isArray(sources) ? sources : [];
      setSourceCount(list.length);
      setQaCount(list.reduce((sum, s) => sum + (s.qa_pairs || []).length, 0));
      const dates = list.map(s => s.last_scanned_at || s.updated_date).filter(Boolean).sort().reverse();
      setLastSourceUpdate(dates[0] || null);

      const { data: allSug } = await apiTry(
        () => api.entities.KnowledgeSuggestion.list('-created_date', 500),
        { silent: true, fallback: [], context: 'Vorschläge' }
      );
      const sug = Array.isArray(allSug) ? allSug : [];
      setSuggestionCount(sug.filter(s => s.status === 'pending' || s.status === 'open').length);
      setAcceptedCount(sug.filter(s => s.status === 'accepted').length);
      setDiscardedCount(sug.filter(s => s.status === 'discarded').length);

      const { data: prods } = await apiTry(
        () => api.entities.ShopifyProduct.filter({ deleted_in_shopify: false }, '-updated_date', 5000),
        { silent: true, fallback: [], context: 'Produkte' }
      );
      const pr = Array.isArray(prods) ? prods : [];
      setProductCount(pr.length);
      setActiveProductCount(pr.filter(p => p.is_active_for_agent !== false).length);
      const pDates = pr.map(p => p.last_synced_at).filter(Boolean).sort().reverse();
      setLastProductSync(pDates[0] || null);
    })();
  }, [refreshKey]);

  const handleSourceAdded = useCallback(() => {
    setShowModal(false);
    setRefreshKey(k => k + 1);
  }, []);

  const infoLine = useMemo(() => {
    if (activeTab === 'sources') {
      const parts = [`${sourceCount} ${sourceCount === 1 ? 'Quelle' : 'Quellen'}`];
      parts.push(`${qaCount} Fragen extrahiert`);
      if (lastSourceUpdate) parts.push(`Zuletzt aktualisiert: ${timeAgo(lastSourceUpdate)}`);
      return parts.join(' · ');
    }
    if (activeTab === 'suggestions') {
      const parts = [`${suggestionCount} ${suggestionCount === 1 ? 'offener Vorschlag' : 'offene Vorschläge'}`];
      if (acceptedCount > 0) parts.push(`${acceptedCount} übernommen`);
      if (discardedCount > 0) parts.push(`${discardedCount} verworfen`);
      return parts.join(' · ');
    }
    if (activeTab === 'products') {
      const parts = [`${productCount} ${productCount === 1 ? 'Produkt' : 'Produkte'} synchronisiert`];
      parts.push(`${activeProductCount} aktiv für Agent`);
      if (lastProductSync) parts.push(`Zuletzt synchronisiert: ${timeAgo(lastProductSync)}`);
      return parts.join(' · ');
    }
    return '';
  }, [activeTab, sourceCount, qaCount, lastSourceUpdate, suggestionCount, acceptedCount, discardedCount, productCount, activeProductCount, lastProductSync]);

  return (
    <div>
      {/* Header */}
      <div style={{ marginBottom: 20 }}>
        <h1 style={{ fontSize: 22, fontWeight: 600, color: '#1A1F36', margin: 0, lineHeight: 1.3 }}>
          Wissensdatenbank
        </h1>
        <p style={{ fontSize: 14, fontWeight: 400, color: '#6B7280', marginTop: 4, marginBottom: 0 }}>
          Verwalte alle Quellen, aus denen dein KI-Agent Wissen bezieht.
        </p>
      </div>

      {/* Tabs with info tooltips */}
      <div style={{ display: 'flex', gap: 32, borderBottom: '1px solid #E2E8F0', marginBottom: 12 }}>
        {TABS.map(t => {
          const isActive = activeTab === t.key;
          return (
            <button
              key={t.key}
              onClick={() => setActiveTab(t.key)}
              style={{
                background: 'none', border: 'none', borderRadius: 0, cursor: 'pointer',
                padding: '0 0 10px', fontSize: 14, marginBottom: -1,
                fontWeight: isActive ? 600 : 400,
                color: isActive ? '#0F172A' : '#64748B',
                borderBottom: isActive ? '2px solid #645CFF' : '2px solid transparent',
                transition: 'color 100ms, border-color 100ms',
                display: 'inline-flex', alignItems: 'center', gap: 4,
              }}
            >
              {t.label}
            </button>
          );
        })}
      </div>



      {/* Info / KPI line — directly above the table (hidden for products tab, which has its own) */}
      {activeTab !== 'products' && (
        <div style={{ fontSize: 13, color: '#94A3B8', padding: '4px 0', marginBottom: 4 }}>
          {infoLine}
        </div>
      )}

      {/* Tab content */}
      <div>
        {activeTab === 'sources' && (
          <WissenDatenquellenTab
            key={refreshKey}
            onAdd={() => setShowModal(true)}
            initialSourceId={initialSourceId}
            initialQaIndex={initialQaIndex}
          />
        )}
        {activeTab === 'suggestions' && <WissenVorschlaegeTab onCountChange={setSuggestionCount} />}
        {activeTab === 'products' && <WissenProdukteTab />}
      </div>

      {showModal && <WissenAddModal onClose={() => setShowModal(false)} onSourceAdded={handleSourceAdded} />}
    </div>
  );
}