import React, { useMemo } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Euro, Package, TrendingUp, AlertCircle } from 'lucide-react';
import { Badge } from '@/components/ui/badge';

// Demo-Daten wenn keine echten Daten vorhanden
const DEMO_RETOUREN = [
  { id: '1', refund_amount: 29.99, execution_status: 'Completed', refunded_product: 'Basic T-Shirt', reason: 'Passt nicht' },
  { id: '2', refund_amount: 149.99, execution_status: 'Completed', refunded_product: 'Winterjacke Premium', reason: 'Defekt' },
  { id: '3', refund_amount: 59.99, execution_status: 'Pending', refunded_product: 'Chino Hose', reason: 'Falscher Artikel' },
  { id: '4', refund_amount: 89.99, execution_status: 'NotExecuted', refunded_product: 'Sneaker Classic', reason: 'Gefällt nicht' },
  { id: '5', refund_amount: 79.99, execution_status: 'Completed', refunded_product: 'Pullover Wool', reason: 'Qualität' },
  { id: '6', refund_amount: 29.99, execution_status: 'Completed', refunded_product: 'Basic T-Shirt', reason: 'Passt nicht' },
  { id: '7', refund_amount: 29.99, execution_status: 'Completed', refunded_product: 'Basic T-Shirt', reason: 'Farbe anders' },
];

export default function RetourenAnalytics({ retouren }) {
  // Verwende Demo-Daten wenn keine echten vorhanden
  const displayRetouren = retouren.length > 0 ? retouren : DEMO_RETOUREN;
  
  const analytics = useMemo(() => {
    // Offenes Volumen (Retouren ohne Erstattung oder in Bearbeitung)
    const openReturns = displayRetouren.filter(r => 
      !r.execution_status || r.execution_status === 'Pending' || r.execution_status === 'NotExecuted'
    );
    const openVolume = openReturns.reduce((sum, r) => sum + (r.refund_amount || 0), 0);

    // Erstattungswert (bereits erstattete Beträge)
    const completedReturns = displayRetouren.filter(r => r.execution_status === 'Completed');
    const refundedValue = completedReturns.reduce((sum, r) => sum + (r.refund_amount || 0), 0);

    // Top Produkte
    const productCounts = {};
    displayRetouren.forEach(r => {
      if (r.refunded_product) {
        productCounts[r.refunded_product] = (productCounts[r.refunded_product] || 0) + 1;
      }
    });
    const topProducts = Object.entries(productCounts)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5)
      .map(([product, count]) => ({ product, count }));

    // Top Gründe
    const reasonCounts = {};
    displayRetouren.forEach(r => {
      if (r.reason) {
        reasonCounts[r.reason] = (reasonCounts[r.reason] || 0) + 1;
      }
    });
    const topReasons = Object.entries(reasonCounts)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5)
      .map(([reason, count]) => ({ reason, count }));

    return {
      openVolume,
      openCount: openReturns.length,
      refundedValue,
      refundedCount: completedReturns.length,
      topProducts,
      topReasons,
    };
  }, [displayRetouren]);

  return (
    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
      {/* Offenes Volumen */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">Offenes Volumen</CardTitle>
          <AlertCircle className="h-4 w-4 text-orange-600" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold">€{analytics.openVolume.toFixed(2)}</div>
          <p className="text-xs text-muted-foreground">
            {analytics.openCount} offene Retoure{analytics.openCount !== 1 ? 'n' : ''}
          </p>
        </CardContent>
      </Card>

      {/* Erstattungswert */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">Erstattungswert</CardTitle>
          <Euro className="h-4 w-4 text-green-600" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold">€{analytics.refundedValue.toFixed(2)}</div>
          <p className="text-xs text-muted-foreground">
            {analytics.refundedCount} erstattet
          </p>
        </CardContent>
      </Card>

      {/* Top-Produkte */}
      <Card className="md:col-span-2 lg:col-span-1">
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">Top-Produkte</CardTitle>
          <Package className="h-4 w-4 text-blue-600" />
        </CardHeader>
        <CardContent>
          <div className="space-y-2">
            {analytics.topProducts.slice(0, 3).map((item, idx) => (
              <div key={idx} className="flex items-center justify-between text-xs">
                <span className="truncate max-w-[150px]">{item.product}</span>
                <Badge variant="secondary">{item.count}</Badge>
              </div>
            ))}
            {analytics.topProducts.length === 0 && (
              <p className="text-xs text-muted-foreground">Keine Daten</p>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Top-Gründe */}
      <Card className="md:col-span-2 lg:col-span-1">
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">Top-Gründe</CardTitle>
          <TrendingUp className="h-4 w-4 text-purple-600" />
        </CardHeader>
        <CardContent>
          <div className="space-y-2">
            {analytics.topReasons.slice(0, 3).map((item, idx) => (
              <div key={idx} className="flex items-center justify-between text-xs">
                <span className="truncate max-w-[150px]">{item.reason}</span>
                <Badge variant="secondary">{item.count}</Badge>
              </div>
            ))}
            {analytics.topReasons.length === 0 && (
              <p className="text-xs text-muted-foreground">Keine Daten</p>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}