import React, { useState } from 'react';
import { base44 } from '@/api/base44Client';
import { useQuery } from '@tanstack/react-query';
import { Card, CardContent } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Search, Download, RefreshCw, Package, Euro, Calendar } from 'lucide-react';
import { format } from 'date-fns';
import { de } from 'date-fns/locale';
import SearchInput from '@/components/ui/search-input';
import EmptyState from '@/components/ui/empty-state';

export default function ReturnsSheetTab() {
  const [searchTerm, setSearchTerm] = useState('');
  const [refundTypeFilter, setRefundTypeFilter] = useState('all');
  const [timeRange, setTimeRange] = useState('7');
  
  const today = format(new Date(), 'yyyy-MM-dd');
  const [customStartDate, setCustomStartDate] = useState('');
  const [customEndDate, setCustomEndDate] = useState(today);

  const { data: user } = useQuery({
    queryKey: ['user'],
    queryFn: () => base44.auth.me(),
  });

  const { data: userSettings = [] } = useQuery({
    queryKey: ['userSettings', user?.email],
    queryFn: async () => {
      if (!user) return [];
      return base44.entities.GlobalSettings.filter({ created_by: user.email });
    },
    enabled: !!user,
  });

  const workspace_id = userSettings[0]?.workspace_id;

  const { data: returns = [], isLoading, refetch } = useQuery({
    queryKey: ['returnsSheet', workspace_id],
    queryFn: async () => {
      if (!workspace_id) return [];
      return base44.entities.ReturnsSheet.filter({ workspace_id }, '-refund_number');
    },
    enabled: !!workspace_id,
  });

  const { data: allDecisionLogs = [] } = useQuery({
    queryKey: ['allDecisionLogs', workspace_id],
    queryFn: async () => {
      if (!workspace_id) return [];
      return base44.entities.AIDecisionLog.filter({ workspace_id });
    },
    enabled: !!workspace_id,
  });

  const now = new Date();
  let filterStartDate, filterEndDate;
  
  if (timeRange === 'custom' && customStartDate && customEndDate) {
    filterStartDate = new Date(customStartDate);
    filterEndDate = new Date(customEndDate);
    filterEndDate.setHours(23, 59, 59, 999);
  } else if (timeRange !== 'custom') {
    const daysAgo = new Date(now.getTime() - parseInt(timeRange) * 24 * 60 * 60 * 1000);
    filterStartDate = daysAgo;
    filterEndDate = now;
  } else {
    filterStartDate = new Date(0);
    filterEndDate = now;
  }
  
  const recentReturns = returns.filter(entry => {
    if (!entry.created_date) return false;
    const entryDate = new Date(entry.created_date);
    return entryDate >= filterStartDate && entryDate <= filterEndDate;
  });

  const filteredReturns = recentReturns.filter(entry => {
    const matchesSearch = 
      entry.order_number?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      entry.customer_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      entry.customer_email?.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesType = refundTypeFilter === 'all' || entry.refund_type === refundTypeFilter;
    return matchesSearch && matchesType;
  });

  const totalAmount = filteredReturns.reduce((sum, entry) => sum + (entry.refund_amount || 0), 0);
  
  const recentLogs = allDecisionLogs.filter(log => {
    if (log.mode !== 'Live') return false;
    if (!log.created_date) return false;
    const logDate = new Date(log.created_date);
    return logDate >= filterStartDate && logDate <= filterEndDate;
  });
  
  const returnsQuote = recentLogs.length > 0 ? (recentReturns.length / recentLogs.length) * 100 : 0;

  const exportToCSV = () => {
    const headers = [
      'Retouren-Nr.',
      'Bestellnummer',
      'Bestelldatum',
      'Rückerstattungstyp',
      'Zurückgesendet',
      'Lieferdatum',
      'Anfragedatum',
      'Kundenname',
      'Grund',
      'Produkt',
      'Erstattung %',
      'Erstattungsbetrag',
    ];

    const rows = filteredReturns.map(entry => [
      entry.refund_number,
      entry.order_number || '—',
      entry.order_date ? format(new Date(entry.order_date), 'dd.MM.yyyy', { locale: de }) : '—',
      entry.refund_type === 'FullRefund' ? 'Vollständig' : 'Teilweise',
      entry.returned_shipment ? 'ja' : 'nein',
      entry.delivery_date ? format(new Date(entry.delivery_date), 'dd.MM.yyyy', { locale: de }) : '—',
      entry.request_date ? format(new Date(entry.request_date), 'dd.MM.yyyy', { locale: de }) : '—',
      entry.customer_name || '—',
      entry.reason || '—',
      entry.refunded_product || '—',
      entry.refund_percentage ? `${entry.refund_percentage}%` : '—',
      entry.refund_amount ? `${entry.refund_amount.toFixed(2)}€` : '—',
    ]);

    const csvContent = [
      headers.join(','),
      ...rows.map(row => row.map(cell => `"${cell}"`).join(','))
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = `retouren-sheet-${format(new Date(), 'yyyy-MM-dd')}.csv`;
    link.click();
  };

  if (isLoading) {
    return <div className="text-slate-500 text-center py-12">Lade Retouren-Sheet...</div>;
  }

  return (
    <div className="space-y-4">
      {/* Summary Cards */}
      <div className="grid gap-4 md:grid-cols-3">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-slate-600 mb-1">Gesamt Retouren</p>
                <p className="text-3xl font-bold">{filteredReturns.length}</p>
              </div>
              <Package className="w-8 h-8 text-slate-400" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-slate-600 mb-1">Retorenquote</p>
                <p className="text-3xl font-bold">{returnsQuote.toFixed(1)}%</p>
              </div>
              <div className="w-8 h-8 text-slate-400">%</div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-slate-600 mb-1">Gesamtbetrag</p>
                <p className="text-3xl font-bold">€ {totalAmount.toFixed(2)}</p>
              </div>
              <Euro className="w-8 h-8 text-slate-400" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Filters */}
      <Card>
        <CardContent className="pt-6">
          <div className="flex flex-wrap gap-4">
            <div className="flex-1 min-w-[200px]">
              <SearchInput
                placeholder="Suche nach Bestellung oder Kunde..."
                value={searchTerm}
                onChange={setSearchTerm}
                debounceMs={300}
              />
            </div>

            <Select value={timeRange} onValueChange={setTimeRange}>
              <SelectTrigger className="w-40">
                <SelectValue placeholder="Zeitspanne" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="7">Letzte 7 Tage</SelectItem>
                <SelectItem value="14">Letzte 14 Tage</SelectItem>
                <SelectItem value="30">Letzte 30 Tage</SelectItem>
                <SelectItem value="90">Letzte 90 Tage</SelectItem>
                <SelectItem value="custom">Benutzerdefiniert</SelectItem>
              </SelectContent>
            </Select>

            {timeRange === 'custom' && (
              <>
                <div className="flex items-center gap-2">
                  <Calendar className="w-4 h-4 text-slate-400" />
                  <input
                    type="date"
                    value={customStartDate}
                    onChange={(e) => setCustomStartDate(e.target.value)}
                    className="px-3 py-2 border border-input rounded-md text-sm"
                    placeholder="Von"
                  />
                </div>
                <div className="flex items-center gap-2">
                  <Calendar className="w-4 h-4 text-slate-400" />
                  <input
                    type="date"
                    value={customEndDate}
                    onChange={(e) => setCustomEndDate(e.target.value)}
                    className="px-3 py-2 border border-input rounded-md text-sm"
                    placeholder="Bis"
                  />
                </div>
              </>
            )}

            <Select value={refundTypeFilter} onValueChange={setRefundTypeFilter}>
              <SelectTrigger className="w-48">
                <SelectValue placeholder="Rückerstattungstyp" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Alle Typen</SelectItem>
                <SelectItem value="FullRefund">Vollständig</SelectItem>
                <SelectItem value="PartialRefund">Teilweise</SelectItem>
              </SelectContent>
            </Select>

            <Button variant="outline" onClick={() => refetch()}>
              <RefreshCw className="w-4 h-4 mr-2" />
              Aktualisieren
            </Button>

            <Button onClick={exportToCSV} disabled={filteredReturns.length === 0}>
              <Download className="w-4 h-4 mr-2" />
              CSV
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Returns Table */}
      <Card>
        <CardContent className="pt-6">
          {filteredReturns.length === 0 ? (
            <EmptyState
              icon={searchTerm ? Search : Package}
              title="Keine Retouren gefunden"
              description={returns.length === 0 
                ? 'Es wurden noch keine Rückerstattungen durchgeführt.'
                : searchTerm 
                ? 'Keine Retouren entsprechen Ihrer Suche.'
                : 'Keine Retouren entsprechen den aktuellen Filterkriterien.'}
            />
          ) : (
            <div className="overflow-x-auto">
              <Table className="text-sm">
                <TableHeader>
                  <TableRow className="bg-slate-50">
                    <TableHead className="w-12 text-center">Nr.</TableHead>
                    <TableHead className="w-16 text-center">Zurückgesendet</TableHead>
                    <TableHead>Bestellnummer</TableHead>
                    <TableHead>Bestelldatum</TableHead>
                    <TableHead>Datum der Zustellung</TableHead>
                    <TableHead>Datum der Retourenanfrage</TableHead>
                    <TableHead>Name</TableHead>
                    <TableHead>Grund</TableHead>
                    <TableHead>Produkt</TableHead>
                    <TableHead className="text-center">in Prozent</TableHead>
                    <TableHead className="text-right">Rückerstattungssumme</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredReturns.map((entry) => (
                    <TableRow key={entry.id} className="border-b">
                      <TableCell className="font-semibold text-center">
                        {entry.refund_number}
                      </TableCell>
                      <TableCell className="text-center">
                        {entry.returned_shipment ? 
                          <span className="font-semibold text-green-700">ja</span> : 
                          <span className="font-semibold text-slate-400">x</span>
                        }
                      </TableCell>
                      <TableCell className="font-medium">
                        {entry.order_number || '—'}
                      </TableCell>
                      <TableCell>
                        {entry.order_date 
                          ? format(new Date(entry.order_date), 'd.MM', { locale: de })
                          : '—'}
                      </TableCell>
                      <TableCell>
                        {entry.delivery_date 
                          ? format(new Date(entry.delivery_date), 'd.MM', { locale: de })
                          : '—'}
                      </TableCell>
                      <TableCell>
                        {entry.request_date 
                          ? format(new Date(entry.request_date), 'd.MM', { locale: de })
                          : '—'}
                      </TableCell>
                      <TableCell>
                        {entry.customer_name || '—'}
                      </TableCell>
                      <TableCell>
                        {entry.reason || '—'}
                      </TableCell>
                      <TableCell>
                        {entry.refunded_product || '—'}
                      </TableCell>
                      <TableCell className="text-center font-semibold">
                        {entry.refund_percentage ? `${entry.refund_percentage}%` : '—'}
                      </TableCell>
                      <TableCell className="text-right font-semibold">
                        {entry.refund_amount ? `${entry.refund_amount.toFixed(2)}€` : '—'}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}