import React, { useState, useEffect } from 'react';
import { base44 } from '@/api/base44Client';
import { useQuery } from '@tanstack/react-query';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { ScrollArea } from '@/components/ui/scroll-area';
import { 
  AlertCircle, 
  CheckCircle2, 
  ChevronDown, 
  ChevronRight,
  FileText,
  Sparkles,
  Calendar,
  Mail,
  TestTube2
} from 'lucide-react';
import { format } from 'date-fns';
import { de } from 'date-fns/locale';
import { cn } from '@/lib/utils';

export default function BatchTestHistory() {
  const [expandedTests, setExpandedTests] = useState(new Set());

  const { data: user } = useQuery({
    queryKey: ['user'],
    queryFn: () => base44.auth.me(),
  });

  const { data: logs = [] } = useQuery({
    queryKey: ['testLogs', user?.email],
    queryFn: async () => {
      if (!user) return [];
      const allLogs = await base44.entities.AIDecisionLog.filter({ 
        created_by: user.email,
        mode: 'Test'
      });
      return allLogs.sort((a, b) => new Date(b.created_date) - new Date(a.created_date));
    },
    enabled: !!user,
  });

  const { data: sops = [] } = useQuery({
    queryKey: ['sops'],
    queryFn: () => base44.entities.SOP.list(),
  });

  // Group logs by time (assuming batch tests happen within 1 minute)
  const batchTests = React.useMemo(() => {
    const grouped = [];
    let currentBatch = null;
    
    logs.forEach(log => {
      const logTime = new Date(log.created_date).getTime();
      
      if (!currentBatch || logTime - currentBatch.timestamp > 60000) {
        // New batch
        currentBatch = {
          id: log.id,
          timestamp: logTime,
          date: log.created_date,
          results: []
        };
        grouped.push(currentBatch);
      }
      
      currentBatch.results.push(log);
    });
    
    // Filter out single tests (keep only batches with 2+ results)
    return grouped.filter(batch => batch.results.length >= 2);
  }, [logs]);

  const toggleExpand = (batchId) => {
    setExpandedTests(prev => {
      const newSet = new Set(prev);
      if (newSet.has(batchId)) {
        newSet.delete(batchId);
      } else {
        newSet.add(batchId);
      }
      return newSet;
    });
  };

  const confidenceColor = (confidence) => {
    if (confidence >= 0.85) return 'text-green-600';
    if (confidence >= 0.7) return 'text-amber-600';
    return 'text-red-600';
  };

  if (batchTests.length === 0) {
    return (
      <div className="text-center py-8 text-slate-500">
        <TestTube2 className="w-12 h-12 mx-auto mb-3 opacity-30" />
        <p>Noch keine Batch-Tests durchgeführt</p>
      </div>
    );
  }

  return (
    <ScrollArea className="h-[600px] pr-4">
      <div className="space-y-4">
        {batchTests.map((batch) => {
          const isExpanded = expandedTests.has(batch.id);
          const totalTests = batch.results.length;
          const avgConfidence = batch.results.reduce((sum, r) => sum + (r.confidence || 0), 0) / totalTests;
          const withSOP = batch.results.filter(r => r.sop_selected_id).length;
          const coverage = (withSOP / totalTests) * 100;
          
          return (
            <div key={batch.id} className="border-2 border-slate-200 rounded-lg overflow-hidden">
              {/* Batch Header */}
              <div 
                className="p-4 bg-slate-50 cursor-pointer hover:bg-slate-100 transition-colors"
                onClick={() => toggleExpand(batch.id)}
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    {isExpanded ? (
                      <ChevronDown className="w-5 h-5 text-slate-400" />
                    ) : (
                      <ChevronRight className="w-5 h-5 text-slate-400" />
                    )}
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-semibold text-slate-900">
                          Batch-Test ({totalTests} Emails)
                        </span>
                        <Badge variant="outline" className="text-xs">
                          <Calendar className="w-3 h-3 mr-1" />
                          {format(new Date(batch.date), 'dd.MM.yyyy HH:mm', { locale: de })}
                        </Badge>
                      </div>
                      <div className="flex items-center gap-4 mt-1 text-sm text-slate-600">
                        <span>Ø Konfidenz: <strong className={confidenceColor(avgConfidence)}>{Math.round(avgConfidence * 100)}%</strong></span>
                        <span>SOP-Abdeckung: <strong className={coverage >= 80 ? 'text-green-600' : 'text-amber-600'}>{Math.round(coverage)}%</strong></span>
                      </div>
                    </div>
                  </div>
                  <Button variant="ghost" size="sm" onClick={(e) => { e.stopPropagation(); toggleExpand(batch.id); }}>
                    {isExpanded ? 'Einklappen' : 'Anzeigen'}
                  </Button>
                </div>
              </div>

              {/* Batch Details */}
              {isExpanded && (
                <div className="p-4 space-y-3 border-t border-slate-200">
                  {batch.results.map((result, idx) => {
                    const sop = result.sop_selected_id 
                      ? sops.find(s => s.id === result.sop_selected_id)
                      : null;
                    
                    return (
                      <div key={result.id} className="border border-slate-200 rounded-lg p-3 bg-white">
                        {/* Result Header */}
                        <div className="flex items-start justify-between mb-2">
                          <div className="flex-1">
                            <div className="flex items-center gap-2 mb-1">
                              <span className="font-semibold text-slate-900">#{idx + 1}</span>
                              <span className="text-sm text-slate-600">{result.input_snapshot?.subject || 'Kein Betreff'}</span>
                            </div>
                          </div>
                          <div className="flex flex-col items-end gap-1">
                            <div className={cn("text-lg font-bold", confidenceColor(result.confidence))}>
                              {Math.round((result.confidence || 0) * 100)}%
                            </div>
                            <Badge variant="outline" className="text-xs">{result.send_decision}</Badge>
                          </div>
                        </div>

                        {/* Original Email */}
                        {result.input_snapshot?.body && (
                          <div className="mb-2 p-2 bg-slate-50 rounded border border-slate-200">
                            <div className="text-xs font-semibold text-slate-700 mb-1">📨 Anfrage:</div>
                            <div className="text-xs text-slate-600 max-h-[80px] overflow-y-auto">
                              {result.input_snapshot.body}
                            </div>
                          </div>
                        )}

                        {/* SOP & Action */}
                        <div className="grid grid-cols-2 gap-2 mb-2">
                          <div className="bg-slate-50 p-2 rounded text-xs">
                            <div className="text-slate-500 mb-1">SOP</div>
                            {sop ? (
                              <div className="font-medium">{sop.title}</div>
                            ) : (
                              <div className="text-amber-600 flex items-center gap-1">
                                <AlertCircle className="w-3 h-3" />
                                Keine SOP
                              </div>
                            )}
                          </div>
                          <div className="bg-slate-50 p-2 rounded text-xs">
                            <div className="text-slate-500 mb-1">Aktion</div>
                            <Badge className="text-xs">{result.action_selected || 'NoAction'}</Badge>
                          </div>
                        </div>

                        {/* Classification */}
                        {result.classification_summary && (
                          <div className="mb-2 p-2 bg-blue-50 rounded text-xs text-blue-900">
                            <strong>Klassifizierung:</strong> {result.classification_summary}
                          </div>
                        )}

                        {/* Draft Response */}
                        {result.response_body_text && (
                          <div className="mt-2">
                            <div className="text-xs font-semibold text-violet-700 mb-1 flex items-center gap-1">
                              <Sparkles className="w-3 h-3" />
                              KI-Antwort:
                            </div>
                            {result.response_subject && (
                              <div className="mb-1 p-2 bg-violet-50 rounded border border-violet-200">
                                <span className="text-xs text-violet-600 font-medium">Betreff:</span>
                                <p className="text-xs text-violet-900 mt-1">{result.response_subject}</p>
                              </div>
                            )}
                            <div className="bg-white border-2 border-violet-200 rounded p-2 max-h-[200px] overflow-y-auto">
                              <pre className="text-xs whitespace-pre-wrap font-sans text-slate-700">
{result.response_body_text}
                              </pre>
                            </div>
                          </div>
                        )}

                        {/* Safety Checks */}
                        {result.safety_checks && (
                          <div className="mt-2 p-2 bg-slate-50 rounded">
                            <div className="text-xs font-semibold text-slate-700 mb-1">Safety Checks:</div>
                            <div className="grid grid-cols-2 gap-1">
                              {Object.entries(result.safety_checks).map(([key, value]) => (
                                <div key={key} className="flex items-center gap-1 text-xs">
                                  {value ? (
                                    <CheckCircle2 className="w-3 h-3 text-green-500" />
                                  ) : (
                                    <AlertCircle className="w-3 h-3 text-red-500" />
                                  )}
                                  <span className="text-slate-600 truncate">{key.replace(/_/g, ' ')}</span>
                                </div>
                              ))}
                            </div>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </ScrollArea>
  );
}