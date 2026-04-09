import React, { useMemo } from 'react';
import { format } from 'date-fns';
import OverviewChartCard from './OverviewChartCard';
import OverviewDecisionsCard from './OverviewDecisionsCard';
import OverviewTopProductsCard from './OverviewTopProductsCard';
import OverviewReasonsCard from './OverviewReasonsCard';

export default function ReturnsOverviewGrid({ returns, chartType, onChartTypeChange }) {
  const { series, totals, products, reasons, decisions } = useMemo(() => {
    const counts = {};
    let total = returns.length;
    let refunded = 0;
    let declined = 0;
    const productCounts = {};
    const reasonCounts = {};
    const decisionCounts = {};

    for (const r of returns) {
      const d = r.request_date ? format(new Date(r.request_date), 'yyyy-MM-dd') : 'n/a';
      counts[d] = (counts[d] || 0) + 1;
      if (r.execution_status === 'Completed' || r.status === 'Erstattet') refunded += 1;
      if (r.status === 'Abgelehnt') declined += 1;
      if (r.refunded_product) productCounts[r.refunded_product] = (productCounts[r.refunded_product] || 0) + 1;
      if (r.reason) reasonCounts[r.reason] = (reasonCounts[r.reason] || 0) + 1;
      const dec = r.decision || r.status || 'Unbekannt';
      decisionCounts[dec] = (decisionCounts[dec] || 0) + 1;
    }

    const series = Object.entries(counts)
      .sort((a, b) => a[0].localeCompare(b[0]))
      .map(([date, c]) => ({ date, count: c }));

    const topProducts = Object.entries(productCounts)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5)
      .map(([name, count]) => ({ name, count }));

    const topReasons = Object.entries(reasonCounts)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5)
      .map(([name, count]) => ({ name, count }));

    const decisions = Object.entries(decisionCounts).map(([name, value]) => ({ name, value }));

    return { series, totals: { total, refunded, declined }, products: topProducts, reasons: topReasons, decisions };
  }, [returns]);

  return (
    <div className="grid gap-4 grid-cols-1 lg:grid-cols-3">
      <OverviewChartCard series={series} totals={totals} chartType={chartType} onChartTypeChange={onChartTypeChange} />
      <OverviewDecisionsCard decisions={decisions} />
      <OverviewTopProductsCard products={products} />
      <OverviewReasonsCard reasons={reasons} />
    </div>
  );
}