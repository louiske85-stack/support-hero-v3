import React from 'react';
import { Card, CardContent, CardFooter } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import ReturnsEmptyState from './ReturnsEmptyState';

function statusVariant(s) {
  switch (s) {
    case 'Angemeldet':
    case 'In Prüfung':
      return 'outline';
    case 'Auf Hold':
      return 'secondary';
    case 'Genehmigt':
    case 'Erstattet':
      return 'default';
    case 'Abgelehnt':
      return 'destructive';
    default:
      return 'outline';
  }
}

export default function ReturnsTable({ returns, isLoading, onRefresh, pagination }) {
  return (
    <Card>
      <CardContent className="pt-6">
        {(!returns || returns.length === 0) ? (
          <ReturnsEmptyState onRefresh={onRefresh} />
        ) : (
          <div className="overflow-x-auto">
            <Table className="text-sm">
              <TableHeader>
                <TableRow className="bg-slate-50">
                  <TableHead>ID</TableHead>
                  <TableHead>Bestellung</TableHead>
                  <TableHead>Anmeldedatum</TableHead>
                  <TableHead>Kunde</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Artikel</TableHead>
                  <TableHead>Erstattung</TableHead>
                  <TableHead>Entscheidung</TableHead>
                  <TableHead>Erstattungstyp</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {returns.map((r) => (
                  <TableRow key={r.id} className="border-b">
                    <TableCell className="font-medium">{r.refund_number ?? r.id}</TableCell>
                    <TableCell>{r.order_number || '—'}</TableCell>
                    <TableCell>{r.request_date ? new Date(r.request_date).toLocaleDateString('de-DE') : '—'}</TableCell>
                    <TableCell>{r.customer_name || '—'}</TableCell>
                    <TableCell>
                      <Badge variant={statusVariant(r.status)}>{r.status || '—'}</Badge>
                    </TableCell>
                    <TableCell>{r.items_count ?? '—'}</TableCell>
                    <TableCell>{typeof r.refund_amount === 'number' ? `${r.refund_amount.toFixed(2)}€` : '—'}</TableCell>
                    <TableCell>{r.decision || '—'}</TableCell>
                    <TableCell>{r.refund_type === 'FullRefund' ? 'Vollständig' : (r.refund_type === 'PartialRefund' ? 'Teilweise' : '—')}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        )}
      </CardContent>
      {pagination && (
        <CardFooter className="flex justify-end">
          {pagination}
        </CardFooter>
      )}
    </Card>
  );
}