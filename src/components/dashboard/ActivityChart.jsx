import React from 'react';
import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid,
  Tooltip, ResponsiveContainer,
} from 'recharts';
import { getChartData } from './dashboardData';

function ChartTooltip({ active, payload, label }) {
  if (!active || !payload?.length) return null;
  return (
    <div style={{ background: '#fff', border: '1px solid #E5E7EB', borderRadius: 8, padding: '8px 12px', boxShadow: '0 4px 16px rgba(0,0,0,0.08)', fontSize: 12 }}>
      <div style={{ fontWeight: 600, color: '#1A1F36', marginBottom: 4 }}>{label}</div>
      {payload.map(p => (
        <div key={p.dataKey} style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 2 }}>
          <span style={{ width: 8, height: 3, borderRadius: 2, background: p.color, display: 'inline-block' }} />
          <span style={{ color: '#6B7280' }}>{p.dataKey === 'eingehend' ? 'Eingehend' : 'Automatisiert'}:</span>
          <span style={{ fontWeight: 600, color: '#1A1F36' }}>{p.value}</span>
        </div>
      ))}
    </div>
  );
}

export default function ActivityChart({ dateRange = '30d' }) {
  const data = getChartData(dateRange);

  return (
    <div style={{ marginTop: 20, paddingBottom: 32, borderBottom: '1px solid #E5E7EB' }}>
      {/* Title */}
      <div style={{ marginBottom: 14 }}>
        <div style={{ fontSize: 16, fontWeight: 600, color: '#1A1F36', lineHeight: 1.3 }}>Ticket-Verlauf</div>
        <div style={{ fontSize: 13, color: '#9CA3AF', marginTop: 2 }}>Eingehende vs. automatisch gelöste Tickets</div>
      </div>

      {/* Legend */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 16, marginBottom: 12 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
          <div style={{ width: 10, height: 3, borderRadius: 2, background: '#6366F1' }} />
          <span style={{ fontSize: 12, color: '#6B7280' }}>Eingehend</span>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
          <div style={{ width: 10, height: 3, borderRadius: 2, background: '#C7D2FE' }} />
          <span style={{ fontSize: 12, color: '#6B7280' }}>Automatisiert</span>
        </div>
      </div>

      <ResponsiveContainer width="100%" height={220}>
        <AreaChart data={data} margin={{ top: 4, right: 4, left: -22, bottom: 0 }}>
          <defs>
            <linearGradient id="actEinDash" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#6366F1" stopOpacity={0.12} />
              <stop offset="100%" stopColor="#6366F1" stopOpacity={0} />
            </linearGradient>
            <linearGradient id="actAutoDash" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#C7D2FE" stopOpacity={0.3} />
              <stop offset="100%" stopColor="#C7D2FE" stopOpacity={0} />
            </linearGradient>
          </defs>
          <CartesianGrid vertical={false} stroke="#F3F4F6" />
          <XAxis dataKey="label" tick={{ fontSize: 11, fill: '#9CA3AF' }} axisLine={false} tickLine={false} />
          <YAxis tick={{ fontSize: 11, fill: '#9CA3AF' }} axisLine={false} tickLine={false} label={{ value: 'Tickets', angle: -90, position: 'insideLeft', offset: 20, style: { fontSize: 10, fill: '#9CA3AF' } }} />
          <Tooltip content={<ChartTooltip />} />
          <Area type="monotone" dataKey="eingehend" stroke="#6366F1" strokeWidth={2} fill="url(#actEinDash)" dot={false} />
          <Area type="monotone" dataKey="automatisiert" stroke="#C7D2FE" strokeWidth={2} fill="url(#actAutoDash)" dot={false} />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}