import React, { useState } from 'react';
import { base44 } from '@/api/base44Client';
import { Button } from '@/components/ui/button';
import { Mail, Loader2 } from 'lucide-react';

export default function GmailOAuthConnect({ onConnected }) {
  const [isConnecting, setIsConnecting] = useState(false);
  const [error, setError] = useState('');

  const handleConnect = async () => {
    try {
      setIsConnecting(true);
      setError('');

      // Get OAuth URL from backend
      const response = await base44.functions.invoke('gmailOAuthConnect', {});
      const { authUrl } = response.data;

      // Open OAuth window
      const width = 500;
      const height = 600;
      const left = window.screenX + (window.outerWidth - width) / 2;
      const top = window.screenY + (window.outerHeight - height) / 2;

      const oauthWindow = window.open(
        authUrl,
        'Gmail OAuth',
        `width=${width},height=${height},left=${left},top=${top}`
      );

      // Listen for OAuth completion
      const interval = setInterval(() => {
        if (oauthWindow?.closed) {
          clearInterval(interval);
          setIsConnecting(false);
          // Callback will be handled by the parent component
          onConnected?.();
        }
      }, 500);

    } catch (err) {
      console.error('OAuth connect error:', err);
      setError(err.response?.data?.error || err.message || 'Verbindung fehlgeschlagen');
      setIsConnecting(false);
    }
  };

  return (
    <div className="space-y-4">
      <Button
        onClick={handleConnect}
        disabled={isConnecting}
        className="w-full h-12 bg-blue-600 hover:bg-blue-700 text-white"
      >
        {isConnecting ? (
          <>
            <Loader2 className="w-4 h-4 animate-spin mr-2" />
            Wird verbunden...
          </>
        ) : (
          <>
            <Mail className="w-4 h-4 mr-2" />
            Mit Google verbinden
          </>
        )}
      </Button>

      {error && (
        <div className="p-3 bg-red-50 border border-red-200 rounded-lg text-sm text-red-600">
          {error}
        </div>
      )}

      <p className="text-sm text-muted-foreground text-center">
        Ein neues Fenster öffnet sich für die Google-Authentifizierung
      </p>
    </div>
  );
}