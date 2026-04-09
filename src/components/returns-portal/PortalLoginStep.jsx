import React from "react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";

export default function PortalLoginStep({ settings, value, onChange, onNext }) {
  const reqOrder = settings?.restrictions?.order_number_required !== false;
  const valid = value.email && (!reqOrder || value.order_number);
  return (
    <div className="space-y-4">
      <div className="text-center">
        <h2 className="text-lg font-semibold">Retoure anmelden</h2>
        <p className="text-sm text-slate-500">Gib deine E-Mail und Bestellnummer ein</p>
      </div>
      <div className="grid gap-3">
        <div>
          <label className="block text-xs text-slate-600 mb-1">E-Mail-Adresse</label>
          <Input value={value.email} onChange={e=>onChange({ ...value, email: e.target.value })} placeholder="kunde@example.de" />
        </div>
        <div>
          <label className="block text-xs text-slate-600 mb-1">Bestellnummer{reqOrder&&" *"}</label>
          <Input value={value.order_number} onChange={e=>onChange({ ...value, order_number: e.target.value })} placeholder="#12345" />
        </div>
        <div className="rounded-lg border-2 border-dashed border-slate-200 h-16 flex items-center justify-center text-xs text-slate-500">Captcha (Platzhalter)</div>
      </div>
      <Button className="w-full" disabled={!valid} onClick={onNext}>Starten</Button>
    </div>
  );
}