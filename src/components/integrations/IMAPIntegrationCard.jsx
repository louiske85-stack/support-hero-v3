import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Mail, CheckCircle2, XCircle, Loader2, AlertCircle } from 'lucide-react';
import { base44 } from '@/api/base44Client';
import { toast } from 'sonner';
import { useQueryClient } from '@tanstack/react-query';

const PROVIDER_CONFIGS = {
  gmail: {
    name: 'Gmail',
    imap_host: 'imap.gmail.com',
    imap_port: 993,
    smtp_host: 'smtp.gmail.com',
    smtp_port: 587,
    instructions: '⚠️ WICHTIG: Du brauchst ein App-Passwort! 1) Aktiviere 2FA in deinem Google-Konto. 2) Erstelle ein App-Passwort unter: myaccount.google.com/apppasswords 3) Verwende das App-Passwort (16 Zeichen), NICHT dein normales Gmail-Passwort!'
  },
  outlook: {
    name: 'Outlook / Office365',
    imap_host: 'outlook.office365.com',
    imap_port: 993,
    smtp_host: 'smtp.office365.com',
    smtp_port: 587,
    instructions: 'Nutze deine normale E-Mail und Passwort oder erstelle ein App-Passwort'
  },
  custom: {
    name: 'Eigener Server',
    imap_host: '',
    imap_port: 993,
    smtp_host: '',
    smtp_port: 587,
    instructions: 'Gib die IMAP/SMTP-Server-Daten deines E-Mail-Providers ein'
  }
};

