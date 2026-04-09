import React, { useMemo } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Clock, TrendingUp, Zap } from 'lucide-react';

export default function TimeSavedWidget({ logs = [] }) {
  const timeSaved = useMemo(() => {
    const autoSendCount = logs.filter(log => log.send_decision === 'Send').length;
    const avgTimePerEmail = 8; // Minuten manuell bearbeiten
    const autoTime = 0.1; // Minuten für KI-Verarbeitung
    const timePerEmailSaved = avgTimePerEmail - autoTime;

    return {
      emailsProcessed: logs.length,
      autoSendCount,
      minutesSaved: Math.round(autoSendCount * timePerEmailSaved),
      hoursSaved: Math.round((autoSendCount * timePerEmailSaved) / 60 * 10) / 10
    };
  }, [logs]);

  const monthlyEstimate = useMemo(() => {
    if (logs.length === 0) return 0;
    const daysWithData = new Set(logs.map(l => l.created_date?.split('T')[0])).size;
    const daysPerMonth = 30;
    const totalDays = Math.max(daysWithData, 1);
    return Math.round((timeSaved.hoursSaved / totalDays) * daysPerMonth);
  }, [timeSaved, logs]);

  const automationRate = useMemo(() => {
    if (timeSaved.emailsProcessed === 0) return 0;
    return ((timeSaved.autoSendCount / timeSaved.emailsProcessed) * 100).toFixed(1);
  }, [timeSaved]);

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Clock className="w-5 h-5 text-purple-600" />
          Eingesparte Zeit
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="grid grid-cols-2 gap-3">
          <div className="bg-purple-50 p-4 rounded-lg border border-purple-200">
            <p className="text-xs text-slate-600 mb-1">Automatisierungsrate</p>
            <div className="flex items-center gap-2">
              <p className="text-2xl font-bold text-purple-600">{automationRate}%</p>
              <Zap className="w-5 h-5 text-purple-600" />
            </div>
            <p className="text-xs text-slate-500 mt-1">{timeSaved.autoSendCount} von {timeSaved.emailsProcessed}</p>
          </div>
          <div className="bg-blue-50 p-4 rounded-lg border border-blue-200">
            <p className="text-xs text-slate-600 mb-1">Zeit diese Woche</p>
            <p className="text-2xl font-bold text-blue-600">{timeSaved.hoursSaved}h</p>
            <p className="text-xs text-slate-500 mt-1">Zeit gespart</p>
          </div>
        </div>
        <div className="bg-gradient-to-r from-amber-50 to-orange-50 p-4 rounded-lg border border-amber-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-slate-600 mb-1">Monatliche Projektion</p>
              <p className="text-2xl font-bold text-amber-600">~{monthlyEstimate}h</p>
              <p className="text-xs text-slate-500 mt-1">basierend auf aktuellem Volumen</p>
            </div>
            <TrendingUp className="w-8 h-8 text-amber-600 opacity-50" />
          </div>
        </div>
      </CardContent>
    </Card>
  );
}