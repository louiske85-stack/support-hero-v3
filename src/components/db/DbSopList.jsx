import React from "react";
import { Badge } from "@/components/ui/badge";

export default function DbSopList({ sops, onSelect }) {
  return (
    <div className="space-y-2">
      {sops.map((s) => (
        <button key={s.id} onClick={() => onSelect(s)} className="w-full text-left">
          <div className="bg-white border rounded-lg p-3 hover:shadow-sm">
            <div className="flex items-center justify-between">
              <div className="font-medium">{s.title}</div>
              <div className="flex items-center gap-2">
                <Badge variant="secondary">Aktiv</Badge>
                {s.source === "DatabaseSetup" && <Badge className="bg-violet-100 text-violet-700">Aus Setup</Badge>}
              </div>
            </div>
            <div className="text-xs text-slate-500 mt-1">Aktualisiert: {new Date(s.updatedAt).toLocaleString()}</div>
          </div>
        </button>
      ))}
      {sops.length === 0 && (
        <div className="text-sm text-slate-500">Keine SOPs in dieser Kategorie.</div>
      )}
    </div>
  );
}