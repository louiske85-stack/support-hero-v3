import React from "react";

export default function PortalEditorTabs() {
  return (
    <div className="border-b border-slate-200">
      <div className="flex items-center gap-6 text-sm">
        <span className="px-1 py-3 text-slate-500 hover:text-slate-700 cursor-default">Retouren</span>
        <span className="px-1 py-3 text-primary border-b-2 border-primary cursor-default">Retouren Seite</span>
        <span className="px-1 py-3 text-slate-500 hover:text-slate-700 cursor-default">Analytics</span>
        <span className="px-1 py-3 text-slate-500 hover:text-slate-700 cursor-default">Einstellungen</span>
      </div>
    </div>
  );
}