import React from "react";
import { Switch } from "@/components/ui/switch";
import { ShoppingBag, Truck, Package } from "lucide-react";

const PROVIDERS = {
  shopify: { Icon: ShoppingBag, color: "#95BF47" },
  dhl: { Icon: Truck, color: "#FFCC00" },
  "17track": { Icon: Package, color: "#0052D4" },
};

export default function AgentFunctionCallsTab({ functionCalls = [], onToggle }) {
  return (
    <div className="space-y-4">
      <div className="bg-white border border-slate-200 rounded-lg p-5">
        <h3 className="text-sm font-semibold text-slate-900 mb-1">System-Fähigkeiten</h3>
        <p className="text-xs text-slate-500">Der Agent darf nur Daten abfragen – keine Aktionen ausführen.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {functionCalls.map((fc) => {
          const provider = (fc.data?.provider || fc.provider || "").toLowerCase();
          const meta = PROVIDERS[provider] || { Icon: Package, color: "#888888" };
          const Icon = meta.Icon;
          const active = fc.data?.is_active || false;
          return (
            <div key={fc.id} className="bg-white border border-slate-200 rounded-xl p-5 flex flex-col h-full hover:shadow-sm transition-shadow">
              <div className="flex justify-between items-start mb-3">
                <div className="flex gap-3">
                  <div className="w-10 h-10 rounded-lg flex items-center justify-center" style={{ backgroundColor: `${meta.color}20`, color: meta.color }}>
                    <Icon className="w-5 h-5" />
                  </div>
                  <div>
                    <h4 className="text-[14px] font-bold text-slate-900 leading-tight mb-0.5">{fc.data?.name}</h4>
                    <div className="text-[12px] text-slate-500">{fc.data?.provider}</div>
                  </div>
                </div>
                <div className={`w-2 h-2 rounded-full mt-1 ${active ? 'bg-green-500' : 'bg-slate-300'}`}></div>
              </div>

              <p className="text-[13px] text-slate-600 leading-relaxed mb-6 flex-1">{fc.data?.description}</p>

              <div className="flex justify-between items-center mt-auto">
                <div className="flex gap-2">
                  <span className={`text-[10px] font-bold px-2 py-0.5 rounded uppercase tracking-wide ${active ? 'text-green-700 bg-green-50' : 'text-slate-500 bg-slate-100'}`}>
                    {active ? 'Aktiv' : 'Inaktiv'}
                  </span>
                  <span className="text-[10px] font-bold text-slate-600 bg-slate-100 px-2 py-0.5 rounded uppercase tracking-wide">{fc.data?.provider}</span>
                </div>
                <Switch checked={active} onCheckedChange={() => onToggle(fc)} />
              </div>
            </div>
          );
        })}
        {functionCalls.length === 0 && (
          <div className="bg-white border border-slate-200 rounded-xl p-6 text-sm text-slate-500">Keine Function Calls vorhanden.</div>
        )}
      </div>
    </div>
  );
}