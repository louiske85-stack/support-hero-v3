import React from 'react';
import { Zap, RefreshCw, Mail, TrendingUp } from 'lucide-react';

const ACCENT = '#7c3aed';
const GRAY_200 = '#e5e7eb';
const GRAY_400 = '#9ca3af';
const GRAY_500 = '#6b7280';
const GRAY_900 = '#111827';

const STATS_CONFIG = [
  {
    key: 'eingespart',
    label: 'Gesamt eingespart',
    getValue: (s) => `€${s.eingespart.toLocaleString()}`,
    valueColor: ACCENT,
    sub: 'Letzte 30 Tage',
    icon: () => (
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke={ACCENT} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M19 5c-1.5 0-2.8 1.4-3 2-3.5-1.5-11-.3-11 5 0 1.8 0 3 2 4.5V20h4v-2h3v2h4v-4c1-0.5 1.7-1 2-2h2v-4h-2c0-1-.5-1.5-1-2"/>
        <path d="M2 9v1c0 1.1.9 2 2 2h1"/>
        <path d="M16 11h0.01"/>
      </svg>
    ),
    iconBg: '#ede9fe',
  },
  {
    key: 'active',
    label: 'Aktiver Flow',
    getValue: (s) => s.liveFlows > 0 ? '1' : '0',
    valueColor: '#2563eb',
    getSub: (s) => `${s.draftFlows} Entwürfe`,
    icon: Zap,
    iconColor: '#2563eb',
    iconBg: '#dbeafe',
  },
  {
    key: 'rate',
    label: 'Ø Annahmerate',
    getValue: () => '38%',
    valueColor: '#10b981',
    sub: '+5% vs. letzter Monat',
    showTrend: true,
    icon: RefreshCw,
    iconColor: '#10b981',
    iconBg: '#d1fae5',
  },
  {
    key: 'sent',
    label: 'E-Mails gesendet',
    getValue: (s) => s.gesendet.toString(),
    valueColor: GRAY_900,
    sub: 'Letzte 7 Tage',
    icon: Mail,
    iconColor: GRAY_500,
    iconBg: '#f3f4f6',
  },
];

export default function FlowStatCards({ stats }) {
  return (
    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
      {STATS_CONFIG.map(cfg => {
        const IconComp = cfg.icon;
        return (
          <div
            key={cfg.key}
            style={{ padding: '20px 22px', borderRadius: 16, border: `1px solid ${GRAY_200}`, background: '#fff' }}
          >
            <div className="flex items-start justify-between">
              <div>
                <p style={{ fontSize: 12, fontWeight: 500, color: GRAY_500, marginBottom: 8 }}>{cfg.label}</p>
                <p style={{ fontSize: 28, fontWeight: 700, color: cfg.valueColor, lineHeight: 1.1 }}>
                  {cfg.getValue(stats)}
                </p>
                <p className="flex items-center gap-1 mt-2" style={{ fontSize: 12, color: GRAY_400 }}>
                  {cfg.showTrend && <TrendingUp size={12} style={{ color: '#10b981' }} />}
                  {cfg.getSub ? cfg.getSub(stats) : cfg.sub}
                </p>
              </div>
              <div
                className="flex items-center justify-center flex-shrink-0"
                style={{ width: 44, height: 44, borderRadius: '50%', backgroundColor: cfg.iconBg }}
              >
                {typeof IconComp === 'function' && IconComp.prototype
                  ? <IconComp size={20} style={{ color: cfg.iconColor }} />
                  : typeof IconComp === 'function'
                    ? <IconComp />
                    : <IconComp size={20} style={{ color: cfg.iconColor }} />}
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}