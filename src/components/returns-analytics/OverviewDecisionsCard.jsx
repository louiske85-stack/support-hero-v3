import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import AnalyticsEmptyState from './AnalyticsEmptyState';
import { ResponsiveContainer, PieChart, Pie, Cell, Tooltip } from 'recharts';

export default function OverviewDecisionsCard({ decisions }) {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base">Artikel-Entscheidungen</CardTitle>
      </CardHeader>
      <CardContent className="h-72">
        {(!decisions || decisions.length === 0) ? (
          <AnalyticsEmptyState />
        ) : (
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie data={decisions} dataKey="value" nameKey="name" innerRadius={50} outerRadius={70} paddingAngle={2}>
                {decisions.map((_, idx) => (
                  <Cell key={idx} fill={["#7c3aed","#22c55e","#f59e0b","#ef4444","#64748b"][idx%5]} />
                ))}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
        )}
      </CardContent>
    </Card>
  );
}