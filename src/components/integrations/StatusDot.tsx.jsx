import React from "react";

export type StatusKind = "Connected" | "Disconnected" | "Error" | "connected" | "disconnected" | "error";

const map = (s?: StatusKind): "Connected" | "Disconnected" | "Error" => {
  if (!s) return "Disconnected";
  const v = typeof s === "string" ? s.toLowerCase() : "disconnected";
  if (v === "connected") return "Connected";
  if (v === "error") return "Error";
  return "Disconnected";
};

export default function StatusDot({ status, title }: { status?: StatusKind; title?: string }) {
  const kind = map(status);
  const classes = {
    Connected: "bg-emerald-500 shadow-[0_0_0_4px_rgba(16,185,129,0.18)]",
    Disconnected: "bg-slate-300",
    Error: "bg-red-500 shadow-[0_0_0_4px_rgba(239,68,68,0.18)]",
  } as const;
  const label = title || (kind === "Connected" ? "Verbunden" : kind === "Error" ? "Fehler" : "Nicht verbunden");
  return (
    <span
      title={label}
      aria-label={label}
      className={`inline-block h-2.5 w-2.5 rounded-full ${classes[kind]} align-middle`}
    />
  );
}