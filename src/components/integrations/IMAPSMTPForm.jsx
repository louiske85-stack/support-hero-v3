import React, { useState } from 'react';
import { base44 } from '@/api/base44Client';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Separator } from '@/components/ui/separator';
import { Mail, Server, Lock, Info } from 'lucide-react';
import { toast } from 'sonner';

export default function IMAPSMTPForm({ onSuccess }) {
  const [formData, setFormData] = useState({
    email: '',
    password: '',
    imap_host: '',
    imap_port: '993',
    smtp_host: '',
    smtp_port: '587'
  });
  const [connecting, setConnecting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setConnecting(true);

    try {
      const response = await base44.functions.invoke('imapConnect', formData);
      toast.success('IMAP/SMTP erfolgreich verbunden!');
      if (onSuccess) onSuccess(response.data);
    } catch (error) {
      toast.error('Verbindung fehlgeschlagen: ' + error.message);
    } finally {
      setConnecting(false);
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Server className="w-5 h-5" />
          IMAP/SMTP Konfiguration
        </CardTitle>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-4">
          <Alert>
            <Info className="w-4 h-4" />
            <AlertDescription>
              Geben Sie Ihre E-Mail-Server-Einstellungen ein. Diese finden Sie in Ihren E-Mail-Provider Einstellungen.
            </AlertDescription>
          </Alert>

          <div className="grid md:grid-cols-2 gap-4">
            <div>
              <Label>E-Mail-Adresse</Label>
              <Input
                type="email"
                value={formData.email}
                onChange={(e) => setFormData({...formData, email: e.target.value})}
                placeholder="ihr-name@domain.com"
                required
              />
            </div>
            <div>
              <Label>Passwort / App-Passwort</Label>
              <Input
                type="password"
                value={formData.password}
                onChange={(e) => setFormData({...formData, password: e.target.value})}
                required
              />
            </div>
          </div>

          <Separator />

          <div className="grid md:grid-cols-2 gap-4">
            <div>
              <Label>IMAP Host</Label>
              <Input
                value={formData.imap_host}
                onChange={(e) => setFormData({...formData, imap_host: e.target.value})}
                placeholder="imap.gmail.com"
                required
              />
            </div>
            <div>
              <Label>IMAP Port</Label>
              <Input
                type="number"
                value={formData.imap_port}
                onChange={(e) => setFormData({...formData, imap_port: e.target.value})}
                placeholder="993"
              />
            </div>
          </div>

          <div className="grid md:grid-cols-2 gap-4">
            <div>
              <Label>SMTP Host</Label>
              <Input
                value={formData.smtp_host}
                onChange={(e) => setFormData({...formData, smtp_host: e.target.value})}
                placeholder="smtp.gmail.com"
                required
              />
            </div>
            <div>
              <Label>SMTP Port</Label>
              <Input
                type="number"
                value={formData.smtp_port}
                onChange={(e) => setFormData({...formData, smtp_port: e.target.value})}
                placeholder="587"
              />
            </div>
          </div>

          <Alert className="bg-blue-50 border-blue-200">
            <Lock className="w-4 h-4 text-blue-600" />
            <AlertDescription className="text-blue-900">
              <strong>Gmail Beispiel:</strong><br/>
              IMAP: imap.gmail.com:993<br/>
              SMTP: smtp.gmail.com:587<br/>
              Verwenden Sie ein App-Passwort, kein normales Passwort!
            </AlertDescription>
          </Alert>

          <Button type="submit" className="w-full" disabled={connecting}>
            {connecting ? 'Verbinde...' : 'IMAP/SMTP verbinden'}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}