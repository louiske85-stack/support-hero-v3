import React from "react";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";

export default function StoreProfileProgress({ total, answered, canSave, onSave, onSkip }) {
  const pct = total > 0 ? Math.round((answered / total) * 100) : 0;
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
        <Button disabled={!canSave} onClick={onSave}>Speichern</Button>
      </div>
    </div>
  );
}