export default function IMAPIntegrationCard({ account, shopId }) {
  const queryClient = useQueryClient();
  const [isConnecting, setIsConnecting] = useState(false);
  const [isTesting, setIsTesting] = useState(false);
  const [showForm, setShowForm] = useState(!account);
  
  const [provider, setProvider] = useState('gmail');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [imapHost, setImapHost] = useState(PROVIDER_CONFIGS.gmail.imap_host);
  const [imapPort, setImapPort] = useState(PROVIDER_CONFIGS.gmail.imap_port);
  const [smtpHost, setSmtpHost] = useState(PROVIDER_CONFIGS.gmail.smtp_host);
  const [smtpPort, setSmtpPort] = useState(PROVIDER_CONFIGS.gmail.smtp_port);

  const handleProviderChange = (value) => {
    setProvider(value);
    const config = PROVIDER_CONFIGS[value];
    setImapHost(config.imap_host);
    setImapPort(config.imap_port);
    setSmtpHost(config.smtp_host);
    setSmtpPort(config.smtp_port);
  };

  const handleConnect = async () => {
    console.log('handleConnect called', { email, password: '***', imapHost, smtpHost, shopId });
    
    if (!email || !password || !imapHost || !smtpHost) {
      toast.error('Bitte fülle alle Felder aus');
      return;
    }

    setIsConnecting(true);
    toast.info('Verbinde mit E-Mail-Server...');
    
    try {
      const response = await base44.functions.invoke('imap_connect', {
        shop_id: shopId,
        email,
        password,
        imap_host: imapHost,
        imap_port: imapPort,
        smtp_host: smtpHost,
        smtp_port: smtpPort,
        provider: provider === 'custom' ? 'IMAP' : provider
      });

      console.log('IMAP Connect Response:', response.data);

      if (response.data.success) {
        toast.success('E-Mail-Konto erfolgreich verbunden!');
        setShowForm(false);
        queryClient.invalidateQueries({ queryKey: ['integration_accounts'] });
      } else {
        const errorMsg = response.data.error || 'Verbindung fehlgeschlagen';
        console.error('IMAP Connection Error:', errorMsg);
        
        if (provider === 'gmail' && (errorMsg.includes('authentication') || errorMsg.includes('Authentication') || errorMsg.includes('Invalid'))) {
          toast.error('Gmail Authentifizierung fehlgeschlagen! Du brauchst ein App-Passwort, nicht dein normales Passwort. Gehe zu: myaccount.google.com/apppasswords', { duration: 10000 });
        } else {
          toast.error(errorMsg, { duration: 8000 });
        }
      }
    } catch (error) {
      console.error('IMAP Connect Exception:', error);
      const errorMsg = error.response?.data?.error || error.message || 'Fehler beim Verbinden';
      
      if (provider === 'gmail' && (errorMsg.includes('authentication') || errorMsg.includes('Authentication'))) {
        toast.error('Gmail benötigt ein App-Passwort! Erstelle eins unter: myaccount.google.com/apppasswords', { duration: 10000 });
      } else {
        toast.error(errorMsg, { duration: 8000 });
      }
    } finally {
      setIsConnecting(false);
    }
  };

  const handleTest = async () => {
    setIsTesting(true);
    try {
      const response = await base44.functions.invoke('imap_test', {
        integration_account_id: account.id
      });

      if (response.data.success) {
        toast.success(`Verbindung OK! ${response.data.message_count} E-Mails gefunden`);
      } else {
        toast.error(response.data.error || 'Test fehlgeschlagen');
      }
    } catch (error) {
      toast.error(error.response?.data?.error || 'Fehler beim Testen');
    } finally {
      setIsTesting(false);
    }
  };

  const handleDisconnect = async () => {
    try {
      await base44.entities.IntegrationAccount.update(account.id, { status: 'Disconnected' });
      toast.success('E-Mail-Konto getrennt');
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
              <CardTitle>E-Mail via IMAP/SMTP</CardTitle>
              <CardDescription>
                Funktioniert mit Gmail, Outlook und jedem E-Mail-Provider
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
        {showForm ? (
          <>
            <div className="space-y-2">
              <Label>E-Mail-Provider</Label>
              <Select value={provider} onValueChange={handleProviderChange}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="gmail">Gmail</SelectItem>
                  <SelectItem value="outlook">Outlook / Office365</SelectItem>
                  <SelectItem value="custom">Eigener Server</SelectItem>
                </SelectContent>
              </Select>
              <div className={`text-xs p-2 rounded ${provider === 'gmail' ? 'bg-amber-50 text-amber-900 font-medium' : 'text-muted-foreground'}`}>
                {PROVIDER_CONFIGS[provider].instructions}
              </div>
            </div>

            <div className="space-y-2">
              <Label>E-Mail-Adresse</Label>
              <Input
                type="email"
                placeholder="deine@email.de"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>

            <div className="space-y-2">
              <Label>
                {provider === 'gmail' ? 'App-Passwort (16 Zeichen)' : 'Passwort / App-Passwort'}
              </Label>
              <Input
                type="password"
                placeholder={provider === 'gmail' ? 'xxxx xxxx xxxx xxxx' : '••••••••'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
              {provider === 'gmail' && (
                <p className="text-xs text-amber-600 font-medium">
                  ⚠️ Verwende NICHT dein normales Gmail-Passwort! Erstelle ein App-Passwort unter myaccount.google.com/apppasswords
                </p>
              )}
            </div>

            {provider === 'custom' && (
              <>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label>IMAP Server</Label>
                    <Input
                      placeholder="imap.example.com"
                      value={imapHost}
                      onChange={(e) => setImapHost(e.target.value)}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>IMAP Port</Label>
                    <Input
                      type="number"
                      placeholder="993"
                      value={imapPort}
                      onChange={(e) => setImapPort(Number(e.target.value))}
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label>SMTP Server</Label>
                    <Input
                      placeholder="smtp.example.com"
                      value={smtpHost}
                      onChange={(e) => setSmtpHost(e.target.value)}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>SMTP Port</Label>
                    <Input
                      type="number"
                      placeholder="587"
                      value={smtpPort}
                      onChange={(e) => setSmtpPort(Number(e.target.value))}
                    />
                  </div>
                </div>
              </>
            )}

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
                'E-Mail verbinden'
              )}
            </Button>
          </>
        ) : account ? (
          <>
            <div className="space-y-2">
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">E-Mail:</span>
                <span className="font-medium">{account.provider_user_email}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Provider:</span>
                <span className="font-medium">{account.provider}</span>
              </div>
              {account.error_message && (
                <div className="text-xs text-red-600 bg-red-50 p-2 rounded">
                  {account.error_message}
                </div>
              )}
            </div>

            <div className="flex gap-2">
              <Button
                onClick={handleTest}
                disabled={isTesting || status !== 'Connected'}
                variant="outline"
                className="flex-1"
              >
                {isTesting ? (
                  <>
                    <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                    Teste...
                  </>
                ) : (
                  'Verbindung testen'
                )}
              </Button>
              <Button
                onClick={async () => {
                  try {
                    const response = await base44.functions.invoke('imap_fetch_emails', {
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
                    toast.error('Fehler beim Abrufen');
                  }
                }}
                disabled={status !== 'Connected'}
                variant="default"
              >
                E-Mails abrufen
              </Button>
              <Button
                onClick={handleDisconnect}
                variant="destructive"
              >
                Trennen
              </Button>
            </div>
          </>
        ) : null}
      </CardContent>
    </Card>
  );
}