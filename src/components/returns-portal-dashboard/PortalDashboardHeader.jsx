import React from 'react';
import { Button } from '@/components/ui/button';
import { ExternalLink, Save } from 'lucide-react';

export default function PortalDashboardHeader({ onLive, onSave }) {
  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Retourenportal</h1>
        <p className="text-slate-500 text-sm">Design & Status im Überblick</p>
      </div>
      <div className="flex items-center gap-2">
        <Button variant="outline" onClick={onLive} className="gap-2 focus-visible:ring-purple-500">
          <ExternalLink className="h-4 w-4" /> Live ansehen
        </Button>
        <Button variant="secondary" onClick={onSave} className="gap-2 focus-visible:ring-purple-500">
          <Save className="h-4 w-4" /> Änderungen speichern
        </Button>
      </div>
    </div>
  );
}