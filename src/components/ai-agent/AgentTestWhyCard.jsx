import React from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

export default function AgentTestWhyCard({ result }) {
  if (!result) return null;
  const whyObj = (result && result.why) ?? {};
  const rules = Array.isArray(whyObj.rules) ? whyObj.rules : [];
  const fallbacks = Array.isArray(whyObj.fallbacks) ? whyObj.fallbacks : [];

  return (
    <Card className="border-slate-200 shadow-sm rounded-xl">
      <CardContent className="p-5 space-y-3">
        <div className="text-sm font-semibold text-slate-900">Warum diese Antwort?</div>
        <div className="space-y-2 text-sm">
          {whyObj.sop && (
            <div className="flex items-center gap-2">
              <span className="text-slate-500 w-32 text-xs">Verwendete SOP</span>
              <Badge variant="outline" className="text-slate-700 bg-white">{whyObj.sop}</Badge>
            </div>
          )}
          {typeof whyObj.confidence === 'number' && (
            <div className="flex items-center gap-2">
              <span className="text-slate-500 w-32 text-xs">Konfidenz</span>
              <Badge variant="outline" className="text-slate-700 bg-white">{whyObj.confidence}%</Badge>
            </div>
          )}
          {rules.length > 0 && (
            <div className="flex items-start gap-2">
              <span className="text-slate-500 w-32 text-xs mt-1">Regeln</span>
              <div className="flex flex-wrap gap-1.5">
                {rules.map((r, i) => (
                  <Badge key={i} variant="outline" className="text-violet-700 bg-violet-50 border-violet-200">{r}</Badge>
                ))}
              </div>
            </div>
          )}
          {fallbacks.length > 0 && (
            <div className="flex items-start gap-2">
              <span className="text-slate-500 w-32 text-xs mt-1">Fallbacks</span>
              <div className="flex flex-wrap gap-1.5">
                {fallbacks.map((f, i) => (
                  <Badge key={i} variant="outline" className="text-slate-700 bg-white">{f}</Badge>
                ))}
              </div>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}