import React, { useState } from 'react';
import { HelpCircle, Globe, FileText } from 'lucide-react';

const SHOPIFY_LOGO = 'https://media.base44.com/images/public/69b7d671fa508b29e944fdb4/ff0009c25_image.png';

const insel = {
  background: '#FFFFFF', border: '1px solid #E2E8F0', borderRadius: 12,
  boxShadow: '0 1px 3px rgba(0,0,0,0.04)',
};

/* ── Score gauge (half-circle) ── */
function ScoreGauge({ percent }) {
  const r = 40, cx = 50, cy = 50, sw = 8;
  const circumHalf = Math.PI * r;
  const filled = (percent / 100) * circumHalf;
  return (
    <svg width={100} height={58} viewBox="0 0 100 58" style={{ flexShrink: 0 }}>
      <path
        d={`M ${cx - r} ${cy} A ${r} ${r} 0 0 1 ${cx + r} ${cy}`}
        fill="none" stroke="#E2E8F0" strokeWidth={sw} strokeLinecap="round"
      />
      <path
        d={`M ${cx - r} ${cy} A ${r} ${r} 0 0 1 ${cx + r} ${cy}`}
        fill="none" stroke="#645CFF" strokeWidth={sw} strokeLinecap="round"
        strokeDasharray={`${filled} ${circumHalf}`}
      />
      <text x={cx} y={cy - 4} textAnchor="middle" fontSize={18} fontWeight={700} fill="#1E293B">
        {percent}%
      </text>
    </svg>
  );
}

/* ── Tooltip for score ── */
function ScoreHelp() {
  const [show, setShow] = useState(false);
  return (
    <span style={{ position: 'relative', display: 'inline-flex' }}>
      <span
        onMouseEnter={() => setShow(true)}
        onMouseLeave={() => setShow(false)}
        style={{
          width: 16, height: 16, borderRadius: '50%',
          border: `1px solid ${show ? '#94A3B8' : '#CBD5E1'}`,
          display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
          fontSize: 10, color: '#94A3B8', cursor: 'pointer', transition: 'border-color 150ms',
        }}
      >?</span>
      {show && (
        <div style={{
          position: 'absolute', left: '50%', top: '100%', transform: 'translateX(-50%)',
          marginTop: 8, padding: 12, borderRadius: 8, background: '#FFF',
          border: '1px solid #E2E8F0', boxShadow: '0 4px 12px rgba(0,0,0,0.1)',
          maxWidth: 280, width: 'max-content', zIndex: 50, animation: 'fadeIn 120ms ease-out',
        }}>
          <span style={{ fontSize: 13, color: '#334155' }}>
            Die Wissenspunktzahl zeigt, wie gut dein Agent Kundenanfragen beantworten kann, basierend auf dem verfügbaren Wissen.
          </span>
        </div>
      )}
    </span>
  );
}

/* ── Manage button ── */
function ManageButton({ onClick }) {
  const [hov, setHov] = useState(false);
  return (
    <button
      onClick={onClick}
      onMouseEnter={() => setHov(true)}
      onMouseLeave={() => setHov(false)}
      style={{
        border: '1px solid #E2E8F0', background: hov ? '#F8FAFC' : '#FFF',
        borderRadius: 8, padding: '6px 14px', fontSize: 12, fontWeight: 500,
        color: '#334155', cursor: 'pointer', transition: 'background 100ms', flexShrink: 0,
      }}
    >Verwalten</button>
  );
}

