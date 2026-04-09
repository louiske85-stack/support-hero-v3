import React from 'react';
import { Package } from 'lucide-react';
import { Button } from '@/components/ui/button';

export default function ReturnsEmptyState({ onRefresh }) {
  return (
    <div className="text-center py-12">
      <Package className="w-16 h-16 text-slate-300 mx-auto mb-4" />
      <h3 className="text-lg font-semibold text-slate-900 mb-1">Keine Retouren gefunden</h3>
      <p className="text-slate-500 mb-4">Passe Filter an oder aktualisiere die Liste.</p>
      {onRefresh && (
        <Button variant="outline" onClick={onRefresh}>Aktualisieren</Button>
      )}
    </div>
  );
}