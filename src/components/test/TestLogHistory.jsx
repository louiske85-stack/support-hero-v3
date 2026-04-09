import React, { useState } from 'react';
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
  Sparkles,
  Calendar,
  TestTube2
} from 'lucide-react';
import { format } from 'date-fns';
import { de } from 'date-fns/locale';
import { cn } from '@/lib/utils';

export default function TestLogHistory() {
  const [expandedLogs, setExpandedLogs] = useState(new Set());

  const { data: user } = useQuery({
    queryKey: ['user'],
    queryFn: () => base44.auth.me(),
  });

  const { data: settings = [] } = useQuery({
    queryKey: ['globalSettings', user?.email],
    queryFn: async () => {
      if (!user) return [];
      return base44.entities.GlobalSettings.filter({ created_by: user.email });
    },
    enabled: !!user,
  });

  const workspace_id = settings[0]?.workspace_id;

  const { data: logs = [] } = useQuery({
    queryKey: ['testLogs', workspace_id],
    queryFn: async () => {
      if (!workspace_id) return [];
      const allLogs = await base44.entities.AIDecisionLog.filter({ 
        workspace_id: workspace_id,
        mode: 'Test'
      });
      return allLogs.sort((a, b) => new Date(b.created_date) - new Date(a.created_date)).slice(0, 50);
    },
    enabled: !!workspace_id,
    refetchInterval: 5000, // Refresh every 5 seconds
  });

  const { data: sops = [] } = useQuery({
    queryKey: ['sops'],
    queryFn: () => base44.entities.SOP.list(),
  });

  const toggleExpand = (logId) => {
    setExpandedLogs(prev => {
      const newSet = new Set(prev);
      if (newSet.has(logId)) {
        newSet.delete(logId);
      } else {
        newSet.add(logId);
      }
      return newSet;
    });
  };

  const confidenceColor = (confidence) => {
    if (confidence >= 0.85) return 'text-green-600';
    if (confidence >= 0.7) return 'text-amber-600';
    return 'text-red-600';
  };

  if (logs.length === 0) {
    return (
      <div className="text-center py-8 text-slate-500">
        <TestTube2 className="w-12 h-12 mx-auto mb-3 opacity-30" />
        <p>Noch keine Tests durchgeführt</p>
      </div>
    );
  }

  return (
    <ScrollArea className="h-[500px] pr-4">
      <div className="space-y-3">
        {logs.map((log) => {
          const isExpanded = expandedLogs.has(log.id);
          const sop = log.sop_selected_id 
            ? sops.find(s => s.id === log.sop_selected_id)
            : null;
          
          return (
            <div key={log.id} className="border-2 border-slate-200 rounded-lg overflow-hidden">
              {/* Log Header */}
              <div 
                className="p-3 bg-slate-50 cursor-pointer hover:bg-slate-100 transition-colors"
                onClick={() => toggleExpand(log.id)}
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2 flex-1">
                    {isExpanded ? (
                      <ChevronDown className="w-4 h-4 text-slate-400" />
                    ) : (
                      <ChevronRight className="w-4 h-4 text-slate-400" />
                    )}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1">
                        <span className="font-medium text-sm text-slate-900 truncate">
                          {log.input_snapshot?.subject || 'Kein Betreff'}
                        </span>
                        <Badge variant="outline" className="text-xs shrink-0">
                          <Calendar className="w-3 h-3 mr-1" />
                          {format(new Date(log.created_date), 'dd.MM HH:mm', { locale: de })}
                        </Badge>
                      </div>
                      <div className="flex items-center gap-3 text-xs text-slate-600">
                        <span className={cn("font-bold", confidenceColor(log.confidence))}>
                          {Math.round((log.confidence || 0) * 100)}%
                        </span>
                        <span>{sop ? sop.title : 'Keine SOP'}</span>
                        <Badge className="text-xs">{log.action_selected || 'NoAction'}</Badge>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Log Details */}
              {isExpanded && (
                <div className="p-3 space-y-2 border-t border-slate-200 bg-white">
                  {/* Original Email */}
                  {log.input_snapshot?.body && (
                    <div className="p-2 bg-slate-50 rounded border border-slate-200">
                      <div className="text-xs font-semibold text-slate-700 mb-1">📨 Anfrage:</div>
                      <div className="text-xs text-slate-600 max-h-[80px] overflow-y-auto">
                        {log.input_snapshot.body}
                      </div>
                    </div>
                  )}

                  {/* SOP & Action & Decision */}
                  <div className="grid grid-cols-3 gap-2">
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
                      <Badge className="text-xs">{log.action_selected || 'NoAction'}</Badge>
                    </div>
                    <div className="bg-slate-50 p-2 rounded text-xs">
                      <div className="text-slate-500 mb-1">Entscheidung</div>
                      <Badge variant="outline" className="text-xs">{log.send_decision}</Badge>
                    </div>
                  </div>

                  {/* Classification */}
                  {log.classification_summary && (
                    <div className="p-2 bg-blue-50 rounded text-xs text-blue-900">
                      <strong>Klassifizierung:</strong> {log.classification_summary}
                    </div>
                  )}

                  {/* Draft Response */}
                  {log.response_body_text && (
                    <div>
                      <div className="text-xs font-semibold text-violet-700 mb-1 flex items-center gap-1">
                        <Sparkles className="w-3 h-3" />
                        KI-Antwort:
                      </div>
                      {log.response_subject && (
                        <div className="mb-1 p-2 bg-violet-50 rounded border border-violet-200">
                          <span className="text-xs text-violet-600 font-medium">Betreff:</span>
                          <p className="text-xs text-violet-900 mt-1">{log.response_subject}</p>
                        </div>
                      )}
                      <div className="bg-white border-2 border-violet-200 rounded p-2 max-h-[150px] overflow-y-auto">
                        <pre className="text-xs whitespace-pre-wrap font-sans text-slate-700">
{log.response_body_text}
                        </pre>
                      </div>
                    </div>
                  )}

                  {/* Safety Checks */}
                  {log.safety_checks && (
                    <div className="p-2 bg-slate-50 rounded">
                      <div className="text-xs font-semibold text-slate-700 mb-1">Safety Checks:</div>
                      <div className="grid grid-cols-2 gap-1">
                        {Object.entries(log.safety_checks).map(([key, value]) => (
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
              )}
            </div>
          );
        })}
      </div>
    </ScrollArea>
  );
}