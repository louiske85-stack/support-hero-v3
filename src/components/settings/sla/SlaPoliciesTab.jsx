import React, { useState } from 'react';
import { Plus, GripVertical, Pencil, Trash2 } from 'lucide-react';

const PRIO_META = [
  { key: 'urgent', label: 'Urgent', color: '#EF4444' },
  { key: 'high', label: 'High', color: '#F59E0B' },
  { key: 'medium', label: 'Medium', color: '#645CFF' },
  { key: 'low', label: 'Low', color: '#94A3B8' },
];

const DEMO_POLICIES = [
  {
    id: '1', name: 'VIP Kunden', description: 'Für Kunden mit CLTV > 500€', isFallback: false, businessHours: true,
    targets: {
      urgent: { firstReply: '15 Min.', resolution: '1 Std.' },
      high: { firstReply: '30 Min.', resolution: '4 Std.' },
      medium: { firstReply: '1 Std.', resolution: '8 Std.' },
      low: { firstReply: '4 Std.', resolution: '24 Std.' },
    },
  },
  {
    id: '2', name: 'Standard', description: 'Standard SLA für alle Anfragen', isFallback: true, businessHours: true,
    targets: {
      urgent: { firstReply: '1 Std.', resolution: '4 Std.' },
      high: { firstReply: '2 Std.', resolution: '8 Std.' },
      medium: { firstReply: '4 Std.', resolution: '24 Std.' },
      low: { firstReply: '8 Std.', resolution: '48 Std.' },
    },
  },
];

function PolicyRow({ policy }) {
  const [hov, setHov] = useState(false);
  return (
    <div
      className="flex items-center gap-3 px-4 py-3 border-b border-border last:border-b-0 transition-colors"
      style={{ background: hov ? '#FAFAFA' : 'transparent' }}
      onMouseEnter={() => setHov(true)}
      onMouseLeave={() => setHov(false)}
    >
      <GripVertical size={14} className="text-border cursor-grab flex-shrink-0" />

      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2">
          <span className="text-[13px] font-medium text-foreground">{policy.name}</span>
          {policy.isFallback && (
            <span className="text-[10px] font-medium px-1.5 py-0.5 rounded bg-amber-50 text-amber-700">Fallback</span>
          )}
          {policy.businessHours && (
            <span className="text-[10px] font-medium px-1.5 py-0.5 rounded bg-muted text-muted-foreground">BH</span>
          )}
        </div>
        {policy.description && (
          <p className="text-[12px] text-muted-foreground mt-0.5 m-0">{policy.description}</p>
        )}
      </div>

      <div className="flex gap-5 flex-shrink-0">
        {PRIO_META.map(p => {
          const t = policy.targets?.[p.key];
          return (
            <div key={p.key} className="flex flex-col items-center min-w-[52px]">
              <span className="text-[10px] text-muted-foreground mb-0.5">{p.label}</span>
              <span className="text-[12px] font-semibold text-foreground">{t?.firstReply || '—'}</span>
              <span className="text-[10px] text-muted-foreground">{t?.resolution || '—'}</span>
            </div>
          );
        })}
      </div>

      <div className="flex gap-0.5 flex-shrink-0 ml-2" style={{ opacity: hov ? 1 : 0, transition: 'opacity 100ms' }}>
        <button className="p-1.5 bg-transparent border-0 cursor-pointer text-muted-foreground hover:text-foreground rounded transition-colors">
          <Pencil size={13} />
        </button>
        <button className="p-1.5 bg-transparent border-0 cursor-pointer text-muted-foreground hover:text-destructive rounded transition-colors">
          <Trash2 size={13} />
        </button>
      </div>
    </div>
  );
}

export default function SlaPoliciesTab() {
  const [policies] = useState(DEMO_POLICIES);

  return (
    <div>
      <div className="flex items-center justify-between mb-3">
        <p className="text-[12px] text-muted-foreground m-0">
          Policies werden in Reihenfolge geprüft — erste passende Policy gewinnt.
        </p>
        <button className="inline-flex items-center gap-1.5 px-3 py-1.5 text-[12px] font-medium text-white bg-primary border-0 rounded-md cursor-pointer hover:opacity-90 transition-opacity">
          <Plus size={13} /> Neue Policy
        </button>
      </div>

      <div className="border border-border rounded-lg bg-white overflow-hidden">
        {/* Table header */}
        <div className="flex items-center gap-3 px-4 py-2 bg-muted/50 border-b border-border">
          <div className="w-[14px]" />
          <div className="flex-1 text-[11px] font-medium text-muted-foreground uppercase tracking-wide">Policy</div>
          <div className="flex gap-5 flex-shrink-0">
            {PRIO_META.map(p => (
              <div key={p.key} className="flex items-center gap-1 min-w-[52px] justify-center">
                <span className="w-[5px] h-[5px] rounded-full flex-shrink-0" style={{ background: p.color }} />
                <span className="text-[10px] font-medium text-muted-foreground">{p.label}</span>
              </div>
            ))}
          </div>
          <div className="w-[60px] ml-2" />
        </div>

        {policies.map(p => (
          <PolicyRow key={p.id} policy={p} />
        ))}
      </div>

      <div className="mt-3 flex items-center gap-3 text-[11px] text-muted-foreground">
        <span>Erstantwort / Lösung pro Priorität</span>
      </div>
    </div>
  );
}