import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';

const labelStyle = { fontSize: 11, fontWeight: 600, color: '#94A3B8', textTransform: 'uppercase', letterSpacing: '0.5px', marginBottom: 8 };
const inputStyle = { width: '100%', padding: '10px 12px', fontSize: 14, color: '#1E293B', border: '1px solid #E2E8F0', borderRadius: 8, outline: 'none', fontFamily: 'Inter, sans-serif', boxSizing: 'border-box' };

export default function WissenAddFormShopify() {
  const [shopUrl, setShopUrl] = useState('');
  const canConnect = shopUrl.trim().length > 0;
  const navigate = useNavigate();
  const isConnected = (() => { try { return localStorage.getItem('shopify_connected') === 'true'; } catch { return false; } })();

  const handleConnect = () => {
    if (!isConnected) {
      navigate('/Integrations?integration=shopify');
    }
  };

  return (
    <div>
      <p style={{ fontSize: 14, fontWeight: 400, color: '#64748B', margin: '0 0 20px' }}>
        Verbinde deinen Shopify-Shop, damit der Agent Produktinformationen in Gesprächen nutzen kann.
      </p>

      <div style={{ background: '#FFF', border: '1px solid #E2E8F0', borderRadius: 12, padding: 24, boxShadow: '0 1px 3px rgba(0,0,0,0.04)' }}>
        <div style={{ fontSize: 15, fontWeight: 600, color: '#1E293B', marginBottom: 16 }}>Shopify-Shop verbinden</div>

        <div style={{ marginBottom: 20 }}>
          <div style={labelStyle}>Shop-URL</div>
          <input value={shopUrl} onChange={e => setShopUrl(e.target.value)} placeholder="dein-shop.myshopify.com"
            style={inputStyle} />
        </div>

        <button onClick={handleConnect} style={{ width: '100%', padding: '10px 20px', fontSize: 14, fontWeight: 500, color: '#FFF', background: (canConnect || !isConnected) ? '#645CFF' : '#CBD5E1', border: 'none', borderRadius: 8, cursor: 'pointer', transition: 'background 100ms' }}>
          {isConnected ? 'Verbinden' : 'Zur Shopify-Integration'}
        </button>
      </div>
    </div>
  );
}