import React, { useEffect, useRef } from "react";
import { Textarea } from "@/components/ui/textarea";

export default function QuestionItem({ value, onChange, label, prompt, example }) {
  const wasTouched = useRef(false);

  useEffect(() => {
    // ensure initialized value exists
    if (value === undefined || value === null) {
      onChange(example || "");
    }
  }, []);

  const isExample = value === example && !wasTouched.current;

  return (
    <div className="space-y-2">
      <div className="text-sm font-medium text-slate-800">{label}</div>
      {prompt && <div className="text-xs text-slate-500">{prompt}</div>}
      <Textarea
        value={value || ""}
        className={isExample ? "text-slate-500" : "text-slate-900"}
        rows={5}
        onFocus={() => {
          if (value === example) {
            onChange("");
          }
        }}
        onChange={(e) => {
          wasTouched.current = true;
          onChange(e.target.value);
        }}
      />
    </div>
  );
}