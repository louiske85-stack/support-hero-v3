import React, { useState } from 'react';
import ResolvieDatePicker from '@/components/dashboard/ResolvieDatePicker';
import AnalyticsRefreshButton from '@/components/dashboard/AnalyticsRefreshButton';
import DashboardHeader from '@/components/dashboard/DashboardHeader';
import KpiStrip from '@/components/dashboard/KpiStrip';
import ActivityChart from '@/components/dashboard/ActivityChart';
import ActionsList from '@/components/dashboard/ActionsList';
import AutoRateCard from '@/components/dashboard/AutoRateCard';
import { getHeading } from '@/components/dashboard/dashboardData';

import GetStartedBanner from '@/components/dashboard/GetStartedBanner';

export default function Dashboard() {
  const [dateRange, setDateRange] = useState('today');

  return (
    <div style={{ fontFamily: 'inherit', width: '100%', position: 'relative', background: '#FFFFFF' }}>

      {/* SECTION 1 — Greeting */}
      <DashboardHeader />

      {/* SECTION 2 — Get Started Banner */}
      <div style={{ marginTop: 24, marginBottom: 28 }}>
        <GetStartedBanner />
      </div>

      {/* SECTION 4 — "Heute" KPI Bereich */}
      <div>
        <div style={{ borderTop: '1px solid #E5E7EB', marginBottom: 24 }} />

        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 4 }}>
          <h2 style={{ fontSize: 20, fontWeight: 600, color: '#1A1F36', margin: 0 }}>{getHeading(dateRange)}</h2>
          <ResolvieDatePicker value={dateRange} onChange={setDateRange} />
        </div>

        <KpiStrip dateRange={dateRange} />
        <ActivityChart dateRange={dateRange} />
      </div>

      {/* SECTION 3 — Two columns with vertical divider */}
      <div style={{ display: 'flex', paddingTop: 28, paddingBottom: 40 }}>
        <div style={{ flex: 1, minWidth: 0, paddingRight: 32 }}>
          <ActionsList />
        </div>
        <div style={{ width: 1, background: '#E5E7EB', flexShrink: 0 }} />
        <div style={{ flex: '0 0 380px', paddingLeft: 32 }}>
          <AutoRateCard />
        </div>
      </div>
    </div>
  );
}