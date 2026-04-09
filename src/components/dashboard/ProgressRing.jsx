import React from 'react';

const kf = `
@keyframes ringDraw{from{stroke-dashoffset:163}to{stroke-dashoffset:var(--ring-target)}}
`;

export default function ProgressRing({ done = 2, total = 4 }) {
  const pct = total > 0 ? done / total : 0;
  const r = 26;
  const circ = 2 * Math.PI * r; // ~163.36
  const offset = circ * (1 - pct);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6 }}>
      <style>{kf}</style>
      <svg width="64" height="64" viewBox="0 0 64 64">
        <circle cx="32" cy="32" r={r} fill="none" stroke="#E5E7EB" strokeWidth="4" />
        <circle
          cx="32" cy="32" r={r} fill="none"
          stroke="#6366F1" strokeWidth="4"
          strokeLinecap="round"
          strokeDasharray={circ}
          strokeDashoffset={offset}
          transform="rotate(-90 32 32)"
          style={{ '--ring-target': offset, animation: 'ringDraw 0.8s ease-out forwards' }}
        />
        <text x="32" y="32" textAnchor="middle" dominantBaseline="central" fontSize="16" fontWeight="600" fill="#1A1F36" fontFamily="Inter,sans-serif">
          {done}/{total}
        </text>
      </svg>
      <span style={{ fontSize: 11, fontWeight: 400, color: '#6B7280' }}>Schritte abgeschlossen</span>
    </div>
  );
}