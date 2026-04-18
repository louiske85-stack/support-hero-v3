import React, { useState, useMemo } from 'react';
import { TrendingUp, TrendingDown, MessageCircle, Mail, BarChart3 } from 'lucide-react';
import { Link } from 'react-router-dom';
import ResolvieDatePicker from '@/components/dashboard/ResolvieDatePicker';
import { getHeading, getComparisonLabel, getHubKpis } from '@/components/dashboard/dashboardData';
import WissenSection from './WissenSection';

function Sparkline({ data, color = '#6366F1' }) {
  const W = 56, H = 18;
  const path = useMemo(() => {
    if (!data?.length) return '';
    const min = Math.min(...data), max = Math.max(...data);
    const rng = max - min || 1;
    const step = W / (data.length - 1);
    return data.map((v, i) => `${i === 0 ? 'M' : 'L'} ${i * step},${H - ((v - min) / rng) * (H - 2) - 1}`).join(' ');
  }, [data]);
  return (
    <svg viewBox={`0 0 ${W} ${H}`} width={W} height={H} style={{ display: 'block' }} preserveAspectRatio="none">
      <path d={path} fill="none" stroke={color} strokeWidth={1.4} strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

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
        transition: 'color 100ms, background 100ms',
      }}>
      {children}
      <span style={{ display: 'inline-block', transform: h ? 'translateX(2px)' : 'translateX(0)', transition: 'transform 150ms' }}>→</span>
    </button>
  );
}

function KpiItem({ label, value, suffix, change, comparisonLabel, isFirst, isLast }) {
  const positive = change >= 0;
  return (
    <div style={{
      flex: 1, minWidth: 0,
      paddingLeft: isFirst ? 0 : 24,
      paddingRight: isLast ? 0 : 24,
      borderRight: isLast ? 'none' : '1px solid #E5E7EB',
    }}>
      <div style={{ fontSize: 11, fontWeight: 500, color: '#6B7280', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: 10 }}>
        {label}
      </div>
      <div style={{ fontSize: 32, fontWeight: 600, color: '#1A1F36', lineHeight: 1, letterSpacing: '-0.02em', fontVariantNumeric: 'tabular-nums' }}>
        {value}{suffix && <span>{suffix}</span>}
      </div>
      <div style={{ marginTop: 10, fontSize: 12, fontWeight: 400, color: positive ? '#6366F1' : '#EF4444', fontVariantNumeric: 'tabular-nums' }}>
        {positive ? '+' : ''}{change}% {comparisonLabel}
      </div>
    </div>
  );
}

function KpiGroup({ icon: Icon, label, kpis, comparisonLabel }) {
  return (
    <div>
      <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 14 }}>
        {Icon && <Icon size={14} color="#6B7280" strokeWidth={1.8} />}
        <span style={{ fontSize: 13, fontWeight: 500, color: '#1A1F36' }}>{label}</span>
      </div>
      <div style={{ display: 'flex' }}>
        {kpis.map((k, i) => <KpiItem key={k.label} {...k} comparisonLabel={comparisonLabel} isFirst={i === 0} isLast={i === kpis.length - 1} />)}
      </div>
    </div>
  );
}

const channels = [
  { img: 'https://media.base44.com/images/public/69b7d671fa508b29e944fdb4/3484a2245_image.png', active: true, name: 'E-Mail' },
  { img: 'https://media.base44.com/images/public/69b7d671fa508b29e944fdb4/7bec4c3b1_image.png', active: true, name: 'Live-Chat' },
  { img: 'https://media.base44.com/images/public/69b7d671fa508b29e944fdb4/18e608ccf_image.png', active: false, name: 'WhatsApp' },
  { img: 'https://media.base44.com/images/public/69b7d671fa508b29e944fdb4/6c88658ea_image.png', active: false, name: 'Instagram' },
  { img: 'https://media.base44.com/images/public/69b7d671fa508b29e944fdb4/c81bb8194_image.png', active: false, name: 'Facebook' },
  { img: 'https://media.base44.com/images/public/69b7d671fa508b29e944fdb4/1a89be1a5_image.png', active: false, name: 'TikTok' },
];

