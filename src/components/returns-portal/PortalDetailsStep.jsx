import React from "react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";

export default function PortalDetailsStep({ settings, value, onChange, onNext }) {
  const cf = settings?.customer_fields || {};
  const needReason = cf.reasons?.enabled;
  const needCond = cf.item_condition?.enabled;
  const needPhotos = cf.proof_photos?.enabled;
  const requiredOk = (!cf.reasons?.required || value.reason) && (!cf.proof_photos?.required || (value.photos?.length>0));
  const reasons = cf.reasons?.options || [];
  const conditions = cf.item_condition?.options || [];
  return (
    <div className="space-y-4">
      <h2 className="text-lg font-semibold text-center">Angaben</h2>
      {needReason && (
        <div>
          <label className="block text-xs text-slate-600 mb-1">Grund{cf.reasons?.required && " *"}</label>
          <select value={value.reason||""} onChange={e=>onChange({ ...value, reason: e.target.value })} className="w-full border rounded h-9 px-2 text-sm">
            <option value="">Bitte wählen</option>
            {reasons.map(r=> <option key={r} value={r}>{r}</option>)}
            {cf.reasons?.allow_other && <option value="Sonstiges">Sonstiges</option>}
          </select>
          {cf.reasons?.other_requires_text && value.reason==="Sonstiges" && (
            <Input className="mt-2" placeholder="Bitte beschreiben" value={value.reason_text||""} onChange={e=>onChange({ ...value, reason_text: e.target.value })} />
          )}
        </div>
      )}
      {needCond && (
        <div>
          <label className="block text-xs text-slate-600 mb-1">Zustand</label>
          <select value={value.condition||""} onChange={e=>onChange({ ...value, condition: e.target.value })} className="w-full border rounded h-9 px-2 text-sm">
            <option value="">Bitte wählen</option>
            {conditions.map(c=> <option key={c} value={c}>{c}</option>)}
          </select>
        </div>
      )}
      {needPhotos && (
        <div>
          <label className="block text-xs text-slate-600 mb-1">Beweisfotos{cf.proof_photos?.required && " *"}</label>
          <div className="rounded-lg border-2 border-dashed border-slate-200 h-16 flex items-center justify-center text-xs text-slate-500">Upload (UI only)</div>
        </div>
      )}
      <Button className="w-full" disabled={!requiredOk} onClick={onNext}>Weiter</Button>
    </div>
  );
}