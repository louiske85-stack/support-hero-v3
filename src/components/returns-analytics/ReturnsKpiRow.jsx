import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Package, Euro, Clock, PauseCircle, Leaf, Percent } from 'lucide-react';

function Kpi({ title, value, sub, Icon }) {
  return (
    <Card className="relative overflow-hidden">
      <div className="absolute left-0 top-0 h-full w-0.5 bg-purple-200" />
      <CardHeader className="pb-2">
        <div className="flex items-start justify-between">
          <CardTitle className="text-xs uppercase tracking-wide text-slate-500">{title}</CardTitle>
          <div className="h-7 w-7 rounded-full bg-slate-100 flex items-center justify-center">
            <Icon className="h-4 w-4 text-slate-600" />
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <div className="text-2xl font-semibold text-slate-900">{value}</div>
        {sub && <div className="text-xs text-slate-500 mt-1">{sub}</div>}
      </CardContent>
    </Card>
  );
}

export default function ReturnsKpiRow({
  returnsCount = 0,
  refundedAmount = 0,
  openCount = 0,
  openAmount = 0,
  holdCount = 0,
  holdAmount = 0,
  lcoSavings = 0,
  lcoRate = 0,
  lcoAccepted = 0,
  lcoTotal = 0,
}) {
  const items = [
    { title: 'Retouren', value: String(returnsCount), Icon: Package },
    { title: 'Erstattungsvolumen', value: `€${refundedAmount.toFixed(2)}`, Icon: Euro },
    { title: 'Offen', value: String(openCount), sub: openAmount ? `€${openAmount.toFixed(2)}` : undefined, Icon: Clock },
    { title: 'Auf Hold', value: String(holdCount), sub: holdAmount ? `€${holdAmount.toFixed(2)}` : undefined, Icon: PauseCircle },
    { title: 'LCO Ersparnis', value: `€${lcoSavings.toFixed(2)}`, Icon: Leaf },
    { title: 'LCO Quote', value: `${lcoRate.toFixed(0)}%`, sub: `${lcoAccepted}/${lcoTotal} akzeptiert`, Icon: Percent },
  ];

  return (
    <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
      {items.map((it) => (
        <Kpi key={it.title} title={it.title} value={it.value} sub={it.sub} Icon={it.Icon} />
      ))}
    </div>
  );
}