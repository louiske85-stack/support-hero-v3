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
        <Button variant="outline" size="sm" onClick={onLive} className="h-8 px-3 text-xs gap-1.5">
          <ExternalLink className="h-3.5 w-3.5" /> Live ansehen
        </Button>
        <Button size="sm" onClick={onSave} className="h-8 px-3 text-xs gap-1.5">
          <Save className="h-3.5 w-3.5" /> Änderungen speichern
        </Button>
      </div>
    </div>
  );
}