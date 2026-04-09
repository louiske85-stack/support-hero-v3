import React, { useState } from 'react';
import { base44 } from '@/api/base44Client';
import { useQuery } from '@tanstack/react-query';
import { format } from 'date-fns';
import { de } from 'date-fns/locale';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Separator } from '@/components/ui/separator';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  History,
  Search,
  Filter,
  Eye,
  CheckCircle2,
  XCircle,
  Clock,
  AlertCircle,
  Bot,
  RefreshCw,
  Info
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { useLanguage } from '@/components/i18n/LanguageProvider';
import SearchInput from '@/components/ui/search-input';
import EmptyState from '@/components/ui/empty-state';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui/tooltip';

const getExecutionStatusConfig = (t) => ({
  NotExecuted: { label: t.logs.status?.notExecuted || t.decisionLog.status.notExecuted, color: 'bg-slate-100 text-slate-600', icon: Clock },
  Executed: { label: t.logs.status?.executed || t.decisionLog.status.executed, color: 'bg-green-100 text-green-600', icon: CheckCircle2 },
  Blocked: { label: t.logs.status?.blocked || t.decisionLog.status.blocked, color: 'bg-amber-100 text-amber-600', icon: XCircle },
  Failed: { label: t.logs.status?.failed || t.decisionLog.status.failed, color: 'bg-red-100 text-red-600', icon: AlertCircle },
});

const sendDecisionConfig = {
  Draft: { color: 'bg-slate-100 text-slate-700' },
  AutoSendAllowed: { color: 'bg-green-100 text-green-700' },
  AutoSendBlocked: { color: 'bg-red-100 text-red-700' },
  NeedsHuman: { color: 'bg-orange-100 text-orange-700' },
  NeedsSOP: { color: 'bg-purple-100 text-purple-700' },
};

