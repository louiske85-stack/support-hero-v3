import React, { useMemo } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, Legend, BarChart, Bar, XAxis, YAxis, CartesianGrid } from 'recharts';
import { MessageSquare, TrendingUp } from 'lucide-react';

const COLORS = ['#3b82f6', '#8b5cf6', '#ec4899', '#f59e0b', '#10b981', '#06b6d4', '#6366f1', '#f97316'];

export default function TopReasonsWidget({ data = [] }) {
  const reasonsData = useMemo(() => {
    const reasonCounts = {};
    data.forEach(log => {
      const reason = log.classification_summary || 'Unbekannt';
      reasonCounts[reason] = (reasonCounts[reason] || 0) + 1;
    });
    return Object.entries(reasonCounts)
      .map(([reason, count]) => ({ reason, count, name: reason }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 8);
  }, [data]);

  const totalReasons = useMemo(() => {
    return reasonsData.reduce((sum, r) => sum + r.count, 0);
  }, [reasonsData]);

  const topReason = reasonsData.length > 0 ? reasonsData[0] : null;
  const topReasonPercent = totalReasons > 0 ? ((topReason?.count || 0) / totalReasons * 100).toFixed(1) : 0;

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <MessageSquare className="w-5 h-5 text-blue-600" />
          Top Anfrage-Gründe
        </CardTitle>
      </CardHeader>
      <CardContent className="flex flex-col gap-4">
        {reasonsData.length === 0 ? (
          <p className="text-sm text-slate-500">Keine Daten verfügbar</p>
        ) : (
          <>
            {topReason && (
              <div className="p-3 bg-blue-50 border border-blue-200 rounded-lg">
                <div className="flex items-center gap-2 mb-1">
                  <TrendingUp className="w-4 h-4 text-blue-600" />
                  <p className="text-xs text-slate-600">Häufigster Grund</p>
                </div>
                <p className="text-sm font-semibold text-slate-900">{topReason.reason}</p>
                <p className="text-xs text-slate-500 mt-1">{topReason.count} Anfragen ({topReasonPercent}%)</p>
              </div>
            )}
            
            <div className="space-y-2 text-xs">
              {reasonsData.map((entry, index) => {
                const percentage = ((entry.count / totalReasons) * 100).toFixed(1);
                return (
                  <div key={entry.reason} className="flex items-center gap-3 p-2 bg-slate-50 rounded hover:bg-slate-100 transition-colors">
                    <div
                      className="w-3 h-3 rounded-full flex-shrink-0"
                      style={{ backgroundColor: COLORS[index % COLORS.length] }}
                    />
                    <span className="text-slate-600 flex-1">{entry.reason}</span>
                    <span className="font-semibold text-slate-700 flex-shrink-0">{percentage}%</span>
                  </div>
                );
              })}
            </div>
          </>
        )}
      </CardContent>
    </Card>
  );
}