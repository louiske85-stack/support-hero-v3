import React from 'react';
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group';

export default function ReturnsAnalyticsSegment({ value, onChange }) {
  const items = [
    { value: 'overview', label: 'Übersicht' },
    { value: 'lco', label: 'Last-Chance-Offers' },
    { value: 'ops', label: 'Operations' },
    { value: 'customers', label: 'Kunden' },
    { value: 'products', label: 'Produkte' },
  ];
  return (
    <div className="bg-white rounded-xl border p-2">
      <ToggleGroup type="single" value={value} onValueChange={(v) => v && onChange(v)} className="flex flex-wrap gap-2">
        {items.map((it) => (
          <ToggleGroupItem
            key={it.value}
            value={it.value}
            className="data-[state=on]:bg-purple-50 data-[state=on]:border-purple-300 border rounded-full px-4 py-2 text-sm"
          >
            {it.label}
          </ToggleGroupItem>
        ))}
      </ToggleGroup>
    </div>
  );
}