export default function Logs() {
  const { t } = useLanguage();
  const executionStatusConfig = getExecutionStatusConfig(t);
  const [searchTerm, setSearchTerm] = useState('');
  const [modeFilter, setModeFilter] = useState('all');
  const [actionFilter, setActionFilter] = useState('all');
  const [dateRangeFilter, setDateRangeFilter] = useState('all');
  const [sopFilter, setSopFilter] = useState('all');
  const [selectedLog, setSelectedLog] = useState(null);

  const { data: user } = useQuery({
    queryKey: ['user'],
    queryFn: () => base44.auth.me(),
  });

  const { data: logs = [], isLoading, refetch } = useQuery({
    queryKey: ['decisionLogs', user?.email],
    queryFn: async () => {
      if (!user) return [];
      try {
        // Fetch logs created by this user
        const userLogs = await base44.entities.AIDecisionLog.filter({ created_by: user.email });
        return userLogs.sort((a, b) => new Date(b.created_date) - new Date(a.created_date));
      } catch (e) {
        console.error('Error fetching logs:', e);
        return [];
      }
    },
    enabled: !!user,
  });

  const { data: sops = [] } = useQuery({
    queryKey: ['sops', user?.email],
    queryFn: async () => {
      if (!user) return [];
      return base44.entities.SOP.filter({ created_by: user.email });
    },
    enabled: !!user,
  });

  // Get SOP title by ID
  const getSopTitle = (sopId) => {
    const sop = sops.find(s => s.id === sopId);
    return sop?.title || 'Unbekannt';
  };

  // Filter logs
  const filteredLogs = logs.filter(log => {
    const matchesSearch = 
      log.input_snapshot?.subject?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      log.input_snapshot?.from_email?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      log.classification_summary?.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesMode = modeFilter === 'all' || log.mode === modeFilter;
    const matchesAction = actionFilter === 'all' || log.action_selected === actionFilter;
    
    // Date range filter
    let matchesDateRange = true;
    if (dateRangeFilter !== 'all') {
      const logDate = new Date(log.created_date);
      const now = new Date();
      const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
      
      if (dateRangeFilter === 'last7days') {
        const sevenDaysAgo = new Date(today);
        sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
        matchesDateRange = logDate >= sevenDaysAgo;
      } else if (dateRangeFilter === 'last30days') {
        const thirtyDaysAgo = new Date(today);
        thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
        matchesDateRange = logDate >= thirtyDaysAgo;
      } else if (dateRangeFilter === 'thisMonth') {
        const firstDayOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
        matchesDateRange = logDate >= firstDayOfMonth;
      } else if (dateRangeFilter === 'lastMonth') {
        const firstDayOfLastMonth = new Date(now.getFullYear(), now.getMonth() - 1, 1);
        const firstDayOfThisMonth = new Date(now.getFullYear(), now.getMonth(), 1);
        matchesDateRange = logDate >= firstDayOfLastMonth && logDate < firstDayOfThisMonth;
      }
    }
    
    // SOP filter
    const matchesSOP = sopFilter === 'all' || 
      (sopFilter === 'withSOP' && log.sop_selected_id) ||
      (sopFilter === 'withoutSOP' && !log.sop_selected_id);
    
    return matchesSearch && matchesMode && matchesAction && matchesDateRange && matchesSOP;
  });

  // Get unique actions for filter
  const uniqueActions = [...new Set(logs.map(l => l.action_selected))].filter(Boolean);

  return (
    <div className="space-y-6">
      {/* Header & Filters */}
      <Card>
        <CardContent className="p-4">
          <div className="flex flex-wrap items-center gap-4">
            <div className="flex-1 min-w-[200px]">
              <SearchInput
                placeholder={t.logs.search}
                value={searchTerm}
                onChange={setSearchTerm}
                debounceMs={300}
              />
            </div>

            <div className="flex items-center gap-2 flex-wrap">
              <Filter className="w-4 h-4 text-slate-500" />
              <Select value={modeFilter} onValueChange={setModeFilter}>
                <SelectTrigger className="w-32">
                  <SelectValue>
                    {modeFilter === 'all' ? t.logs.allModes : modeFilter}
                  </SelectValue>
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">{t.logs.allModes}</SelectItem>
                  <SelectItem value="Live">{t.logs.live}</SelectItem>
                  <SelectItem value="Test">{t.logs.test}</SelectItem>
                </SelectContent>
              </Select>

              <Select value={dateRangeFilter} onValueChange={setDateRangeFilter}>
                <SelectTrigger className="w-40">
                  <SelectValue placeholder="Zeitraum" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Alle Zeiträume</SelectItem>
                  <SelectItem value="last7days">Letzte 7 Tage</SelectItem>
                  <SelectItem value="last30days">Letzte 30 Tage</SelectItem>
                  <SelectItem value="thisMonth">Dieser Monat</SelectItem>
                  <SelectItem value="lastMonth">Letzter Monat</SelectItem>
                </SelectContent>
              </Select>

              <Select value={actionFilter} onValueChange={setActionFilter}>
                <SelectTrigger className="w-40">
                  <SelectValue>
                    {actionFilter === 'all' ? t.logs.allActions : actionFilter}
                  </SelectValue>
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">{t.logs.allActions}</SelectItem>
                  {uniqueActions.map(action => (
                    <SelectItem key={action} value={action}>{action}</SelectItem>
                  ))}
                </SelectContent>
              </Select>

              <Select value={sopFilter} onValueChange={setSopFilter}>
                <SelectTrigger className="w-40">
                  <SelectValue placeholder="SOP-Filter" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Alle SOPs</SelectItem>
                  <SelectItem value="withSOP">Mit SOP</SelectItem>
                  <SelectItem value="withoutSOP">Ohne SOP</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <Button variant="outline" onClick={() => refetch()}>
              <RefreshCw className="w-4 h-4 mr-2" />
              {t.logs.refresh}
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Stats */}
      <div className="grid grid-cols-4 gap-4">
        <Card className="border-l-4 border-l-slate-500">
          <CardContent className="p-6">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-slate-600 font-medium mb-1">{t.logs.total}</p>
                <p className="text-xs text-slate-500 mb-2">Alle Entscheidungen</p>
                <p className="text-4xl font-bold text-slate-900">{logs.length}</p>
              </div>
              <div className="bg-slate-100 p-3 rounded-lg">
                <History className="w-6 h-6 text-slate-600" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="border-l-4 border-l-green-500">
          <CardContent className="p-6">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-slate-600 font-medium mb-1">{t.logs.live}</p>
                <p className="text-xs text-slate-500 mb-2">Produktiv-Modus</p>
                <p className="text-4xl font-bold text-green-600">
                  {logs.filter(l => l.mode === 'Live').length}
                </p>
              </div>
              <div className="bg-green-100 p-3 rounded-lg">
                <CheckCircle2 className="w-6 h-6 text-green-600" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="border-l-4 border-l-amber-500">
          <CardContent className="p-6">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-slate-600 font-medium mb-1">{t.logs.test}</p>
                <p className="text-xs text-slate-500 mb-2">Test-Durchläufe</p>
                <p className="text-4xl font-bold text-amber-600">
                  {logs.filter(l => l.mode === 'Test').length}
                </p>
              </div>
              <div className="bg-amber-100 p-3 rounded-lg">
                <AlertCircle className="w-6 h-6 text-amber-600" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="border-l-4 border-l-blue-500">
          <CardContent className="p-6">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-slate-600 font-medium mb-1">{t.logs.avgConfidence}</p>
                <p className="text-xs text-slate-500 mb-2">KI-Sicherheit</p>
                <p className="text-4xl font-bold text-blue-600">
                  {logs.length > 0 
                    ? Math.round(logs.reduce((sum, l) => sum + (l.confidence || 0), 0) / logs.length * 100) 
                    : 0}%
                </p>
              </div>
              <div className="bg-blue-100 p-3 rounded-lg">
                <Bot className="w-6 h-6 text-blue-600" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Logs Table */}
      <Card>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>{t.logs.timestamp}</TableHead>
                <TableHead>{t.logs.modus}</TableHead>
                <TableHead>{t.logs.subject}</TableHead>
                <TableHead>{t.logs.sop}</TableHead>
                <TableHead>{t.logs.action}</TableHead>
                <TableHead>{t.logs.confidence}</TableHead>
                <TableHead>{t.logs.send}</TableHead>
                <TableHead>{t.logs.status}</TableHead>
                <TableHead></TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {isLoading ? (
                Array(5).fill(0).map((_, i) => (
                  <TableRow key={i} className="animate-pulse">
                    <TableCell><div className="h-4 bg-slate-100 rounded w-24" /></TableCell>
                    <TableCell><div className="h-4 bg-slate-100 rounded w-12" /></TableCell>
                    <TableCell><div className="h-4 bg-slate-100 rounded w-48" /></TableCell>
                    <TableCell><div className="h-4 bg-slate-100 rounded w-32" /></TableCell>
                    <TableCell><div className="h-4 bg-slate-100 rounded w-24" /></TableCell>
                    <TableCell><div className="h-4 bg-slate-100 rounded w-16" /></TableCell>
                    <TableCell><div className="h-4 bg-slate-100 rounded w-20" /></TableCell>
                    <TableCell><div className="h-4 bg-slate-100 rounded w-20" /></TableCell>
                    <TableCell><div className="h-4 bg-slate-100 rounded w-8" /></TableCell>
                  </TableRow>
                ))
              ) : filteredLogs.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={9} className="p-0">
                    <EmptyState
                      icon={searchTerm ? Search : Bot}
                      title={searchTerm ? t.logs.noResults : t.logs.noLogs}
                      description={searchTerm ? t.logs.tryAdjustingSearch : t.logs.noLogsDesc}
                    />
                  </TableCell>
                </TableRow>
              ) : (
                filteredLogs.map((log) => {
                  const statusConfig = executionStatusConfig[log.execution_status] || executionStatusConfig.NotExecuted;
                  const StatusIcon = statusConfig.icon;

                  return (
                    <TableRow
                      key={log.id}
                      className="cursor-pointer hover:bg-slate-50"
                      onClick={() => setSelectedLog(log)}
                    >
                      <TableCell className="text-sm">
                        {format(new Date(log.created_date), "dd.MM.yy HH:mm", { locale: de })}
                      </TableCell>
                      <TableCell>
                        <Badge variant={log.mode === 'Live' ? 'default' : 'outline'} className="text-xs">
                          {log.mode}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <div className="max-w-[200px]">
                          <p className="font-medium truncate text-sm">{log.input_snapshot?.subject}</p>
                          <p className="text-xs text-slate-500 truncate">{log.input_snapshot?.from_email}</p>
                        </div>
                      </TableCell>
                      <TableCell>
                        <span className="text-sm">
                          {log.sop_selected_id ? getSopTitle(log.sop_selected_id) : '-'}
                        </span>
                      </TableCell>
                      <TableCell>
                        <Badge variant="outline" className="text-xs">{log.action_selected}</Badge>
                      </TableCell>
                      <TableCell>
                        <span className={cn(
                          "font-medium text-sm",
                          log.confidence >= 0.85 ? "text-green-600" :
                          log.confidence >= 0.7 ? "text-amber-600" : "text-red-600"
                        )}>
                          {Math.round((log.confidence || 0) * 100)}%
                        </span>
                      </TableCell>
                      <TableCell>
                        <Badge className={cn("text-xs", sendDecisionConfig[log.send_decision]?.color)}>
                          {log.send_decision}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <Badge className={cn("text-xs", statusConfig.color)}>
                          <StatusIcon className="w-3 h-3 mr-1" />
                          {statusConfig.label}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <Button variant="ghost" size="icon" className="h-8 w-8">
                          <Eye className="w-4 h-4" />
                        </Button>
                      </TableCell>
                    </TableRow>
                  );
                })
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {/* Log Detail Dialog */}
      <Dialog open={!!selectedLog} onOpenChange={() => setSelectedLog(null)}>
        <DialogContent className="max-w-4xl max-h-[80vh]">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <History className="w-5 h-5" />
              {t.logs.logDetails}
            </DialogTitle>
          </DialogHeader>
          {selectedLog && (
            <ScrollArea className="h-[60vh]">
              <div className="space-y-6 pr-4">
                {/* Overview */}
                <div className="grid grid-cols-4 gap-4">
                  <div className="bg-slate-50 rounded-lg p-3">
                    <span className="text-xs text-slate-500 block">{t.logs.modus}</span>
                    <Badge variant={selectedLog.mode === 'Live' ? 'default' : 'outline'}>
                      {selectedLog.mode}
                    </Badge>
                  </div>
                  <div className="bg-slate-50 rounded-lg p-3">
                    <span className="text-xs text-slate-500 block">{t.logs.action}</span>
                    <span className="font-medium">{selectedLog.action_selected}</span>
                  </div>
                  <div className="bg-slate-50 rounded-lg p-3">
                    <span className="text-xs text-slate-500 block">{t.logs.confidence}</span>
                    <span className={cn(
                      "font-bold",
                      selectedLog.confidence >= 0.85 ? "text-green-600" :
                      selectedLog.confidence >= 0.7 ? "text-amber-600" : "text-red-600"
                    )}>
                      {Math.round((selectedLog.confidence || 0) * 100)}%
                    </span>
                  </div>
                  <div className="bg-slate-50 rounded-lg p-3">
                    <span className="text-xs text-slate-500 block">{t.logs.processingTime}</span>
                    <span className="font-medium">{selectedLog.processing_time_ms || '-'}ms</span>
                  </div>
                </div>

                <Separator />

                {/* Input Snapshot */}
                <div>
                  <h3 className="font-medium mb-3">{t.logs.inputSnapshot}</h3>
                  <div className="bg-slate-50 rounded-lg p-4">
                    <div className="grid grid-cols-2 gap-4 mb-4">
                      <div>
                        <span className="text-xs text-slate-500">{t.logs.from}</span>
                        <p className="font-medium">{selectedLog.input_snapshot?.from_email}</p>
                      </div>
                      <div>
                        <span className="text-xs text-slate-500">{t.testPreview.subject}</span>
                        <p className="font-medium">{selectedLog.input_snapshot?.subject}</p>
                      </div>
                    </div>
                    <div>
                      <span className="text-xs text-slate-500">{t.logs.content}</span>
                      <p className="text-sm mt-1 whitespace-pre-wrap">{selectedLog.input_snapshot?.body}</p>
                    </div>
                  </div>
                </div>

                {/* SOP Selection */}
                <div>
                  <h3 className="font-medium mb-3">{t.logs.sopSelection}</h3>
                  <div className="bg-slate-50 rounded-lg p-4">
                    {selectedLog.sop_selected_id ? (
                      <>
                        <p className="font-medium">{getSopTitle(selectedLog.sop_selected_id)}</p>
                        <p className="text-sm text-slate-600 mt-1">{selectedLog.sop_selection_reason}</p>
                        <Badge variant="outline" className="mt-2">{t.aiDecision.version} {selectedLog.sop_selected_version}</Badge>
                      </>
                    ) : (
                      <p className="text-amber-600">{t.logs.noSOPAssigned}</p>
                    )}
                  </div>
                </div>

                {/* Classification */}
                {selectedLog.classification_labels?.length > 0 && (
                  <div>
                    <h3 className="font-medium mb-3">{t.logs.classification}</h3>
                    <div className="bg-slate-50 rounded-lg p-4">
                      <div className="flex flex-wrap gap-1 mb-2">
                        {selectedLog.classification_labels.map((label, idx) => (
                          <Badge key={idx} variant="secondary">{label}</Badge>
                        ))}
                      </div>
                      <p className="text-sm text-slate-600">{selectedLog.classification_summary}</p>
                    </div>
                  </div>
                )}

                {/* Extracted Fields */}
                {selectedLog.extracted_fields && Object.keys(selectedLog.extracted_fields).length > 0 && (
                  <div>
                    <h3 className="font-medium mb-3">{t.logs.extractedFields}</h3>
                    <div className="bg-slate-50 rounded-lg p-4">
                      <pre className="text-sm overflow-auto">
                        {JSON.stringify(selectedLog.extracted_fields, null, 2)}
                      </pre>
                    </div>
                  </div>
                )}

                {/* Safety Checks */}
                <div>
                  <h3 className="font-medium mb-3">{t.logs.safetyChecks}</h3>
                  <div className="bg-slate-50 rounded-lg p-4">
                    <div className="grid grid-cols-2 gap-2">
                      {selectedLog.safety_checks && Object.entries(selectedLog.safety_checks).map(([key, value]) => (
                        <div key={key} className="flex items-center justify-between py-1 px-2 bg-white rounded border">
                          <span className="text-sm">{key.replace(/_/g, ' ')}</span>
                          {value ? (
                            <CheckCircle2 className="w-4 h-4 text-green-500" />
                          ) : (
                            <XCircle className="w-4 h-4 text-red-500" />
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Draft Response */}
                {selectedLog.response_body_text && (
                  <div>
                    <h3 className="font-medium mb-3">{t.logs.generatedResponse}</h3>
                    <div className="bg-slate-50 rounded-lg p-4">
                      <div className="mb-2">
                        <span className="text-xs text-slate-500">{t.testPreview.subject}:</span>
                        <p className="font-medium">{selectedLog.response_subject}</p>
                      </div>
                      <div>
                        <span className="text-xs text-slate-500">{t.logs.content}:</span>
                        <p className="text-sm mt-1 whitespace-pre-wrap">{selectedLog.response_body_text}</p>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </ScrollArea>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}