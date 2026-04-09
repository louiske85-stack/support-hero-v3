import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Clock, PauseCircle, CheckCircle2, CreditCard } from 'lucide-react';

function countByStatus(returns) {
  const result = { Offen: 0, Hold: 0, Genehmigt: 0, Erstattet: 0 };
  if (!Array.isArray(returns)) return result;
  // Best-effort, ohne Logikänderungen: nur vorhandenes Feld "status" nutzen, sonst 0
  for (const r of returns) {
    const s = r?.status;
    if (s === 'Angemeldet' || s === 'In Prüfung') result.Offen += 1;
    else if (s === 'Auf Hold') result.Hold += 1;
    else if (s === 'Genehmigt') result.Genehmigt += 1;
    else if (s === 'Erstattet') result.Erstattet += 1;
  }
  return result;
}

export default function ReturnsKpiRow({ returns }) {
  const counts = countByStatus(returns);
  const items = [
    { title: 'Offen', value: counts.Offen, icon: Clock },
    { title: 'Auf Hold', value: counts.Hold, icon: PauseCircle },
    { title: 'Genehmigt', value: counts.Genehmigt, icon: CheckCircle2 },
    { title: 'Erstattet', value: counts.Erstattet, icon: CreditCard },
  ];

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
      {items.map(({ title, value, icon: Icon }) => (
        <Card key={title} className="overflow-hidden">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-slate-600">{title}</CardTitle>
            <div className="w-9 h-9 rounded-lg bg-slate-100 flex items-center justify-center">
              <Icon className="w-5 h-5 text-slate-600" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">{Number.isFinite(value) ? value : 0}</div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}