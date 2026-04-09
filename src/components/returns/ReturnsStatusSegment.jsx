import React from 'react';
import { Badge } from '@/components/ui/badge';
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group';

const OPTIONS = ['Alle','Angemeldet','In Prüfung','Auf Hold','Genehmigt','Erstattet','Abgelehnt'];

function buildCounts(returns) {
  const counts = Object.fromEntries(OPTIONS.map(o => [o, 0]));
  if (!Array.isArray(returns)) return counts;
  for (const r of returns) {
    const s = r?.status;
    if (OPTIONS.includes(s)) counts[s] += 1;
  }
  counts['Alle'] = Array.isArray(returns) ? returns.length : 0;
  return counts;
}

export default function ReturnsStatusSegment({ returns, status, onStatusChange }) {
  const counts = buildCounts(returns);
  return (
    <div className="w-full overflow-x-auto">
      <div className="inline-flex rounded-lg border p-1 bg-white">
        <ToggleGroup type="single" value={status} onValueChange={(v) => onStatusChange && v && onStatusChange(v)}>
          {OPTIONS.map((opt) => (
            <ToggleGroupItem key={opt} value={opt} className="px-3 py-1.5 text-sm">
              <span>{opt}</span>
              <Badge variant="secondary" className="ml-2">{counts[opt] || 0}</Badge>
            </ToggleGroupItem>
          ))}
        </ToggleGroup>
      </div>
    </div>
  );
}