import React from 'react';
import { Link } from 'react-router-dom';
import KontingentIndicator from './KontingentIndicator';

function KontingentRing() {
  const pct = 75;
  const r = 9;
  const circ = 2 * Math.PI * r;
  const offset = circ * (1 - pct / 100);
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
      <svg width="22" height="22" viewBox="0 0 22 22">
        <circle cx="11" cy="11" r={r} fill="none" stroke="#E5E7EB" strokeWidth="2.5" />
        <circle cx="11" cy="11" r={r} fill="none" stroke="#6366F1" strokeWidth="2.5"
          strokeDasharray={circ} strokeDashoffset={offset}
          strokeLinecap="round" transform="rotate(-90 11 11)" />
      </svg>
      <span style={{ fontSize: 12, fontWeight: 500, color: '#6B7280' }}>{pct}%</span>
    </div>
  );
}

export default function DashboardHeader() {
  return (
    <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between' }}>
      <div>
        <h1 style={{ fontSize: 22, fontWeight: 600, color: '#1A1F36', margin: 0, lineHeight: 1.3 }}>
          Willkommen zurück!
        </h1>
        <p style={{ fontSize: 14, fontWeight: 400, color: '#6B7280', marginTop: 4, marginBottom: 0 }}>
          Verwalte deinen Support oder{' '}
          <Link to="/Integrations" style={{ color: '#6366F1', textDecoration: 'none' }}>richte neue Funktionen ein</Link>.
        </p>
      </div>
      <KontingentIndicator />
    </div>
  );
}