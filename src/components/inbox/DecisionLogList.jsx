import React from 'react';
import { format } from 'date-fns';
import { de } from 'date-fns/locale';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { ScrollArea } from '@/components/ui/scroll-area';
import {
  History,
  Bot,
  CheckCircle2,
  XCircle,
  Clock
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { useLanguage } from '@/components/i18n/LanguageProvider';

const getExecutionStatusConfig = (t) => ({
  NotExecuted: { label: t.decisionLog.status.notExecuted, color: 'bg-slate-100 text-slate-600', icon: Clock },
  Executed: { label: t.decisionLog.status.executed, color: 'bg-green-100 text-green-600', icon: CheckCircle2 },
  Blocked: { label: t.decisionLog.status.blocked, color: 'bg-amber-100 text-amber-600', icon: XCircle },
  Failed: { label: t.decisionLog.status.failed, color: 'bg-red-100 text-red-600', icon: XCircle },
});

export default function DecisionLogList({ logs, loading }) {
  const { t } = useLanguage();
  const executionStatusConfig = getExecutionStatusConfig(t);
  
  if (loading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="text-base flex items-center gap-2">
            <History className="w-4 h-4" />
            {t.decisionLog.title}
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="animate-pulse space-y-3">
            {[1, 2, 3].map(i => (
              <div key={i} className="h-16 bg-slate-100 rounded-lg" />
            ))}
          </div>
        </CardContent>
      </Card>
    );
  }

  if (!logs || logs.length === 0) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="text-base flex items-center gap-2">
            <History className="w-4 h-4" />
            {t.decisionLog.title}
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-center py-6 text-slate-500">
            <Bot className="w-8 h-8 mx-auto mb-2 text-slate-300" />
            <p className="text-sm">{t.decisionLog.noDecisions}</p>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base flex items-center gap-2">
          <History className="w-4 h-4" />
          {t.decisionLog.title} ({logs.length})
        </CardTitle>
      </CardHeader>
      <CardContent className="p-0">
        <ScrollArea className="h-[300px]">
          <div className="p-4 space-y-3">
            {logs.map((log) => {
              const statusConfig = executionStatusConfig[log.execution_status] || executionStatusConfig.NotExecuted;
              const StatusIcon = statusConfig.icon;

              return (
                <div
                  key={log.id}
                  className="bg-slate-50 rounded-lg p-3 border border-slate-100"
                >
                  <div className="flex items-start justify-between mb-2">
                    <div className="flex items-center gap-2">
                      <Badge variant={log.mode === 'Live' ? 'default' : 'outline'} className="text-xs">
                        {log.mode}
                      </Badge>
                      <Badge className={cn("text-xs", statusConfig.color)}>
                        <StatusIcon className="w-3 h-3 mr-1" />
                        {statusConfig.label}
                      </Badge>
                    </div>
                    <span className="text-xs text-slate-500">
                      {format(new Date(log.created_date), "dd.MM.yy HH:mm", { locale: de })}
                    </span>
                  </div>

                  <div className="grid grid-cols-2 gap-2 text-xs">
                    <div>
                      <span className="text-slate-500">{t.decisionLog.action}:</span>
                      <span className="ml-1 font-medium">{log.action_selected}</span>
                    </div>
                    <div>
                      <span className="text-slate-500">{t.decisionLog.confidence}:</span>
                      <span className={cn(
                        "ml-1 font-medium",
                        log.confidence >= 0.85 ? "text-green-600" :
                        log.confidence >= 0.7 ? "text-amber-600" : "text-red-600"
                      )}>
                        {Math.round(log.confidence * 100)}%
                      </span>
                    </div>
                    <div>
                      <span className="text-slate-500">{t.decisionLog.send}:</span>
                      <span className="ml-1 font-medium">{log.send_decision}</span>
                    </div>
                    {log.processing_time_ms && (
                      <div>
                        <span className="text-slate-500">{t.decisionLog.time}:</span>
                        <span className="ml-1 font-medium">{log.processing_time_ms}ms</span>
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </ScrollArea>
      </CardContent>
    </Card>
  );
}