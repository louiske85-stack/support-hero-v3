import React from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

export default function AgentTestAnswerCard({ result }) {
  if (!result) return null;
  const status = result.status || "Entwurf";
  const statusClass = status === "Auto-Send"
    ? "text-violet-700 bg-violet-50 border-violet-200"
    : status === "Eskalation"
      ? "text-amber-700 bg-amber-50 border-amber-200"
      : "text-slate-700 bg-white";

  return (
    <Card className="border-slate-200 shadow-sm rounded-xl">
      <CardContent className="p-5 space-y-3">
        <div className="flex items-center justify-between">
          <div className="text-sm font-semibold text-slate-900">Antwort des Agenten</div>
          <Badge variant="outline" className={statusClass}>{status}</Badge>
        </div>
        <div className="text-sm text-slate-800 leading-relaxed">
          {result.answer}
        </div>
        {result.hint && (
          <div className="text-xs text-slate-500">{result.hint}</div>
        )}
      </CardContent>
    </Card>
  );
}