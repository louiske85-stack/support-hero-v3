import React from "react";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";

export default function AgentTextTab({ tags = [], onToggleTagStatus }) {
  return (
    <div className="bg-white border border-slate-200 rounded-lg overflow-hidden">
      <div className="p-5 border-b border-slate-200">
        <h3 className="text-sm font-semibold text-slate-900">Text-Logik pro Tag</h3>
        <p className="text-xs text-slate-500">Steuert, ob Antworten automatisch gesendet oder als Entwurf erstellt werden.</p>
      </div>

      <div className="grid grid-cols-[200px_1fr_160px] px-5 py-3 bg-slate-50 border-b border-slate-200 text-[11px] font-semibold text-slate-500 uppercase tracking-wider">
        <div>Tag</div>
        <div>Beschreibung</div>
        <div className="text-right">Verhalten</div>
      </div>

      <div className="divide-y divide-slate-100">
        {tags.map((tag) => {
          const status = tag.data?.status === "active" ? "Auto-Send" : "Entwurf";
          const isActive = tag.data?.status === "active";
          return (
            <div key={tag.id} className="grid grid-cols-[200px_1fr_160px] px-5 py-4 items-center hover:bg-slate-50 transition-colors">
              <div className="text-[13px] font-medium text-slate-900">{tag.data?.name}</div>
              <div className="text-[13px] text-slate-500 pr-4">{tag.data?.description}</div>
              <div className="flex items-center justify-end gap-3">
                <Badge className={isActive ? "bg-green-50 text-green-700 border border-green-200" : "bg-amber-50 text-amber-700 border border-amber-200"}>
                  {status}
                </Badge>
                <Switch checked={isActive} onCheckedChange={(val) => onToggleTagStatus(tag, val)} />
              </div>
            </div>
          );
        })}
        {tags.length === 0 && (
          <div className="p-6 text-center text-sm text-slate-500">Keine Tags vorhanden.</div>
        )}
      </div>
    </div>
  );
}