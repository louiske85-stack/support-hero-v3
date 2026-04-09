import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import AnalyticsEmptyState from './AnalyticsEmptyState';

export default function ReturnsTopReasonsCard({ reasons }) {
  const total = reasons?.reduce((s, r) => s + (r.count || 0), 0) || 0;
  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base">Top Retouren-Gründe</CardTitle>
      </CardHeader>
      <CardContent>
        {(!reasons || reasons.length === 0) ? (
          <AnalyticsEmptyState />
        ) : (
          <div className="space-y-2 text-sm">
            {reasons.map((r, i) => {
              const pct = total ? Math.round((r.count / total) * 100) : 0;
              return (
                <div key={i} className="flex items-center justify-between gap-3">
                  <span className="truncate max-w-[220px]" title={r.name}>{r.name}</span>
                  <span className="text-slate-600 whitespace-nowrap">{r.count} · {pct}%</span>
                </div>
              );
            })}
          </div>
        )}
      </CardContent>
    </Card>
  );
}