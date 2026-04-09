import React, { useState, useRef, useCallback } from 'react';

const DAYS = ['Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa', 'So'];
const DATA = [85, 87, 89, 88, 91, 90, 91];

function catmullRom(points) {
  if (points.length < 2) return '';
  let d = `M ${points[0].x} ${points[0].y}`;
  for (let i = 0; i < points.length - 1; i++) {
    const p0 = points[Math.max(0, i - 1)];
    const p1 = points[i];
    const p2 = points[i + 1];
    const p3 = points[Math.min(points.length - 1, i + 2)];
    const cp1x = p1.x + (p2.x - p0.x) / 6;
    const cp1y = p1.y + (p2.y - p0.y) / 6;
    const cp2x = p2.x - (p3.x - p1.x) / 6;
    const cp2y = p2.y - (p3.y - p1.y) / 6;
    d += ` C ${cp1x} ${cp1y}, ${cp2x} ${cp2y}, ${p2.x} ${p2.y}`;
  }
  return d;
}

export default function AutoRateCard() {
  const [hover, setHover] = useState(null);
  const svgRef = useRef(null);
  const W = 400, H = 110;
  const padT = 8, padB = 22;
  const chartH = H - padT - padB;

  const min = Math.min(...DATA);
  const max = Math.max(...DATA);
  const range = max - min || 1;

  const pts = DATA.map((v, i) => ({
    x: (i / (DATA.length - 1)) * W,
    y: padT + (1 - (v - min) / range) * chartH,
    v,
  }));

  const linePath = catmullRom(pts);
  const areaPath = linePath + ` L ${pts[pts.length - 1].x} ${H - padB} L ${pts[0].x} ${H - padB} Z`;

  const handleMouseMove = useCallback((e) => {
    if (!svgRef.current) return;
    const rect = svgRef.current.getBoundingClientRect();
    const mx = ((e.clientX - rect.left) / rect.width) * W;
    let closest = 0, minDist = Infinity;
    pts.forEach((p, i) => { const d = Math.abs(p.x - mx); if (d < minDist) { minDist = d; closest = i; } });
    setHover(closest);
  }, [pts]);

  const activeIdx = hover !== null ? hover : DATA.indexOf(Math.max(...DATA));
  const ap = pts[activeIdx];

  return (
    <div style={{ overflow: 'hidden' }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 4 }}>
        <span style={{ fontSize: 16, fontWeight: 600, color: '#1A1F36' }}>Automatisierungsrate</span>
        <span style={{ fontSize: 13, fontWeight: 400, color: '#6366F1', cursor: 'pointer' }}>Anzeigen</span>
      </div>
      <div style={{ fontSize: 11, color: '#9CA3AF', marginBottom: 12 }}>Letzte 7 Tage</div>

      <svg
        ref={svgRef}
        viewBox={`0 0 ${W} ${H}`}
        style={{ width: '100%', height: H, display: 'block', overflow: 'visible' }}
        onMouseMove={handleMouseMove}
        onMouseLeave={() => setHover(null)}
      >
        <defs>
          <linearGradient id="gradAutoCard" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#6366F1" stopOpacity={0.18} />
            <stop offset="100%" stopColor="#6366F1" stopOpacity={0} />
          </linearGradient>
        </defs>
        {pts.map((p, i) => (
          <line key={i} x1={p.x} y1={padT} x2={p.x} y2={H - padB}
            stroke="#E5E7EB" strokeWidth={1} strokeDasharray="3 5" />
        ))}
        <path d={areaPath} fill="url(#gradAutoCard)" />
        <path d={linePath} fill="none" stroke="#6366F1" strokeWidth={2} strokeLinecap="round" />
        {DAYS.map((l, i) => (
          <text key={i} x={pts[i].x} y={H - 4} textAnchor="middle" fontSize={11} fill="#9CA3AF" fontFamily="inherit">{l}</text>
        ))}
        <circle cx={ap.x} cy={ap.y} r={5} fill="white" stroke="#6366F1" strokeWidth={2.5} />
        {(() => {
          const tw = 70, th = 26;
          const tx = Math.min(Math.max(ap.x - tw / 2, 0), W - tw);
          const ty = ap.y - th - 10;
          return (
            <g>
              <rect x={tx} y={ty} width={tw} height={th} rx={6} fill="rgba(26,31,54,0.9)" />
              <text x={tx + tw / 2} y={ty + th / 2 + 4} textAnchor="middle" fontSize={12} fontWeight={500} fill="white" fontFamily="inherit">
                {ap.v}%
              </text>
            </g>
          );
        })()}
      </svg>
    </div>
  );
}