import React from "react";

export default function StatusDot({ status, title }) {
  const s = (status || 'Disconnected').toString().toLowerCase();
  const kind = s === 'connected' ? 'Connected' : s === 'error' ? 'Error' : 'Disconnected';
  const label = title || (kind === 'Connected' ? 'Verbunden' : kind === 'Error' ? 'Fehler' : 'Nicht verbunden');
  const cls = kind === 'Connected'
    ? 'bg-emerald-500 shadow-[0_0_0_4px_rgba(16,185,129,0.18)]'
    : kind === 'Error'
    ? 'bg-red-500 shadow-[0_0_0_4px_rgba(239,68,68,0.18)]'
    : 'bg-slate-300';
  return (
    <span title={label} aria-label={label} className={`inline-block h-2.5 w-2.5 rounded-full ${cls} align-middle`} />
  );
}