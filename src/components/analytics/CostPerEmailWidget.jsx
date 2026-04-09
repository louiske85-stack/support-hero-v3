import React, { useMemo } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { TrendingDown, AlertCircle, TrendingUp } from 'lucide-react';

export default function CostPerEmailWidget({ logs = [], settings = {} }) {
  const costData = useMemo(() => {
    const costPerEmail = settings.cost_per_email_eur || 0.05; // €0,05 Standard
    const autoSendCost = 0.001; // €0,001 für automatisierte
    const humanReviewCost = 0.50; // €0,50 für manuell

    const dailyStats = {};
    logs.forEach(log => {
      const date = log.created_date?.split('T')[0];
      if (!date) return;

      if (!dailyStats[date]) {
        dailyStats[date] = { totalCost: 0, totalEmails: 0 };
      }

      const isAutoSend = log.send_decision === 'Send';
      const cost = isAutoSend ? autoSendCost : humanReviewCost;

      dailyStats[date].totalCost += cost;
      dailyStats[date].totalEmails += 1;
    });

    return Object.entries(dailyStats)
      .map(([date, stats]) => ({
        date: new Date(date).toLocaleDateString('de-DE', { month: 'short', day: 'numeric' }),
        costPerEmail: stats.totalEmails > 0 ? (stats.totalCost / stats.totalEmails).toFixed(3) : 0,
        totalCost: stats.totalCost.toFixed(2)
      }))
      .sort((a, b) => new Date(a.date) - new Date(b.date))
      .slice(-30);
  }, [logs, settings]);

  const avgCost = useMemo(() => {
    if (costData.length === 0) return '0,00€';
    const avg = costData.reduce((sum, d) => sum + parseFloat(d.costPerEmail), 0) / costData.length;
    return avg.toFixed(3) + '€';
  }, [costData]);

  const trend = useMemo(() => {
    if (costData.length < 2) return 0;
    const recent = parseFloat(costData[costData.length - 1].costPerEmail);
    const previous = parseFloat(costData[Math.max(0, costData.length - 2)].costPerEmail);
    return ((recent - previous) / previous * 100).toFixed(1);
  }, [costData]);

  const minCost = useMemo(() => {
    if (costData.length === 0) return '0,00€';
    return Math.min(...costData.map(d => parseFloat(d.costPerEmail))).toFixed(3) + '€';
  }, [costData]);

  return (
    <Card>
      <CardHeader>
         <CardTitle className="flex items-center gap-2">
           <TrendingDown className="w-5 h-5 text-green-600" />
           Kosten pro Email
         </CardTitle>
       </CardHeader>
      <CardContent className="space-y-4">
        <div className="grid grid-cols-2 gap-3">
          <div className="p-3 bg-green-50 rounded-lg border border-green-200">
            <p className="text-xs text-slate-600 mb-1">Ø Kosten</p>
            <div className="flex items-center gap-2">
              <p className="text-lg font-bold text-green-600">{avgCost}</p>
              {trend !== 0 && (
                <div className={`flex items-center gap-1 text-xs px-2 py-1 rounded ${trend < 0 ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                  {trend < 0 ? <TrendingDown className="w-3 h-3" /> : <AlertCircle className="w-3 h-3" />}
                  {Math.abs(trend)}%
                </div>
              )}
            </div>
          </div>
          <div className="p-3 bg-emerald-50 rounded-lg border border-emerald-200">
            <p className="text-xs text-slate-600 mb-1">Min. Kosten</p>
            <p className="text-lg font-bold text-emerald-600">{minCost}</p>
          </div>
        </div>
        {costData.length === 0 ? (
          <p className="text-sm text-slate-500">Keine Daten verfügbar</p>
        ) : (
          <ResponsiveContainer width="100%" height={250}>
            <LineChart data={costData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
              <XAxis dataKey="date" tick={{ fontSize: 12 }} />
              <YAxis tick={{ fontSize: 12 }} label={{ value: '€', angle: -90, position: 'insideLeft' }} />
              <Tooltip 
                contentStyle={{ backgroundColor: '#1e293b', border: 'none', borderRadius: '8px' }}
                formatter={(value) => value + '€'}
              />
              <Line 
                type="monotone" 
                dataKey="costPerEmail" 
                stroke="#10b981" 
                strokeWidth={2.5}
                dot={{ r: 4 }}
                activeDot={{ r: 6 }}
                name="Kosten/Email"
              />
            </LineChart>
          </ResponsiveContainer>
        )}
      </CardContent>
    </Card>
  );
}