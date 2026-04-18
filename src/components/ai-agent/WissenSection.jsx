import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { HelpCircle, Globe, ShoppingBag, FileText, ChevronRight } from 'lucide-react';

function ActionLink({ children, onClick }) {
  const [h, setH] = useState(false);
  return (
    <button onClick={onClick} onMouseEnter={() => setH(true)} onMouseLeave={() => setH(false)}
      style={{
        background: 'none', border: 'none', cursor: 'pointer',
        padding: '6px 10px', margin: '-6px -10px',
        fontSize: 13, fontWeight: 500,
        color: h ? '#4F46E5' : '#6366F1',
        display: 'inline-flex', alignItems: 'center', gap: 4,
        borderRadius: 6,
      }}>
      {children}
      <span style={{ display: 'inline-block', transform: h ? 'translateX(2px)' : 'translateX(0)', transition: 'transform 150ms' }}>→</span>
    </button>
  );
}

function ScoreGauge({ percent }) {
  // Semicircle arc from (12,64) to (108,64) — identical to old Dashboard-ish style
  const pathLen = 172.8; // length of the arc
  const offset = pathLen * (1 - percent / 100);
  return (
    <div style={{ width: 96, height: 60, position: 'relative', flexShrink: 0 }}>
      <svg viewBox="0 0 120 72" width="96" height="60">
        <path d="M 12 64 A 48 48 0 0 1 108 64" fill="none" stroke="#EEF2FF" strokeWidth="9" strokeLinecap="round" />
        <path d="M 12 64 A 48 48 0 0 1 108 64" fill="none" stroke="#6366F1" strokeWidth="9" strokeLinecap="round"
          strokeDasharray={String(pathLen)} strokeDashoffset={String(offset)}
          style={{ transition: 'stroke-dashoffset 0.8s ease' }} />
      </svg>
      <div style={{
        position: 'absolute', bottom: -2, left: '50%', transform: 'translateX(-50%)',
        textAlign: 'center', lineHeight: 1,
      }}>
        <span style={{ fontSize: 22, fontWeight: 600, color: '#1A1F36', letterSpacing: '-0.02em', fontVariantNumeric: 'tabular-nums' }}>{percent}</span>
      </div>
    </div>
  );
}

function SourceRow({ Icon, logo, title, desc, count, unit, onManage, isLast }) {
  const [hov, setHov] = useState(false);
  return (
    <button onClick={onManage} onMouseEnter={() => setHov(true)} onMouseLeave={() => setHov(false)}
      style={{
        display: 'flex', alignItems: 'center', gap: 14, width: '100%',
        padding: '16px 20px',
        borderBottom: isLast ? 'none' : '1px solid #F1F5F9',
        background: hov ? '#FAFBFC' : 'transparent',
        cursor: 'pointer', border: 'none', borderTop: 'none', borderLeft: 'none', borderRight: 'none',
        textAlign: 'left', transition: 'background 120ms',
      }}>
      <div style={{
        width: 34, height: 34, borderRadius: 8,
        background: '#F8FAFC', border: '1px solid #F1F5F9',
        display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0,
        color: '#4B5563',
        overflow: 'hidden',
      }}>
        {logo
          ? <img src={logo} alt="" style={{ width: 20, height: 20, objectFit: 'contain' }} />
          : <Icon size={16} strokeWidth={1.8} />}
      </div>
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ fontSize: 14, fontWeight: 500, color: '#1A1F36' }}>{title}</div>
        <div style={{ fontSize: 13, color: '#6B7280', marginTop: 2 }}>{desc}</div>
      </div>
      <div style={{ display: 'flex', alignItems: 'baseline', gap: 5, flexShrink: 0, fontVariantNumeric: 'tabular-nums' }}>
        <span style={{ fontSize: 14, fontWeight: 600, color: '#1A1F36' }}>{count}</span>
        <span style={{ fontSize: 13, color: '#9CA3AF' }}>{unit}</span>
      </div>
      <ChevronRight size={15} color="#D1D5DB" strokeWidth={1.8} style={{ flexShrink: 0, marginLeft: 10, transform: hov ? 'translateX(2px)' : 'none', transition: 'transform 150ms' }} />
    </button>
  );
}

