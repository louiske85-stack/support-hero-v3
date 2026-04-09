import React from "react";

export default function PortalOptionCard({ title, desc, selected, onSelect, disabled }) {
  return (
    <button disabled={disabled} onClick={onSelect} className={"text-left border rounded-lg p-3 w-full "+(selected?"border-slate-900":"border-slate-200 hover:border-slate-300")+(disabled?" opacity-50 cursor-not-allowed":"") }>
      <div className="font-medium text-sm">{title}</div>
      {desc && <div className="text-xs text-slate-500 mt-1">{desc}</div>}
    </button>
  );
}