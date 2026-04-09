import React from 'react';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Calendar, RefreshCcw } from 'lucide-react';

export default function ReturnsAnalyticsHeader({ period, onPeriodChange, onRefresh }) {
  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Retouren Analytics</h1>
        <p className="text-slate-500 text-sm">Retouren-Performance im Überblick</p>
      </div>
      <div className="flex items-center gap-2">
        <Select value={period} onValueChange={onPeriodChange}>
          <SelectTrigger className="w-40">
            <Calendar className="h-4 w-4 mr-2 text-slate-500" />
            <SelectValue placeholder="Zeitraum" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="7">Letzte 7 Tage</SelectItem>
            <SelectItem value="30">Letzte 30 Tage</SelectItem>
            <SelectItem value="90">Letzte 90 Tage</SelectItem>
          </SelectContent>
        </Select>
        <Button variant="outline" onClick={onRefresh} className="gap-2">
          <RefreshCcw className="h-4 w-4" /> Aktualisieren
        </Button>
      </div>
    </div>
  );
}