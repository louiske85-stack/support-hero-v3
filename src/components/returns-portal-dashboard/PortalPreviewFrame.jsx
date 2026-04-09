import React from 'react';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { Globe } from 'lucide-react';
import { Button } from '@/components/ui/button';

export default function PortalPreviewFrame({ subdomain }) {
  return (
    <Card className="rounded-xl shadow-sm border-slate-200">
      <CardHeader className="border-b bg-slate-50/60">
        <div className="flex items-center justify-between text-sm text-slate-600">
          <div className="flex items-center gap-2">
            <div className="h-6 w-6 rounded-full bg-slate-200 flex items-center justify-center">
              <Globe className="h-3 w-3 text-slate-600" />
            </div>
            <span>https://{subdomain}.retoure-anmelden.de</span>
          </div>
          <button className="text-slate-600 hover:text-slate-900 underline-offset-2 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-purple-500 rounded">Öffnen</button>
        </div>
      </CardHeader>
      <CardContent>
        <div className="h-[440px] bg-slate-50 rounded-lg border border-slate-200 flex items-center justify-center">
          <div className="w-full max-w-sm rounded-xl border border-slate-200 bg-white shadow-sm p-6">
            <div className="mx-auto mb-4 h-12 w-12 rounded-full bg-slate-200" />
            <h3 className="text-lg font-semibold text-center mb-1">Retoure anmelden</h3>
            <p className="text-center text-sm text-slate-500 mb-5">Bitte geben Sie Ihre Daten ein.</p>
            <div className="space-y-3">
              <input disabled placeholder="E-Mail-Adresse" className="w-full h-9 rounded-md border border-slate-200 bg-slate-50 px-3 text-sm" />
              <input disabled placeholder="Bestellnummer" className="w-full h-9 rounded-md border border-slate-200 bg-slate-50 px-3 text-sm" />
              <div className="h-14 rounded-md border border-slate-200 bg-slate-50 flex items-center justify-center text-xs text-slate-500">Captcha</div>
              <Button variant="secondary" className="w-full" disabled>Weiter</Button>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}