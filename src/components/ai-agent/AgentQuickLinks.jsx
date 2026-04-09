import React from "react";
import { Button } from "@/components/ui/button";
import { Zap, Play, Database } from "lucide-react";

export default function AgentQuickLinks({ onOpen }) {
  return (
    <div className="bg-slate-50 rounded-xl border border-slate-200 p-6">
      <h3 className="text-sm font-medium text-slate-500 uppercase tracking-wider mb-4">
        Schnellzugriff
      </h3>
      <div className="flex flex-wrap gap-3">
        <Button 
          onClick={() => onOpen?.("optimierung")} 
          className="bg-violet-600 text-white hover:bg-violet-700 shadow-sm gap-2"
        >
          <Zap className="w-4 h-4" /> Optimierung öffnen
        </Button>
        <Button 
          variant="outline" 
          onClick={() => onOpen?.("test")} 
          className="bg-white border-slate-300 text-slate-700 hover:bg-slate-50 gap-2"
        >
          <Play className="w-4 h-4" /> Test starten
        </Button>
        <Button 
          variant="outline" 
          onClick={() => onOpen?.("datenbank")} 
          className="bg-white border-slate-300 text-slate-700 hover:bg-slate-50 gap-2"
        >
          <Database className="w-4 h-4" /> Datenbank ansehen
        </Button>
      </div>
    </div>
  );
}