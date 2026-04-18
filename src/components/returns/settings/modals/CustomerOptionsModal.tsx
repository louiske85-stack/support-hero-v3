import React, { useMemo, useState } from "react";
import SettingsModalShell from "../SettingsModalShell";
import { CustomerOptionsSettings } from "../types";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Switch } from "@/components/ui/switch";
import { Checkbox } from "@/components/ui/checkbox";
import { Slider } from "@/components/ui/slider";
import { toast } from "sonner";

interface Props {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  initial?: CustomerOptionsSettings;
  onSave?: (draft: CustomerOptionsSettings) => void;
}

const DEFAULTS: CustomerOptionsSettings = {
  enableExchange: true,
  onlyAvailableVariants: true,
  onlyVariantsWithImage: false,
  keepWithDiscount: false,
  discountPercent: 10,
  requireReturnShipping: true,
  shopNow: false,
  voucherCode: true,
  bonusPercent: 5,
  cashRefund: true,
};

export default function CustomerOptionsModal({ open, onOpenChange, initial, onSave }: Props) {
  const [draft, setDraft] = useState<CustomerOptionsSettings>(initial || DEFAULTS);

  // Reset when reopening with different initial
  React.useEffect(() => {
    if (open) setDraft(initial || DEFAULTS);
  }, [open, initial]);

  const handleSave = () => {
    if (onSave) onSave(draft);
    else {
      // Demo default
      // eslint-disable-next-line no-console
      console.log("SAVE_DRAFT", draft);
      toast.success("Gespeichert (Demo)");
    }
    onOpenChange(false);
  };

  return (
    <SettingsModalShell
      title="Kundenoptionen"
      subtitle="Artikelentscheidungen & Guthabenoptionen"
      open={open}
      onOpenChange={onOpenChange}
      onSave={handleSave}
    >
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Card className="bg-white border border-slate-200">
          <CardHeader>
            <CardTitle className="text-sm text-slate-900">Artikelentscheidungen</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <div className="text-sm font-medium text-slate-900">Umtausch / Ersatz</div>
                <div className="text-xs text-slate-500">Kunden können eine andere Variante wählen</div>
              </div>
              <Switch checked={draft.enableExchange} onCheckedChange={(v) => setDraft({ ...draft, enableExchange: v })} />
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium text-slate-900">Variantenfilter</label>
              <div className="flex items-center justify-between">
                <div className="text-sm text-slate-700">Nur verfügbare Varianten</div>
                <Checkbox
                  checked={draft.onlyAvailableVariants}
                  onCheckedChange={(v) => setDraft({ ...draft, onlyAvailableVariants: Boolean(v) })}
                />
              </div>
              <div className="flex items-center justify-between">
                <div className="text-sm text-slate-700">Nur Varianten mit Bild</div>
                <Checkbox
                  checked={draft.onlyVariantsWithImage}
                  onCheckedChange={(v) => setDraft({ ...draft, onlyVariantsWithImage: Boolean(v) })}
                />
              </div>
            </div>

            <div className="flex items-center justify-between">
              <div>
                <div className="text-sm font-medium text-slate-900">Behalten mit Rabatt</div>
                <div className="text-xs text-slate-500">Kunde behält Artikel mit Nachlass</div>
              </div>
              <Switch
                checked={draft.keepWithDiscount}
                onCheckedChange={(v) => setDraft({ ...draft, keepWithDiscount: v })}
              />
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <label className="text-sm font-medium text-slate-900">Rabatt-Prozentsatz</label>
                <span className="text-sm tabular-nums text-slate-700">{draft.discountPercent}%</span>
              </div>
              <Slider
                value={[draft.discountPercent]}
                max={50}
                step={1}
                onValueChange={(vals) => setDraft({ ...draft, discountPercent: vals[0] || 0 })}
              />
            </div>

            <div className="flex items-center justify-between opacity-60">
              <div>
                <div className="text-sm font-medium text-slate-900">Zurücksenden</div>
                <div className="text-xs text-slate-500">Rücksendung erforderlich</div>
              </div>
              <Switch disabled checked={draft.requireReturnShipping} onCheckedChange={() => {}} />
            </div>
          </CardContent>
        </Card>

        <Card className="bg-white border border-slate-200">
          <CardHeader>
            <CardTitle className="text-sm text-slate-900">Guthabenoptionen</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <div className="text-sm font-medium text-slate-900">Jetzt shoppen</div>
                <div className="text-xs text-slate-500">Direktweiterleitung zum Shop</div>
              </div>
              <Switch checked={draft.shopNow} onCheckedChange={(v) => setDraft({ ...draft, shopNow: v })} />
            </div>

            <div className="flex items-center justify-between">
              <div>
                <div className="text-sm font-medium text-slate-900">Gutscheincode</div>
                <div className="text-xs text-slate-500">Code per E-Mail</div>
              </div>
              <Switch checked={draft.voucherCode} onCheckedChange={(v) => setDraft({ ...draft, voucherCode: v })} />
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <label className="text-sm font-medium text-slate-900">Bonus-Aufschlag</label>
                <span className="text-sm tabular-nums text-slate-700">+{draft.bonusPercent}%</span>
              </div>
              <Slider
                value={[draft.bonusPercent]}
                max={15}
                step={1}
                onValueChange={(vals) => setDraft({ ...draft, bonusPercent: vals[0] || 0 })}
              />
            </div>

            <div className="flex items-center justify-between opacity-60">
              <div>
                <div className="text-sm font-medium text-slate-900">Geld zurück</div>
                <div className="text-xs text-slate-500">Rückerstattung aufs Zahlungsmittel</div>
              </div>
              <Switch disabled checked={draft.cashRefund} onCheckedChange={() => {}} />
            </div>
          </CardContent>
        </Card>
      </div>
    </SettingsModalShell>
  );
}