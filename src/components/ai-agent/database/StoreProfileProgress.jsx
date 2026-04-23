import React from "react";
import { Save } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";

export default function StoreProfileProgress({ total, answered, canSave, onSave, onSkip }) {
  const pct = total > 0 ? Math.round((answered / total) * 100) : 0;
  const disabled = !canSave;
  return (
    <div className="bg-white border border-slate-200 rounded-lg p-4 flex items-center justify-between gap-4">
      <div className="flex-1">
        <div className="flex items-center justify-between mb-2">
          <span className="text-sm text-slate-600">Fortschritt</span>
          <span className="text-sm font-medium">{answered}/{total} ({pct}%)</span>
        </div>
        <Progress value={pct} />
      </div>
      <div className="flex gap-2">
        <Button variant="outline" onClick={onSkip}>Später</Button>
        <button
          type="button"
          onClick={onSave}
          disabled={disabled}
          style={{
            display: 'inline-flex', alignItems: 'center', gap: 6,
            height: 32, padding: '0 12px',
            fontSize: 12, fontWeight: 500,
            color: disabled ? '#94A3B8' : '#FFFFFF',
            background: disabled ? '#F1F5F9' : '#6366F1',
            border: 'none', borderRadius: 6,
            cursor: disabled ? 'not-allowed' : 'pointer',
            boxShadow: disabled ? 'none' : '0 1px 2px rgba(99,102,241,0.25)',
            transition: 'background 120ms ease, color 120ms ease',
          }}
          onMouseEnter={(e) => { if (!disabled) e.currentTarget.style.background = '#4F46E5'; }}
          onMouseLeave={(e) => { if (!disabled) e.currentTarget.style.background = '#6366F1'; }}
        >
          <Save size={14} strokeWidth={1.8} /> Speichern
        </button>
      </div>
    </div>
  );
}