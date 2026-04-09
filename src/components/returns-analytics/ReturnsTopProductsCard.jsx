import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import AnalyticsEmptyState from './AnalyticsEmptyState';

export default function ReturnsTopProductsCard({ products }) {
  const total = products?.reduce((s, p) => s + (p.count || 0), 0) || 0;
  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base">Top retournierte Produkte</CardTitle>
      </CardHeader>
      <CardContent>
        {(!products || products.length === 0) ? (
          <AnalyticsEmptyState subtitle="Keine Produktdaten verfügbar" />
        ) : (
          <div className="space-y-2 text-sm">
            {products.map((p, i) => {
              const pct = total ? Math.round((p.count / total) * 100) : 0;
              return (
                <div key={i} className="flex items-center justify-between gap-3">
                  <span className="truncate max-w-[220px]" title={p.name}>{p.name}</span>
                  <span className="text-slate-600 whitespace-nowrap">{p.count} · {pct}%</span>
                </div>
              );
            })}
          </div>
        )}
      </CardContent>
    </Card>
  );
}