import React, { useMemo } from 'react';
import { ArrowUp, ArrowDown } from 'lucide-react';

/* Smooth SVG sparkline path */
function buildPath(points, w, h) {
  if (!points || points.length < 2) return '';
  const xStep = w / (points.length - 1);
  const coords = points.map((p, i) => [i * xStep, h - (p / 100) * h * 0.7 - h * 0.15]);
  let d = `M ${coords[0][0]} ${coords[0][1]}`;
  for (let i = 0; i < coords.length - 1; i++) {
    const mx = (coords[i][0] + coords[i + 1][0]) / 2;
    d += ` C ${mx},${coords[i][1]} ${mx},${coords[i + 1][1]} ${coords[i + 1][0]},${coords[i + 1][1]}`;
  }
  return d;
}

export default function KpiStatsCard({ label, value, suffix, change, sparkData, color }) {
  const W = 120, H = 44;
  const isPositive = change >= 0;
  const stroke = color || '#645CFF';
  const linePath = useMemo(() => buildPath(sparkData, W, H), [sparkData]);
  const areaPath = linePath ? `${linePath} L ${W} ${H} L 0 ${H} Z` : '';

  return (
    <div style={{
      flex: 1, minWidth: 0, background: '#FFFFFF',
      border: '1px solid rgba(226,232,240,0.7)', borderRadius: 12,
      padding: '20px 24px', display: 'flex', alignItems: 'center', justifyContent: 'space-between',
    }}>
      {/* Left: text */}
      <div style={{ minWidth: 0 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 6 }}>
          <span style={{ fontSize: 12, color: '#94A3B8', fontWeight: 400 }}>{label}</span>
          <span style={{
            display: 'inline-flex', alignItems: 'center', gap: 2,
            fontSize: 12, fontWeight: 600,
            color: isPositive ? '#22C55E' : '#F97316',
          }}>
            {isPositive ? '+' : ''}{change}%
            {isPositive
              ? <ArrowUp size={12} strokeWidth={2.5} />
              : <ArrowDown size={12} strokeWidth={2.5} />}
          </span>
        </div>
        <div style={{ fontSize: 28, fontWeight: 700, color: '#0F172A', lineHeight: 1, letterSpacing: '-0.02em' }}>
          {value}{suffix && <span style={{ fontSize: 16, fontWeight: 500, color: '#64748B', marginLeft: 2 }}>{suffix}</span>}
        </div>
      </div>

      {/* Right: sparkline */}
      <div style={{ width: W, height: H, flexShrink: 0 }}>
        <svg viewBox={`0 0 ${W} ${H}`} width={W} height={H} style={{ display: 'block' }} preserveAspectRatio="none">
          <defs>
            <linearGradient id={`grad-${label}`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={stroke} stopOpacity={0.18} />
              <stop offset="100%" stopColor={stroke} stopOpacity={0} />
            </linearGradient>
          </defs>
          {areaPath && <path d={areaPath} fill={`url(#grad-${label})`} />}
          {linePath && <path d={linePath} fill="none" stroke={stroke} strokeWidth={2.5} strokeLinecap="round" strokeLinejoin="round" />}
        </svg>
      </div>
    </div>
  );
}