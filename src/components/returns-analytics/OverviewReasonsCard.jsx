import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import AnalyticsEmptyState from './AnalyticsEmptyState';

export default function OverviewReasonsCard({ reasons }) {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base">Retouren-Gründe</CardTitle>
      </CardHeader>
      <CardContent>
        {(!reasons || reasons.length === 0) ? (
          <AnalyticsEmptyState />
        ) : (
          <div className="space-y-2 text-sm">
            {reasons.map((r, i) => (
              <div key={i} className="flex items-center justify-between">
                <span className="truncate max-w-[200px]">{r.name}</span>
                <span className="text-slate-600">{r.count}</span>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}