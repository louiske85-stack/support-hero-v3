import React, { useState } from "react";
import { Bot } from "lucide-react";
import BehaviorCaseCard from "./BehaviorCaseCard";
import { Slider } from "@/components/ui/slider";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import ChatTester from "./ChatTester";
import SupportAnswersAccordion from "./SupportAnswersAccordion";

export default function AgentGeneralTab({
  agentType, setAgentType,
  model, setModel,
  temperature, setTemperature,
  systemPrompt, setSystemPrompt,
  onSave,
  onSendChat
}) {
  const [mode, setMode] = useState("einfach");

  const defaultSupportAnswers = {
    bestellstatus: "Danke für deine Nachricht! Deine Bestellung [Bestellnummer] ist aktuell in Bearbeitung/Versand. Den Status findest du hier: [Tracking-Link].",
    lieferverzoegerung: "Es tut uns leid für die Verzögerung. Voraussichtliche Zustellung bis [Datum]. Wir behalten es im Blick und melden uns bei Änderungen.",
    stornierung: "Wir prüfen gern die Stornierung deiner Bestellung [Bestellnummer]. Wenn der Versand noch nicht erfolgt ist, stornieren und erstatten wir umgehend.",
    retouren_umtausch: "Du kannst innerhalb von [Frist] retournieren/umtauschen. Schritte & Label: [Retouren-Link]. Bitte Bestellnummer angeben.",
    rueckerstattung: "Wir prüfen deine Rückerstattung umgehend. Je nach Zahlungsart kann die Gutschrift bis zu [x] Werktage dauern.",
    beschaedigt_defekt: "Das tut uns sehr leid. Bitte sende Fotos des Defekts und die Bestellnummer. Wir schicken Ersatz oder erstatten den Betrag.",
    falscher_artikel: "Entschuldige bitte den Fehler. Sende uns Fotos und die Bestellnummer. Wir senden sofort den richtigen Artikel und organisieren die Rücksendung.",
    adressaenderung: "Wir passen die Adresse gern an, sofern noch nicht versendet. Bitte teile die neue vollständige Adresse mit.",
    zahlung_rechnung: "Gern senden wir dir die Rechnung erneut. Bei Klarna/PayPal-Fragen hilft auch der Anbieter – wir unterstützen bei Bedarf.",
    allgemein: "Danke für deine Nachricht! Wir prüfen dein Anliegen und melden uns mit einer Lösung.",
    globaler_leitfaden: ""
  };
  const [supportAnswers, setSupportAnswers] = useState(defaultSupportAnswers);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-[1fr_400px] gap-6">
      <div className="bg-white border border-slate-200 rounded-lg p-5 space-y-5">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-xs font-medium text-slate-600">Kanal</span>
            <span className="text-[11px] px-2 py-1 rounded-full bg-blue-50 text-blue-700 border border-blue-200">Dieser Agent antwortet aktuell auf Kunden-E-Mails.</span>
          </div>
        </div>

        <div className="rounded-lg border border-slate-200 bg-white p-4 flex items-start gap-3">
          <div className="h-9 w-9 rounded-md bg-slate-50 border border-slate-200 flex items-center justify-center">
            <Bot className="w-5 h-5 text-slate-600" />
          </div>
          <div>
            <div className="text-sm font-semibold text-slate-900">KI-Modell</div>
            <p className="text-xs text-slate-600">Dieser Agent wird von ChatGPT betrieben und kontinuierlich verbessert.</p>
          </div>
        </div>

        <div>
          <div className="flex items-center justify-between mb-1">
            <h3 className="text-sm font-semibold text-slate-900">Antwort-Stil</h3>
          </div>
          <div className="flex justify-between text-[10px] text-slate-400 mb-1">
            <span>Sachlich & präzise</span>
            <span>Freundlich & locker</span>
          </div>
          <Slider defaultValue={[temperature]} max={1} step={0.1} onValueChange={(v) => setTemperature(v[0])} />
          <p className="text-[11px] text-slate-500 mt-1">Bestimme, wie nüchtern oder wie menschlich dein Agent antwortet.</p>
        </div>

        {/* Verhalten des Agents */}
        <div className="pt-2">
          <h3 className="text-sm font-semibold text-slate-900 mb-2">Wie soll dein Agent reagieren?</h3>

          <div className="space-y-3">
            <BehaviorCaseCard title="Wenn ein Kunde eine Rückerstattung verlangt …" />
            <BehaviorCaseCard title="Wenn ein Kunde nach dem Bestellstatus fragt …" />
            <BehaviorCaseCard title="Wenn sich eine Lieferung verspätet …" />
            <BehaviorCaseCard title="Wenn es um Retouren oder Umtausch geht …" />
            <BehaviorCaseCard title="Wenn der Kunde verärgert oder frustriert ist …" />
            <BehaviorCaseCard title="Bei allgemeinen Fragen …" />
          </div>
        </div>

        <div>
          <div className="flex items-center justify-between mb-2">
            <h3 className="text-sm font-semibold text-slate-900">System Prompt</h3>
            <div className="flex gap-2">
              <Button size="sm" variant={mode === "einfach" ? "default" : "outline"} onClick={() => setMode("einfach")}>Einfach</Button>
              <Button size="sm" variant={mode === "professionell" ? "default" : "outline"} onClick={() => setMode("professionell")}>Professionell</Button>
            </div>
          </div>
          <Textarea
            value={systemPrompt}
            onChange={(e) => setSystemPrompt(e.target.value)}
            rows={12}
            className="font-mono text-[12px] leading-relaxed bg-[#fafafa] border-slate-200 resize-y min-h-[240px]"
            placeholder={mode === "einfach" ? "Beschreibe das Verhalten deines Agents in einfachen Worten..." : "Vollständiger System Prompt (Rollen, Richtlinien, Grenzen)..."}
          />
          <p className="text-[11px] text-slate-500 mt-2">ℹ️ Diese Informationen werden vom Agenten wie internes Wissen behandelt und konsequent angewendet.</p>
          </div>

          <SupportAnswersAccordion value={supportAnswers} onChange={setSupportAnswers} />

          <div className="flex items-center justify-between">
          <span className="text-[11px] text-slate-500">Letzte Änderung gespeichert vor 2 Minuten</span>
          <Button onClick={onSave} className="bg-[#007aff] hover:bg-[#0069d9]">Speichern</Button>
        </div>
      </div>

      <div className="border border-slate-200 rounded-lg bg-white overflow-hidden">
        <ChatTester onSendMessage={onSendChat} model={model} temperature={temperature} systemPrompt={systemPrompt} />
      </div>
    </div>
  );
}