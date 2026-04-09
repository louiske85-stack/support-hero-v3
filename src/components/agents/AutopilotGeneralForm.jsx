import React from "react";
import { Checkbox } from "@/components/ui/checkbox";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";

const Card = ({ title, description, children, required }) => (
  <div className="bg-white border border-slate-200 rounded-lg p-5">
    <div className="mb-3">
      <div className="flex items-center gap-2">
        <h3 className="text-sm font-semibold text-slate-900">{title}</h3>
        {!required && (
          <span className="text-[11px] px-2 py-0.5 rounded-full bg-slate-100 text-slate-600 border border-slate-200">Optional</span>
        )}
      </div>
      {description && <p className="text-xs text-slate-600 mt-1">{description}</p>}
    </div>
    {children}
  </div>
);

export default function AutopilotGeneralForm({ value, onChange }) {
  const v = value || {};

  const toggleInArray = (key, val) => {
    const set = new Set(v[key] || []);
    if (set.has(val)) set.delete(val); else set.add(val);
    onChange({ ...v, [key]: Array.from(set) });
  };

  return (
    <div className="space-y-5">
      {/* Block 1 — Grenzen (Pflicht) */}
      <Card
        title="Wann soll immer ein Mensch übernehmen?"
        description="In diesen Fällen antwortet die KI nicht automatisch. Sie erstellt höchstens einen Entwurf oder stoppt komplett."
        required
      >
        <div className="space-y-2">
          {[
            { key: "rechtliches", label: "Rechtliche Themen (z. B. Anwalt, Klage, Polizei)" },
            { key: "datenschutz", label: "Datenschutz & sensible persönliche Daten" },
            { key: "verärgert", label: "Sehr verärgerte oder eskalierende Kunden" },
            { key: "unklar", label: "Unklare oder widersprüchliche Anfragen" },
            { key: "mehrere_probleme", label: "Mehrere Probleme in einer E-Mail" },
          ].map((opt) => (
            <label key={opt.key} className="flex items-center gap-2 text-sm text-slate-700">
              <Checkbox
                checked={(v.critical_handover || []).includes(opt.key)}
                onCheckedChange={() => toggleInArray("critical_handover", opt.key)}
              />
              {opt.label}
            </label>
          ))}
          <p className="text-[11px] text-slate-500 mt-2">Diese Regeln gelten immer – unabhängig vom Rest deiner Einstellungen.</p>
        </div>
      </Card>

      {/* Block 2 — Rückerstattungen */}
      <Card
        title="Darf die KI selbst Rückerstattungen auslösen?"
        description="Du entscheidest, ob und in welchem Rahmen die KI Rückerstattungen durchführen darf."
      >
        <RadioGroup
          value={v.refunds_policy || "none"}
          onValueChange={(val) => onChange({ ...v, refunds_policy: val })}
          className="space-y-2"
        >
          <div className="rounded-md border border-slate-200 p-3">
            <div className="flex items-start gap-2">
              <RadioGroupItem id="refund-none" value="none" />
              <div>
                <Label htmlFor="refund-none" className="text-sm">Nein, niemals automatisch</Label>
                <div className="text-xs text-slate-500">Rückerstattungen werden immer nur als Entwurf vorgeschlagen.</div>
              </div>
            </div>
          </div>

          <div className="rounded-md border border-slate-200 p-3 space-y-2">
            <div className="flex items-start gap-2">
              <RadioGroupItem id="refund-fixed" value="fixed_amount" />
              <div>
                <Label htmlFor="refund-fixed" className="text-sm">Ja, bis zu einem festen Betrag</Label>
                <div className="text-xs text-slate-500">Die KI darf kleine Rückerstattungen selbst auslösen.</div>
              </div>
            </div>
            {v.refunds_policy === "fixed_amount" && (
              <div className="flex items-center gap-2 pl-6">
                <Label htmlFor="refund-max1" className="text-xs text-slate-600">Bis maximal</Label>
                <div className="flex items-center gap-2">
                  <Input
                    id="refund-max1"
                    type="number"
                    min={0}
                    value={v.refunds_max_eur ?? 0}
                    onChange={(e) => onChange({ ...v, refunds_max_eur: Number(e.target.value || 0) })}
                    className="h-8 w-28"
                  />
                  <span className="text-xs text-slate-600">€</span>
                </div>
              </div>
            )}
          </div>

          <div className="rounded-md border border-slate-200 p-3 space-y-2">
            <div className="flex items-start gap-2">
              <RadioGroupItem id="refund-partial" value="partial_amount" />
              <div>
                <Label htmlFor="refund-partial" className="text-sm">Ja, auch Teilrückerstattungen</Label>
                <div className="text-xs text-slate-500">Die KI darf Teilrückerstattungen innerhalb eines festen Rahmens durchführen.</div>
              </div>
            </div>
            {v.refunds_policy === "partial_amount" && (
              <div className="flex items-center gap-2 pl-6">
                <Label htmlFor="refund-max2" className="text-xs text-slate-600">Bis maximal</Label>
                <div className="flex items-center gap-2">
                  <Input
                    id="refund-max2"
                    type="number"
                    min={0}
                    value={v.refunds_max_eur ?? 0}
                    onChange={(e) => onChange({ ...v, refunds_max_eur: Number(e.target.value || 0) })}
                    className="h-8 w-28"
                  />
                  <span className="text-xs text-slate-600">€</span>
                </div>
              </div>
            )}
          </div>
        </RadioGroup>
        <p className="text-[11px] text-slate-500 mt-2">Liegt eine Anfrage außerhalb dieser Regeln, stoppt die KI automatisch.</p>
      </Card>

      {/* Block 3 — Erlaubte Antworten */}
      <Card
        title="Diese Anfragen darf die KI selbst beantworten"
        description="Für diese Themen darf die KI eigenständig antworten. Alle anderen Fälle werden vorsichtiger behandelt."
      >
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
          {[
            { key: "bestellstatus", label: "Bestellstatus („Wo ist meine Bestellung?“)" },
            { key: "versand", label: "Versand & Lieferzeiten" },
            { key: "retouren_erklaeren", label: "Retouren erklären" },
            { key: "rueckerstattungen_erklaeren", label: "Rückerstattungen erklären" },
            { key: "produktfragen", label: "Produktfragen" },
            { key: "allgemein", label: "Allgemeine Supportanfragen" },
          ].map((opt) => (
            <label key={opt.key} className="flex items-center gap-2 text-sm text-slate-700">
              <Checkbox
                checked={(v.allowed_answers || ["bestellstatus", "versand", "allgemein"]).includes(opt.key)}
                onCheckedChange={() => toggleInArray("allowed_answers", opt.key)}
              />
              {opt.label}
            </label>
          ))}
        </div>
        <p className="text-[11px] text-slate-500 mt-2">Aktionen wie Rückerstattungen folgen immer deinen vorher definierten Regeln.</p>
      </Card>

      {/* Block 4 — Antwort-Stil */}
      <Card
        title="Wie soll die KI schreiben?"
        description="Der Stil gilt für alle automatischen Antworten."
      >
        <RadioGroup
          value={v.answer_style || "freundlich_hilfsbereit"}
          onValueChange={(val) => onChange({ ...v, answer_style: val })}
          className="grid grid-cols-1 sm:grid-cols-3 gap-2"
        >
          <div className="flex items-start gap-2 rounded-md border border-slate-200 p-3">
            <RadioGroupItem id="stil-kurz" value="kurz_sachlich" />
            <div>
              <Label htmlFor="stil-kurz" className="text-sm">Kurz & sachlich</Label>
              <div className="text-xs text-slate-500">Klar, direkt und ohne Umschweife.</div>
            </div>
          </div>
          <div className="flex items-start gap-2 rounded-md border border-slate-200 p-3">
            <RadioGroupItem id="stil-freundlich" value="freundlich_hilfsbereit" />
            <div>
              <Label htmlFor="stil-freundlich" className="text-sm">Freundlich & hilfsbereit</Label>
              <div className="text-xs text-slate-500">Empathisch, kundenorientiert und lösungsorientiert.</div>
            </div>
          </div>
          <div className="flex items-start gap-2 rounded-md border border-slate-200 p-3">
            <RadioGroupItem id="stil-professionell" value="sehr_professionell" />
            <div>
              <Label htmlFor="stil-professionell" className="text-sm">Sehr professionell</Label>
              <div className="text-xs text-slate-500">Formell, ruhig und strukturiert.</div>
            </div>
          </div>
        </RadioGroup>
        <p className="text-[11px] text-slate-500 mt-2">Der Stil beeinflusst Ton und Wortwahl – nicht die Entscheidungen.</p>
      </Card>

      {/* Block 5 — Unsicherheit & Fallback */}
      <Card
        title="Wenn die KI unsicher ist …"
        description="Entscheide, was passiert, wenn keine Regel eindeutig passt."
      >
        <RadioGroup
          value={v.uncertainty_behavior || "draft"}
          onValueChange={(val) => onChange({ ...v, uncertainty_behavior: val })}
          className="space-y-2"
        >
          <div className="rounded-md border border-slate-200 p-3">
            <div className="flex items-start gap-2">
              <RadioGroupItem id="unsicher-entwurf" value="draft" />
              <div>
                <Label htmlFor="unsicher-entwurf" className="text-sm">Einen Entwurf erstellen</Label>
                <div className="text-xs text-slate-500">Empfohlen</div>
              </div>
            </div>
          </div>
          <div className="rounded-md border border-slate-200 p-3">
            <div className="flex items-start gap-2">
              <RadioGroupItem id="unsicher-markieren" value="flag" />
              <div>
                <Label htmlFor="unsicher-markieren" className="text-sm">Die Anfrage markieren</Label>
              </div>
            </div>
          </div>
          <div className="rounded-md border border-slate-200 p-3">
            <div className="flex items-start gap-2">
              <RadioGroupItem id="unsicher-handoff" value="handoff" />
              <div>
                <Label htmlFor="unsicher-handoff" className="text-sm">Direkt an einen Menschen weitergeben</Label>
              </div>
            </div>
          </div>
        </RadioGroup>
        <p className="text-[11px] text-slate-500 mt-2">So behältst du jederzeit die volle Kontrolle.</p>
      </Card>

      {/* Block 6 — Zusammenfassung */}
      <Card
        title="Überblick über deine Einstellungen"
        description="Diese Regeln sind aktuell aktiv."
      >
        <ul className="text-sm text-slate-700 space-y-1">
          <li><span className="text-slate-500">Rückerstattungen:</span> {(
            v.refunds_policy === "none" ? "Nie automatisch" :
            v.refunds_policy === "fixed_amount" ? `Bis ${v.refunds_max_eur ?? 0} €` :
            v.refunds_policy === "partial_amount" ? `Teilrückerstattungen bis ${v.refunds_max_eur ?? 0} €` : "-"
          )}</li>
          <li><span className="text-slate-500">Kritische Fälle:</span> {(v.critical_handover || []).length > 0 ? (v.critical_handover || []).length + " Regeln" : "Keine ausgewählt"}</li>
          <li><span className="text-slate-500">Erlaubte Antworten:</span> {(v.allowed_answers || []).length > 0 ? (v.allowed_answers || []).length + " Themen" : "Keine ausgewählt"}</li>
          <li><span className="text-slate-500">Antwort-Stil:</span> {(
            v.answer_style === "kurz_sachlich" ? "Kurz & sachlich" :
            v.answer_style === "freundlich_hilfsbereit" ? "Freundlich & hilfsbereit" :
            v.answer_style === "sehr_professionell" ? "Sehr professionell" : "-"
          )}</li>
          <li><span className="text-slate-500">Unsicherheit:</span> {(
            v.uncertainty_behavior === "draft" ? "Entwurf" :
            v.uncertainty_behavior === "flag" ? "Markieren" :
            v.uncertainty_behavior === "handoff" ? "An Mensch" : "-"
          )}</li>
        </ul>
      </Card>
    </div>
  );
}