export default function HubOverviewContent({ onNavigate }) {
  const [dateRange, setDateRange] = useState('today');
  const kpis = getHubKpis(dateRange);
  const comparisonLabel = getComparisonLabel(dateRange);
  return (
    <div style={{ fontFamily: 'inherit', width: '100%', background: '#FFFFFF', paddingBottom: 48 }}>

      {/* Header */}
      <div>
        <h1 style={{ fontSize: 22, fontWeight: 600, color: '#1A1F36', margin: 0, lineHeight: 1.3 }}>
          Übersicht
        </h1>
        <p style={{ fontSize: 14, fontWeight: 400, color: '#6B7280', marginTop: 4, marginBottom: 0 }}>
          Leistung und Wissen deines KI-Agenten auf einen Blick.
        </p>
      </div>

      {/* Status row — ohne Card, zwei einfache Info-Blöcke mit Divider */}
      <div style={{ display: 'flex', marginTop: 28, paddingTop: 20, paddingBottom: 20, borderTop: '1px solid #E5E7EB', borderBottom: '1px solid #E5E7EB' }}>
        <div style={{ flex: 1, paddingRight: 28, borderRight: '1px solid #E5E7EB' }}>
          <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 12 }}>
            <div>
              <div style={{ fontSize: 11, fontWeight: 500, color: '#6B7280', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Gesprächslimit</div>
              <div style={{ marginTop: 6, display: 'flex', alignItems: 'baseline', gap: 6 }}>
                <span style={{ fontSize: 28, fontWeight: 600, color: '#1A1F36', letterSpacing: '-0.02em', fontVariantNumeric: 'tabular-nums' }}>847</span>
                <span style={{ fontSize: 15, color: '#9CA3AF', fontVariantNumeric: 'tabular-nums' }}>/ 1.000</span>
              </div>
            </div>
            <ActionLink>Upgraden</ActionLink>
          </div>
        </div>
        <div style={{ flex: 1, paddingLeft: 28 }}>
          <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 12 }}>
            <div>
              <div style={{ fontSize: 11, fontWeight: 500, color: '#6B7280', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Agent antwortet auf</div>
              <div style={{ display: 'flex', alignItems: 'center', marginTop: 10, gap: 8 }}>
                {channels.map((ch, i) => (
                  <div key={i} title={ch.name + (ch.active ? '' : ' (inaktiv)')} style={{
                    position: 'relative',
                    width: 36, height: 36, borderRadius: 9,
                    background: '#FFF',
                    border: `1px solid ${ch.active ? '#E5E7EB' : '#F1F5F9'}`,
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    opacity: ch.active ? 1 : 0.4,
                    filter: ch.active ? 'none' : 'grayscale(0.6)',
                    transition: 'transform 120ms, box-shadow 120ms',
                    cursor: 'default',
                    boxShadow: ch.active ? '0 1px 2px rgba(15,23,42,0.04)' : 'none',
                  }}>
                    <img src={ch.img} alt={ch.name} style={{ width: 20, height: 20, objectFit: 'contain' }} />
                    {ch.active && (
                      <span style={{
                        position: 'absolute', top: -2, right: -2,
                        width: 8, height: 8, borderRadius: '50%',
                        background: '#10B981', border: '2px solid #FFF',
                      }} />
                    )}
                  </div>
                ))}
              </div>
            </div>
            <ActionLink>Konfigurieren</ActionLink>
          </div>
        </div>
      </div>

      {/* Leistung — nackt, ohne Cards */}
      <div style={{ paddingTop: 20 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8, marginBottom: 10 }}>
          <h2 style={{ fontSize: 20, fontWeight: 600, color: '#1A1F36', margin: 0 }}>{getHeading(dateRange)}</h2>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <ResolvieDatePicker value={dateRange} onChange={setDateRange} />
          <Link to="/Analytics" title="Vollständige Analysen"
            style={{
              display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
              width: 34, height: 34, borderRadius: 8,
              background: '#FFF', border: '1px solid #E5E7EB',
              color: '#4B5563', textDecoration: 'none',
              transition: 'background 120ms, color 120ms, border-color 120ms',
            }}
            onMouseEnter={e => { e.currentTarget.style.background = '#F8FAFC'; e.currentTarget.style.color = '#1A1F36'; }}
            onMouseLeave={e => { e.currentTarget.style.background = '#FFF'; e.currentTarget.style.color = '#4B5563'; }}
          >
            <BarChart3 size={16} strokeWidth={1.8} />
          </Link>
          </div>
        </div>
        <div style={{ display: 'flex', alignItems: 'stretch' }}>
          <div style={{ flex: 1, minWidth: 0, paddingRight: 32 }}>
            <KpiGroup icon={MessageCircle} label="Live-Chat" kpis={kpis.liveChat} comparisonLabel={comparisonLabel} />
          </div>
          <div style={{ width: 1, background: '#E5E7EB', flexShrink: 0 }} />
          <div style={{ flex: 1, minWidth: 0, paddingLeft: 32 }}>
            <KpiGroup icon={Mail} label="E-Mail" kpis={kpis.email} comparisonLabel={comparisonLabel} />
          </div>
        </div>
      </div>

      {/* Wissen */}
      <div style={{ paddingTop: 36 }}>
        <WissenSection onNavigate={onNavigate} />
      </div>
    </div>
  );
}
