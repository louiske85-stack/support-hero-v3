import React, { useState } from "react";
import SettingsModalShell from "../SettingsModalShell";
import { CustomerDetailsSettings } from "../types";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Switch } from "@/components/ui/switch";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";
import { X } from "lucide-react";

interface Props {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  initial?: CustomerDetailsSettings;
  onSave?: (draft: CustomerDetailsSettings) => void;
}

const DEFAULTS: CustomerDetailsSettings = {
  reasonsEnabled: true,
  reasonsRequired: false,
  reasonsRandomize: false,
  reasons: ["Falsche Größe", "Qualität entspricht nicht", "Falscher Artikel"],
  otherEnabled: true,
  otherRequireText: true,
  itemConditionEnabled: true,
  proofPhotosEnabled: false,
};

export default function CustomerDetailsModal({ open, onOpenChange, initial, onSave }: Props) {
  const [draft, setDraft] = useState<CustomerDetailsSettings>(initial || DEFAULTS);
  const [newReason, setNewReason] = useState("");

  React.useEffect(() => {
    if (open) {
      setDraft(initial || DEFAULTS);
      setNewReason("");
    }
  }, [open, initial]);

  const addReason = () => {
    const r = newReason.trim();
    if (!r) return;
    setDraft({ ...draft, reasons: Array.from(new Set([...(draft.reasons || []), r])) });
    setNewReason("");
  };

  const removeReason = (r: string) => {
    setDraft({ ...draft, reasons: (draft.reasons || []).filter((x) => x !== r) });
  };

  const handleSave = () => {
    if (onSave) onSave(draft);
    else {
      // eslint-disable-next-line no-console
      console.log("SAVE_DRAFT", draft);
      toast.success("Gespeichert (Demo)");
    }
    onOpenChange(false);
  };

  return (
    <SettingsModalShell
      title="Kundenangaben"
      subtitle="Gründe, Zustände & Beweisbilder"
      open={open}
      onOpenChange={onOpenChange}
      onSave={handleSave}
    >
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Card className="bg-white border border-slate-200">
          <CardHeader>
            <CardTitle className="text-sm text-slate-900">Retourengründe</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-sm text-slate-700">Aktiviert</span>
              <Switch
                checked={draft.reasonsEnabled}
                onCheckedChange={(v) => setDraft({ ...draft, reasonsEnabled: v })}
              />
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm text-slate-700">Pflichtfeld</span>
              <Switch
                checked={draft.reasonsRequired}
                onCheckedChange={(v) => setDraft({ ...draft, reasonsRequired: v })}
              />
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm text-slate-700">Zufällige Reihenfolge</span>
              <Switch
                checked={draft.reasonsRandomize}
                onCheckedChange={(v) => setDraft({ ...draft, reasonsRandomize: v })}
              />
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium text-slate-900">Gründe</label>
              {(draft.reasons?.length || 0) === 0 ? (
                <div className="text-sm text-slate-500">Keine Gründe hinzugefügt.</div>
              ) : (
                <div className="flex flex-wrap gap-2">
                  {draft.reasons?.map((r) => (
                    <Badge key={r} className="bg-slate-100 text-slate-700 border border-slate-200 flex items-center gap-1">
                      {r}
                      <button
                        type="button"
                        className="ml-1 text-slate-400 hover:text-slate-700"
                        onClick={() => removeReason(r)}
                        aria-label={`Entferne ${r}`}
                      >
                        <X className="h-3.5 w-3.5" />
                      </button>
                    </Badge>
                  ))}
                </div>
              )}
              <div className="flex items-center gap-2">
                <Input
                  value={newReason}
                  onChange={(e) => setNewReason(e.target.value)}
                  placeholder="Neuen Grund hinzufügen"
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      e.preventDefault();
                      addReason();
                    }
                  }}
                />
                <Button variant="outline" onClick={addReason}>+ Hinzufügen</Button>
              </div>
            </div>

            <div className="pt-2 space-y-3 border-t border-slate-200">
              <div className="flex items-center justify-between">
                <span className="text-sm text-slate-700">Sonstige Option aktiv</span>
                <Switch
                  checked={draft.otherEnabled}
                  onCheckedChange={(v) => setDraft({ ...draft, otherEnabled: v })}
                />
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-slate-700">Text erforderlich</span>
                <Switch
                  checked={draft.otherRequireText}
                  onCheckedChange={(v) => setDraft({ ...draft, otherRequireText: v })}
                />
              </div>
            </div>
          </CardContent>
        </Card>

        <div className="space-y-4">
          <Card className="bg-white border border-slate-200">
            <CardHeader>
              <CardTitle className="text-sm text-slate-900">Artikelzustand</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex items-center justify-between">
                <span className="text-sm text-slate-700">Aktiviert</span>
                <Switch
                  checked={draft.itemConditionEnabled}
                  onCheckedChange={(v) => setDraft({ ...draft, itemConditionEnabled: v })}
                />
              </div>
            </CardContent>
          </Card>

          <Card className="bg-white border border-slate-200">
            <CardHeader>
              <CardTitle className="text-sm text-slate-900">Beweisbilder</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex items-center justify-between">
                <span className="text-sm text-slate-700">Aktiviert</span>
                <Switch
                  checked={draft.proofPhotosEnabled}
                  onCheckedChange={(v) => setDraft({ ...draft, proofPhotosEnabled: v })}
                />
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </SettingsModalShell>
  );
}