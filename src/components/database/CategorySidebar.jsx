import React from "react";
import { cn } from "@/lib/utils";

export default function CategorySidebar({ categories, activeKey, onSelect, counts }) {
  return (
    <div className="w-full lg:w-64 border-r border-slate-200">
      <ul className="p-2 lg:p-4 space-y-1">
        {categories.map((c) => (
          <li key={c.key}>
            <button
              onClick={() => onSelect(c.key)}
              className={cn(
                "w-full flex items-center justify-between px-3 py-2 rounded-md text-sm",
                activeKey === c.key
                  ? "text-violet-700 bg-violet-50 border border-violet-200"
                  : "text-slate-700 hover:bg-slate-50"
              )}
            >
              <span>{c.label}</span>
              <span className={cn("text-xs px-2 py-0.5 rounded-full", activeKey === c.key ? "bg-violet-100 text-violet-700" : "bg-slate-100 text-slate-600")}>{counts[c.key] || 0}</span>
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}