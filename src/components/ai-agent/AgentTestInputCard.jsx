import React from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";

export default function AgentTestInputCard({ value, onChange, onPreset, onRun }) {
  const presets = [
  "Hallo, ich möchte meine Bestellung zurückgeben. Sie wurde vor 10 Tagen geliefert.",
  "Meine Lieferung ist verspätet. Wo bleibt mein Paket?",
  "Ich möchte eine Erstattung für einen defekten Artikel."];


  return (
    <Card className="border-slate-200 shadow-sm rounded-xl h-full">
      <CardContent className="p-5 space-y-4">
        <div>
          <div className="text-sm font-semibold text-slate-900">Kundenanfrage testen</div>
          <p className="text-xs text-slate-500">Simuliere eine Kundenanfrage und prüfe, wie der Agent reagieren würde.</p>
        </div>

        <div className="flex flex-wrap gap-2">
          <Button variant="outline" size="sm" onClick={() => onPreset?.(presets[0])}>Rückgabe anfragen</Button>
          <Button variant="outline" size="sm" onClick={() => onPreset?.(presets[1])}>Lieferung verspätet</Button>
          <Button variant="outline" size="sm" onClick={() => onPreset?.(presets[2])}>Erstattung verlangen</Button>
        </div>

        <Textarea
          value={value}
          onChange={(e) => onChange?.(e.target.value)}
          placeholder="Hallo, ich möchte meine Bestellung zurückgeben. Sie wurde vor 10 Tagen geliefert."
          className="min-h-[180px] text-sm bg-white border-slate-200" />


        <div className="flex justify-end">
          <Button onClick={onRun} className="bg-violet-600 text-primary-foreground px-4 py-2 text-sm font-medium rounded-md inline-flex items-center justify-center gap-2 whitespace-nowrap transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0 border-0 shadow h-9 hover:bg-[#0069d9]">Test ausführen</Button>
        </div>
      </CardContent>
    </Card>);

}