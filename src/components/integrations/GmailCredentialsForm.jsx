import React, { useState } from 'react';
import { base44 } from '@/api/base44Client';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { AlertTriangle, CheckCircle2, Copy } from 'lucide-react';
import { toast } from 'sonner';

export default function GmailCredentialsForm() {
  const [clientId, setClientId] = useState('');
  const [clientSecret, setClientSecret] = useState('');
  const [isSaving, setIsSaving] = useState(false);

  const redirectUri = 'https://ai-support-agent-a417ffd8.base44.app/api/functions/gmailOAuthCallback';

  const copyToClipboard = (text) => {
    navigator.clipboard.writeText(text);
    toast.success('In Zwischenablage kopiert');
  };

  const handleSave = async () => {
    if (!clientId || !clientSecret) {
      toast.error('Bitte beide Felder ausfüllen');
      return;
    }

    setIsSaving(true);
    try {
      // Hier werden die Secrets über eine Backend-Funktion gespeichert
      // Die Funktion sollte die Secrets direkt in den Dashboard-Settings speichern
      await base44.functions.invoke('saveGmailCredentials', {
        client_id: clientId,
        client_secret: clientSecret
      });

      toast.success('Gmail Credentials gespeichert!');
      setClientId('');
      setClientSecret('');
    } catch (error) {
      toast.error('Fehler: ' + error.message);
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Anleitung */}
      <Card className="bg-blue-50 border-blue-200">
        <CardHeader>
          <CardTitle className="text-base flex items-center gap-2">
            🔧 Schritt-für-Schritt Anleitung
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-3">
            <div className="bg-white p-3 rounded border border-blue-200">
              <p className="font-medium text-sm mb-2">1. Google Cloud Console öffnen</p>
              <p className="text-xs text-slate-600 mb-2">
                Gehe zu <a href="https://console.cloud.google.com" target="_blank" rel="noopener noreferrer" className="text-blue-600 underline">console.cloud.google.com</a> und melde dich an
              </p>
            </div>

            <div className="bg-white p-3 rounded border border-blue-200">
              <p className="font-medium text-sm mb-2">2. Neues Projekt erstellen</p>
              <p className="text-xs text-slate-600 mb-2">
                Oben im Menü → "Projekt auswählen" → "Neues Projekt" → Gib einen Namen ein (z.B. "Support-Hero Gmail")
              </p>
            </div>

            <div className="bg-white p-3 rounded border border-blue-200">
              <p className="font-medium text-sm mb-2">3. Gmail API aktivieren</p>
              <p className="text-xs text-slate-600 mb-2">
                Suche nach "Gmail API" → Klick auf das Ergebnis → "Aktivieren" Button drücken
              </p>
            </div>

            <div className="bg-white p-3 rounded border border-blue-200">
              <p className="font-medium text-sm mb-2">4. OAuth 2.0 Credentials erstellen</p>
              <p className="text-xs text-slate-600 mb-2">
                Linkes Menü → Klick auf <strong>"APIs und Dienste"</strong> → Im Untermenu auf <strong>"Anmeldedaten"</strong> → "+ Anmeldedaten erstellen" Button → Wähle <strong>"OAuth 2.0 Client ID"</strong>
              </p>
            </div>

            <div className="bg-white p-3 rounded border border-blue-200">
              <p className="font-medium text-sm mb-2">5. Anwendungstyp auswählen</p>
              <p className="text-xs text-slate-600 mb-2">
                Wähle "Webanwendung" → Gib einen Namen ein
              </p>
            </div>

            <div className="bg-white p-3 rounded border border-blue-200">
              <p className="font-medium text-sm mb-2">6. Redirect URI hinzufügen</p>
              <p className="text-xs text-slate-600 mb-2">Im Feld "Autorisierte Weiterleitungs-URIs":</p>
              <div className="flex items-center gap-2 mt-2">
                <code className="bg-slate-100 px-2 py-1 rounded text-xs flex-1 overflow-auto">
                  {redirectUri}
                </code>
                <button 
                  onClick={() => copyToClipboard(redirectUri)}
                  className="p-1 hover:bg-slate-200 rounded"
                  title="Kopieren"
                >
                  <Copy className="w-4 h-4" />
                </button>
              </div>
              <p className="text-xs text-amber-600 mt-2">⚠️ Diese URL muss EXAKT eintragen sein!</p>
            </div>

            <div className="bg-white p-3 rounded border border-blue-200">
              <p className="font-medium text-sm mb-2">7. Credentials anzeigen</p>
              <p className="text-xs text-slate-600 mb-2">
                Nach der Erstellung werden dir "Client ID" und "Client Secret" angezeigt.
              </p>
              <p className="text-xs text-red-600 font-medium">🔒 Speichere diese Werte sicher ab! Das Client Secret wird nicht nochmal angezeigt.</p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Eingabeformular */}
      <Card>
        <CardHeader>
          <CardTitle>Gmail Credentials eintragen</CardTitle>
          <CardDescription>
            Gebe deine Google OAuth Credentials hier ein
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <Alert className="bg-amber-50 border-amber-200">
            <AlertTriangle className="h-4 w-4 text-amber-600" />
            <AlertDescription className="text-amber-800 text-sm">
              Diese Credentials werden verschlüsselt gespeichert und sind essentiell für die Gmail-Integration
            </AlertDescription>
          </Alert>

          <div>
            <Label htmlFor="client-id">Google Client ID</Label>
            <Input
              id="client-id"
              type="text"
              value={clientId}
              onChange={(e) => setClientId(e.target.value)}
              placeholder="xxxxxxxx.apps.googleusercontent.com"
              className="mt-1"
            />
            <p className="text-xs text-slate-500 mt-1">
              Aus der Google Cloud Console unter Credentials kopieren
            </p>
          </div>

          <div>
            <Label htmlFor="client-secret">Google Client Secret</Label>
            <Input
              id="client-secret"
              type="password"
              value={clientSecret}
              onChange={(e) => setClientSecret(e.target.value)}
              placeholder="Dein Client Secret"
              className="mt-1"
            />
            <p className="text-xs text-slate-500 mt-1">
              Wird verschlüsselt gespeichert
            </p>
          </div>

          <Button 
            onClick={handleSave} 
            disabled={isSaving}
            className="w-full bg-blue-600 hover:bg-blue-700"
          >
            {isSaving ? 'Speichere...' : 'Gmail Credentials speichern'}
          </Button>
        </CardContent>
      </Card>

      {/* Info Box */}
      <Alert className="bg-green-50 border-green-200">
        <CheckCircle2 className="h-4 w-4 text-green-600" />
        <AlertDescription className="text-green-800 text-sm">
          Nach dem Speichern können die Credentials in der Gmail-Integration verwendet werden
        </AlertDescription>
      </Alert>
    </div>
  );
}