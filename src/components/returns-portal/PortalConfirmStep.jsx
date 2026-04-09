import React from "react";
import { Button } from "@/components/ui/button";

export default function PortalConfirmStep({ summary, onSubmit, submitting, done }) {
  if (done) {
    return <div className="text-center space-y-2"><div className="text-lg font-semibold">Danke! 🎉</div><div className="text-sm text-slate-600">Deine Retoure wurde eingereicht.</div></div>;
  }
  return (
    <div className="space-y-4">
      <h2 className="text-lg font-semibold text-center">Bestätigung</h2>
      <div className="border rounded-lg p-3 text-sm space-y-2">
        <div><span className="text-slate-500">E-Mail:</span> {summary.email}</div>
        <div><span className="text-slate-500">Bestellnummer:</span> {summary.order_number}</div>
        <div><span className="text-slate-500">Artikel:</span> {summary.items.map(i=>`${i.title} x${i.quantity}`).join(', ')}</div>
        {summary.reason && <div><span className="text-slate-500">Grund:</span> {summary.reason}</div>}
        {summary.condition && <div><span className="text-slate-500">Zustand:</span> {summary.condition}</div>}
        <div><span className="text-slate-500">Option:</span> {summary.option}</div>
      </div>
      <div className="text-xs text-slate-500">So geht's weiter: Wir prüfen deine Anfrage und melden uns per E-Mail.</div>
      <Button className="w-full" onClick={onSubmit} disabled={submitting}>{submitting?"Wird gesendet...":"Retoure abschließen"}</Button>
    </div>
  );
}