import React from "react";
import { Eye, RotateCw, Monitor, Smartphone } from "lucide-react";

export default function PortalPreviewHeader() {
  return (
    <div className="flex items-center justify-between border-b border-slate-200 px-4 py-3">
      <div className="flex items-center gap-2 text-slate-600">
        <Eye className="h-4 w-4" />
        <span className="text-sm">Live-Vorschau</span>
      </div>
      <div className="flex items-center gap-1.5">
        <div className="h-8 w-8 rounded-md border border-slate-300 bg-white inline-flex items-center justify-center text-slate-600">
          <RotateCw className="h-4 w-4" />
        </div>
        <div className="h-8 w-8 rounded-md border border-slate-300 bg-white inline-flex items-center justify-center text-slate-600">
          <Monitor className="h-4 w-4" />
        </div>
        <div className="h-8 w-8 rounded-md border border-slate-300 bg-white inline-flex items-center justify-center text-slate-600">
          <Smartphone className="h-4 w-4" />
        </div>
      </div>
    </div>
  );
}