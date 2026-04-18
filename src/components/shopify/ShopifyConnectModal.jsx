import React, { useState } from 'react';
import { X, Eye, EyeOff, CheckCircle, AlertCircle, Loader2, ChevronDown, ChevronUp } from 'lucide-react';
import { base44 } from '@/api/base44Client';
import { useToast } from '@/components/ui/use-toast';

const inputStyle = { width: '100%', padding: '10px 12px', fontSize: 14, color: '#1E293B', border: '1px solid #E2E8F0', borderRadius: 8, outline: 'none', fontFamily: 'Inter, sans-serif', boxSizing: 'border-box' };
const labelStyle = { fontSize: 12, fontWeight: 600, color: '#64748B', marginBottom: 6, display: 'block' };

export default function ShopifyConnectModal({ onClose, onConnected, workspaceId }) {
  const [domain, setDomain] = useState('');
  const [token, setToken] = useState('');
  const [showToken, setShowToken] = useState(false);
  const [testing, setTesting] = useState(false);
  const [testResult, setTestResult] = useState(null); // {success, shopName, error}
  const [connecting, setConnecting] = useState(false);
  const [showHelp, setShowHelp] = useState(false);
  const { toast } = useToast();

  const cleanDomain = domain.trim().replace(/^https?:\/\//, '').replace(/\/+$/, '');
  const domainValid = cleanDomain.length > 3;
  const tokenValid = token.trim().length > 10;

  const handleTest = async () => {
    if (!domainValid || !tokenValid) return;
    setTesting(true);
    setTestResult(null);

    try {
      const query = `{ shop { name primaryDomain { url } } }`;
      const resp = await fetch(`https://${cleanDomain}/api/2024-01/graphql.json`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-Shopify-Storefront-Access-Token': token.trim(),
        },
        body: JSON.stringify({ query }),
      });

      if (!resp.ok) {
        if (resp.status === 401 || resp.status === 403) {
          setTestResult({ success: false, error: 'Token ungueltig oder nicht autorisiert. Bitte prüfe den Storefront Access Token.' });
        } else if (resp.status === 404) {
          setTestResult({ success: false, error: 'Shop nicht gefunden. Bitte prüfe die Domain.' });
        } else {
          setTestResult({ success: false, error: `Fehler ${resp.status}: Shopify nicht erreichbar.` });
        }
        return;
      }

      const data = await resp.json();
      if (data.errors) {
        setTestResult({ success: false, error: data.errors[0]?.message || 'GraphQL-Fehler' });
        return;
      }

      const shopName = data.data?.shop?.name || 'Shopify Store';
      setTestResult({ success: true, shopName });
    } catch (err) {
      setTestResult({ success: false, error: 'Verbindung fehlgeschlagen. Prüfe die Domain und versuche es erneut.' });
    } finally {
      setTesting(false);
    }
  };

  const handleConnect = async () => {
    if (!testResult?.success) return;
    setConnecting(true);

    try {
      const user = await base44.auth.me();
      const wsId = workspaceId || user?.id;

      await base44.entities.IntegrationAccount.create({
        workspace_id: wsId,
        provider: 'Shopify',
        shop_domain: cleanDomain,
        storefront_access_token: token.trim(),
        status: 'Connected',
        scopes_granted: ['unauthenticated_read_product_listings', 'unauthenticated_read_product_inventory', 'unauthenticated_read_collection_listings'],
        last_sync_status: 'never',
        sync_in_progress: false,
        product_count: 0,
      });

      toast({ title: 'Shopify verbunden' });
      onConnected && onConnected();
    } catch (err) {
      toast({ title: 'Fehler beim Speichern der Verbindung', variant: 'destructive' });
    } finally {
      setConnecting(false);
    }
  };

  return (
    <div style={{ position: 'fixed', inset: 0, zIndex: 9999, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <div style={{ position: 'absolute', inset: 0, background: 'rgba(0,0,0,0.4)' }} onClick={onClose} />
      <div style={{ position: 'relative', background: '#FFF', borderRadius: 12, width: 520, maxHeight: '90vh', overflow: 'auto', boxShadow: '0 20px 60px rgba(0,0,0,0.15)' }}>
        {/* Header */}
        <div style={{ padding: '20px 24px', borderBottom: '1px solid #E2E8F0', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <img src="https://cdn.worldvectorlogo.com/logos/shopify.svg" alt="Shopify" width={28} height={28} style={{ objectFit: 'contain' }} onError={(e) => { e.currentTarget.style.display = 'none'; e.currentTarget.insertAdjacentHTML('afterend', '<div style=\"width:28px;height:28px;border-radius:6px;background:#95BF47;color:#FFF;display:flex;align-items:center;justify-content:center;font-weight:700;font-size:13px\">S</div>'); }} />
            <span style={{ fontSize: 16, fontWeight: 600, color: '#0F172A' }}>Shopify-Store verbinden</span>
          </div>
          <button onClick={onClose} style={{ background: 'none', border: 'none', cursor: 'pointer', padding: 4 }}>
            <X size={18} color="#94A3B8" />
          </button>
        </div>

        {/* Body */}
        <div style={{ padding: 24 }}>
          {/* Domain */}
          <div style={{ marginBottom: 16 }}>
            <label style={labelStyle}>Shop-Domain</label>
            <input value={domain} onChange={e => { setDomain(e.target.value); setTestResult(null); }}
              placeholder="dein-shop.myshopify.com" style={inputStyle} />
          </div>

          {/* Token */}
          <div style={{ marginBottom: 16 }}>
            <label style={labelStyle}>Storefront Access Token</label>
            <div style={{ position: 'relative' }}>
              <input value={token} onChange={e => { setToken(e.target.value); setTestResult(null); }}
                type={showToken ? 'text' : 'password'} placeholder="shpat_..." style={{ ...inputStyle, paddingRight: 40 }} />
              <button onClick={() => setShowToken(!showToken)}
                style={{ position: 'absolute', right: 10, top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', cursor: 'pointer', padding: 2 }}>
                {showToken ? <EyeOff size={16} color="#94A3B8" /> : <Eye size={16} color="#94A3B8" />}
              </button>
            </div>
          </div>

          {/* Help accordion */}
          <button onClick={() => setShowHelp(!showHelp)}
            style={{ display: 'flex', alignItems: 'center', gap: 6, background: 'none', border: 'none', cursor: 'pointer', fontSize: 13, fontWeight: 500, color: '#645CFF', padding: 0, marginBottom: showHelp ? 12 : 16 }}>
            {showHelp ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
            Wie bekomme ich den Token?
          </button>
          {showHelp && (
            <div style={{ background: '#F8FAFC', border: '1px solid #E2E8F0', borderRadius: 8, padding: 16, marginBottom: 16, fontSize: 13, color: '#334155', lineHeight: 1.7 }}>
              <ol style={{ margin: 0, paddingLeft: 20 }}>
                <li>Gehe zu <strong>Shopify Admin</strong> → Einstellungen → Apps und Vertriebskanaele</li>
                <li>Klicke <strong>"App-Entwicklung"</strong> → "App erstellen"</li>
                <li>Name: <strong>"SupportHero"</strong>, erstellen</li>
                <li>Tab <strong>"API-Zugriffskonfiguration"</strong> → Storefront API → "Storefront-API-Zugriffstoken konfigurieren"</li>
                <li>Aktiviere Scopes: <code style={{ background: '#E2E8F0', padding: '1px 4px', borderRadius: 3, fontSize: 12 }}>unauthenticated_read_product_listings</code>, <code style={{ background: '#E2E8F0', padding: '1px 4px', borderRadius: 3, fontSize: 12 }}>unauthenticated_read_product_inventory</code></li>
                <li>Tab <strong>"API-Anmeldeinformationen"</strong> → Storefront API access token kopieren</li>
              </ol>
            </div>
          )}

          {/* Test result */}
          {testResult && (
            <div style={{
              display: 'flex', alignItems: 'center', gap: 8, padding: '10px 14px', borderRadius: 8, marginBottom: 16,
              background: testResult.success ? '#F0FDF4' : '#FEF2F2',
              border: `1px solid ${testResult.success ? '#BBF7D0' : '#FECACA'}`,
            }}>
              {testResult.success ? <CheckCircle size={16} color="#22C55E" /> : <AlertCircle size={16} color="#EF4444" />}
              <span style={{ fontSize: 13, color: testResult.success ? '#166534' : '#991B1B' }}>
                {testResult.success ? `Verbunden mit "${testResult.shopName}"` : testResult.error}
              </span>
            </div>
          )}

          {/* Buttons */}
          <div style={{ display: 'flex', gap: 10 }}>
            <button onClick={handleTest} disabled={testing || !domainValid || !tokenValid}
              style={{
                flex: 1, padding: '10px 16px', fontSize: 14, fontWeight: 500, borderRadius: 8, cursor: (testing || !domainValid || !tokenValid) ? 'default' : 'pointer',
                color: '#334155', background: '#FFF', border: '1px solid #E2E8F0',
                opacity: (!domainValid || !tokenValid) ? 0.5 : 1, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6,
              }}>
              {testing && <Loader2 size={14} style={{ animation: 'spin 1s linear infinite' }} />}
              {testing ? 'Teste...' : 'Verbindung testen'}
            </button>
            <button onClick={handleConnect} disabled={connecting || !testResult?.success}
              style={{
                flex: 1, padding: '10px 16px', fontSize: 14, fontWeight: 500, borderRadius: 8,
                color: '#FFF', background: testResult?.success ? '#645CFF' : '#CBD5E1', border: 'none',
                cursor: testResult?.success ? 'pointer' : 'default',
                display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6,
              }}>
              {connecting && <Loader2 size={14} style={{ animation: 'spin 1s linear infinite' }} />}
              {connecting ? 'Verbinde...' : 'Verbinden'}
            </button>
          </div>
        </div>
        <style>{`@keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }`}</style>
      </div>
    </div>
  );
}