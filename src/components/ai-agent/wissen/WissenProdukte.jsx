import React, { useEffect, useState } from 'react';
import api from '@/api/apiClient';
import { apiTry } from '@/api/apiTry';
import { toast } from 'sonner';

const card = { background: '#FFFFFF', border: '1px solid #E2E8F0', borderRadius: 12, boxShadow: '0 1px 3px rgba(0,0,0,0.04)' };

function Toggle({ active, disabled, onToggle }) {
  return (
    <button
      onClick={onToggle}
      disabled={disabled}
      style={{
        width: 40, height: 22, borderRadius: 11, border: 'none',
        cursor: disabled ? 'default' : 'pointer',
        opacity: disabled ? 0.5 : 1,
        background: active ? '#645CFF' : '#CBD5E1', position: 'relative', transition: 'background 150ms',
        flexShrink: 0,
      }}>
      <span style={{
        width: 16, height: 16, borderRadius: '50%', background: '#FFF',
        position: 'absolute', top: 3,
        left: active ? 21 : 3, transition: 'left 150ms',
        boxShadow: '0 1px 2px rgba(0,0,0,0.15)',
      }} />
    </button>
  );
}

export default function WissenProdukte() {
  const [account, setAccount] = useState(null);
  const [productCount, setProductCount] = useState(0);
  const [saving, setSaving] = useState(false);
  const [syncing, setSyncing] = useState(false);

  const load = async () => {
    const { data: accounts } = await apiTry(
      () => api.entities.IntegrationAccount.filter({ provider: 'Shopify', status: 'Connected' }, null, 1),
      { silent: true, fallback: [], context: 'Shopify-Konto' }
    );
    const acc = Array.isArray(accounts) ? accounts[0] : null;
    setAccount(acc || null);

    if (acc) {
      const { data: products } = await apiTry(
        () => api.entities.ShopifyProduct.filter({ integration_account_id: acc.id, deleted_in_shopify: false }, null, 5000),
        { silent: true, fallback: [], context: 'Produkte' }
      );
      setProductCount(Array.isArray(products) ? products.length : 0);
    } else {
      setProductCount(0);
    }
  };

  useEffect(() => {
    load();
    const onUpdate = () => load();
    window.addEventListener('shopify:sync-done', onUpdate);
    return () => window.removeEventListener('shopify:sync-done', onUpdate);
  }, []);

  const active = account?.knowledge_for_agent_enabled !== false;  // Default: an
  const connected = !!account;

  const handleToggle = async () => {
    if (!account || saving) return;
    setSaving(true);
    const next = !active;
    const { error } = await apiTry(
      () => api.entities.IntegrationAccount.update(account.id, { knowledge_for_agent_enabled: next }),
      { context: 'Einstellung speichern' }
    );
    if (!error) {
      setAccount({ ...account, knowledge_for_agent_enabled: next });
      toast.success(next ? 'Produktdaten aktiviert' : 'Produktdaten deaktiviert');
    }
    setSaving(false);
  };

  const handleSync = () => {
    if (!connected || syncing) return;
    setSyncing(true);
    window.dispatchEvent(new CustomEvent('shopify:sync-request'));
    toast.message('Produkte werden synchronisiert …');
    setTimeout(() => setSyncing(false), 1500);
  };

  return (
    <div style={{ ...card, padding: 28 }}>
      <div style={{
        width: 40, height: 40, borderRadius: '50%', background: '#F0FDF4',
        display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: 16,
      }}>
        <img src="https://media.base44.com/images/public/69b7d671fa508b29e944fdb4/4a0016226_image.png" alt="Shopify" width="24" height="24" style={{ objectFit: 'contain' }} />
      </div>

      <div style={{ fontSize: 16, fontWeight: 600, color: '#1E293B', marginBottom: 6 }}>Shopify-Produktdatenbank</div>
      <div style={{ fontSize: 14, color: '#64748B', lineHeight: 1.5, marginBottom: 20 }}>
        Der Agent hat Echtzeitwissen über deine Produkte und kann Kunden passende Empfehlungen geben.
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 10, marginBottom: 20, paddingBottom: 20, borderBottom: '1px solid #F1F5F9' }}>
        <DetailRow label="Quelle" value="Shopify" />
        <DetailRow label="Produkte" value={connected ? `${productCount} synchronisiert` : '—'} />
        <DetailRow label="Status" value={
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
            <span style={{ width: 8, height: 8, borderRadius: '50%', background: connected ? '#22C55E' : '#CBD5E1' }} />
            {connected ? 'Aktiv' : 'Nicht verbunden'}
          </span>
        } />
      </div>

      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 20 }}>
        <span style={{ fontSize: 14, fontWeight: 500, color: '#1E293B' }}>Agent nutzt Produktdaten:</span>
        <Toggle active={connected && active} disabled={!connected || saving} onToggle={handleToggle} />
      </div>

      <button
        onClick={handleSync}
        disabled={!connected || syncing}
        style={{
          background: 'none', border: 'none', padding: 0,
          fontSize: 14, fontWeight: 500,
          color: (!connected || syncing) ? '#94A3B8' : '#645CFF',
          cursor: (!connected || syncing) ? 'default' : 'pointer',
        }}>
        {syncing ? 'Synchronisiert …' : 'Neu synchronisieren'}
      </button>
    </div>
  );
}

function DetailRow({ label, value }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
      <span style={{ fontSize: 13, color: '#94A3B8', width: 80, flexShrink: 0 }}>{label}</span>
      <span style={{ fontSize: 14, color: '#334155', fontWeight: 500 }}>{value}</span>
    </div>
  );
}
