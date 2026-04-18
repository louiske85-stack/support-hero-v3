import React, { useState } from 'react';
import { RefreshCw, ExternalLink, Loader2, AlertCircle, Trash2 } from 'lucide-react';
import { base44 } from '@/api/base44Client';
import { useToast } from '@/components/ui/use-toast';
import { syncShopifyProducts } from './ShopifySyncService';
import ShopifyConnectModal from './ShopifyConnectModal';

const card = { background: '#FFF', border: '1px solid #E2E8F0', borderRadius: 8, boxShadow: '0 1px 2px rgba(0,0,0,0.05)' };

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

function ConfirmDialog({ message, onConfirm, onCancel }) {
  return (
    <div style={{ position: 'fixed', inset: 0, zIndex: 9999, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <div style={{ position: 'absolute', inset: 0, background: 'rgba(0,0,0,0.4)' }} onClick={onCancel} />
      <div style={{ position: 'relative', background: '#FFF', borderRadius: 12, padding: 24, width: 400, boxShadow: '0 20px 60px rgba(0,0,0,0.15)' }}>
        <div style={{ fontSize: 15, fontWeight: 600, color: '#0F172A', marginBottom: 8 }}>Verbindung trennen</div>
        <div style={{ fontSize: 14, color: '#64748B', marginBottom: 20, lineHeight: 1.5 }}>{message}</div>
        <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end' }}>
          <button onClick={onCancel} style={{ padding: '8px 16px', fontSize: 13, fontWeight: 500, color: '#64748B', background: '#FFF', border: '1px solid #E2E8F0', borderRadius: 6, cursor: 'pointer' }}>Abbrechen</button>
          <button onClick={onConfirm} style={{ padding: '8px 16px', fontSize: 13, fontWeight: 500, color: '#FFF', background: '#EF4444', border: 'none', borderRadius: 6, cursor: 'pointer' }}>Trennen</button>
        </div>
      </div>
    </div>
  );
}

export default function ShopifyCardIntegration({ account, onRefresh, onNavigateProducts }) {
  const [showConnect, setShowConnect] = useState(false);
  const [syncing, setSyncing] = useState(false);
  const [syncProgress, setSyncProgress] = useState(0);
  const [showDisconnect, setShowDisconnect] = useState(false);
  const { toast } = useToast();

  const isConnected = account && account.status === 'Connected';
  const isError = account && account.status === 'Error';

  const handleSync = async () => {
    if (!account || syncing) return;
    setSyncing(true);
    setSyncProgress(0);

    try {
      await base44.entities.IntegrationAccount.update(account.id, { sync_in_progress: true });
      const user = await base44.auth.me();

      const result = await syncShopifyProducts({
        shopDomain: account.shop_domain,
        token: account.storefront_access_token,
        integrationId: account.id,
        workspaceId: account.workspace_id || user?.id,
        base44Client: base44,
        onProgress: (count) => setSyncProgress(count),
      });

      await base44.entities.IntegrationAccount.update(account.id, {
        sync_in_progress: false,
        last_sync_at: new Date().toISOString(),
        last_sync_status: 'success',
        product_count: result.total,
        sync_error_message: '',
      });

      toast({ title: `Sync abgeschlossen: ${result.total} Produkte (${result.created} neu, ${result.updated} aktualisiert${result.removed > 0 ? `, ${result.removed} entfernt` : ''})` });
    } catch (err) {
      const errMsg = err.message || 'Shopify nicht erreichbar';
      await base44.entities.IntegrationAccount.update(account.id, {
        sync_in_progress: false,
        last_sync_status: 'failed',
        sync_error_message: errMsg,
      });
      toast({ title: errMsg, variant: 'destructive' });
    } finally {
      setSyncing(false);
      onRefresh && onRefresh();
    }
  };

  const handleDisconnect = async () => {
    setShowDisconnect(false);
    if (!account) return;
    await base44.entities.IntegrationAccount.update(account.id, { status: 'Disconnected' });
    toast({ title: 'Shopify-Verbindung getrennt' });
    onRefresh && onRefresh();
  };

  const handleConnected = () => {
    setShowConnect(false);
    onRefresh && onRefresh();
    // Auto-sync after connect
    setTimeout(() => handleSync(), 500);
  };

  // STATE A — Not connected
  if (!isConnected && !isError) {
    return (
      <>
        <div style={{ ...card, padding: 24 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 14, marginBottom: 14 }}>
            <img src="https://cdn.worldvectorlogo.com/logos/shopify.svg" alt="Shopify" width={36} height={36} style={{ objectFit: 'contain' }} onError={(e) => { e.currentTarget.style.display = 'none'; e.currentTarget.insertAdjacentHTML('afterend', '<div style=\"width:36px;height:36px;border-radius:8px;background:#95BF47;color:#FFF;display:flex;align-items:center;justify-content:center;font-weight:700;font-size:16px\">S</div>'); }} />
            <div>
              <div style={{ fontSize: 16, fontWeight: 600, color: '#0F172A' }}>Shopify</div>
              <div style={{ fontSize: 13, color: '#64748B' }}>E-Commerce</div>
            </div>
          </div>
          <p style={{ fontSize: 14, color: '#64748B', lineHeight: 1.6, margin: '0 0 20px' }}>
            Verbinde deinen Shopify-Store, damit der AI-Agent deine Produkte kennt und Kundenfragen dazu beantworten kann.
          </p>
          <button onClick={() => setShowConnect(true)}
            style={{ padding: '10px 20px', fontSize: 14, fontWeight: 500, color: '#FFF', background: '#645CFF', border: 'none', borderRadius: 6, cursor: 'pointer' }}>
            Shopify verbinden
          </button>
        </div>
        {showConnect && <ShopifyConnectModal onClose={() => setShowConnect(false)} onConnected={handleConnected} />}
      </>
    );
  }

  // STATE C — Error
  if (isError) {
    return (
      <>
        <div style={{ ...card, padding: 24, borderColor: '#FECACA' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 12 }}>
            <div style={{ width: 10, height: 10, borderRadius: '50%', background: '#EF4444' }} />
            <img src="https://cdn.worldvectorlogo.com/logos/shopify.svg" alt="Shopify" width={28} height={28} style={{ objectFit: 'contain' }} onError={(e) => { e.currentTarget.style.display = 'none'; e.currentTarget.insertAdjacentHTML('afterend', '<div style=\"width:28px;height:28px;border-radius:6px;background:#95BF47;color:#FFF;display:flex;align-items:center;justify-content:center;font-weight:700;font-size:13px\">S</div>'); }} />
            <span style={{ fontSize: 16, fontWeight: 600, color: '#0F172A' }}>Shopify</span>
          </div>
          <div style={{ display: 'flex', alignItems: 'flex-start', gap: 8, padding: '10px 14px', background: '#FEF2F2', borderRadius: 8, marginBottom: 16 }}>
            <AlertCircle size={16} color="#EF4444" style={{ flexShrink: 0, marginTop: 1 }} />
            <span style={{ fontSize: 13, color: '#991B1B' }}>
              Verbindung zu Shopify unterbrochen: {account.sync_error_message || account.error_message || 'Unbekannter Fehler'}
            </span>
          </div>
          <button onClick={() => setShowConnect(true)}
            style={{ padding: '10px 20px', fontSize: 14, fontWeight: 500, color: '#FFF', background: '#645CFF', border: 'none', borderRadius: 6, cursor: 'pointer' }}>
            Erneut verbinden
          </button>
        </div>
        {showConnect && <ShopifyConnectModal onClose={() => setShowConnect(false)} onConnected={handleConnected} />}
      </>
    );
  }

  // STATE B — Connected
  return (
    <>
      <div style={{ ...card, padding: 24 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 14 }}>
          <div style={{ width: 10, height: 10, borderRadius: '50%', background: '#22C55E' }} />
          <img src="https://cdn.worldvectorlogo.com/logos/shopify.svg" alt="Shopify" width={28} height={28} style={{ objectFit: 'contain' }} onError={(e) => { e.currentTarget.style.display = 'none'; e.currentTarget.insertAdjacentHTML('afterend', '<div style=\"width:28px;height:28px;border-radius:6px;background:#95BF47;color:#FFF;display:flex;align-items:center;justify-content:center;font-weight:700;font-size:13px\">S</div>'); }} />
          <div>
            <div style={{ fontSize: 16, fontWeight: 600, color: '#0F172A' }}>{account.shop_domain?.replace('.myshopify.com', '') || 'Shopify'}</div>
            <div style={{ fontSize: 12, color: '#94A3B8' }}>{account.shop_domain}</div>
          </div>
        </div>

        <div style={{ fontSize: 13, color: '#64748B', marginBottom: 16 }}>
          {account.product_count || 0} {account.product_count === 1 ? 'Produkt' : 'Produkte'} synchronisiert
          {account.last_sync_at && ` · Zuletzt aktualisiert ${timeAgo(account.last_sync_at)}`}
        </div>

        {/* Sync progress */}
        {syncing && (
          <div style={{ marginBottom: 16 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 13, color: '#645CFF', marginBottom: 6 }}>
              <Loader2 size={14} style={{ animation: 'spin 1s linear infinite' }} />
              Importiere Produkte... {syncProgress > 0 && `${syncProgress} geladen`}
            </div>
            <div style={{ height: 4, background: '#E2E8F0', borderRadius: 2, overflow: 'hidden' }}>
              <div style={{ height: '100%', background: '#645CFF', borderRadius: 2, width: syncProgress > 0 ? '60%' : '20%', transition: 'width 300ms' }} />
            </div>
          </div>
        )}

        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          <button onClick={handleSync} disabled={syncing}
            style={{ display: 'inline-flex', alignItems: 'center', gap: 6, padding: '8px 14px', fontSize: 13, fontWeight: 500, color: '#334155', background: '#FFF', border: '1px solid #E2E8F0', borderRadius: 6, cursor: syncing ? 'default' : 'pointer', opacity: syncing ? 0.6 : 1 }}>
            <RefreshCw size={14} /> Jetzt synchronisieren
          </button>
          {onNavigateProducts && (
            <button onClick={onNavigateProducts}
              style={{ display: 'inline-flex', alignItems: 'center', gap: 6, padding: '8px 14px', fontSize: 13, fontWeight: 500, color: '#645CFF', background: '#FFF', border: '1px solid #E2E8F0', borderRadius: 6, cursor: 'pointer' }}>
              <ExternalLink size={14} /> Produkte anzeigen
            </button>
          )}
          <button onClick={() => setShowDisconnect(true)}
            style={{ display: 'inline-flex', alignItems: 'center', gap: 6, padding: '8px 14px', fontSize: 13, fontWeight: 500, color: '#94A3B8', background: '#FFF', border: '1px solid #E2E8F0', borderRadius: 6, cursor: 'pointer' }}>
            <Trash2 size={14} /> Trennen
          </button>
        </div>
      </div>

      {showDisconnect && (
        <ConfirmDialog
          message="Moechtest du die Shopify-Verbindung wirklich trennen? Die synchronisierten Produktdaten bleiben erhalten."
          onConfirm={handleDisconnect}
          onCancel={() => setShowDisconnect(false)}
        />
      )}
      <style>{`@keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }`}</style>
    </>
  );
}