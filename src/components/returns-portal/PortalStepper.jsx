import React from "react";

export default function PortalStepper({ step }) {
  const steps = ["Login", "Artikel", "Angaben", "Option", "Bestätigung"];
  return (
    <div className="flex items-center justify-center gap-2 text-xs text-slate-600">
      {steps.map((s, i) => (
        <div key={s} className="flex items-center gap-2">
          <div className={"h-6 px-2 rounded-md border " + (i===step?"border-slate-900 text-slate-900":"border-slate-200 text-slate-500")}>{s}</div>
          {i<steps.length-1 && <div className="w-4 h-px bg-slate-200" />}
        </div>
      ))}
    </div>
  );
}