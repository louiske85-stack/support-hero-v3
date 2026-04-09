import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { ArrowRight, Eye, Palette, Mail, Shield } from 'lucide-react';

type Props = { onAction?: (key: string) => void };

export default function PortalQuickActions({ onAction }: Props) {
  const actions = [
    { key: 'open', label: 'Portal öffnen', Icon: Eye },
    { key: 'design', label: 'Design anpassen', Icon: Palette },
    { key: 'emails', label: 'E-Mail Vorlagen', Icon: Mail },
    { key: 'restrictions', label: 'Einschränkungen', Icon: Shield },
  ];

  return (
    <Card className="rounded-xl shadow-sm">
      <CardHeader>
        <CardTitle className="text-base">Schnellaktionen</CardTitle>
      </CardHeader>
      <CardContent className="space-y-2">
        {actions.map(({ key, label, Icon }) => (
          <Button key={key} variant="outline" className="w-full justify-between group" onClick={() => onAction?.(key)}>
            <span className="flex items-center gap-2"><Icon className="h-4 w-4 text-slate-500" /> {label}</span>
            <ArrowRight className="h-4 w-4 text-slate-400 group-hover:text-violet-600" />
          </Button>
        ))}
      </CardContent>
    </Card>
  );
}