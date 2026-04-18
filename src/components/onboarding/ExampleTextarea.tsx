import React, { useRef } from "react";
import { Textarea } from "@/components/ui/textarea";

type Props = {
  value: string;
  onChange: (v: string) => void;
  example: string;
  placeholder?: string;
  rows?: number;
};

export default function ExampleTextarea({ value, onChange, example, placeholder, rows = 5 }: Props) {
  const ref = useRef<HTMLTextAreaElement | null>(null);
  const showOverlay = !value || value.trim().length === 0;

  return (
    <div className="relative">
      <Textarea
        ref={ref}
        rows={rows}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="resize-y pr-3 focus-visible:ring-violet-500"
      />
      {showOverlay && (
        <div
          className="pointer-events-none absolute inset-0 text-slate-500/90 p-3 whitespace-pre-wrap"
          aria-hidden
        >
          {example}
        </div>
      )}
    </div>
  );
}