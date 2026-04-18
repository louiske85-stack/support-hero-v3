import React from "react";
import { cn } from "@/lib/utils";
import type { Topic } from "./topics";

type Props = {
  topics: Topic[];
  activeKey: string;
  onSelect: (key: string) => void;
  progress: Record<string, { answered: number; total: number }>;
};

export default function TopicNav({ topics, activeKey, onSelect, progress }: Props) {
  return (
    <aside className="w-64 border-r border-slate-200 hidden lg:block">
      <ul className="p-4 space-y-1">
        {topics.map((t) => {
          const p = progress[t.key] || { answered: 0, total: t.questions.length };
          return (
            <li key={t.key}>
              <button
                onClick={() => onSelect(t.key)}
                className={cn(
                  "w-full text-left px-3 py-2 rounded-md text-sm flex items-center justify-between",
                  activeKey === t.key ? "bg-violet-50 text-violet-700 border border-violet-200" : "hover:bg-slate-50 text-slate-700"
                )}
              >
                <span>{t.label}</span>
                <span className={cn("text-xs px-2 py-0.5 rounded-full", activeKey === t.key ? "bg-violet-100 text-violet-700" : "bg-slate-100 text-slate-600")}>{p.answered}/{p.total}</span>
              </button>
            </li>
          );
        })}
      </ul>
    </aside>
  );
}