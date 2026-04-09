import React, { useMemo } from 'react';
import { ResponsiveContainer, PieChart, Pie, Cell, Tooltip, Legend, LineChart, Line, XAxis, YAxis, CartesianGrid } from 'recharts';
import { Smile, Meh, Frown, TrendingUp, ArrowUpRight } from 'lucide-react';

const SENTIMENT_COLORS = {
  positive: '#22c55e',
  neutral: '#f59e0b',
  negative: '#ef4444',
};

export default function CustomerSatisfactionWidget({ logs }) {
  const satisfactionData = useMemo(() => {
    // Simulate satisfaction based on confidence and actions
    const liveLogs = logs.filter(l => l.mode === 'Live');
    
    const positive = liveLogs.filter(l => 
      l.confidence >= 0.85 && 
      (l.send_decision === 'AutoSendAllowed' || l.action_selected === 'InfoOnly')
    ).length;
    
    const neutral = liveLogs.filter(l => 
      l.confidence >= 0.7 && l.confidence < 0.85
    ).length;
    
    const negative = liveLogs.filter(l => 
      l.confidence < 0.7 || l.send_decision === 'NeedsHuman'
    ).length;

    return [
      { name: 'Positiv', value: positive, color: SENTIMENT_COLORS.positive },
      { name: 'Neutral', value: neutral, color: SENTIMENT_COLORS.neutral },
      { name: 'Negativ', value: negative, color: SENTIMENT_COLORS.negative },
    ].filter(d => d.value > 0);
  }, [logs]);

  const satisfactionScore = useMemo(() => {
    const total = satisfactionData.reduce((sum, d) => sum + d.value, 0);
    if (total === 0) return 0;
    
    const weighted = satisfactionData.reduce((sum, d) => {
      if (d.name === 'Positiv') return sum + (d.value * 100);
      if (d.name === 'Neutral') return sum + (d.value * 50);
      return sum;
    }, 0);
    
    return (weighted / total).toFixed(1);
  }, [satisfactionData]);

  const positivePercent = useMemo(() => {
    const total = satisfactionData.reduce((sum, d) => sum + d.value, 0);
    if (total === 0) return 0;
    return ((satisfactionData.find(d => d.name === 'Positiv')?.value || 0) / total * 100).toFixed(1);
  }, [satisfactionData]);

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-3 gap-3">
        <div className="text-center p-3 bg-green-50 rounded-lg">
          <Smile className="w-6 h-6 text-green-600 mx-auto mb-1" />
          <p className="text-xs text-slate-500">Positiv</p>
          <p className="text-lg font-bold text-green-600">
            {satisfactionData.find(d => d.name === 'Positiv')?.value || 0}
          </p>
        </div>
        <div className="text-center p-3 bg-orange-50 rounded-lg">
          <Meh className="w-6 h-6 text-orange-600 mx-auto mb-1" />
          <p className="text-xs text-slate-500">Neutral</p>
          <p className="text-lg font-bold text-orange-600">
            {satisfactionData.find(d => d.name === 'Neutral')?.value || 0}
          </p>
        </div>
        <div className="text-center p-3 bg-red-50 rounded-lg">
          <Frown className="w-6 h-6 text-red-600 mx-auto mb-1" />
          <p className="text-xs text-slate-500">Negativ</p>
          <p className="text-lg font-bold text-red-600">
            {satisfactionData.find(d => d.name === 'Negativ')?.value || 0}
          </p>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div className="p-4 bg-gradient-to-r from-violet-50 to-purple-50 rounded-lg border border-violet-200">
           <div className="flex items-center justify-between">
             <div>
               <p className="text-sm text-slate-600 mb-1">Zufriedenheits-Score</p>
               <p className="text-2xl font-bold text-violet-600">{satisfactionScore}%</p>
             </div>
             <TrendingUp className="w-6 h-6 text-violet-600" />
           </div>
         </div>
         <div className="p-4 bg-gradient-to-r from-green-50 to-emerald-50 rounded-lg border border-green-200">
           <div className="flex items-center justify-between">
             <div>
               <p className="text-sm text-slate-600 mb-1">Positive Rate</p>
               <p className="text-2xl font-bold text-green-600">{positivePercent}%</p>
             </div>
             <ArrowUpRight className="w-6 h-6 text-green-600" />
           </div>
         </div>
       </div>

      {satisfactionData.length > 0 && (
         <ResponsiveContainer width="100%" height={200}>
           <PieChart>
             <Pie
               data={satisfactionData}
               cx="50%"
               cy="50%"
               innerRadius={50}
               outerRadius={80}
               paddingAngle={3}
               dataKey="value"
               label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
             >
               {satisfactionData.map((entry, index) => (
                 <Cell key={`cell-${index}`} fill={entry.color} />
               ))}
             </Pie>
             <Tooltip 
               contentStyle={{ backgroundColor: '#1e293b', border: 'none', borderRadius: '8px' }}
               formatter={(value) => value}
             />
           </PieChart>
         </ResponsiveContainer>
       )}
    </div>
  );
}