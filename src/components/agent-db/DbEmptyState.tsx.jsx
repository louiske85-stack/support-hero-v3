import React from "react";
import { Button } from "@/components/ui/button";
import { Database } from "lucide-react";

export default function DbEmptyState({ onStart }) {
  return (
    <div className="bg-white border border-slate-200 rounded-xl p-8 text-center">
      <Database className="w-8 h-8 mx-auto mb-3 text-slate-400" />
      <h3 className="text-lg font-semibold text-slate-900">Noch keine Basis-SOPs</h3>
      <p className="text-sm text-slate-500 mt-1">Starte den Setup-Assistenten, um die Datenbank zu füllen.</p>
      <div className="mt-4">
        <Button onClick={onStart} className="bg-indigo-600 hover:bg-indigo-700">Datenbank-Setup starten</Button>
      </div>
    </div>
  );
}