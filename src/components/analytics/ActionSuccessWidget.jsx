import React, { useMemo } from 'react';
import { PieChart, Pie, Cell, ResponsiveContainer, Legend, Tooltip, BarChart, Bar, XAxis, YAxis, CartesianGrid } from 'recharts';
import { TrendingUp } from 'lucide-react';

const COLORS = {
  'Auto-Send': '#10b981',
  'Draft': '#f59e0b',
  'Manual': '#ef4444',
  'Error': '#64748b',
};

export default function ActionSuccessWidget({ logs }) {
  const data = useMemo(() => {
    const liveOnly = logs.filter(l => l.mode === 'Live');
    
    const autoSend = liveOnly.filter(l => l.send_decision === 'AutoSend').length;
    const draft = liveOnly.filter(l => l.send_decision === 'Draft').length;
    const manual = liveOnly.filter(l => l.send_decision === 'RequiresHuman' || l.send_decision === 'RequiresSOP').length;
    const error = liveOnly.filter(l => l.execution_status === 'Failed').length;
    
    return [
      { name: 'Auto-Send', value: autoSend },
      { name: 'Draft', value: draft },
      { name: 'Manual', value: manual },
      { name: 'Error', value: error },
    ].filter(d => d.value > 0);
  }, [logs]);

  const total = data.reduce((sum, d) => sum + d.value, 0);

  const autoSendRate = total > 0 ? ((data.find(d => d.name === 'Auto-Send')?.value || 0) / total * 100).toFixed(1) : 0;

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
         <div>
           <p className="text-sm text-slate-500">Verarbeitungsergebnisse</p>
           <p className="text-2xl font-bold">{total}</p>
         </div>
         <div className="text-right">
           <p className="text-xs text-slate-500">Auto-Send Rate</p>
           <div className="flex items-center gap-1">
             <p className="text-xl font-bold text-green-600">{autoSendRate}%</p>
             <TrendingUp className="w-4 h-4 text-green-600" />
           </div>
         </div>
       </div>
       <ResponsiveContainer width="100%" height={200}>
         <PieChart>
           <Pie
             data={data}
             cx="50%"
             cy="50%"
             innerRadius={50}
             outerRadius={80}
             paddingAngle={5}
             dataKey="value"
             label={({ name, percent }) => `${name} (${(percent * 100).toFixed(0)}%)`}
           >
             {data.map((entry, index) => (
               <Cell key={`cell-${index}`} fill={COLORS[entry.name]} />
             ))}
           </Pie>
           <Tooltip 
             contentStyle={{ backgroundColor: '#1e293b', border: 'none', borderRadius: '8px' }}
             formatter={(value) => value}
           />
           <Legend />
         </PieChart>
       </ResponsiveContainer>
     </div>
   );
}