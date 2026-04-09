import React from "react";
import SettingsPageShell from "@/components/returns/settings/SettingsPageShell";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Badge } from "@/components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { cn } from "@/lib/utils";
import { Plus, X } from "lucide-react";

const FIELD_OPTIONS = ["Land", "Rückgabegrund", "Warenkorbwert"];
const OPERATOR_OPTIONS = ["ist", "enthält", "größer als"];
const STATUS_OPTIONS = ["Offen", "In Bearbeitung", "Erstattet"];
const METHOD_OPTIONS = ["DHL Label", "Selbst versenden", "Unbenannt"];
const newId = () => (globalThis.crypto?.randomUUID?.() || String(Date.now()) + Math.random().toString(16).slice(2));

export default function ReturnsRules() {
  const [draftRules, setDraftRules] = React.useState([]);
  const [activeRuleId, setActiveRuleId] = React.useState(null);

  const activeRule = React.useMemo(
    () => draftRules.find((r) => r.id === activeRuleId) || null,
    [draftRules, activeRuleId]
  );

  const addNewRule = () => {
    const id = newId();
    const next = {
      id,
      name: "Neue Regel",
      description: "",
      isActive: true,
      conditions: [],
      actions: {
        methodsEnabled: false,
        methods: [],
        labelCountEnabled: false,
        altAddressEnabled: false,
        autoStatusEnabled: false,
        noteEnabled: false,
        disableFinalOffer: false,
      },
    };
    setDraftRules((prev) => [next, ...prev]);
    setActiveRuleId(id);
  };

  const updateActiveRule = (patch) => {
    if (!activeRule) return;
    setDraftRules((prev) => prev.map((r) => (r.id === activeRule.id ? { ...r, ...patch } : r)));
  };

  const updateActions = (patch) => {
    if (!activeRule) return;
    setDraftRules((prev) =>
      prev.map((r) => (r.id === activeRule.id ? { ...r, actions: { ...r.actions, ...patch } } : r))
    );
  };

  const addCondition = (cond) => {
    if (!activeRule) return;
    const newCond = { id: newId(), ...cond };
    setDraftRules((prev) =>
      prev.map((r) => (r.id === activeRule.id ? { ...r, conditions: [...r.conditions, newCond] } : r))
    );
  };

  const removeCondition = (id) => {
    if (!activeRule) return;
    setDraftRules((prev) =>
      prev.map((r) => (r.id === activeRule.id ? { ...r, conditions: r.conditions.filter((c) => c.id !== id) } : r))
    );
  };

  return (
    <SettingsPageShell
      title="Regeln"
      subtitle="Wenn–Dann Automationen für Retouren"
      onSave={() => {
        // eslint-disable-next-line no-console
        console.log("SAVE_RULES_DRAFT", { draftRules });
      }}
    >
      <div className="grid grid-cols-1 lg:grid-cols-[320px_1fr] gap-4">
        {/* Left: Rules List */}
        <Card className="border border-slate-200">
          <CardHeader className="flex-row items-center justify-between">
            <CardTitle className="text-sm">{draftRules.length} Regeln</CardTitle>
            <Button size="sm" onClick={addNewRule} className="gap-1">
              <Plus className="h-4 w-4" /> Neue Regel
            </Button>
          </CardHeader>
          <CardContent className="space-y-1">
            {draftRules.length === 0 ? (
              <div className="text-sm text-slate-500">Noch keine Regeln. Erstelle die erste Regel.</div>
            ) : (
              draftRules.map((rule) => (
                <button
                  key={rule.id}
                  onClick={() => setActiveRuleId(rule.id)}
                  className={cn(
                    "w-full flex items-center justify-between px-3 py-2 rounded-md border",
                    activeRuleId === rule.id
                      ? "bg-violet-50 border-violet-200"
                      : "bg-white border-slate-200 hover:bg-slate-50"
                  )}
                >
                  <div className="flex items-center gap-2 text-left">
                    <span className={cn("h-2 w-2 rounded-full", rule.isActive ? "bg-green-500" : "bg-slate-300")} />
                    <div>
                      <div className="text-sm font-medium text-slate-900">{rule.name || "(Ohne Namen)"}</div>
                      {rule.description && (
                        <div className="text-xs text-slate-500 line-clamp-1">{rule.description}</div>
                      )}
                    </div>
                  </div>
                  {rule.conditions.length > 0 && (
                    <Badge variant="outline" className="text-xs">{rule.conditions.length} WENN</Badge>
                  )}
                </button>
              ))
            )}
          </CardContent>
        </Card>

        {/* Right: Editor */}
        <div className="space-y-4">
          {!activeRule ? (
            <Card className="border border-dashed border-slate-300">
              <CardContent className="p-8 text-center text-slate-600">Wähle links eine Regel aus oder erstelle eine neue.</CardContent>
            </Card>
          ) : (
            <>
              <Card className="border border-slate-200">
                <CardHeader className="flex-row items-center justify-between">
                  <CardTitle className="text-sm">{activeRule.name?.trim() ? activeRule.name : "Neue Regel"}</CardTitle>
                  <div className="flex items-center gap-2">
                    <span className="text-xs text-slate-600">Regel ist aktiv</span>
                    <Switch checked={activeRule.isActive} onCheckedChange={(v) => updateActiveRule({ isActive: v })} />
                  </div>
                </CardHeader>
                <CardContent className="space-y-4">
                  <Input
                    placeholder="z.B. DE + Umtausch → DHL kostenlos"
                    value={activeRule.name}
                    onChange={(e) => updateActiveRule({ name: e.target.value })}
                  />
                  <Textarea
                    placeholder="Beschreibung"
                    value={activeRule.description}
                    onChange={(e) => updateActiveRule({ description: e.target.value })}
                  />
                </CardContent>
              </Card>

              {/* Conditions */}
              <Card className="border border-slate-200">
                <CardHeader>
                  <CardTitle className="text-sm">WENN (Bedingungen)</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  {activeRule.conditions.length === 0 ? (
                    <div className="border border-dashed border-slate-300 rounded-md p-6 text-sm text-slate-600 flex items-center justify-between">
                      <span>Keine Bedingungen = Regel gilt immer</span>
                      <AddConditionDialog onAdd={addCondition} />
                    </div>
                  ) : (
                    <div className="space-y-3">
                      <div className="flex flex-wrap gap-2">
                        {activeRule.conditions.map((c) => (
                          <div key={c.id} className="flex items-center gap-1 border rounded-md px-2 py-1 text-xs bg-slate-50">
                            <span className="font-medium">{c.field}</span>
                            <span className="text-slate-500">{c.operator}</span>
                            <span>“{c.value}”</span>
                            <button className="text-slate-400 hover:text-slate-700" onClick={() => removeCondition(c.id)} aria-label="Entfernen">
                              <X className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        ))}
                      </div>
                      <div>
                        <AddConditionDialog onAdd={addCondition} />
                      </div>
                    </div>
                  )}
                </CardContent>
              </Card>

              {/* Actions */}
              <Card className="border border-slate-200">
                <CardHeader>
                  <CardTitle className="text-sm">DANN (Aktionen)</CardTitle>
                </CardHeader>
                <CardContent className="space-y-5">
                  <div className="flex items-center justify-between">
                    <div className="text-sm font-medium text-slate-900">Rückgabemethoden festlegen</div>
                    <Switch checked={activeRule.actions.methodsEnabled} onCheckedChange={(v) => updateActions({ methodsEnabled: v })} />
                  </div>
                  <div className={cn("flex flex-wrap gap-2", !activeRule.actions.methodsEnabled && "opacity-50 pointer-events-none")}>
                    {METHOD_OPTIONS.map((m) => {
                      const selected = activeRule.actions.methods.includes(m);
                      return (
                        <Button
                          key={m}
                          type="button"
                          variant="outline"
                          className={cn("h-8 px-3 text-xs", selected && "bg-violet-50 border-violet-300 text-violet-700")}
                          onClick={() => {
                            const set = new Set(activeRule.actions.methods);
                            if (set.has(m)) set.delete(m); else set.add(m);
                            updateActions({ methods: Array.from(set) });
                          }}
                        >
                          {m}
                        </Button>
                      );
                    })}
                  </div>
                  <div className="text-xs text-slate-500">Mindestens eine Versandmethode auswählen</div>

                  <div className="flex items-center justify-between">
                    <div className="text-sm">Anzahl Versandetiketten</div>
                    <Switch checked={activeRule.actions.labelCountEnabled} onCheckedChange={(v) => updateActions({ labelCountEnabled: v })} />
                  </div>
                  <Input type="number" placeholder="z.B. 1" value={activeRule.actions.labelCount ?? ""} onChange={(e) => updateActions({ labelCount: Number(e.target.value) })} disabled={!activeRule.actions.labelCountEnabled} />

                  <div className="flex items-center justify-between">
                    <div className="text-sm">Abweichende Retourenadresse</div>
                    <Switch checked={activeRule.actions.altAddressEnabled} onCheckedChange={(v) => updateActions({ altAddressEnabled: v })} />
                  </div>
                  <Input placeholder="Adresse eingeben" value={activeRule.actions.altAddress ?? ""} onChange={(e) => updateActions({ altAddress: e.target.value })} disabled={!activeRule.actions.altAddressEnabled} />

                  <div className="flex items-center justify-between">
                    <div className="text-sm">Status automatisch setzen</div>
                    <Switch checked={activeRule.actions.autoStatusEnabled} onCheckedChange={(v) => updateActions({ autoStatusEnabled: v })} />
                  </div>
                  <Select value={activeRule.actions.autoStatus || undefined} onValueChange={(v) => updateActions({ autoStatus: v })} disabled={!activeRule.actions.autoStatusEnabled}>
                    <SelectTrigger className="w-full">
                      <SelectValue placeholder="Status wählen" />
                    </SelectTrigger>
                    <SelectContent>
                      {STATUS_OPTIONS.map((s) => (
                        <SelectItem key={s} value={s}>{s}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>

                  <div className="flex items-center justify-between">
                    <div className="text-sm">Notiz hinzufügen</div>
                    <Switch checked={activeRule.actions.noteEnabled} onCheckedChange={(v) => updateActions({ noteEnabled: v })} />
                  </div>
                  <Textarea placeholder="Interne Notiz" value={activeRule.actions.note ?? ""} onChange={(e) => updateActions({ note: e.target.value })} disabled={!activeRule.actions.noteEnabled} />

                  <div className="flex items-center justify-between">
                    <div className="text-sm">Finales Angebot deaktivieren</div>
                    <Switch checked={activeRule.actions.disableFinalOffer} onCheckedChange={(v) => updateActions({ disableFinalOffer: v })} />
                  </div>
                </CardContent>
              </Card>
            </>
          )}
        </div>
      </div>
    </SettingsPageShell>
  );
}

function AddConditionDialog({ onAdd }) {
  const [open, setOpen] = React.useState(false);
  const [field, setField] = React.useState("");
  const [operator, setOperator] = React.useState("");
  const [value, setValue] = React.useState("");

  const handleAdd = () => {
    if (!field || !operator) return setOpen(false);
    onAdd({ field, operator, value });
    setOpen(false);
    setField("");
    setOperator("");
    setValue("");
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="outline" size="sm" className="gap-1"><Plus className="h-4 w-4" /> Bedingung hinzufügen</Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Neue Bedingung</DialogTitle>
        </DialogHeader>
        <div className="space-y-3">
          <Select value={field} onValueChange={setField}>
            <SelectTrigger>
              <SelectValue placeholder="Feld" />
            </SelectTrigger>
            <SelectContent>
              {FIELD_OPTIONS.map((f) => (
                <SelectItem key={f} value={f}>{f}</SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Select value={operator} onValueChange={setOperator}>
            <SelectTrigger>
              <SelectValue placeholder="Operator" />
            </SelectTrigger>
            <SelectContent>
              {OPERATOR_OPTIONS.map((o) => (
                <SelectItem key={o} value={o}>{o}</SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Input placeholder="Wert" value={value} onChange={(e) => setValue(e.target.value)} />
        </div>
        <DialogFooter>
          <Button onClick={handleAdd}>Hinzufügen</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}