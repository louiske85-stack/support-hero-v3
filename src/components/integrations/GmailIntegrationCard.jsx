import React, { useState } from 'react';
import { base44 } from '@/api/base44Client';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { ScrollArea } from '@/components/ui/scroll-area';
import { format, formatDistanceToNow } from 'date-fns';
import { de } from 'date-fns/locale';
import { toast } from 'sonner';
import {
  Mail,
  RefreshCw,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  Clock,
  Link2,
  Link2Off,
  Eye,
  RotateCw,
  Inbox,
  Play,
  Loader2
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { useQuery } from '@tanstack/react-query';

const statusConfig = {
  Connected: { color: 'bg-green-100 text-green-700', icon: CheckCircle2 },
  Connecting: { color: 'bg-blue-100 text-blue-700', icon: Loader2, spin: true },
  Disconnected: { color: 'bg-slate-100 text-slate-600', icon: Link2Off },
  Error: { color: 'bg-red-100 text-red-700', icon: XCircle },
  Pending: { color: 'bg-amber-100 text-amber-700', icon: Clock },
};

export default function GmailIntegrationCard({
  integrationAccount,
  syncState,
  onConnect,
  onDisconnect,
  onRefreshWatch,
  onTestSync,
  loading
}) {
  const [showDetails, setShowDetails] = useState(false);
  const [actionLoading, setActionLoading] = useState(false);

  // Fetch recent integration logs for this account
  const { data: recentLogs = [] } = useQuery({
    queryKey: ['integrationEventLogs', integrationAccount?.id],
    queryFn: async () => {
      if (!integrationAccount?.id) return [];
      const logs = await base44.entities.IntegrationEventLog.filter({
        integration_account_id: integrationAccount.id
      }, '-created_date', 5);
      return logs;
    },
    enabled: !!integrationAccount?.id
  });
  
  const status = integrationAccount?.status || 'Disconnected';
  const statusCfg = statusConfig[status] || statusConfig.Disconnected;
  const StatusIcon = statusCfg.icon;

  const isWatchExpiring = syncState?.watch_expiration && 
    new Date(syncState.watch_expiration) < new Date(Date.now() + 24 * 60 * 60 * 1000);

  // Handler: Run test call
  const handleTestCall = async () => {
    if (!integrationAccount?.id) return;
    
    setActionLoading(true);
    try {
      const result = await base44.functions.gmail_test_call({ 
        integration_account_id: integrationAccount.id 
      });
      
      if (result.success) {
        toast.success(`Test erfolgreich! ${result.recent_messages_count} Nachrichten gefunden.`);
      } else {
        toast.error(result.error_message || 'Test fehlgeschlagen');
      }
    } catch (error) {
      toast.error(`Test fehlgeschlagen: ${error.message}`);
    } finally {
      setActionLoading(false);
    }
  };

  // Handler: Start/Refresh Watch
  const handleSetWatch = async () => {
    if (!integrationAccount?.id) return;
    
    setActionLoading(true);
    try {
      const result = await base44.functions.gmail_set_watch({ 
        integration_account_id: integrationAccount.id,
        label_ids: ['INBOX']
      });
      
      if (result.success) {
        toast.success('Watch erfolgreich eingerichtet!');
        onRefreshWatch?.(); // Refresh sync state
      } else if (result.error_code === 'PUBSUB_NOT_CONFIGURED') {
        toast.error(result.error_message, { duration: 6000 });
      } else {
        toast.error(result.error_message || 'Watch fehlgeschlagen');
      }
    } catch (error) {
      toast.error(`Watch fehlgeschlagen: ${error.message}`);
    } finally {
      setActionLoading(false);
    }
  };

  return (
    <Card className="overflow-hidden">
      <CardHeader className="bg-gradient-to-r from-red-500 to-red-600 text-white">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 bg-white rounded-xl flex items-center justify-center">
              <Mail className="w-7 h-7 text-red-500" />
            </div>
            <div>
              <CardTitle className="text-lg text-white">Gmail</CardTitle>
              <p className="text-sm text-red-100">E-Mail Integration</p>
            </div>
          </div>
          <Badge className={cn("text-xs", statusCfg.color)}>
            <StatusIcon className={cn("w-3 h-3 mr-1", statusCfg.spin && "animate-spin")} />
            {status}
          </Badge>
        </div>
      </CardHeader>
      
      <CardContent className="p-6">
        {status === 'Connected' ? (
          <div className="space-y-4">
            {/* Connected Account */}
            <div className="bg-slate-50 rounded-lg p-4">
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm text-slate-500">Verbundenes Konto</span>
                <Badge variant="outline" className="text-xs">OAuth 2.0</Badge>
              </div>
              <p className="font-medium">{integrationAccount?.provider_user_email}</p>
            </div>

            {/* Sync State */}
            {syncState && (
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-slate-500">Letzte Synchronisierung</span>
                  <span className="text-sm font-medium">
                    {syncState.last_sync_at 
                      ? formatDistanceToNow(new Date(syncState.last_sync_at), { addSuffix: true, locale: de })
                      : 'Nie'}
                  </span>
                </div>

                <div className="flex items-center justify-between">
                  <span className="text-sm text-slate-500">Nachrichten synchronisiert</span>
                  <span className="text-sm font-medium">{syncState.messages_synced_count || 0}</span>
                </div>

                {/* Watch Status */}
                <div className="flex items-center justify-between">
                  <span className="text-sm text-slate-500">Watch Status</span>
                  {syncState.watch_expiration ? (
                    <div className="flex items-center gap-2">
                      {isWatchExpiring ? (
                        <Badge className="bg-amber-100 text-amber-700 text-xs">
                          <AlertTriangle className="w-3 h-3 mr-1" />
                          Läuft ab
                        </Badge>
                      ) : (
                        <Badge className="bg-green-100 text-green-700 text-xs">
                          <CheckCircle2 className="w-3 h-3 mr-1" />
                          Aktiv
                        </Badge>
                      )}
                      <span className="text-xs text-slate-500">
                        bis {format(new Date(syncState.watch_expiration), 'dd.MM.yy HH:mm')}
                      </span>
                    </div>
                  ) : (
                    <Badge className="bg-slate-100 text-slate-600 text-xs">Nicht aktiv</Badge>
                  )}
                </div>

                {/* Error State */}
                {syncState.error_state && (
                  <div className="bg-red-50 border border-red-200 rounded-lg p-3">
                    <div className="flex items-center gap-2 text-red-700 text-sm">
                      <AlertTriangle className="w-4 h-4" />
                      <span className="font-medium">{syncState.error_state.error_type}</span>
                    </div>
                    <p className="text-xs text-red-600 mt-1">{syncState.error_state.error_message}</p>
                  </div>
                )}
              </div>
            )}

            <Separator />

            {/* Scopes */}
            {showDetails && integrationAccount?.scopes_granted && (
              <div className="bg-slate-50 rounded-lg p-3">
                <span className="text-xs text-slate-500 block mb-2">Erteilte Berechtigungen</span>
                <div className="flex flex-wrap gap-1">
                  {integrationAccount.scopes_granted.map((scope, idx) => (
                    <Badge key={idx} variant="outline" className="text-xs">
                      {scope.replace('https://www.googleapis.com/auth/', '')}
                    </Badge>
                  ))}
                </div>
              </div>
            )}

            {/* Actions */}
            <div className="flex flex-wrap gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={handleTestCall}
                disabled={actionLoading || loading}
              >
                <Play className={cn("w-4 h-4 mr-1", actionLoading && "animate-spin")} />
                Test Call
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={handleSetWatch}
                disabled={actionLoading || loading}
              >
                <RotateCw className={cn("w-4 h-4 mr-1", actionLoading && "animate-spin")} />
                {syncState?.watch_expiration ? 'Watch erneuern' : 'Watch starten'}
              </Button>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setShowDetails(!showDetails)}
              >
                <Eye className="w-4 h-4 mr-1" />
                {showDetails ? 'Weniger' : 'Details'}
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={onDisconnect}
                className="text-red-600 hover:bg-red-50"
                disabled={actionLoading || loading}
              >
                <Link2Off className="w-4 h-4 mr-1" />
                Trennen
              </Button>
            </div>

            {/* Recent Error Logs */}
            {recentLogs.filter(l => l.status === 'error').length > 0 && (
              <div className="mt-4">
                <div className="text-xs text-slate-500 mb-2 flex items-center gap-1">
                  <AlertTriangle className="w-3 h-3" />
                  Letzte Fehler
                </div>
                <ScrollArea className="h-32 rounded-lg border bg-red-50">
                  <div className="p-2 space-y-1">
                    {recentLogs
                      .filter(l => l.status === 'error')
                      .map((log, idx) => (
                        <div key={idx} className="text-xs bg-white rounded p-2 border border-red-200">
                          <div className="flex items-center justify-between mb-1">
                            <span className="font-medium text-red-700">{log.event_type}</span>
                            <span className="text-slate-500">
                              {formatDistanceToNow(new Date(log.created_date), { addSuffix: true, locale: de })}
                            </span>
                          </div>
                          {log.error_code && (
                            <Badge variant="outline" className="text-xs mb-1">{log.error_code}</Badge>
                          )}
                          <p className="text-slate-600">{log.error_message}</p>
                        </div>
                      ))}
                  </div>
                </ScrollArea>
              </div>
            )}
          </div>
        ) : (
          <div className="text-center py-6">
            <div className="w-16 h-16 bg-red-50 rounded-full flex items-center justify-center mx-auto mb-4">
              <Inbox className="w-8 h-8 text-red-400" />
            </div>
            <h3 className="font-medium text-slate-900 mb-2">Gmail nicht verbunden</h3>
            <p className="text-sm text-slate-500 mb-4">
              Verbinden Sie Ihr Gmail-Konto, um E-Mails automatisch zu empfangen und zu verarbeiten.
            </p>
            
            {/* Requirements Notice */}
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-3 mb-4 text-left">
              <div className="flex items-start gap-2">
                <AlertTriangle className="w-4 h-4 text-blue-600 mt-0.5 flex-shrink-0" />
                <div className="text-xs text-blue-800">
                  <p className="font-medium mb-1">Voraussetzungen:</p>
                  <ul className="list-disc list-inside space-y-0.5 text-blue-700">
                    <li>Backend Functions aktivieren (Dashboard → Settings)</li>
                    <li>Gmail App Connector konfigurieren</li>
                  </ul>
                </div>
              </div>
            </div>

            <Button onClick={onConnect} className="bg-red-500 hover:bg-red-600" disabled={loading}>
              <Link2 className="w-4 h-4 mr-2" />
              Gmail verbinden
            </Button>
          </div>
        )}
      </CardContent>
    </Card>
  );
}