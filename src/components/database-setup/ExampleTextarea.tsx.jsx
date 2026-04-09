import React, { useRef } from "react";
import { Textarea } from "@/components/ui/textarea";

export default function ExampleTextarea({ value, onChange, example, className = "", ...props }) {
  const ref = useRef(null);
  const showExample = !value || String(value).trim().length === 0;

  return (
    <div className={`relative ${className}`}>
      <Textarea
        ref={ref}
        value={value}
        onChange={(e) => onChange?.(e.target.value)}
        className="min-h-[110px] pr-3"
        {...props}
      />
      {showExample && (
        <button
          type="button"
          onClick={() => ref.current?.focus()}
          className="absolute inset-0 text-left pointer-events-auto"
          aria-label="Beispieltext fokussieren"
        >
          <div className="absolute inset-0 px-3 py-2 text-slate-400 select-none">
            {example}
          </div>
        </button>
      )}
    </div>
  );
}