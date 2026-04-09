import React from 'react';
import { Button } from '@/components/ui/button';

import { Download, RefreshCcw } from 'lucide-react';

export default function ReturnsHeader({ onRefresh, onExport }) {
  return (
    <div className="flex items-center justify-between">
      <div className="space-y-1">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Retouren</h1>
          <p className="text-slate-500 mt-1 text-sm">Verwalte Retouren, Umtausch & Erstattungen</p>
        </div>
      </div>
      <div className="flex items-center gap-2">
        <Button variant="outline" onClick={onRefresh} disabled={!onRefresh}>
          <RefreshCcw className="w-4 h-4 mr-2" /> Aktualisieren
        </Button>
        <Button onClick={onExport} disabled={!onExport}>
          <Download className="w-4 h-4 mr-2" /> Exportieren
        </Button>
      </div>
    </div>
  );
}