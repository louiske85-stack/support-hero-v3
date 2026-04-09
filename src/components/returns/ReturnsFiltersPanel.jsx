import React from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Button } from '@/components/ui/button';
import { Search, X } from 'lucide-react';

export default function ReturnsFiltersPanel({
  search,
  onSearchChange,
  status,
  onStatusChange,
  decision,
  onDecisionChange,
  dateFrom,
  dateTo,
  onDateChange,
  onReset,
}) {
  return (
    <Card>
      <CardContent className="pt-6">
        <div className="grid gap-4 md:grid-cols-12">
          <div className="md:col-span-5">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
              <Input
                placeholder="Retouren durchsuchen…"
                value={search || ''}
                onChange={(e) => onSearchChange && onSearchChange(e.target.value)}
                className="pl-10"
              />
            </div>
          </div>

          <div className="md:col-span-2">
            <Select value={status} onValueChange={(v) => onStatusChange && onStatusChange(v)}>
              <SelectTrigger>
                <SelectValue placeholder="Status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="Alle">Alle</SelectItem>
                <SelectItem value="Angemeldet">Angemeldet</SelectItem>
                <SelectItem value="In Prüfung">In Prüfung</SelectItem>
                <SelectItem value="Auf Hold">Auf Hold</SelectItem>
                <SelectItem value="Genehmigt">Genehmigt</SelectItem>
                <SelectItem value="Erstattet">Erstattet</SelectItem>
                <SelectItem value="Abgelehnt">Abgelehnt</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="md:col-span-2">
            <Select value={decision} onValueChange={(v) => onDecisionChange && onDecisionChange(v)}>
              <SelectTrigger>
                <SelectValue placeholder="Entscheidung" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="Alle">Alle</SelectItem>
                <SelectItem value="Auto">Auto</SelectItem>
                <SelectItem value="Manuell">Manuell</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="md:col-span-2 grid grid-cols-2 gap-2">
            <Input type="date" value={dateFrom || ''} onChange={(e) => onDateChange && onDateChange({ from: e.target.value, to: dateTo })} />
            <Input type="date" value={dateTo || ''} onChange={(e) => onDateChange && onDateChange({ from: dateFrom, to: e.target.value })} />
          </div>

          <div className="md:col-span-1 flex justify-end">
            <Button variant="ghost" className="text-slate-600" onClick={onReset} disabled={!onReset}>
              <X className="w-4 h-4 mr-2" /> Filter zurücksetzen
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}