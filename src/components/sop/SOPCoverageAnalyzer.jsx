import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { AlertCircle, CheckCircle2, TrendingUp } from 'lucide-react';
import { cn } from '@/lib/utils';

export default function SOPCoverageAnalyzer() {
  const { data: analysisData } = useQuery({
    queryKey: ['sop-coverage-analysis'],
    queryFn: async () => {
      // Get all Live decision logs
      const logs = await base44.entities.AIDecisionLog.filter({
        mode: 'Live'
      }, '-created_date', 500);

      if (logs.length === 0) {
        return {
          totalEmails: 0,
          coveredEmails: 0,
          coverage: 0,
          uncoveredTypes: []
        };
      }

      const totalEmails = logs.length;
      const coveredEmails = logs.filter(log => log.sop_selected_id).length;
      const coverage = (coveredEmails / totalEmails) * 100;

      // Group uncovered emails by classification
      const uncovered = logs.filter(log => !log.sop_selected_id);
      const typeMap = {};

      uncovered.forEach(log => {
        const type = log.classification_summary || 'Unbekannt';
        if (!typeMap[type]) {
          typeMap[type] = {
            type,
            count: 0,
            examples: []
          };
        }
        typeMap[type].count++;
        if (typeMap[type].examples.length < 3) {
          typeMap[type].examples.push({
            subject: log.input_snapshot?.subject,
            date: log.created_date
          });
        }
      });

      const uncoveredTypes = Object.values(typeMap)
        .sort((a, b) => b.count - a.count)
        .slice(0, 10);

      return {
        totalEmails,
        coveredEmails,
        coverage,
        uncoveredTypes
      };
    },
    staleTime: 60000
  });

  if (!analysisData || analysisData.totalEmails === 0) {
    return (
      <Card className="border-dashed dark:bg-slate-800 dark:border-slate-700">
        <CardContent className="pt-6 text-center text-sm text-slate-500 dark:text-slate-400">
          Noch keine Live-Daten für Analyse verfügbar
        </CardContent>
      </Card>
    );
  }

  const coverageColor = analysisData.coverage >= 80 ? 'text-green-600 dark:text-green-400' :
                       analysisData.coverage >= 60 ? 'text-amber-600 dark:text-amber-400' :
                       'text-red-600 dark:text-red-400';

  return (
    <div className="space-y-6">
      {/* Coverage Overview */}
      <Card className="dark:bg-slate-800 dark:border-slate-700">
        <CardHeader className="pb-3">
          <CardTitle className="text-base flex items-center gap-2 dark:text-slate-200">
            <TrendingUp className="w-5 h-5 text-violet-500" />
            SOP Coverage Analyse
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between">
            <span className="text-sm text-slate-600 dark:text-slate-400">Gesamtabdeckung</span>
            <span className={cn("text-2xl font-bold", coverageColor)}>
              {Math.round(analysisData.coverage)}%
            </span>
          </div>
          <Progress value={analysisData.coverage} className="h-3" />
          <div className="flex items-center justify-between text-sm">
            <span className="text-slate-600 dark:text-slate-400">
              {analysisData.coveredEmails} von {analysisData.totalEmails} Emails abgedeckt
            </span>
            {analysisData.coverage >= 80 ? (
              <CheckCircle2 className="w-5 h-5 text-green-500" />
            ) : (
              <AlertCircle className="w-5 h-5 text-amber-500" />
            )}
          </div>
        </CardContent>
      </Card>

      {/* Uncovered Types */}
      {analysisData.uncoveredTypes.length > 0 && (
        <Card className="border-amber-200 bg-amber-50 dark:bg-amber-950 dark:border-amber-800">
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium flex items-center gap-2 text-amber-900 dark:text-amber-200">
              <AlertCircle className="w-4 h-4" />
              Nicht abgedeckte Email-Typen ({analysisData.uncoveredTypes.length})
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {analysisData.uncoveredTypes.map((type, idx) => (
              <div key={idx} className="p-3 bg-white dark:bg-slate-800 rounded-lg border border-amber-200 dark:border-amber-800">
                <div className="flex items-center justify-between mb-2">
                  <span className="font-medium text-sm text-slate-900 dark:text-slate-100">
                    {type.type}
                  </span>
                  <Badge variant="outline">{type.count}x</Badge>
                </div>
                {type.examples.length > 0 && (
                  <div className="text-xs text-slate-600 dark:text-slate-400 space-y-1 mt-2">
                    <div className="font-medium">Beispiele:</div>
                    {type.examples.map((ex, i) => (
                      <div key={i} className="pl-2 border-l-2 border-amber-300 dark:border-amber-700">
                        "{ex.subject}"
                      </div>
                    ))}
                  </div>
                )}
              </div>
            ))}
            <div className="text-xs text-amber-800 dark:text-amber-300 mt-3 p-3 bg-amber-100 dark:bg-amber-900 rounded">
              💡 <strong>Empfehlung:</strong> Erstelle neue SOPs für diese häufigen Email-Typen um die Abdeckung zu erhöhen.
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}