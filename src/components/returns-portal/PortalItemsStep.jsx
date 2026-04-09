import React from "react";
import { Button } from "@/components/ui/button";

export default function PortalItemsStep({ order, selected, setSelected, onNext }) {
  const toggle = (sku) => setSelected(prev => ({ ...prev, [sku]: prev[sku]? null : 1 }));
  const setQty = (sku, q) => setSelected(prev => ({ ...prev, [sku]: q }));
  const itemsChosen = Object.values(selected).filter(Boolean).length>0;
  return (
    <div className="space-y-4">
      <h2 className="text-lg font-semibold text-center">Artikel auswählen</h2>
      <div className="grid sm:grid-cols-2 gap-3">
        {order.items.map((it)=>{
          const qty = selected[it.sku];
          return (
            <div key={it.sku} className="border rounded-lg p-3 flex gap-3">
              <div className="w-16 h-16 bg-slate-100 rounded" />
              <div className="flex-1">
                <div className="text-sm font-medium">{it.title}</div>
                <div className="text-xs text-slate-500">{it.variant}</div>
                <div className="mt-2 flex items-center gap-2">
                  <button onClick={()=>toggle(it.sku)} className={"text-xs px-2 py-1 rounded border "+(qty?"border-slate-900":"border-slate-300")}>{qty?"Ausgewählt":"Zur Retoure"}</button>
                  {qty && it.quantity>1 && (
                    <select value={qty} onChange={e=>setQty(it.sku, Number(e.target.value))} className="text-xs border rounded px-2 py-1">
                      {Array.from({length: it.quantity}, (_,i)=>i+1).map(n=> <option key={n} value={n}>{n} Stk</option>)}
                    </select>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>
      <Button className="w-full" disabled={!itemsChosen} onClick={onNext}>Weiter</Button>
    </div>
  );
}