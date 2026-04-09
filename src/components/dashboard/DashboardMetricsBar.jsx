import React from 'react';
import { TrendingUp, Clock, Zap } from 'lucide-react';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

export default function DashboardMetricsBar({ metrics, timeRange, onTimeRangeChange }) {
  return (
    <div className="flex gap-3 items-center">
      <Select value={timeRange} onValueChange={onTimeRangeChange}>
        <SelectTrigger className="w-32 h-9 text-xs">
          <SelectValue />
        </SelectTrigger>
        <SelectContent align="end">
          <SelectItem value="today">Heute</SelectItem>
          <SelectItem value="yesterday">Gestern</SelectItem>
          <SelectItem value="7">Letzte 7 Tage</SelectItem>
          <SelectItem value="30">Letzte 30 Tage</SelectItem>
          <SelectItem value="90">Letzte 90 Tage</SelectItem>
          <SelectItem value="lifetime">Gesamtzeit</SelectItem>
        </SelectContent>
      </Select>

      {/* Geld gespart */}
      <div className="bg-white rounded-lg border border-slate-200 p-3 flex items-center gap-2">
        <div className="w-6 h-6 rounded bg-green-50 flex items-center justify-center flex-shrink-0">
          <TrendingUp className="w-3.5 h-3.5 text-green-600" />
        </div>
        <div>
          <p className="text-xs text-slate-500 font-medium">Geld gespart</p>
          <p className="text-sm font-bold text-slate-900">{metrics.moneySaved}€</p>
        </div>
      </div>

      {/* Zeit gespart */}
      <div className="bg-white rounded-lg border border-slate-200 p-3 flex items-center gap-2">
        <div className="w-6 h-6 rounded bg-purple-50 flex items-center justify-center flex-shrink-0">
          <Clock className="w-3.5 h-3.5 text-purple-600" />
        </div>
        <div>
          <p className="text-xs text-slate-500 font-medium">Zeit gespart</p>
          <p className="text-sm font-bold text-slate-900">{metrics.hoursSaved}h</p>
        </div>
      </div>

      {/* Automatisiert */}
      <div className="bg-white rounded-lg border border-slate-200 p-3 flex items-center gap-2">
        <div className="w-6 h-6 rounded bg-blue-50 flex items-center justify-center flex-shrink-0">
          <Zap className="w-3.5 h-3.5 text-blue-600" />
        </div>
        <div>
          <p className="text-xs text-slate-500 font-medium">Automatisiert</p>
          <p className="text-sm font-bold text-slate-900">{metrics.autoSentCount}</p>
        </div>
      </div>
    </div>
  );
}