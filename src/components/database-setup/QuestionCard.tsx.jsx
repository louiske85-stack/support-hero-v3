import React from "react";
import ExampleTextarea from "./ExampleTextarea";

export default function QuestionCard({ question, value, onChange }) {
  return (
    <div className="bg-white border border-slate-200 rounded-xl p-4">
      <div className="flex items-start justify-between">
        <div>
          <h4 className="text-sm font-semibold text-slate-900">{question.title}</h4>
          {question.helper && (
            <p className="text-xs text-slate-500 mt-0.5">{question.helper}</p>
          )}
        </div>
      </div>
      <div className="mt-3">
        <ExampleTextarea
          value={value}
          onChange={onChange}
          example={question.example}
        />
      </div>
    </div>
  );
}