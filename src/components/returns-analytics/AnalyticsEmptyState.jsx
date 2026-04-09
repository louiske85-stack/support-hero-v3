import React from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { PackageOpen, Inbox } from 'lucide-react';

export default function AnalyticsEmptyState({ title = 'Keine Daten verfügbar', subtitle, icon = 'package' }) {
  const Icon = icon === 'inbox' ? Inbox : PackageOpen;
  return (
    <Card className="h-56 flex items-center justify-center bg-white/80">
      <CardContent className="text-center">
        <div className="mx-auto mb-3 h-10 w-10 rounded-full bg-slate-100 flex items-center justify-center">
          <Icon className="h-5 w-5 text-slate-500" />
        </div>
        <div className="text-sm font-medium text-slate-700">{title}</div>
        {subtitle && <div className="text-xs text-slate-500 mt-1">{subtitle}</div>}
      </CardContent>
    </Card>
  );
}