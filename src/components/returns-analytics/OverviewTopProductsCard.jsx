import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import AnalyticsEmptyState from './AnalyticsEmptyState';

export default function OverviewTopProductsCard({ products }) {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base">Top retournierte Produkte</CardTitle>
      </CardHeader>
      <CardContent>
        {(!products || products.length === 0) ? (
          <AnalyticsEmptyState />
        ) : (
          <div className="space-y-2 text-sm">
            {products.map((p, i) => (
              <div key={i} className="flex items-center justify-between">
                <span className="truncate max-w-[200px]">{p.name}</span>
                <span className="text-slate-600">{p.count}</span>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}