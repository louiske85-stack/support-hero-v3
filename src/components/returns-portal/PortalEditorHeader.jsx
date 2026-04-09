import React from "react";

export default function PortalEditorHeader() {
  return (
    <div className="flex items-start justify-between py-6">
      <div>
        <h1 className="text-2xl font-semibold text-slate-900">Retourenportal</h1>
        <p className="text-sm text-slate-500 mt-1">Design & Status im Überblick</p>
      </div>
      <div className="flex items-center gap-2">
        <div className="inline-flex items-center rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-700 bg-white">Live ansehen</div>
        <div className="inline-flex items-center rounded-lg bg-primary text-white px-3 py-2 text-sm">Änderungen speichern</div>
      </div>
    </div>
  );
}