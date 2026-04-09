import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Mail, Loader2, AlertCircle, CheckCircle2 } from 'lucide-react';
import { base44 } from '@/api/base44Client';
import { toast } from 'sonner';
import { useQueryClient } from '@tanstack/react-query';

export default function GmailConnectForm({ onConnected }) {
  const queryClient = useQueryClient();
  const [isConnecting, setIsConnecting] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [step, setStep] = useState('form'); // form, testing, success, error

  const handleConnect = async (e) => {
    e.preventDefault();
    setIsConnecting(true);
    setStep('form');

    try {
      const response = await base44.functions.invoke('gmailConnect', { 
        shop_id: 'default',
        email,
        password
      });

      if (response.data.success) {
        setStep('testing');
        
        // Run test call
        const testResponse = await base44.functions.invoke('gmailTestCall', {
          integration_account_id: response.data.integration_account_id
        });

        if (testResponse.data.success) {
          setStep('success');
          toast.success('Gmail erfolgreich verbunden! ✓');
          queryClient.invalidateQueries({ queryKey: ['integration_accounts'] });
          onConnected?.();
          setEmail('');
          setPassword('');
          setTimeout(() => setStep('form'), 2000);
        } else {
          setStep('error');
          toast.error(testResponse.data.error || 'Test fehlgeschlagen');
        }
      } else {
        setStep('error');
        toast.error(response.data.error);
      }
    } catch (error) {
      setStep('error');
      toast.error(error.message || 'Verbindung fehlgeschlagen');
    } finally {
      setIsConnecting(false);
    }
  };

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center gap-3">
          <Mail className="h-8 w-8 text-blue-600" />
          <div>
            <CardTitle>Gmail verbinden</CardTitle>
            <CardDescription>Stelle dein Gmail-Konto mit Support-Hero her</CardDescription>
          </div>
        </div>
      </CardHeader>

      <CardContent>
        {step === 'form' && (
          <form onSubmit={handleConnect} className="space-y-4">
            <div>
              <Label htmlFor="email">Gmail E-Mail</Label>
              <Input
                id="email"
                type="email"
                placeholder="dein.email@gmail.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                disabled={isConnecting}
              />
            </div>

            <div>
              <Label htmlFor="password">Gmail Passwort</Label>
              <Input
                id="password"
                type="password"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                disabled={isConnecting}
              />
            </div>

            <Button 
              type="submit" 
              className="w-full"
              disabled={isConnecting || !email || !password}
            >
              {isConnecting ? (
                <>
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  Verbinde...
                </>
              ) : (
                <>
                  <Mail className="h-4 w-4 mr-2" />
                  Gmail verbinden
                </>
              )}
            </Button>
          </form>
        )}

        {step === 'testing' && (
          <div className="flex items-center justify-center py-8">
            <Loader2 className="h-8 w-8 animate-spin text-blue-600 mr-3" />
            <span className="text-sm text-muted-foreground">Teste Verbindung...</span>
          </div>
        )}

        {step === 'success' && (
          <div className="flex items-center justify-center py-8 space-x-3">
            <CheckCircle2 className="h-8 w-8 text-green-600" />
            <span className="text-sm font-medium">Gmail erfolgreich verbunden</span>
          </div>
        )}

        {step === 'error' && (
          <div className="flex items-start space-x-3 p-3 bg-red-50 rounded-lg">
            <AlertCircle className="h-5 w-5 text-red-600 flex-shrink-0 mt-0.5" />
            <div className="text-sm text-red-700">
              <p className="font-medium">Verbindung fehlgeschlagen</p>
              <p className="text-xs mt-1">Prüfe E-Mail und Passwort. Bei 2FA nutze App-Passwort.</p>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}