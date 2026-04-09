import React from 'react';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Edit, ExternalLink } from 'lucide-react';
import { format } from 'date-fns';
import { de } from 'date-fns/locale';

// Demo-Daten wenn keine echten Daten vorhanden
const DEMO_RETOUREN = [
  { id: '1', refund_number: 12345, customer_name: 'Max Müller', customer_email: 'max@email.de', order_number: 'ORD-98765', refund_type: 'PartialRefund', refund_amount: 29.99, refund_percentage: 50, reason: 'Passt nicht', execution_status: 'Completed', request_date: '2026-01-29' },
  { id: '2', refund_number: 12344, customer_name: 'Lisa Schmidt', customer_email: 'lisa@email.de', order_number: 'ORD-98764', refund_type: 'FullRefund', refund_amount: 149.99, reason: 'Defekt', execution_status: 'Completed', request_date: '2026-01-28' },
  { id: '3', refund_number: 12343, customer_name: 'Tom Weber', customer_email: 'tom@email.de', order_number: 'ORD-98763', refund_type: 'PartialRefund', refund_amount: 59.99, refund_percentage: 30, reason: 'Falscher Artikel', execution_status: 'Pending', request_date: '2026-01-28' },
  { id: '4', refund_number: 12342, customer_name: 'Anna Berg', customer_email: 'anna@email.de', order_number: 'ORD-98762', refund_type: 'PartialRefund', refund_amount: 89.99, refund_percentage: 25, reason: 'Gefällt nicht', execution_status: 'NotExecuted', request_date: '2026-01-27' },
  { id: '5', refund_number: 12341, customer_name: 'Peter Schulz', customer_email: 'peter@email.de', order_number: 'ORD-98761', refund_type: 'FullRefund', refund_amount: 79.99, reason: 'Qualität', execution_status: 'Completed', request_date: '2026-01-27' },
];

export default function RetourenList({ retouren, onEdit, isLoading }) {
  if (isLoading) {
    return <div className="text-center py-8 text-muted-foreground">Lädt...</div>;
  }

  // Verwende Demo-Daten wenn keine echten vorhanden
  const displayRetouren = retouren.length > 0 ? retouren : DEMO_RETOUREN;

  const getStatusBadge = (status) => {
    const variants = {
      'NotExecuted': { variant: 'outline', label: 'Nicht ausgeführt' },
      'Pending': { variant: 'secondary', label: 'Ausstehend' },
      'Completed': { variant: 'default', label: 'Abgeschlossen' },
      'Failed': { variant: 'destructive', label: 'Fehlgeschlagen' },
    };
    const config = variants[status] || { variant: 'outline', label: status || 'Unbekannt' };
    return <Badge variant={config.variant}>{config.label}</Badge>;
  };

  const getRefundTypeBadge = (type) => {
    return type === 'PartialRefund' ? (
      <Badge variant="secondary">Teilrückerstattung</Badge>
    ) : (
      <Badge>Vollrückerstattung</Badge>
    );
  };

  return (
    <div className="overflow-x-auto">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Retoure #</TableHead>
            <TableHead>Kunde</TableHead>
            <TableHead>Bestellung</TableHead>
            <TableHead>Typ</TableHead>
            <TableHead>Betrag</TableHead>
            <TableHead>Grund</TableHead>
            <TableHead>Status</TableHead>
            <TableHead>Datum</TableHead>
            <TableHead className="text-right">Aktionen</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {displayRetouren.map((retoure) => (
            <TableRow key={retoure.id}>
              <TableCell className="font-medium">
                #{retoure.refund_number || 'N/A'}
              </TableCell>
              <TableCell>
                <div className="flex flex-col">
                  <span className="font-medium">{retoure.customer_name || 'N/A'}</span>
                  <span className="text-xs text-muted-foreground">{retoure.customer_email}</span>
                </div>
              </TableCell>
              <TableCell>{retoure.order_number || 'N/A'}</TableCell>
              <TableCell>{getRefundTypeBadge(retoure.refund_type)}</TableCell>
              <TableCell className="font-mono">
                €{(retoure.refund_amount || 0).toFixed(2)}
                {retoure.refund_percentage && (
                  <span className="text-xs text-muted-foreground ml-1">
                    ({retoure.refund_percentage}%)
                  </span>
                )}
              </TableCell>
              <TableCell className="max-w-[200px] truncate">
                {retoure.reason || 'N/A'}
              </TableCell>
              <TableCell>{getStatusBadge(retoure.execution_status)}</TableCell>
              <TableCell>
                {retoure.request_date 
                  ? format(new Date(retoure.request_date), 'dd.MM.yyyy', { locale: de })
                  : format(new Date(retoure.created_date), 'dd.MM.yyyy', { locale: de })
                }
              </TableCell>
              <TableCell className="text-right">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => onEdit(retoure)}
                >
                  <Edit className="w-4 h-4" />
                </Button>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}