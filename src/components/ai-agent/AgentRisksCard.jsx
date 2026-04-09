import React from "react";
import { Card, CardContent } from "@/components/ui/card";
import { AlertCircle } from "lucide-react";

const Item = ({ text, important, status = "warn" }) => {
  const dotColor = status === "warn" ? "bg-amber-500" : status === "ok" ? "bg-slate-400" : "bg-red-500";
  const badgeColor = status === "warn" ? "bg-amber-100 text-amber-700" : status === "ok" ? "bg-slate-100 text-slate-700" : "bg-red-100 text-red-700";
  
  return (
    <div className="flex items-start gap-3 py-3">
      <div className={`w-2 h-2 rounded-full mt-1.5 ${dotColor} flex-shrink-0`} />
      <div className="flex-1">
        <span className="text-sm text-slate-700">{text}</span>
      </div>
      {important && (
        <span className={`px-2 py-0.5 rounded-md text-xs font-medium ${badgeColor}`}>
          Wichtig
        </span>
      )}
    </div>
  );
};

export default function AgentRisksCard({ items }) {
  const list = items || [];
  return (
    <Card className="border-slate-200 shadow-sm rounded-xl h-full">
      <CardContent className="p-6">
        <div className="flex items-center gap-2 mb-5">
          <AlertCircle className="w-5 h-5 text-slate-400" />
          <h3 className="font-semibold text-slate-900">Risiken & Lücken</h3>
        </div>
        <div className="space-y-1">
          {list.map((it, idx) => (
            <Item key={idx} text={it.text} important={it.important} status={it.status} />
          ))}
        </div>
      </CardContent>
    </Card>
  );
}