import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import AnalyticsEmptyState from './AnalyticsEmptyState';
import { ResponsiveContainer, LineChart, Line, XAxis, YAxis, Tooltip, Legend } from 'recharts';

export default function ReturnsTimeSeriesCard({ series }) {
  const hasData = Array.isArray(series) && series.length > 0 && series.some(d => (d.created||0)+(d.refunded||0)+(d.declined||0) > 0);
  return (
    <Card className="lg:col-span-2">
      <CardHeader>
        <CardTitle className="text-base">Anmeldungen über Zeit</CardTitle>
      </CardHeader>
      <CardContent className="h-72">
        {!hasData ? (
          <AnalyticsEmptyState subtitle="Keine Daten im ausgewählten Zeitraum" />
        ) : (
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={series}>
              <XAxis dataKey="date" hide />
              <YAxis allowDecimals={false} />
              <Tooltip />
              <Legend />
              <Line type="monotone" dataKey="created" name="Anmeldungen" stroke="#7c3aed" strokeWidth={2} dot={false} />
              <Line type="monotone" dataKey="refunded" name="Erstattet" stroke="#22c55e" strokeWidth={2} dot={false} />
              <Line type="monotone" dataKey="declined" name="Abgelehnt" stroke="#ef4444" strokeWidth={2} dot={false} />
            </LineChart>
          </ResponsiveContainer>
        )}
      </CardContent>
    </Card>
  );
}