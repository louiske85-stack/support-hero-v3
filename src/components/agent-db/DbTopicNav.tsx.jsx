import React from "react";

export default function DbTopicNav({ topics, activeKey, onSelect, counts = {} }) {
  return (
    <div className="w-full md:w-60 border-r border-slate-200 bg-white rounded-l-xl">
      {topics.map((t) => {
        const count = counts[t.key] || 0;
        const active = activeKey === t.key;
        return (
          <button
            key={t.key}
            onClick={() => onSelect(t.key)}
            className={`w-full flex items-center justify-between px-4 py-2 text-sm border-l-2 ${active ? "bg-indigo-50 border-indigo-600 text-indigo-700" : "border-transparent hover:bg-slate-50"}`}
          >
            <span>{t.label}</span>
            <span className={`text-xs rounded-md px-2 py-0.5 ${active ? "bg-white text-indigo-700" : "bg-slate-100 text-slate-600"}`}>{count}</span>
          </button>
        );
      })}
    </div>
  );
}