export default function WissenSection({ onNavigate }) {
  const nav = () => onNavigate?.('knowledge');
  const routerNav = useNavigate();
  const shopifyConnected = (() => { try { return localStorage.getItem('shopify_connected') === 'true'; } catch { return false; } })();
  const shopifyClick = () => {
    if (!shopifyConnected) routerNav('/Integrations?integration=shopify');
    else nav();
  };

  return (
    <div>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 14 }}>
        <h2 style={{ fontSize: 15, fontWeight: 600, color: '#1A1F36', margin: 0 }}>Wissen</h2>
        <ActionLink onClick={nav}>Wissen verwalten</ActionLink>
      </div>

      <div style={{
        background: '#FFFFFF',
        border: '1px solid #E5E7EB',
        borderRadius: 12,
        overflow: 'hidden',
        boxShadow: '0 2px 8px rgba(15,23,42,0.04), 0 1px 2px rgba(15,23,42,0.03)',
      }}>
        {/* Top header row */}
        <div style={{
          display: 'flex', alignItems: 'center', gap: 16,
          padding: '20px 20px',
          borderBottom: '1px solid #F1F5F9',
          background: '#FAFBFC',
        }}>
          <ScoreGauge percent={72} />
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ fontSize: 14, fontWeight: 600, color: '#1A1F36' }}>Wissenspunktzahl</div>
            <div style={{ fontSize: 13, color: '#6B7280', marginTop: 2, lineHeight: 1.5 }}>
              Berechnet aus Fragen, die der Agent bislang nicht beantworten konnte.
            </div>
          </div>
          <div style={{ display: 'flex', gap: 32, flexShrink: 0, paddingLeft: 16, borderLeft: '1px solid #F1F5F9' }}>
            <div>
              <div style={{ fontSize: 11, fontWeight: 500, color: '#6B7280', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Quellen</div>
              <div style={{ fontSize: 20, fontWeight: 600, color: '#1A1F36', fontVariantNumeric: 'tabular-nums', lineHeight: 1.2, marginTop: 4 }}>4</div>
            </div>
            <div>
              <div style={{ fontSize: 11, fontWeight: 500, color: '#6B7280', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Einträge</div>
              <div style={{ fontSize: 20, fontWeight: 600, color: '#1A1F36', fontVariantNumeric: 'tabular-nums', lineHeight: 1.2, marginTop: 4 }}>312</div>
            </div>
          </div>
        </div>

        {/* Sources */}
        <SourceRow Icon={HelpCircle}
          title="Vorschläge"
          desc="Wissen, das auf Basis unbeantworteter Fragen hinzugefügt werden sollte"
          count="3" unit="offen" onManage={nav} />
        <SourceRow Icon={Globe}
          title="Website-URL"
          desc="Über URLs importierte Inhalte wie Wissensdatenbanken oder Websites"
          count="9" unit="Seiten" onManage={nav} />
        <SourceRow logo="https://cdn.worldvectorlogo.com/logos/shopify.svg"
          title={shopifyConnected ? 'Shopify Produkte' : 'Shopify verbinden'}
          desc={shopifyConnected ? 'Produktdaten aus deinem Shopify-Shop' : 'Noch nicht verknüpft — jetzt Shopify-Store verbinden'}
          count={shopifyConnected ? '248' : '—'} unit={shopifyConnected ? 'Produkte' : ''} onManage={shopifyClick} />
        <SourceRow Icon={FileText}
          title="Help Center"
          desc="FAQ-Artikel und Hilfe-Dokumente"
          count="52" unit="Artikel" onManage={nav} isLast />
      </div>
    </div>
  );
}
