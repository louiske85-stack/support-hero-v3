import React from "react";
import { GitBranch } from "lucide-react";

export default function DbSopList({ sops, onSelect }) {
  return (
    <div className="grid gap-3">
      {sops.map((s) => (
        <button
          key={s.id}
          onClick={() => onSelect(s)}
          className="text-left bg-white border border-slate-200 rounded-xl p-4 hover:shadow-sm"
        >
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <GitBranch className="w-5 h-5 text-slate-500" />
              <div>
                <div className="font-medium text-slate-900">{s.title}</div>
                <div className="text-xs text-slate-500">{s.category}</div>
              </div>
            </div>
            <div className="flex items-center gap-2">
              {s.status === "Aktiv" && (
                <span className="text-xs px-2 py-0.5 bg-green-100 text-green-700 rounded">Aktiv</span>
              )}
              {s.source === "DatabaseSetup" && (
                <span className="text-xs px-2 py-0.5 bg-slate-100 text-slate-700 rounded">Aus Setup</span>
              )}
            </div>
          </div>
        </button>
      ))}
    </div>
  );
}