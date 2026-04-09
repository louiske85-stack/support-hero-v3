import React, { useMemo } from 'react';
import { Badge } from '@/components/ui/badge';
import { BookOpen, TrendingUp, Award, Star } from 'lucide-react';
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Cell } from 'recharts';

export default function TopSOPsWidget({ logs, sops }) {
  const sopUsage = useMemo(() => {
    const liveLogs = logs.filter(l => l.mode === 'Live' && l.sop_selected_id);
    const counts = {};
    
    liveLogs.forEach(log => {
      const sop = sops.find(s => s.id === log.sop_selected_id);
      const sopId = log.sop_selected_id;
      if (!counts[sopId]) {
        counts[sopId] = {
          id: sopId,
          title: sop?.title || 'Unbekannt',
          count: 0,
          avgConfidence: 0,
          confidenceSum: 0,
        };
      }
      counts[sopId].count++;
      counts[sopId].confidenceSum += (log.confidence || 0);
    });

    return Object.values(counts)
      .map(item => ({
        ...item,
        avgConfidence: (item.confidenceSum / item.count * 100).toFixed(1),
      }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 5);
  }, [logs, sops]);

  const totalSOPUsage = useMemo(() => {
    return sopUsage.reduce((sum, item) => sum + item.count, 0);
  }, [sopUsage]);

  if (sopUsage.length === 0) {
    return (
      <div className="h-full flex flex-col items-center justify-center text-slate-500">
        <BookOpen className="w-12 h-12 mb-2 opacity-50" />
        <p className="text-sm">Noch keine SOP-Verwendung</p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-3 p-3 bg-violet-50 rounded-lg border border-violet-200">
        <Award className="w-6 h-6 text-violet-600" />
        <div>
          <p className="text-xs text-slate-600">Gesamt-Verwendungen</p>
          <p className="text-xl font-bold text-violet-600">{totalSOPUsage}</p>
        </div>
      </div>

      <div className="space-y-2">
         {sopUsage.map((item, idx) => (
           <div key={item.id} className={`p-3 rounded-lg border transition-all ${idx === 0 ? 'bg-violet-50 border-violet-200' : 'bg-slate-50 border-slate-200'}`}>
             <div className="flex items-start justify-between mb-2">
               <div className="flex items-center gap-2 flex-1">
                 <div className={`flex items-center justify-center w-6 h-6 rounded-full text-xs font-bold ${idx === 0 ? 'bg-violet-200 text-violet-700' : 'bg-slate-200 text-slate-700'}`}>
                   {idx === 0 ? <Star className="w-4 h-4" /> : idx + 1}
                 </div>
                 <p className="font-medium text-sm text-slate-900 line-clamp-1">{item.title}</p>
               </div>
               <Badge variant={idx === 0 ? "default" : "secondary"} className="ml-2 flex-shrink-0 bg-violet-600">
                 {item.count}×
               </Badge>
             </div>
             <div className="grid grid-cols-2 gap-2 text-xs">
               <div className="flex items-center gap-2 text-slate-600">
                 <TrendingUp className="w-3 h-3" />
                 <span>Konfidenz: {item.avgConfidence}%</span>
               </div>
               <div className={`text-right font-semibold ${idx === 0 ? 'text-violet-600' : 'text-slate-600'}`}>
                 {((item.count / totalSOPUsage) * 100).toFixed(0)}%
               </div>
             </div>
           </div>
         ))}
       </div>

       <ResponsiveContainer width="100%" height={150}>
         <BarChart data={sopUsage}>
           <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
           <XAxis dataKey="title" tick={{ fontSize: 10 }} angle={-45} textAnchor="end" height={80} />
           <YAxis tick={{ fontSize: 12 }} />
           <Tooltip 
             contentStyle={{ backgroundColor: '#1e293b', border: 'none', borderRadius: '8px' }}
             formatter={(value) => value}
           />
           <Bar dataKey="count" radius={[4, 4, 0, 0]}>
             {sopUsage.map((entry, index) => (
               <Cell key={`cell-${index}`} fill={index === 0 ? '#8b5cf6' : '#a78bfa'} />
             ))}
           </Bar>
         </BarChart>
       </ResponsiveContainer>
    </div>
  );
}