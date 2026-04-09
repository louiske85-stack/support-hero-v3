import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { TrendingUp, TrendingDown, CheckCircle2, AlertCircle, Zap } from 'lucide-react';
import { cn } from '@/lib/utils';

export default function SOPMetricsCard({ sop }) {
  const { data: metrics } = useQuery({
    queryKey: ['sop-metrics', sop.id],
    queryFn: async () => {
      // Get all decision logs for this SOP
      const logs = await base44.entities.AIDecisionLog.filter({
        sop_selected_id: sop.id,
        mode: 'Live'
      });

      if (logs.length === 0) {
        return {
          totalUsage: 0,
          avgConfidence: 0,
          autoSendRate: 0,
          successRate: 0,
          trend: 0
        };
      }

      const totalUsage = logs.length;
      const avgConfidence = logs.reduce((sum, log) => sum + (log.confidence || 0), 0) / totalUsage;
      const autoSent = logs.filter(log => log.execution_status === 'Sent').length;
      const autoSendRate = (autoSent / totalUsage) * 100;
      
      // Success = high confidence (>0.85) + no errors
      const successful = logs.filter(log => 
        log.confidence >= 0.85 && 
        log.execution_status !== 'Error'
      ).length;
      const successRate = (successful / totalUsage) * 100;

      // Trend calculation (last 7 days vs previous 7 days)
      const now = new Date();
      const sevenDaysAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
      const fourteenDaysAgo = new Date(now.getTime() - 14 * 24 * 60 * 60 * 1000);

      const recentLogs = logs.filter(log => new Date(log.created_date) > sevenDaysAgo);
      const previousLogs = logs.filter(log => 
        new Date(log.created_date) > fourteenDaysAgo && 
        new Date(log.created_date) <= sevenDaysAgo
      );

      const recentAvg = recentLogs.length > 0 
        ? recentLogs.reduce((sum, log) => sum + (log.confidence || 0), 0) / recentLogs.length 
        : 0;
      const previousAvg = previousLogs.length > 0 
        ? previousLogs.reduce((sum, log) => sum + (log.confidence || 0), 0) / previousLogs.length 
        : 0;

      const trend = previousAvg > 0 ? ((recentAvg - previousAvg) / previousAvg) * 100 : 0;

      return {
        totalUsage,
        avgConfidence,
        autoSendRate,
        successRate,
        trend
      };
    },
    enabled: !!sop.id,
    staleTime: 60000
  });

  if (!metrics || metrics.totalUsage === 0) {
    return (
      <Card className="border-dashed">
        <CardContent className="pt-6 text-center text-sm text-slate-500 dark:text-slate-400">
          Noch keine Live-Daten verfügbar
        </CardContent>
      </Card>
    );
  }

  const confidenceColor = metrics.avgConfidence >= 0.85 ? 'text-green-600 dark:text-green-400' : 
                         metrics.avgConfidence >= 0.7 ? 'text-amber-600 dark:text-amber-400' : 
                         'text-red-600 dark:text-red-400';

  return (
    <Card className="dark:bg-slate-800 dark:border-slate-700">
      <CardHeader className="pb-3">
        <CardTitle className="text-sm font-medium flex items-center gap-2 dark:text-slate-200">
          <Zap className="w-4 h-4 text-violet-500" />
          Performance Metrics
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Usage */}
        <div className="flex items-center justify-between">
          <span className="text-sm text-slate-600 dark:text-slate-400">Gesamtnutzung</span>
          <span className="font-semibold dark:text-slate-200">{metrics.totalUsage}x</span>
        </div>

        {/* Avg Confidence */}
        <div>
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm text-slate-600 dark:text-slate-400">Ø Konfidenz</span>
            <div className="flex items-center gap-2">
              <span className={cn("font-semibold", confidenceColor)}>
                {Math.round(metrics.avgConfidence * 100)}%
              </span>
              {metrics.trend !== 0 && (
                <Badge variant="outline" className={cn(
                  "text-xs flex items-center gap-1",
                  metrics.trend > 0 ? "text-green-600 dark:text-green-400" : "text-red-600 dark:text-red-400"
                )}>
                  {metrics.trend > 0 ? (
                    <TrendingUp className="w-3 h-3" />
                  ) : (
                    <TrendingDown className="w-3 h-3" />
                  )}
                  {Math.abs(Math.round(metrics.trend))}%
                </Badge>
              )}
            </div>
          </div>
          <Progress value={metrics.avgConfidence * 100} className="h-2" />
        </div>

        {/* Auto-Send Rate */}
        <div>
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm text-slate-600 dark:text-slate-400">Auto-Send Rate</span>
            <span className="font-semibold dark:text-slate-200">{Math.round(metrics.autoSendRate)}%</span>
          </div>
          <Progress value={metrics.autoSendRate} className="h-2" />
        </div>

        {/* Success Rate */}
        <div className="flex items-center justify-between pt-2 border-t dark:border-slate-700">
          <span className="text-sm text-slate-600 dark:text-slate-400">Erfolgsrate</span>
          <div className="flex items-center gap-1">
            {metrics.successRate >= 85 ? (
              <CheckCircle2 className="w-4 h-4 text-green-500" />
            ) : (
              <AlertCircle className="w-4 h-4 text-amber-500" />
            )}
            <span className="font-semibold dark:text-slate-200">{Math.round(metrics.successRate)}%</span>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}