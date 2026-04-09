import React, { useMemo } from 'react';
import { ResponsiveContainer, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend } from 'recharts';
import { format, subDays, startOfDay, endOfDay } from 'date-fns';
import { de } from 'date-fns/locale';
import { Clock } from 'lucide-react';

export default function ProcessingTimeWidget({ logs, timeRange }) {
  const chartData = useMemo(() => {
    const days = parseInt(timeRange);
    const data = [];
    
    for (let i = days - 1; i >= 0; i--) {
      const date = subDays(new Date(), i);
      const dayStart = startOfDay(date);
      const dayEnd = endOfDay(date);
      
      const dayLogs = logs.filter(log => {
        const logDate = new Date(log.created_date);
        return logDate >= dayStart && logDate <= dayEnd && log.mode === 'Live';
      });

      const avgTime = dayLogs.length > 0
        ? dayLogs.reduce((sum, l) => sum + (l.processing_time_ms || 0), 0) / dayLogs.length / 1000
        : 0;

      const maxTime = dayLogs.length > 0
        ? Math.max(...dayLogs.map(l => (l.processing_time_ms || 0) / 1000))
        : 0;

      data.push({
        date: format(date, 'dd.MM', { locale: de }),
        avgTime: avgTime.toFixed(2),
        maxTime: maxTime.toFixed(2),
      });
    }
    
    return data;
  }, [logs, timeRange]);

  const avgProcessingTime = useMemo(() => {
    const liveLogs = logs.filter(l => l.mode === 'Live' && l.processing_time_ms);
    if (liveLogs.length === 0) return 0;
    return (liveLogs.reduce((sum, l) => sum + l.processing_time_ms, 0) / liveLogs.length / 1000).toFixed(2);
  }, [logs]);

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-3 p-4 bg-slate-50 rounded-lg">
        <div className="p-3 bg-blue-100 rounded-lg">
          <Clock className="w-6 h-6 text-blue-600" />
        </div>
        <div>
          <p className="text-sm text-slate-500">Durchschnittliche Bearbeitungszeit</p>
          <p className="text-2xl font-bold text-slate-900">{avgProcessingTime}s</p>
        </div>
      </div>
      
      <ResponsiveContainer width="100%" height={250}>
        <LineChart data={chartData}>
          <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
          <XAxis dataKey="date" tick={{ fontSize: 12 }} />
          <YAxis tick={{ fontSize: 12 }} label={{ value: 'Sekunden', angle: -90, position: 'insideLeft' }} />
          <Tooltip />
          <Legend />
          <Line type="monotone" dataKey="avgTime" name="Durchschnitt" stroke="#3b82f6" strokeWidth={2} />
          <Line type="monotone" dataKey="maxTime" name="Maximum" stroke="#ef4444" strokeWidth={2} strokeDasharray="5 5" />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}