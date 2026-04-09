import React from "react";
import { Textarea } from "@/components/ui/textarea";

export default function StoreProfileQuestionCard({ question, value, onChange }) {
  return (
    <div className="bg-white border border-slate-200 rounded-lg p-4">
      <div className="text-sm font-medium mb-1">{question.title}</div>
      {question.description && (
        <p className="text-xs text-slate-500 mb-2">{question.description}</p>
      )}
      <Textarea
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={question.placeholder || "Antwort eingeben…"}
        className="min-h-[90px]"
      />
    </div>
  );
}