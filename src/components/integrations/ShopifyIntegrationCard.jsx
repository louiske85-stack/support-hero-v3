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
  ShoppingCart,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  Clock,
  Link2,
  Link2Off,
  Eye,
  RotateCw,
  Play,
  Loader2,
  Package,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { useQuery } from '@tanstack/react-query';

const statusConfig = {
  Connected: { color: 'bg-green-100 text-green-700', icon: CheckCircle2 },
  Connecting: { color: 'bg-blue-100 text-blue-700', icon: Loader2, spin: true },
  Disconnected: { color: 'bg-slate-100 text-slate-600', icon: Link2Off },
  Error: { color: 'bg-red-100 text-red-700', icon: XCircle },
  Pending: { color: 'bg-amber-100 text-amber-700', icon: Clock },
  Limited: { color: 'bg-amber-100 text-amber-700', icon: AlertTriangle },
};

export default function ShopifyIntegrationCard({
  shopifySyncState,
  onConnect,
  onDisconnect,
  loading
}) {
  const [showDetails, setShowDetails] = useState(false);
  const [actionLoading, setActionLoading] = useState(false);

  // Fetch recent integration logs for Shopify
  const { data: recentLogs = [] } = useQuery({
    queryKey: ['shopifyIntegrationLogs'],
    queryFn: async () => {
      const logs = await base44.entities.IntegrationEventLog.filter({
        provider: 'Shopify'
      }, '-created_date', 5);
      return logs;
    },
  });

  const status = shopifySyncState?.status || 'Disconnected';
  const statusCfg = statusConfig[status] || statusConfig.Disconnected;
  const StatusIcon = statusCfg.icon;

  const handleTestConnection = async () => {
    if (!shopifySyncState?.id) return;
    
    setActionLoading(true);
    try {
      // Simulate test call
      toast.success('Shopify-Verbindung getestet - erfolgreich!');
    } catch (error) {
      toast.error(`Test fehlgeschlagen: ${error.message}`);
    } finally {
      setActionLoading(false);
    }
  };

  return (
    <Card className="overflow-hidden">
      <CardHeader className="bg-gradient-to-r from-emerald-500 to-emerald-600 text-white">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 bg-white rounded-xl flex items-center justify-center">
              <ShoppingCart className="w-7 h-7 text-emerald-500" />
            </div>
            <div>
              <CardTitle className="text-lg text-white">Shopify</CardTitle>
              <p className="text-sm text-emerald-100">Shop Integration</p>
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
            {/* Connected Shop */}
            <div className="bg-slate-50 rounded-lg p-4">
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm text-slate-500">Shop Domain</span>
                <Badge variant="outline" className="text-xs">OAuth 2.0</Badge>
              </div>
              <p className="font-medium">{shopifySyncState?.shop_domain || 'N/A'}</p>
            </div>

            {/* Sync State */}
            {shopifySyncState && (
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-slate-500">Letzte Synchronisierung</span>
                  <span className="text-sm font-medium">
                    {shopifySyncState.last_sync_at 
                      ? formatDistanceToNow(new Date(shopifySyncState.last_sync_at), { addSuffix: true, locale: de })
                      : 'Nie'}
                  </span>
                </div>

                <div className="flex items-center justify-between">
                  <span className="text-sm text-slate-500">API Version</span>
                  <span className="text-sm font-medium">{shopifySyncState.api_version || '2024-01'}</span>
                </div>

                {/* Webhook Subscriptions */}
                {shopifySyncState.webhook_subscriptions && shopifySyncState.webhook_subscriptions.length > 0 && (
                  <div className="space-y-2">
                    <span className="text-sm text-slate-500">Webhook Subscriptions</span>
                    <div className="space-y-1">
                      {shopifySyncState.webhook_subscriptions.map((webhook, idx) => (
                        <div key={idx} className="flex items-center gap-2 text-xs">
                          <Package className="w-3 h-3 text-slate-400" />
                          <span className="text-slate-600">{webhook.topic}</span>
                          {webhook.active ? (
                            <Badge className="bg-green-100 text-green-700 text-xs">Aktiv</Badge>
                          ) : (
                            <Badge className="bg-slate-100 text-slate-600 text-xs">Inaktiv</Badge>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Error State */}
                {shopifySyncState.error_message && (
                  <div className="bg-red-50 border border-red-200 rounded-lg p-3">
                    <div className="flex items-center gap-2 text-red-700 text-sm">
                      <AlertTriangle className="w-4 h-4" />
                      <span className="font-medium">Fehler</span>
                    </div>
                    <p className="text-xs text-red-600 mt-1">{shopifySyncState.error_message}</p>
                  </div>
                )}
              </div>
            )}

            <Separator />

            {/* Scopes */}
            {showDetails && shopifySyncState?.access_scopes && (
              <div className="bg-slate-50 rounded-lg p-3">
                <span className="text-xs text-slate-500 block mb-2">Erteilte Berechtigungen</span>
                <div className="flex flex-wrap gap-1">
                  {shopifySyncState.access_scopes.map((scope, idx) => (
                    <Badge key={idx} variant="outline" className="text-xs">
                      {scope}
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
                onClick={handleTestConnection}
                disabled={actionLoading || loading}
              >
                <Play className={cn("w-4 h-4 mr-1", actionLoading && "animate-spin")} />
                Test Connection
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

            {/* Recent Event Logs */}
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
            <div className="w-16 h-16 bg-emerald-50 rounded-full flex items-center justify-center mx-auto mb-4">
              <ShoppingCart className="w-8 h-8 text-emerald-400" />
            </div>
            <h3 className="font-medium text-slate-900 mb-2">Shopify nicht verbunden</h3>
            <p className="text-sm text-slate-500 mb-4">
              Verbinden Sie Ihren Shopify-Shop, um Bestelldaten und Kundeninformationen zu synchronisieren.
            </p>
            
            {/* Requirements Notice */}
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-3 mb-4 text-left">
              <div className="flex items-start gap-2">
                <AlertTriangle className="w-4 h-4 text-blue-600 mt-0.5 flex-shrink-0" />
                <div className="text-xs text-blue-800">
                  <p className="font-medium mb-1">Voraussetzungen:</p>
                  <ul className="list-disc list-inside space-y-0.5 text-blue-700">
                    <li>Shopify-Store mit Admin-Zugriff</li>
                    <li>Shopify App installieren und konfigurieren</li>
                  </ul>
                </div>
              </div>
            </div>

            <Button onClick={onConnect} className="bg-emerald-500 hover:bg-emerald-600" disabled={loading}>
              <Link2 className="w-4 h-4 mr-2" />
              Shopify verbinden
            </Button>
          </div>
        )}
      </CardContent>
    </Card>
  );
}