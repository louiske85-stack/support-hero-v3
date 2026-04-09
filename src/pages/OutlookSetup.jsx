import React, { useState, useEffect } from 'react';
import { base44 } from '@/api/base44Client';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useLanguage } from '@/components/i18n/LanguageProvider';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import {
  Mail,
  CheckCircle2,
  XCircle,
  ArrowRight,
  Copy,
  ExternalLink,
  AlertCircle
} from 'lucide-react';
import { toast } from 'sonner';
import { cn } from '@/lib/utils';

export default function OutlookSetup() {
  const queryClient = useQueryClient();
  const { t } = useLanguage();
  const [clientId, setClientId] = useState('');
  const [clientSecret, setClientSecret] = useState('');
  const [redirectUri, setRedirectUri] = useState('');
  const [isSaving, setIsSaving] = useState(false);
  const [isConnecting, setIsConnecting] = useState(false);

  const { data: user } = useQuery({
    queryKey: ['user'],
    queryFn: () => base44.auth.me(),
  });

  const { data: integrationAccounts = [] } = useQuery({
    queryKey: ['integrationAccounts', user?.email],
    queryFn: async () => {
      if (!user) return [];
      return base44.entities.IntegrationAccount.filter({ 
        created_by: user.email,
        provider: 'Outlook'
      });
    },
    enabled: !!user,
  });

  const { data: settings = [] } = useQuery({
    queryKey: ['globalSettings', user?.email],
    queryFn: async () => {
      if (!user) return [];
      return base44.entities.GlobalSettings.filter({ created_by: user.email });
    },
    enabled: !!user,
  });

  const { data: appUrl } = useQuery({
    queryKey: ['appUrl'],
    queryFn: async () => {
      try {
        const response = await base44.functions.invoke('getAppUrl');
        return response.data.url;
      } catch (e) {
        return window.location.origin;
      }
    },
  });

  const outlookAccount = integrationAccounts[0];
  const hasCredentials = settings[0]?.outlook_credentials;

  useEffect(() => {
    if (settings[0]?.outlook_credentials) {
      try {
        const creds = JSON.parse(atob(settings[0].outlook_credentials));
        setClientId(creds.client_id || '');
        setRedirectUri(creds.redirect_uri || '');
      } catch (e) {
        console.error('Failed to parse credentials');
      }
    } else if (appUrl) {
      setRedirectUri(`${appUrl}/api/functions/outlook_oauth_callback`);
    }
  }, [settings, appUrl]);

  const handleCopy = (text) => {
    navigator.clipboard.writeText(text);
    toast.success('In Zwischenablage kopiert');
  };

  const handleSaveCredentials = async () => {
    if (!clientId || !clientSecret || !redirectUri) {
      toast.error('Bitte alle Felder ausfüllen');
      return;
    }

    setIsSaving(true);
    try {
      const response = await base44.functions.invoke('save_outlook_credentials', {
        client_id: clientId,
        client_secret: clientSecret,
        redirect_uri: redirectUri
      });

      if (response.data.success) {
        toast.success('✅ Outlook Credentials gespeichert!');
        setClientSecret('');
        queryClient.invalidateQueries({ queryKey: ['globalSettings'] });
      } else {
        toast.error(response.data.error || 'Fehler beim Speichern');
      }
    } catch (error) {
      toast.error('Fehler: ' + error.message);
    } finally {
      setTimeout(() => setIsSaving(false), 800);
    }
  };

  const handleConnect = async () => {
    setIsConnecting(true);
    try {
      const response = await base44.functions.invoke('outlook_connect', {
        shop_id: 'default'
      });

      if (response.data.success && response.data.auth_url) {
        toast.info('Weiterleitung zu Microsoft OAuth...');
        window.location.href = response.data.auth_url;
      } else {
        toast.error('Verbindung fehlgeschlagen: ' + (response.data.error || 'Unbekannter Fehler'));
      }
    } catch (error) {
      toast.error('Fehler: ' + error.message);
    } finally {
      setIsConnecting(false);
    }
  };

  const handleDisconnect = async () => {
    try {
      await base44.functions.invoke('disconnectIntegration', {
        integration_account_id: outlookAccount.id
      });
      queryClient.invalidateQueries({ queryKey: ['integrationAccounts'] });
      toast.success('Outlook getrennt');
    } catch (error) {
      toast.error('Fehler beim Trennen');
    }
  };

  return (
    <div className="max-w-5xl mx-auto space-y-8 p-6">
      {/* Header */}
      <div className="text-center space-y-4">
        <div className="w-24 h-24 bg-gradient-to-br from-blue-500 to-blue-600 rounded-2xl flex items-center justify-center mx-auto shadow-lg shadow-blue-500/30">
          <Mail className="w-12 h-12 text-white" />
        </div>
        <div>
          <h1 className="text-4xl font-bold bg-gradient-to-r from-blue-600 to-blue-800 bg-clip-text text-transparent mb-3">
            {t.outlookSetup.title}
          </h1>
          <p className="text-lg text-slate-600 max-w-2xl mx-auto">
            {t.outlookSetup.subtitle}
          </p>
        </div>
      </div>

      {/* Connection Status */}
      {outlookAccount && (
        <Card className="border-2 border-green-300 bg-gradient-to-br from-green-50 to-emerald-50 shadow-lg shadow-green-500/10 overflow-hidden">
          <CardContent className="p-8 relative">
            <div className="absolute top-0 right-0 w-32 h-32 bg-green-500/10 rounded-full blur-3xl"></div>
            <div className="flex items-center justify-between relative z-10">
              <div className="flex items-center gap-4">
                <div className="w-14 h-14 bg-green-500 rounded-xl flex items-center justify-center shadow-lg">
                  <CheckCircle2 className="w-8 h-8 text-white" />
                </div>
                <div>
                  <Badge className="mb-2 bg-green-600 text-white">Aktiv</Badge>
                  <h3 className="text-xl font-bold text-green-900">Outlook verbunden</h3>
                  <p className="text-green-700 font-medium">{outlookAccount.provider_user_email}</p>
                </div>
              </div>
              <Button 
                variant="outline" 
                onClick={handleDisconnect}
                className="hover:bg-red-50 hover:text-red-600 hover:border-red-300 transition-all"
              >
                Trennen
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Step 1: Azure App Setup */}
      <Card className="border-2 border-blue-200 hover:shadow-xl transition-shadow duration-300">
        <CardHeader className="bg-gradient-to-r from-blue-50 to-indigo-50 border-b">
          <CardTitle className="flex items-center gap-3 text-xl">
            <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-blue-600 rounded-xl flex items-center justify-center text-white font-bold shadow-md">
              1
            </div>
            <span className="bg-gradient-to-r from-blue-700 to-indigo-700 bg-clip-text text-transparent">
              Azure App erstellen
            </span>
          </CardTitle>
          <CardDescription className="text-base ml-13">
            Erstelle eine App in Microsoft Azure Portal
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4 p-6">
          <div className="bg-gradient-to-br from-blue-50 to-indigo-50 border-2 border-blue-200 rounded-xl p-6 shadow-sm">
            <ol className="list-decimal ml-5 space-y-3 text-sm">
              <li>
                Gehe zu{' '}
                <a 
                  href="https://portal.azure.com" 
                  target="_blank" 
                  className="text-blue-600 hover:text-blue-800 font-semibold hover:underline inline-flex items-center gap-1 transition-colors"
                >
                  portal.azure.com
                  <ExternalLink className="w-4 h-4" />
                </a>
              </li>
              <li>Navigiere zu: <strong>Azure Active Directory → App registrations → New registration</strong></li>
              <li>
                Name: z.B. "AI Support Agent"
              </li>
              <li>
                Redirect URI (Web): 
                <div className="bg-white p-3 rounded-lg mt-2 flex items-center justify-between border-2 border-slate-200 hover:border-blue-300 transition-colors shadow-sm">
                  <code className="text-xs break-all font-mono text-slate-700">{redirectUri || 'Lädt...'}</code>
                  {redirectUri && (
                    <Button 
                      size="sm" 
                      variant="ghost" 
                      onClick={() => handleCopy(redirectUri)}
                      className="ml-2 hover:bg-blue-100"
                    >
                      <Copy className="w-4 h-4" />
                    </Button>
                  )}
                </div>
              </li>
              <li>Klicke auf <strong>"Register"</strong></li>
              <li>Nach Erstellung: Kopiere die <strong>"Application (client) ID"</strong></li>
              <li>Gehe zu <strong>Certificates & secrets → New client secret</strong></li>
              <li>Kopiere den <strong>Secret Value</strong> (nicht die ID!)</li>
              <li>
                Gehe zu <strong>API permissions → Add a permission → Microsoft Graph → Delegated permissions</strong>
                <ul className="list-disc ml-4 mt-1">
                  <li>Mail.ReadWrite</li>
                  <li>Mail.Send</li>
                  <li>offline_access</li>
                </ul>
              </li>
            </ol>
          </div>

          {hasCredentials && (
            <div className="flex items-center gap-3 text-sm text-green-800 bg-gradient-to-r from-green-50 to-emerald-50 p-4 rounded-lg border-2 border-green-200 shadow-sm">
              <CheckCircle2 className="w-5 h-5 text-green-600" />
              <span className="font-medium">Credentials sind gespeichert</span>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Step 2: Save Credentials */}
      <Card className="border-2 border-indigo-200 hover:shadow-xl transition-shadow duration-300">
        <CardHeader className="bg-gradient-to-r from-indigo-50 to-purple-50 border-b">
          <CardTitle className="flex items-center gap-3 text-xl">
            <div className="w-10 h-10 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-xl flex items-center justify-center text-white font-bold shadow-md">
              2
            </div>
            <span className="bg-gradient-to-r from-indigo-700 to-purple-700 bg-clip-text text-transparent">
              Credentials speichern
            </span>
          </CardTitle>
          <CardDescription className="text-base ml-13">
            Trage deine Azure App Credentials ein
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6 p-6">
          <div className="space-y-2">
            <Label className="text-sm font-semibold text-slate-700">Client ID</Label>
            <Input
              type="text"
              value={clientId}
              onChange={(e) => setClientId(e.target.value)}
              placeholder="xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx"
              className="h-11 border-2 focus:border-indigo-400 transition-colors"
            />
          </div>
          <div className="space-y-2">
            <Label className="text-sm font-semibold text-slate-700">Client Secret</Label>
            <Input
              type="password"
              value={clientSecret}
              onChange={(e) => setClientSecret(e.target.value)}
              placeholder="Dein Client Secret"
              className="h-11 border-2 focus:border-indigo-400 transition-colors"
            />
            <div className="flex items-center gap-2 text-xs text-slate-600 bg-slate-50 p-2 rounded-lg">
              <CheckCircle2 className="w-3 h-3 text-green-600" />
              <span>Wird verschlüsselt gespeichert</span>
            </div>
          </div>
          <div className="space-y-2">
            <Label className="text-sm font-semibold text-slate-700">Redirect URI</Label>
            <Input
              type="text"
              value={redirectUri}
              onChange={(e) => setRedirectUri(e.target.value)}
              placeholder="https://..."
              className="h-11 border-2 focus:border-indigo-400 transition-colors"
            />
            <div className="flex items-start gap-2 mt-2 text-xs text-amber-800 bg-gradient-to-r from-amber-50 to-yellow-50 p-3 rounded-lg border border-amber-200">
              <AlertCircle className="w-4 h-4 flex-shrink-0 mt-0.5" />
              <span className="font-medium">Diese URL muss EXAKT in deiner Azure App unter "Redirect URIs" eingetragen sein!</span>
            </div>
          </div>
          <Button 
            onClick={handleSaveCredentials} 
            disabled={isSaving}
            className="w-full h-12 bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700 text-white font-semibold shadow-lg hover:shadow-xl transition-all text-base"
          >
            {isSaving ? (
              <>
                <CheckCircle2 className={cn("w-5 h-5 mr-2", isSaving && "animate-spin")} />
                Speichert...
              </>
            ) : (
              <>
                Credentials speichern
                <ArrowRight className="w-5 h-5 ml-2" />
              </>
            )}
          </Button>
        </CardContent>
      </Card>

      {/* Step 3: Connect */}
      {hasCredentials && !outlookAccount && (
        <Card className="border-2 border-green-200 hover:shadow-xl transition-shadow duration-300 overflow-hidden">
          <CardHeader className="bg-gradient-to-r from-green-50 to-emerald-50 border-b">
            <CardTitle className="flex items-center gap-3 text-xl">
              <div className="w-10 h-10 bg-gradient-to-br from-green-500 to-emerald-600 rounded-xl flex items-center justify-center text-white font-bold shadow-md">
                3
              </div>
              <span className="bg-gradient-to-r from-green-700 to-emerald-700 bg-clip-text text-transparent">
                Outlook verbinden
              </span>
            </CardTitle>
            <CardDescription className="text-base ml-13">
              Autorisiere dein Outlook-Konto
            </CardDescription>
          </CardHeader>
          <CardContent className="p-6">
            <div className="relative">
              <div className="absolute inset-0 bg-gradient-to-r from-green-500/10 to-emerald-500/10 rounded-xl blur-xl"></div>
              <Button 
                onClick={handleConnect}
                disabled={isConnecting}
                className="w-full h-14 bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700 text-white font-semibold shadow-lg hover:shadow-xl transition-all text-lg relative z-10"
              >
                {isConnecting ? (
                  <>
                    <Mail className="w-6 h-6 mr-2 animate-pulse" />
                    Verbinde...
                  </>
                ) : (
                  <>
                    <Mail className="w-6 h-6 mr-2" />
                    Mit Outlook verbinden
                    <ArrowRight className="w-6 h-6 ml-2" />
                  </>
                )}
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Help Section */}
      <Card className="border-2 border-slate-200 bg-gradient-to-br from-slate-50 to-gray-50">
        <CardHeader className="border-b bg-white">
          <CardTitle className="text-lg flex items-center gap-2">
            <AlertCircle className="w-5 h-5 text-slate-600" />
            Hilfe & Troubleshooting
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4 p-6">
          <div className="bg-white p-4 rounded-lg border-l-4 border-amber-400 shadow-sm hover:shadow-md transition-shadow">
            <div className="flex items-start gap-3">
              <span className="text-2xl">❓</span>
              <div>
                <strong className="text-slate-900 text-base">redirect_uri_mismatch Error?</strong>
                <p className="text-slate-600 mt-2 leading-relaxed">
                  Die Redirect URI in Azure muss EXAKT mit der URL oben übereinstimmen. Achte auf https:// und den Pfad.
                </p>
              </div>
            </div>
          </div>
          
          <div className="bg-white p-4 rounded-lg border-l-4 border-red-400 shadow-sm hover:shadow-md transition-shadow">
            <div className="flex items-start gap-3">
              <span className="text-2xl">❓</span>
              <div>
                <strong className="text-slate-900 text-base">invalid_client Error?</strong>
                <p className="text-slate-600 mt-2 leading-relaxed">
                  Client ID oder Secret falsch. Prüfe, ob du den Secret Value (nicht die ID) kopiert hast.
                </p>
              </div>
            </div>
          </div>
          
          <div className="bg-white p-4 rounded-lg border-l-4 border-blue-400 shadow-sm hover:shadow-md transition-shadow">
            <div className="flex items-start gap-3">
              <span className="text-2xl">❓</span>
              <div>
                <strong className="text-slate-900 text-base">Admin Consent erforderlich?</strong>
                <p className="text-slate-600 mt-2 leading-relaxed">
                  Manche Organisationen benötigen Admin-Zustimmung. Wende dich an deinen IT-Admin.
                </p>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}