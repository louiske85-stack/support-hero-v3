import React from 'react';
import { Button } from '@/components/ui/button';
import { ExternalLink, Save } from 'lucide-react';

export default function PortalDashboardHeader({ onLive, onSave }) {
  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Retourenportal</h1>
        <p className="text-slate-500 text-sm">Design & Status im Überblick</p>
      </div>
      <div className="flex items-center gap-2">
        <Button variant="outline" size="sm" onClick={onLive} className="h-8 px-3 text-xs gap-1.5">
          <ExternalLink className="h-3.5 w-3.5" /> Live ansehen
        </Button>
        <button
          type="button"
          onClick={onSave}
          style={{
            display: 'inline-flex', alignItems: 'center', gap: 6,
            height: 32, padding: '0 12px',
            fontSize: 12, fontWeight: 500,
            color: '#FFFFFF',
            background: '#6366F1',
            border: 'none', borderRadius: 6,
            cursor: 'pointer',
            boxShadow: '0 1px 2px rgba(99,102,241,0.25)',
            transition: 'background 120ms ease',
          }}
          onMouseEnter={(e) => (e.currentTarget.style.background = '#4F46E5')}
          onMouseLeave={(e) => (e.currentTarget.style.background = '#6366F1')}
        >
          <Save size={14} strokeWidth={1.8} /> Speichern
        </button>
      </div>
    </div>
  );
}