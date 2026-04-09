import React from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Sparkles, CheckCircle2, ArrowRight } from "lucide-react";

export default function OptimizationOpenQuestions({ items = [], onAnswer, onNavigate }) {
  return (
    <div className="space-y-4">
      <div className="bg-white border border-slate-200 rounded-xl p-5">
        <h3 className="text-base font-semibold text-slate-900">Offene Fragen für deinen Agenten</h3>
        <p className="text-sm text-slate-500 mt-1">Diese Informationen fehlen aktuell und würden die Antwortsicherheit deines KI-Agenten verbessern.</p>
      </div>

      {items.length === 0 ? (
        <div className="space-y-4">
          {/* Positiver Statusblock */}
          <div className="border border-dashed rounded-2xl p-5 bg-slate-50">
            <div className="flex items-start gap-3">
              <div className="h-9 w-9 rounded-full bg-white border border-slate-200 flex items-center justify-center">
                <CheckCircle2 className="w-5 h-5 text-emerald-600" />
              </div>
              <div>
                <div className="text-base font-semibold text-slate-900">Dein Agent ist gut vorbereitet</div>
                <p className="text-sm text-slate-600 mt-1">Alle aktuell benötigten Informationen sind vorhanden. Dein KI-Agent kann konsistent und sicher antworten.</p>
              </div>
            </div>
          </div>

          {/* Mini-Statusübersicht */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <Card className="p-4">
              <div className="text-[11px] text-slate-500">Kategorien vollständig</div>
              <div className="text-sm font-semibold text-slate-900 mt-1">7 / 7</div>
            </Card>
            <Card className="p-4">
              <div className="text-[11px] text-slate-500">Offene Pflichtfragen</div>
              <div className="text-sm font-semibold text-slate-900 mt-1">0</div>
            </Card>
            <Card className="p-4">
              <div className="text-[11px] text-slate-500">Antwortsicherheit</div>
              <div className="text-sm font-semibold text-slate-900 mt-1">Hoch</div>
            </Card>
          </div>

          {/* Nächste Schritte */}
          <Card className="p-5">
            <div className="text-sm font-semibold text-slate-900">Nächste Schritte</div>
            <div className="flex flex-wrap gap-2 mt-3">
              <Button onClick={() => onNavigate?.('test')} className="gap-1">
                Agent testen <ArrowRight className="w-4 h-4" />
              </Button>
              <Button variant="outline" onClick={() => onNavigate?.('datenbank')}>Datenbank ansehen</Button>
              <Button variant="outline" onClick={() => onNavigate?.('regeln')}>Regeln anpassen</Button>
              <Button variant="ghost" onClick={() => { /* noop */ }}>Weitere Optimierungen prüfen</Button>
            </div>
          </Card>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {items.map((q) => (
            <Card key={`${q.sopId}_${q.question}`} className="p-5 flex flex-col gap-3">
              <div className="text-[13px] text-slate-500">Frage</div>
              <div className="text-sm font-medium text-slate-900">{q.question}</div>
              <div className="flex flex-wrap gap-2 mt-1">
                {q.categoryLabel && (
                  <Badge className="bg-slate-100 text-slate-700 border border-slate-200">{q.categoryLabel}</Badge>
                )}
                {q.sopTitle && (
                  <Badge className="bg-violet-100 text-violet-700 border border-violet-200">SOP: {q.sopTitle}</Badge>
                )}
              </div>
              {q.why && (
                <div className="text-[13px] text-slate-600">{q.why}</div>
              )}
              <div className="mt-2">
                <Button onClick={() => onAnswer?.(q)} className="bg-violet-600 hover:bg-violet-700">Jetzt beantworten</Button>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}