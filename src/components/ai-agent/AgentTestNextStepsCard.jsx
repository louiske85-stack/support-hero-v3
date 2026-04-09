import React from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Wrench, PlusCircle, ListChecks } from "lucide-react";

export default function AgentTestNextStepsCard({ onNavigate }) {
  return (
    <Card className="border-slate-200 shadow-sm rounded-xl">
      <CardContent className="p-5 space-y-3">
        <div className="text-sm font-semibold text-slate-900">Nächste Schritte</div>
        <div className="flex flex-wrap gap-2">
          <Button variant="outline" className="gap-2" onClick={() => onNavigate?.('optimierung')}>
            <Wrench className="w-4 h-4" /> SOP verbessern
          </Button>
          <Button variant="outline" className="gap-2" onClick={() => onNavigate?.('optimierung')}>
            <PlusCircle className="w-4 h-4" /> Zur Optimierung hinzufügen
          </Button>
          <Button variant="outline" className="gap-2" onClick={() => onNavigate?.('regeln')}>
            <ListChecks className="w-4 h-4" /> Regel anpassen
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}