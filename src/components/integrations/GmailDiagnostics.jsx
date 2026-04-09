import React, { useEffect, useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Copy, Check } from 'lucide-react';
import { Button } from '@/components/ui/button';

export default function GmailDiagnostics() {
  const [copied, setCopied] = useState(false);

  // Die Redirect URI - PRODUCTION URL, nicht Preview Sandbox
  const redirectUri = 'https://ai-support-agent-a417ffd8.base44.app/api/functions/gmailOAuthCallback';

  const copyToClipboard = () => {
    navigator.clipboard.writeText(redirectUri);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <Card className="bg-yellow-50 border-yellow-200 mb-6">
      <CardHeader>
        <CardTitle className="text-lg">🔧 Deine Redirect URI</CardTitle>
        <CardDescription>Kopiere diese exakte URI in Google Cloud Console</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="bg-white p-4 rounded border border-yellow-300 font-mono text-sm break-all mb-4">
          {redirectUri}
        </div>
        <Button 
          onClick={copyToClipboard}
          variant="outline"
          className="gap-2"
        >
          {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
          {copied ? 'Kopiert!' : 'In Zwischenablage'}
        </Button>
        
        <div className="mt-4 text-sm text-yellow-800 bg-yellow-100 p-3 rounded">
          <p className="font-semibold mb-2">So überprüfst du die Redirect URI:</p>
          <ol className="list-decimal ml-5 space-y-1">
            <li>Google Cloud Console öffnen</li>
            <li>APIs und Dienste → Anmeldedaten</li>
            <li>OAuth 2.0 Client ID (Web) klicken</li>
            <li>Unter "Autorisierte Weiterleitungs-URIs" die obige URI einfügen</li>
            <li>Speichern</li>
          </ol>
        </div>
      </CardContent>
    </Card>
  );
}