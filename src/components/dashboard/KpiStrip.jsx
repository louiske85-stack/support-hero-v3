import React from 'react';
import { getKpiData } from './dashboardData';

function KpiItem({ label, value, trend, positive, isLast, isFirst }) {
  return (
    <div style={{
      flex: 1, minWidth: 0,
      paddingLeft: isFirst ? 0 : 24,
      paddingRight: isLast ? 0 : 24,
      borderRight: isLast ? 'none' : '1px solid #E5E7EB',
      display: 'flex', flexDirection: 'column',
    }}>
      <div style={{ marginBottom: 8 }}>
        <span style={{ fontSize: 11, fontWeight: 500, color: '#6B7280', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
          {label}
        </span>
      </div>
      <div style={{ fontSize: 28, fontWeight: 600, color: '#1A1F36', lineHeight: 1, letterSpacing: '-0.02em' }}>
        {value}
      </div>
      <div style={{
        fontSize: 12, fontWeight: 400, marginTop: 8,
        color: positive ? '#6366F1' : '#EF4444',
      }}>
        {trend}
      </div>
    </div>
  );
}

export default function KpiStrip({ dateRange = '30d' }) {
  const kpis = getKpiData(dateRange);

  return (
    <div style={{ display: 'flex', paddingTop: 20, paddingBottom: 20 }}>
      {kpis.map((kpi, i) => (
        <KpiItem key={kpi.label} {...kpi} isFirst={i === 0} isLast={i === kpis.length - 1} />
      ))}
    </div>
  );
}