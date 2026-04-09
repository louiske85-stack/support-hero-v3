import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import AnalyticsEmptyState from './AnalyticsEmptyState';

export default function ReturnsDecisionsCard({ decisions }) {
  const total = decisions?.reduce((s, d) => s + (d.value || 0), 0) || 0;
  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base">Entscheidungen</CardTitle>
      </CardHeader>
      <CardContent>
        {!total ? (
          <AnalyticsEmptyState />
        ) : (
          <div className="space-y-3">
            {decisions.map((d) => {
              const pct = total ? Math.round((d.value / total) * 100) : 0;
              return (
                <div key={d.name} className="text-sm">
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-slate-700">{d.name}</span>
                    <span className="text-slate-500">{pct}%</span>
                  </div>
                  <div className="h-2 w-full bg-slate-100 rounded">
                    <div className="h-2 rounded bg-violet-500" style={{ width: `${pct}%` }} />
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </CardContent>
    </Card>
  );
}