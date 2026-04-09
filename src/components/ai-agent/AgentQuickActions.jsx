import React from "react";
import { Zap, Play, Database, ArrowRight } from "lucide-react";

export default function AgentQuickActions({ onNavigate }) {
  return (
    <div className="bg-gradient-to-br from-slate-50 to-slate-100 rounded-xl border border-slate-200 p-6">
      <h3 className="text-sm font-semibold text-slate-700 uppercase tracking-wider mb-4">
        Nächste Schritte
      </h3>
      
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        
        {/* Primary Action */}
        <button 
          onClick={() => onNavigate?.("optimierung")}
          className="flex items-center gap-4 p-4 bg-violet-600 hover:bg-violet-700 text-white rounded-xl transition-all shadow-lg hover:shadow-xl group"
        >
          <div className="w-12 h-12 rounded-xl bg-white/20 flex items-center justify-center flex-shrink-0 group-hover:scale-110 transition-transform">
            <Zap className="w-6 h-6" />
          </div>
          <div className="text-left flex-1">
            <div className="font-semibold mb-0.5">Optimierung öffnen</div>
            <div className="text-xs text-violet-100">Agent verbessern</div>
          </div>
          <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
        </button>
        
        {/* Secondary Actions */}
        <button 
          onClick={() => onNavigate?.("test")}
          className="flex items-center gap-4 p-4 bg-white hover:bg-slate-50 border border-slate-200 rounded-xl transition-all group"
        >
          <div className="w-12 h-12 rounded-xl bg-slate-100 flex items-center justify-center flex-shrink-0">
            <Play className="w-6 h-6 text-slate-600" />
          </div>
          <div className="text-left flex-1">
            <div className="font-semibold text-slate-900 mb-0.5">Test starten</div>
            <div className="text-xs text-slate-500">Agent testen</div>
          </div>
          <ArrowRight className="w-5 h-5 text-slate-400 group-hover:translate-x-1 transition-transform" />
        </button>
        
        <button 
          onClick={() => onNavigate?.("datenbank")}
          className="flex items-center gap-4 p-4 bg-white hover:bg-slate-50 border border-slate-200 rounded-xl transition-all group"
        >
          <div className="w-12 h-12 rounded-xl bg-slate-100 flex items-center justify-center flex-shrink-0">
            <Database className="w-6 h-6 text-slate-600" />
          </div>
          <div className="text-left flex-1">
            <div className="font-semibold text-slate-900 mb-0.5">Datenbank ansehen</div>
            <div className="text-xs text-slate-500">SOPs verwalten</div>
          </div>
          <ArrowRight className="w-5 h-5 text-slate-400 group-hover:translate-x-1 transition-transform" />
        </button>
        
      </div>
    </div>
  );
}