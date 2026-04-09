import React from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import StatusDot from './StatusDot';

export default function SystemIntegrationCard({
  icon: Icon,
  title,
  subtitle,
  tags = [],
  status = 'disconnected',
  disabled = false,
  onConnect,
  onEdit
}) {
  const isConnected = status === 'connected';
  return (
    <Card className={`relative ${disabled ? 'opacity-60 border-dashed' : ''}`}>
      <div className="absolute top-4 right-4">
        <StatusDot status={disabled ? 'disconnected' : isConnected ? 'connected' : 'disconnected'} />
      </div>
      <CardContent className="p-5">
        <div className="flex items-start gap-3">
          <div className="h-12 w-12 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-center">
            <Icon className="h-7 w-7 object-contain text-slate-700" />
          </div>
          <div className="flex-1">
            <div className="font-semibold text-slate-900">{title}</div>
            <div className="text-sm text-slate-600 mt-0.5">{subtitle}</div>
            {tags?.length > 0 && (
              <div className="flex flex-wrap gap-1 mt-2">
                {tags.map((t, i) => (
                  <Badge key={i} variant="outline" className="text-[10px] uppercase tracking-wide">{t}</Badge>
                ))}
              </div>
            )}
            {!disabled && (
              <div className="mt-4">
                {isConnected ? (
                  <Button variant="outline" onClick={onEdit}>Bearbeiten</Button>
                ) : (
                  <Button className="bg-slate-900 hover:bg-slate-800" onClick={onConnect}>Verbinden</Button>
                )}
              </div>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}