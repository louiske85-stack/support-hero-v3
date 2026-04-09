import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Package, Euro, Clock, PauseCircle, CheckCircle2, XCircle } from 'lucide-react';

const itemsConfig = [
  { key: 'total', title: 'Retouren gesamt', Icon: Package, fmt: (v) => String(v || 0) },
  { key: 'refundedAmount', title: 'Erstattungsvolumen', Icon: Euro, fmt: (v) => `€${(v || 0).toFixed(2)}` },
  { key: 'open', title: 'Offen', Icon: Clock, fmt: (v) => String(v || 0) },
  { key: 'hold', title: 'Auf Hold', Icon: PauseCircle, fmt: (v) => String(v || 0) },
  { key: 'approved', title: 'Genehmigt', Icon: CheckCircle2, fmt: (v) => String(v || 0) },
  { key: 'declined', title: 'Abgelehnt', Icon: XCircle, fmt: (v) => String(v || 0) },
];

export default function KpiRowSimple({ values }) {
  return (
    <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-6">
      {itemsConfig.map(({ key, title, Icon, fmt }) => (
        <Card key={key} className="overflow-hidden border-slate-200 hover:border-violet-300/60 transition-colors shadow-sm">
          <CardHeader className="pb-2 flex items-start justify-between">
            <CardTitle className="text-xs uppercase tracking-wide text-slate-500">{title}</CardTitle>
            <div className="h-7 w-7 rounded-full bg-violet-50 text-violet-600 flex items-center justify-center border border-violet-100">
              <Icon className="h-4 w-4" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-semibold text-slate-900">{fmt(values?.[key])}</div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}