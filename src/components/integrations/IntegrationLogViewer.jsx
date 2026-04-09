import React from 'react';
import { format } from 'date-fns';
import { de } from 'date-fns/locale';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { ScrollArea } from '@/components/ui/scroll-area';
import {
  History,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  Mail,
  ShoppingBag,
  RefreshCw,
  Send,
  Eye,
  Clock
} from 'lucide-react';
import { cn } from '@/lib/utils';

const eventTypeConfig = {
  watch_created: { label: 'Watch erstellt', icon: Eye },
  watch_renewed: { label: 'Watch erneuert', icon: RefreshCw },
  watch_expired: { label: 'Watch abgelaufen', icon: AlertTriangle },
  token_refreshed: { label: 'Token erneuert', icon: RefreshCw },
  token_revoked: { label: 'Token widerrufen', icon: XCircle },
  sync_started: { label: 'Sync gestartet', icon: Clock },
  sync_completed: { label: 'Sync abgeschlossen', icon: CheckCircle2 },
  sync_failed: { label: 'Sync fehlgeschlagen', icon: XCircle },
  message_fetched: { label: 'Nachricht abgerufen', icon: Mail },
  message_fetch_failed: { label: 'Abruf fehlgeschlagen', icon: XCircle },
  draft_created: { label: 'Draft erstellt', icon: Mail },
  draft_sent: { label: 'E-Mail gesendet', icon: Send },
  send_failed: { label: 'Senden fehlgeschlagen', icon: XCircle },
  webhook_received: { label: 'Webhook empfangen', icon: RefreshCw },
  api_error: { label: 'API Fehler', icon: AlertTriangle },
};

const statusColors = {
  success: 'bg-green-100 text-green-700',
  error: 'bg-red-100 text-red-700',
  warning: 'bg-amber-100 text-amber-700',
};

const providerIcons = {
  Gmail: Mail,
  Shopify: ShoppingBag,
};

export default function IntegrationLogViewer({ logs, loading, maxHeight = '400px' }) {
  if (loading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="text-base flex items-center gap-2">
            <History className="w-4 h-4" />
            Integration Logs
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3 animate-pulse">
            {[1, 2, 3, 4, 5].map(i => (
              <div key={i} className="h-12 bg-slate-100 rounded-lg" />
            ))}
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
          Integration Logs ({logs?.length || 0})
        </CardTitle>
      </CardHeader>
      <CardContent className="p-0">
        <ScrollArea style={{ height: maxHeight }}>
          <div className="p-4 space-y-2">
            {logs?.length === 0 ? (
              <div className="text-center py-8 text-slate-500">
                <History className="w-8 h-8 mx-auto mb-2 text-slate-300" />
                <p className="text-sm">Keine Logs vorhanden</p>
              </div>
            ) : (
              logs?.map((log) => {
                const eventCfg = eventTypeConfig[log.event_type] || { label: log.event_type, icon: History };
                const EventIcon = eventCfg.icon;
                const ProviderIcon = providerIcons[log.provider] || Mail;

                return (
                  <div
                    key={log.id}
                    className={cn(
                      "flex items-start gap-3 p-3 rounded-lg border",
                      log.status === 'error' ? 'bg-red-50 border-red-100' :
                      log.status === 'warning' ? 'bg-amber-50 border-amber-100' :
                      'bg-slate-50 border-slate-100'
                    )}
                  >
                    <div className={cn(
                      "w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0",
                      log.provider === 'Gmail' ? 'bg-red-100' : 'bg-green-100'
                    )}>
                      <ProviderIcon className={cn(
                        "w-4 h-4",
                        log.provider === 'Gmail' ? 'text-red-600' : 'text-green-600'
                      )} />
                    </div>
                    
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1">
                        <span className="font-medium text-sm">{eventCfg.label}</span>
                        <Badge className={cn("text-xs", statusColors[log.status])}>
                          {log.status === 'success' ? <CheckCircle2 className="w-3 h-3 mr-1" /> :
                           log.status === 'error' ? <XCircle className="w-3 h-3 mr-1" /> :
                           <AlertTriangle className="w-3 h-3 mr-1" />}
                          {log.status}
                        </Badge>
                      </div>
                      
                      {log.error_message && (
                        <p className="text-xs text-red-600 mb-1">{log.error_message}</p>
                      )}
                      
                      {log.details && Object.keys(log.details).length > 0 && (
                        <div className="text-xs text-slate-500">
                          {Object.entries(log.details).slice(0, 3).map(([key, value]) => (
                            <span key={key} className="mr-3">
                              {key}: <span className="font-medium">{String(value)}</span>
                            </span>
                          ))}
                        </div>
                      )}
                    </div>

                    <div className="text-xs text-slate-400 flex-shrink-0">
                      {format(new Date(log.created_date), 'HH:mm', { locale: de })}
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </ScrollArea>
      </CardContent>
    </Card>
  );
}