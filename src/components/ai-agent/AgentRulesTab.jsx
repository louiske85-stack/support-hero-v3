import React from "react";
import { Card } from "@/components/ui/card";
import { Switch } from "@/components/ui/switch";
import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from "@/components/ui/select";
import { Slider } from "@/components/ui/slider";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import GradientAvatar from "@/components/rules/GradientAvatar.jsx";
import AvatarDescriptionsEditor from "@/components/ai-agent/AvatarDescriptionsEditor.jsx";
import CustomAvatarEditor from "@/components/ai-agent/CustomAvatarEditor.jsx";

const PERSONALITIES = [
  { key: "Emmi", name: "Emmi", desc: "Sehr empathisch, beruhigend, verständnisvoll.", example: "Ich verstehe, wie ärgerlich das ist – ich kümmere mich sofort darum." },
  { key: "Lisa", name: "Lisa", desc: "Professionell, sachlich, freundlich.", example: "Gern prüfe ich das für Sie und melde mich gleich mit der Lösung." },
  { key: "Lotte", name: "Lotte", desc: "Locker, positiv, kundenfreundlich.", example: "Kein Problem – das bekommen wir fix hin!" },
  { key: "Sophia", name: "Sophia", desc: "Präzise, strukturiert, faktenorientiert.", example: "Schritt 1: Prüfen. Schritt 2: Bestätigen. Schritt 3: Umsetzen." },
  { key: "Simon", name: "Simon", desc: "Direkt, effizient, lösungsorientiert.", example: "Ich löse das jetzt – Sie erhalten gleich die Bestätigung." },
];



export default function AgentRulesTab({
  personality = "Lisa",
  setPersonality = () => {},
  autoSend = false,
  setAutoSend = () => {},
  confidence = 90,
  setConfidence = () => {},
  avatarDescriptions = {},
  setAvatarDescriptions = () => {},
  customAvatar = {},
  setCustomAvatar = () => {},
}) {
  const selected = PERSONALITIES.find(p => p.key === personality) || PERSONALITIES[0];
  return (
    <div className="space-y-5">

      {/* Persönlichkeiten */}
      <Card className="p-5">
        <div className="mb-3">
          <div className="text-sm font-semibold text-slate-900">Antwort-Persönlichkeit</div>
          <p className="text-xs text-slate-600">Lege fest, in welchem Stil dein KI-Agent antwortet.</p>
        </div>
        <div className="max-w-md">
          <Select value={personality} onValueChange={setPersonality}>
            <SelectTrigger className="bg-primary/5">
              <div className="flex items-center gap-3 w-full">
                <GradientAvatar name={selected.name} size={32} />
                <div className="text-left">
                  <div className="text-sm font-medium text-slate-900">{selected.name}</div>
                  <div className="text-xs text-slate-500">{selected.desc}</div>
                </div>
              </div>
            </SelectTrigger>
            <SelectContent>
              {PERSONALITIES.map((p) => (
                <SelectItem key={p.key} value={p.key} className="py-2">
                  <div className="flex items-center gap-3">
                    <GradientAvatar name={p.name} size={32} />
                    <div className="text-sm">
                      <div className="text-slate-900">{p.name} – {p.desc.split(',')[0]}</div>
                      <div className="text-xs text-slate-500">{p.example}</div>
                    </div>
                  </div>
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </Card>

      {/* Auto-Send Schutz */}
      <Card className="p-5">
        <div className="mb-3">
          <div className="text-sm font-semibold text-slate-900">Automatisches Versenden</div>
          <p className="text-xs text-slate-600">Lege fest, ob der Agent Antworten selbstständig versenden darf.</p>
        </div>
        <div className="flex items-center justify-between">
          <div>
            <div className="text-sm text-slate-900">Auto-Send aktivieren</div>
            <div className="text-xs text-slate-600">Wenn Auto-Send deaktiviert ist, erstellt der Agent nur Entwürfe.</div>
          </div>
          <Switch checked={autoSend} onCheckedChange={setAutoSend} />
        </div>
      </Card>

      {/* Confidence-Schwelle */}
      <Card className="p-5">
        <div className="mb-3">
          <div className="text-sm font-semibold text-slate-900">Antwort-Sicherheit</div>
          <p className="text-xs text-slate-600">Bestimme, ab welcher Sicherheit der Agent Antworten automatisch senden darf.</p>
        </div>
        <Slider value={[confidence]} min={90} max={100} step={1} onValueChange={(v) => setConfidence(v[0])} className="w-full" />
        <div className="flex justify-between text-xs text-slate-500 mt-1">
          {[90,95,100].map(v => (<span key={v}>{v}%</span>))}
        </div>
        <div className="text-sm text-slate-700 mt-2">Auto-Send nur bei ≥ {confidence}% Confidence</div>
        <div className="text-[11px] text-slate-500 mt-1">Unterhalb der Schwelle bleibt die Antwort als Entwurf.</div>
      </Card>

      {/* Avatar-Beschreibungen */}
      <AvatarDescriptionsEditor avatarDescriptions={avatarDescriptions} setAvatarDescriptions={setAvatarDescriptions} />

      {/* Custom Avatar */}
      <CustomAvatarEditor customAvatar={customAvatar} setCustomAvatar={setCustomAvatar} />
    </div>
  );
}