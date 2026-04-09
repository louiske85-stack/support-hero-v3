import React from 'react';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { Globe } from 'lucide-react';
import { Button } from '@/components/ui/button';

type Props = { subdomain: string };

export default function PortalPreview({ subdomain }: Props) {
  return (
    <Card className="rounded-xl shadow-sm">
      <CardHeader className="border-b bg-slate-50/50">
        <div className="flex items-center gap-2 text-sm text-slate-600">
          <div className="h-6 w-6 rounded-full bg-slate-200 flex items-center justify-center"><Globe className="h-3 w-3 text-slate-600" /></div>
          <span>https://{subdomain}.retoure-anmelden.de</span>
        </div>
      </CardHeader>
      <CardContent>
        <div className="h-[520px] bg-white flex items-center justify-center">
          <div className="w-full max-w-md border rounded-xl shadow-sm p-6">
            <div className="mx-auto mb-4 h-12 w-12 rounded-full bg-slate-100" />
            <h3 className="text-xl font-semibold text-center mb-1">Retoure anmelden</h3>
            <p className="text-center text-sm text-slate-500 mb-6">Bitte geben Sie Ihre Daten ein.</p>
            <div className="space-y-3">
              <input disabled placeholder="E-Mail-Adresse" className="w-full h-10 rounded-md border bg-slate-50 px-3 text-sm" />
              <input disabled placeholder="Bestellnummer" className="w-full h-10 rounded-md border bg-slate-50 px-3 text-sm" />
              <div className="h-16 rounded-md border bg-slate-50 flex items-center justify-center text-xs text-slate-500">Captcha</div>
              <Button className="w-full" disabled>Weiter</Button>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}