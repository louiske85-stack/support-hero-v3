import React from "react";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";

export default function ExampleTextarea({ value, onChange, example, rows = 4, className }) {
  return (
    <div className={cn("relative", className)}>
      <Textarea
        rows={rows}
        value={value}
        onChange={onChange}
        className="pr-3"
      />
      {(!value || String(value).trim().length === 0) && example && (
        <div className="pointer-events-none absolute inset-0 p-3 text-xs text-slate-500">
          <div className="rounded-md bg-slate-100/70 p-2 whitespace-pre-wrap leading-relaxed">
            {example}
          </div>
        </div>
      )}
    </div>
  );
}