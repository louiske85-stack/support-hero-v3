import React from "react";
import { cn } from "@/lib/utils";

export default function DbCategoryNav({ categories, activeKey, onSelect }) {
  return (
    <aside className="w-56 border-r bg-slate-50/60 p-3 space-y-1">
      {categories.map((c) => (
        <button
          key={c.key}
          onClick={() => onSelect(c.key)}
          className={cn(
            "w-full text-left px-3 py-2 rounded-md text-sm",
            activeKey === c.key ? "bg-white border border-slate-200 shadow-sm" : "hover:bg-white"
          )}
        >
          {c.label}
        </button>
      ))}
    </aside>
  );
}