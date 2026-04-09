import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { LineChart as LineIcon, BarChart3, Grid3x3 } from 'lucide-react';
import AnalyticsEmptyState from './AnalyticsEmptyState';
import { ResponsiveContainer, LineChart, Line, BarChart, Bar, XAxis, YAxis, Tooltip } from 'recharts';

export default function OverviewChartCard({ series, totals, chartType, onChartTypeChange }) {
  return (
    <Card className="lg:col-span-2">
      <CardHeader className="flex-row items-start justify-between">
        <div>
          <CardTitle className="text-base">Anmeldungs-Volumen</CardTitle>
          <div className="text-xs text-slate-500">{totals.total} gesamt · {totals.refunded} erstattet · {totals.declined} abgelehnt</div>
        </div>
        <div className="flex gap-1">
          <Button size="sm" variant={chartType==='line'?'default':'outline'} onClick={() => onChartTypeChange('line')} className="gap-1"><LineIcon className="h-4 w-4" /> Linie</Button>
          <Button size="sm" variant={chartType==='bar'?'default':'outline'} onClick={() => onChartTypeChange('bar')} className="gap-1"><BarChart3 className="h-4 w-4" /> Balken</Button>
          <Button size="sm" variant={chartType==='heat'?'default':'outline'} onClick={() => onChartTypeChange('heat')} className="gap-1"><Grid3x3 className="h-4 w-4" /> Heatmap</Button>
        </div>
      </CardHeader>
      <CardContent className="h-72">
        {(!series || series.length === 0) ? (
          <AnalyticsEmptyState subtitle="Wähle einen Zeitraum oder verbinde Datenquellen." />
        ) : (
          <ResponsiveContainer width="100%" height="100%">
            {chartType === 'line' ? (
              <LineChart data={series}>
                <XAxis dataKey="date" hide />
                <YAxis allowDecimals={false} hide />
                <Tooltip />
                <Line type="monotone" dataKey="count" stroke="#7c3aed" strokeWidth={2} dot={false} />
              </LineChart>
            ) : chartType === 'bar' ? (
              <BarChart data={series}>
                <XAxis dataKey="date" hide />
                <YAxis allowDecimals={false} hide />
                <Tooltip />
                <Bar dataKey="count" fill="#7c3aed" radius={[4,4,0,0]} />
              </BarChart>
            ) : (
              <div className="h-full rounded-lg bg-slate-50 border flex items-center justify-center text-slate-500 text-sm">Heatmap folgt</div>
            )}
          </ResponsiveContainer>
        )}
      </CardContent>
    </Card>
  );
}