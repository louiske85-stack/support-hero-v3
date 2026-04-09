import React, { useMemo } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { MessageCircle, TrendingUp, TrendingDown, AlertCircle } from 'lucide-react';

export default function CustomerFollowUpWidget({ messages = [] }) {
  const followUpData = useMemo(() => {
    const threadCounts = {};
    const followUpRate = {};

    messages.forEach(msg => {
      const threadId = msg.thread_id || msg.external_thread_id;
      if (!threadId) return;

      if (!threadCounts[threadId]) {
        threadCounts[threadId] = [];
      }
      threadCounts[threadId].push(msg);
    });

    const dailyStats = {};
    Object.entries(threadCounts).forEach(([threadId, msgs]) => {
      if (msgs.length < 2) return; // Mind. 2 Nachrichten = Nachfrage

      const dates = msgs.map(m => m.received_at?.split('T')[0]).filter(Boolean).sort();
      if (dates.length < 2) return;

      const firstDate = dates[0];
      if (!dailyStats[firstDate]) {
        dailyStats[firstDate] = { total: 0, followups: 0 };
      }
      dailyStats[firstDate].total += 1;
      dailyStats[firstDate].followups += 1;
    });

    return Object.entries(dailyStats)
      .map(([date, stats]) => ({
        date: new Date(date).toLocaleDateString('de-DE', { month: 'short', day: 'numeric' }),
        followUpRate: stats.total > 0 ? Math.round((stats.followups / stats.total) * 100) : 0,
        threads: stats.followups
      }))
      .sort((a, b) => new Date(a.date) - new Date(b.date))
      .slice(-30);
  }, [messages]);

  const avgFollowUpRate = useMemo(() => {
    if (followUpData.length === 0) return 0;
    return Math.round(
      followUpData.reduce((sum, d) => sum + d.followUpRate, 0) / followUpData.length
    );
  }, [followUpData]);

  const trend = useMemo(() => {
    if (followUpData.length < 2) return 0;
    const recent = followUpData[followUpData.length - 1].followUpRate;
    const previous = followUpData[Math.max(0, followUpData.length - 2)].followUpRate;
    return ((recent - previous) / previous * 100).toFixed(1);
  }, [followUpData]);

  const maxFollowUp = useMemo(() => {
    if (followUpData.length === 0) return 0;
    return Math.max(...followUpData.map(d => d.followUpRate));
  }, [followUpData]);

  return (
    <Card>
      <CardHeader>
         <CardTitle className="flex items-center gap-2">
           <MessageCircle className="w-5 h-5 text-blue-600" />
           Kundenreaktionen-Rate
         </CardTitle>
       </CardHeader>
       <CardContent className="space-y-4">
         <div className="grid grid-cols-2 gap-3">
           <div className="p-3 bg-blue-50 rounded-lg border border-blue-200">
             <p className="text-xs text-slate-600 mb-1">Ø Reaktionsrate</p>
             <div className="flex items-center gap-2">
               <p className="text-2xl font-bold text-blue-600">{avgFollowUpRate}%</p>
               {trend !== 0 && (
                 <div className={`flex items-center gap-1 text-xs px-2 py-1 rounded ${trend > 0 ? 'bg-red-100 text-red-700' : 'bg-green-100 text-green-700'}`}>
                   {trend > 0 ? <TrendingUp className="w-3 h-3" /> : <TrendingDown className="w-3 h-3" />}
                   {Math.abs(trend)}%
                 </div>
               )}
             </div>
           </div>
           <div className="p-3 bg-amber-50 rounded-lg border border-amber-200">
             <p className="text-xs text-slate-600 mb-1">Peak-Rate</p>
             <p className="text-2xl font-bold text-amber-600">{maxFollowUp}%</p>
           </div>
         </div>
         {followUpData.length === 0 ? (
           <p className="text-sm text-slate-500">Keine Thread-Daten verfügbar</p>
         ) : (
           <>
             <ResponsiveContainer width="100%" height={220}>
               <LineChart data={followUpData}>
                 <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                 <XAxis dataKey="date" tick={{ fontSize: 12 }} />
                 <YAxis tick={{ fontSize: 12 }} label={{ value: '%', angle: -90, position: 'insideLeft' }} />
                 <Tooltip 
                   contentStyle={{ backgroundColor: '#1e293b', border: 'none', borderRadius: '8px' }}
                   formatter={(value) => value + '%'}
                 />
                 <Line 
                   type="monotone" 
                   dataKey="followUpRate" 
                   stroke="#3b82f6" 
                   strokeWidth={2.5}
                   dot={{ r: 4 }}
                   activeDot={{ r: 6 }}
                   name="Reaktionsrate"
                 />
               </LineChart>
             </ResponsiveContainer>
           </>
         )}
       </CardContent>
    </Card>
  );
}