/* ── Knowledge source row ── */
function SourceRow({ Icon, imgSrc, iconBg, iconColor, borderColor, title, desc, status, statusColor, onManage }) {
  return (
    <div style={{
      ...insel, padding: '16px 20px', marginTop: 8,
      borderLeft: `3px solid ${borderColor}`,
      display: 'flex', alignItems: 'center', gap: 14,
    }}>
      <div style={{
        width: 36, height: 36, borderRadius: '50%', background: iconBg,
        display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0,
      }}>
        {imgSrc
          ? <img src={imgSrc} alt="" style={{ width: 20, height: 20, objectFit: 'contain' }} />
          : <Icon size={16} color={iconColor} strokeWidth={1.5} />
        }
      </div>
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ fontSize: 14, fontWeight: 500, color: '#1E293B' }}>{title}</div>
        <div style={{ fontSize: 12, color: '#64748B', marginTop: 2 }}>{desc}</div>
      </div>
      <span style={{ fontSize: 13, color: statusColor || '#334155', flexShrink: 0, marginRight: 8 }}>{status}</span>
      <ManageButton onClick={onManage} />
    </div>
  );
}

/* ── Main ── */
export default function WissenSection({ onNavigate }) {
  const [addHov, setAddHov] = useState(false);

  return (
    <div style={{ marginTop: 16 }}>
      <style>{`@keyframes fadeIn { from { opacity:0; transform:translateX(-50%) translateY(2px); } to { opacity:1; transform:translateX(-50%) translateY(0); } }`}</style>

      {/* Header */}
      <div style={{ marginBottom: 12 }}>
        <span style={{ fontSize: 16, fontWeight: 600, color: '#1E293B' }}>Wissen</span>
      </div>

      {/* Score card */}
      <div style={{ ...insel, padding: '20px 24px', display: 'flex', alignItems: 'center', gap: 24 }}>
        <ScoreGauge percent={72} />
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 4 }}>
            <span style={{ fontSize: 14, fontWeight: 600, color: '#1E293B' }}>Wir erfassen die Daten für deine Wissenspunktzahl</span>
            <ScoreHelp />
          </div>
          <span style={{ fontSize: 13, color: '#64748B', lineHeight: 1.5 }}>
            Die Punktzahl wird angezeigt, sobald der Agent mit Fragen konfrontiert wird, die nicht beantwortet werden können.
          </span>
        </div>
        <button
          onMouseEnter={() => setAddHov(true)}
          onMouseLeave={() => setAddHov(false)}
          onClick={() => onNavigate?.('knowledge')}
          style={{
            border: '1px solid #645CFF', background: addHov ? '#F8F7FF' : '#FFF',
            borderRadius: 8, padding: '8px 16px', fontSize: 13, fontWeight: 500,
            color: '#645CFF', cursor: 'pointer', transition: 'background 100ms',
            flexShrink: 0, whiteSpace: 'nowrap',
          }}
        >Wissen hinzufügen</button>
      </div>

      {/* Source rows */}
      <SourceRow
        Icon={HelpCircle} iconBg="#F0EDFF" iconColor="#645CFF" borderColor="#645CFF"
        title="Vorschläge"
        desc="Wissen, das hinzugefügt werden sollte, basierend auf unbeantworteten Fragen"
        status="3 Fragen, die überprüft werden sollten" statusColor="#F59E0B"
        onManage={() => onNavigate?.('knowledge')}
      />
      <SourceRow
        Icon={Globe} iconBg="#EFF6FF" iconColor="#3B82F6" borderColor="#3B82F6"
        title="Website-URL"
        desc="Über URLs importierte Inhalte wie Wissensdatenbanken oder Website"
        status="9 Seiten"
        onManage={() => onNavigate?.('knowledge')}
      />
      <SourceRow
        imgSrc={SHOPIFY_LOGO} iconBg="#F0FDF4" borderColor="#22C55E"
        title="Shopify Produkte"
        desc="Produktdaten aus deinem Shopify-Shop"
        status="248 Produkte"
        onManage={() => onNavigate?.('knowledge')}
      />
      <SourceRow
        Icon={FileText} iconBg="#FFF7ED" iconColor="#F59E0B" borderColor="#F59E0B"
        title="Help Center"
        desc="FAQ-Artikel und Hilfe-Dokumente"
        status="52 Artikel"
        onManage={() => onNavigate?.('knowledge')}
      />
    </div>
  );
}