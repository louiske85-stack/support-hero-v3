import React, { useMemo } from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { format, startOfDay } from 'date-fns';
import { Clock, TrendingDown, AlertCircle } from 'lucide-react';

export default function ResponseTimeWidget({ logs }) {
  const chartData = useMemo(() => {
    const dailyData = {};
    
    logs.forEach(log => {
      if (!log.processing_time_ms) return;
      
      const day = format(startOfDay(new Date(log.created_date)), 'yyyy-MM-dd');
      if (!dailyData[day]) {
        dailyData[day] = { times: [], count: 0 };
      }
      dailyData[day].times.push(log.processing_time_ms);
      dailyData[day].count++;
    });
    
    return Object.keys(dailyData)
      .sort()
      .map(day => ({
        date: format(new Date(day), 'dd.MM'),
        avgTime: (dailyData[day].times.reduce((a, b) => a + b, 0) / dailyData[day].count / 1000).toFixed(2),
        maxTime: (Math.max(...dailyData[day].times) / 1000).toFixed(2),
      }));
  }, [logs]);

  const avgTime = useMemo(() => {
    const times = logs.filter(l => l.processing_time_ms).map(l => l.processing_time_ms);
    if (times.length === 0) return 0;
    return (times.reduce((a, b) => a + b, 0) / times.length / 1000).toFixed(2);
  }, [logs]);

  const trend = useMemo(() => {
    if (chartData.length < 2) return 0;
    const recent = parseFloat(chartData[chartData.length - 1].avgTime);
    const previous = parseFloat(chartData[Math.max(0, chartData.length - 2)].avgTime);
    return ((recent - previous) / previous * 100).toFixed(1);
  }, [chartData]);

  const minTime = useMemo(() => {
    if (chartData.length === 0) return 0;
    return Math.min(...chartData.map(d => parseFloat(d.avgTime))).toFixed(2);
  }, [chartData]);

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-4">
         <div className="flex-1">
           <p className="text-sm text-slate-500">Ø Antwortzeit</p>
           <div className="flex items-center gap-2">
             <p className="text-2xl font-bold">{avgTime}s</p>
             {trend !== 0 && (
               <div className={`flex items-center gap-1 text-xs px-2 py-1 rounded ${trend < 0 ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                 {trend < 0 ? <TrendingDown className="w-3 h-3" /> : <AlertCircle className="w-3 h-3" />}
                 {Math.abs(trend)}%
               </div>
             )}
           </div>
         </div>
         <div className="text-right">
           <p className="text-xs text-slate-500">Minimal</p>
           <p className="text-lg font-semibold text-green-600">{minTime}s</p>
         </div>
       </div>
      <ResponsiveContainer width="100%" height={180}>
         <LineChart data={chartData}>
           <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
           <XAxis dataKey="date" tick={{ fontSize: 11 }} />
           <YAxis tick={{ fontSize: 11 }} />
           <Tooltip 
             contentStyle={{ backgroundColor: '#1e293b', border: 'none', borderRadius: '8px' }}
             formatter={(value) => `${value}s`}
           />
           <Line type="monotone" dataKey="avgTime" stroke="#3b82f6" strokeWidth={2.5} name="Ø Zeit (s)" dot={{ r: 4 }} activeDot={{ r: 6 }} />
         </LineChart>
       </ResponsiveContainer>
    </div>
  );
}