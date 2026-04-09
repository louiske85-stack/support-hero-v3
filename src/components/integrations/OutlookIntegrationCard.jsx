import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Mail, CheckCircle2, XCircle, Loader2, AlertCircle, RefreshCw } from 'lucide-react';
import { base44 } from '@/api/base44Client';
import { toast } from 'sonner';
import { useQueryClient } from '@tanstack/react-query';

export default function OutlookIntegrationCard({ account, shopId }) {
  const queryClient = useQueryClient();
  const [isConnecting, setIsConnecting] = useState(false);
  const [isFetching, setIsFetching] = useState(false);

  const handleConnect = async () => {
    setIsConnecting(true);
    try {
      console.log('🔵 Outlook connect clicked, shopId:', shopId);
      const response = await base44.functions.invoke('outlook_connect', { shop_id: shopId });
      console.log('🔵 Outlook connect response:', response);
      
      if (response.data?.success && response.data.auth_url) {
        // Show redirect URI info if provided
        if (response.data.redirect_uri) {
          console.log('📍 Redirect URI:', response.data.redirect_uri);
          console.log('⚠️ Diese URI muss in Azure registriert sein!');
        }
        
        const popup = window.open(response.data.auth_url, 'outlook_auth', 'width=600,height=700');
        
        const checkPopup = setInterval(() => {
          if (popup.closed) {
            clearInterval(checkPopup);
            setIsConnecting(false);
            queryClient.invalidateQueries({ queryKey: ['integration_accounts'] });
          }
        }, 500);

        window.addEventListener('message', (event) => {
          if (event.data.type === 'outlook_connected') {
            toast.success('Outlook erfolgreich verbunden!');
            queryClient.invalidateQueries({ queryKey: ['integration_accounts'] });
            popup.close();
          }
        });
      } else {
        toast.error(response.data.error || 'Verbindung fehlgeschlagen');
        setIsConnecting(false);
      }
    } catch (error) {
      console.error('🔴 Outlook connect error:', error);

      let errorMsg = 'Fehler beim Verbinden';

      if (error.response?.data?.error) {
        errorMsg = error.response.data.error;
      } else if (error.message?.includes('outlook_connect')) {
        errorMsg = 'Backend-Funktion nicht verfügbar. Bitte aktiviere Backend Functions in den Dashboard-Einstellungen.';
      } else if (error.message) {
        errorMsg = error.message;
      }

      toast.error(errorMsg, { duration: 6000 });
      setIsConnecting(false);
    }
  };

  const handleFetchEmails = async () => {
    setIsFetching(true);
    try {
      const response = await base44.functions.invoke('outlook_fetch_emails', {
        integration_account_id: account.id,
        limit: 50
      });
      
      if (response.data.success) {
        toast.success(`${response.data.new} neue E-Mails importiert von ${response.data.fetched} abgerufenen`);
        queryClient.invalidateQueries({ queryKey: ['emails'] });
      } else {
        toast.error(response.data.error);
      }
    } catch (error) {
      toast.error('Fehler beim Abrufen der E-Mails');
    } finally {
      setIsFetching(false);
    }
  };

  const handleDisconnect = async () => {
    try {
      await base44.entities.IntegrationAccount.update(account.id, { status: 'Disconnected' });
      toast.success('Outlook getrennt');
      queryClient.invalidateQueries({ queryKey: ['integration_accounts'] });
    } catch (error) {
      toast.error('Fehler beim Trennen');
    }
  };

  const statusConfig = {
    Connected: { icon: CheckCircle2, color: 'text-green-600', bg: 'bg-green-100', text: 'Verbunden' },
    Disconnected: { icon: XCircle, color: 'text-gray-400', bg: 'bg-gray-100', text: 'Getrennt' },
    Error: { icon: AlertCircle, color: 'text-red-600', bg: 'bg-red-100', text: 'Fehler' },
    Pending: { icon: Loader2, color: 'text-blue-600', bg: 'bg-blue-100', text: 'Verbinde...', spin: true }
  };

  const status = account?.status || 'Disconnected';
  const StatusIcon = statusConfig[status]?.icon || Mail;

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Mail className="h-8 w-8 text-blue-600" />
            <div>
              <CardTitle>Outlook / Office 365</CardTitle>
              <CardDescription>
                Verbinde dein Outlook.com oder Office 365 E-Mail-Konto
              </CardDescription>
            </div>
          </div>
          {account && (
            <Badge className={`${statusConfig[status]?.bg} ${statusConfig[status]?.color}`}>
              <StatusIcon className={`h-3 w-3 mr-1 ${statusConfig[status]?.spin ? 'animate-spin' : ''}`} />
              {statusConfig[status]?.text}
            </Badge>
          )}
        </div>
      </CardHeader>

      <CardContent className="space-y-4">
        {!account || status === 'Disconnected' ? (
          <div className="space-y-3">
            <p className="text-sm text-muted-foreground">
              Klicke auf "Outlook verbinden" um dein Microsoft-Konto zu authentifizieren.
              Funktioniert mit Outlook.com und Office 365 E-Mail-Konten.
            </p>
            <Button
              onClick={handleConnect}
              disabled={isConnecting}
              className="w-full"
            >
              {isConnecting ? (
                <>
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  Verbinde...
                </>
              ) : (
                <>
                  <Mail className="h-4 w-4 mr-2" />
                  Outlook verbinden
                </>
              )}
            </Button>
          </div>
        ) : (
          <>
            <div className="space-y-2">
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">E-Mail:</span>
                <span className="font-medium">{account.provider_user_email}</span>
              </div>
              {account.last_token_refresh && (
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Zuletzt aktualisiert:</span>
                  <span className="font-medium">
                    {new Date(account.last_token_refresh).toLocaleString('de-DE')}
                  </span>
                </div>
              )}
              {account.error_message && (
                <div className="text-xs text-red-600 bg-red-50 p-2 rounded">
                  {account.error_message}
                </div>
              )}
            </div>

            <div className="flex gap-2">
              <Button
                onClick={handleFetchEmails}
                disabled={isFetching || status !== 'Connected'}
                variant="default"
                className="flex-1"
              >
                {isFetching ? (
                  <>
                    <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                    Rufe ab...
                  </>
                ) : (
                  <>
                    <RefreshCw className="h-4 w-4 mr-2" />
                    E-Mails abrufen
                  </>
                )}
              </Button>
              <Button
                onClick={handleDisconnect}
                variant="destructive"
              >
                Trennen
              </Button>
            </div>
          </>
        )}
      </CardContent>
    </Card>
  );
}