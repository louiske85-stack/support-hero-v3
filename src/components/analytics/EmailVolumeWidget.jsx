import React, { useMemo } from 'react';
import { ResponsiveContainer, AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, Legend } from 'recharts';
import { format, subDays, startOfDay, endOfDay } from 'date-fns';
import { de } from 'date-fns/locale';
import { Mail, Send, FileText, AlertCircle } from 'lucide-react';

export default function EmailVolumeWidget({ logs, timeRange }) {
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

      data.push({
        date: format(date, 'dd.MM', { locale: de }),
        total: dayLogs.length,
        autoSend: dayLogs.filter(l => l.send_decision === 'AutoSendAllowed').length,
        draft: dayLogs.filter(l => l.send_decision === 'Draft').length,
        manual: dayLogs.filter(l => l.send_decision === 'NeedsHuman').length,
      });
    }
    
    return data;
  }, [logs, timeRange]);

  const summary = useMemo(() => {
    const liveLogs = logs.filter(l => l.mode === 'Live');
    return {
      total: liveLogs.length,
      autoSend: liveLogs.filter(l => l.send_decision === 'AutoSendAllowed').length,
      draft: liveLogs.filter(l => l.send_decision === 'Draft').length,
      manual: liveLogs.filter(l => l.send_decision === 'NeedsHuman').length,
    };
  }, [logs]);

  const StatCard = ({ icon: Icon, label, value, color }) => (
    <div className="flex items-center gap-2 p-2 bg-slate-50 rounded">
      <Icon className={`w-4 h-4 ${color}`} />
      <div>
        <p className="text-xs text-slate-500">{label}</p>
        <p className="text-lg font-bold">{value}</p>
      </div>
    </div>
  );

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-2">
        <StatCard icon={Mail} label="Gesamt" value={summary.total} color="text-slate-600" />
        <StatCard icon={Send} label="Auto-Send" value={summary.autoSend} color="text-green-600" />
        <StatCard icon={FileText} label="Entwurf" value={summary.draft} color="text-orange-600" />
        <StatCard icon={AlertCircle} label="Manuell" value={summary.manual} color="text-red-600" />
      </div>

      <ResponsiveContainer width="100%" height={250}>
        <AreaChart data={chartData}>
          <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
          <XAxis dataKey="date" tick={{ fontSize: 12 }} />
          <YAxis tick={{ fontSize: 12 }} />
          <Tooltip />
          <Legend />
          <Area type="monotone" dataKey="autoSend" stackId="1" name="Auto-Send" stroke="#22c55e" fill="#22c55e" fillOpacity={0.6} />
          <Area type="monotone" dataKey="draft" stackId="1" name="Entwurf" stroke="#f59e0b" fill="#f59e0b" fillOpacity={0.6} />
          <Area type="monotone" dataKey="manual" stackId="1" name="Manuell" stroke="#ef4444" fill="#ef4444" fillOpacity={0.6} />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}