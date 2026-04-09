import React from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import StatusDot from './StatusDot';

export default function ChannelCard({
  icon: Icon,
  title,
  subtitle,
  sender,
  badges = [],
  status = 'disconnected',
  onConnect,
  onEdit,
  onDelete,
}) {
  const isConnected = status === 'connected';
  const isError = status === 'error';
  const isGmail = (title || '').toLowerCase() === 'gmail';

  return (
    <Card className="relative border-slate-200 hover:shadow-sm transition">
      <div className="absolute top-4 right-4">
        <StatusDot status={isError ? 'error' : isConnected ? 'connected' : 'disconnected'} />
      </div>
      <CardContent className="p-5">
        <div className="flex items-start gap-3">
          <div className={(isGmail ? 'h-12 w-12 rounded-xl bg-slate-50 border border-slate-200' : 'w-10 h-10 rounded-lg bg-slate-100') + ' flex items-center justify-center'}>
            {isGmail ? <Icon className="h-7 w-7 object-contain" /> : <Icon className="w-5 h-5 text-slate-700" />}
          </div>
          <div className="flex-1">
            <div className="font-semibold text-slate-900">{title}</div>
            {subtitle && <div className="text-sm text-slate-600 mt-0.5">{subtitle}</div>}
            {sender && (
              <div className="text-xs text-slate-500 mt-1">Absender: {sender}</div>
            )}
            {badges?.length > 0 && (
              <div className="flex flex-wrap gap-1 mt-2">
                {badges.map((b, i) => (
                  <Badge key={i} variant="outline" className="text-[10px] uppercase tracking-wide">
                    {b}
                  </Badge>
                ))}
              </div>
            )}

            {isError && (
              <div className="text-xs text-red-600 mt-2">Verbindung fehlgeschlagen</div>
            )}

            <div className="flex items-center justify-between mt-4">
              {!isConnected ? (
                <Button onClick={onConnect} className="bg-slate-900 hover:bg-slate-800">{isError ? 'Erneut versuchen' : 'Verbinden'}</Button>
              ) : (
                <div className="flex gap-2">
                  <Button variant="outline" onClick={onEdit}>Bearbeiten</Button>
                  <Button variant="ghost" className="text-red-600 hover:bg-red-50" onClick={onDelete}>Löschen</Button>
                </div>
              )}
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}