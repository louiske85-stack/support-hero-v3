import React, { useState } from "react";
import SettingsModalShell from "../SettingsModalShell";
import { RestrictionsSettings } from "../types";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Switch } from "@/components/ui/switch";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";
import { X } from "lucide-react";

interface Props {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  initial?: RestrictionsSettings;
  onSave?: (draft: RestrictionsSettings) => void;
}

const DEFAULTS: RestrictionsSettings = {
  itemReturnOnce: true,
  orderReturnOnce: false,
  requireOrderNumber: true,
  imageSwatches: [],
  productTags: [],
  skus: [],
  orderNumbers: [],
  blockedEmails: [],
  customerTags: [],
  orderTags: [],
};

function TagList({ items, onRemove }: { items: string[]; onRemove: (val: string) => void }) {
  if (!items || items.length === 0) return null;
  return (
    <div className="flex flex-wrap gap-2">
      {items.map((it) => (
        <Badge key={it} className="bg-slate-100 text-slate-700 border border-slate-200 flex items-center gap-1">
          {it}
          <button
            type="button"
            className="ml-1 text-slate-400 hover:text-slate-700"
            onClick={() => onRemove(it)}
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </Badge>
      ))}
    </div>
  );
}

function TagInput({ label, items, onChange, placeholder }: {
  label: string;
  items: string[];
  onChange: (vals: string[]) => void;
  placeholder?: string;
}) {
  const [value, setValue] = useState("");
  const add = () => {
    const v = value.trim();
    if (!v) return;
    const next = Array.from(new Set([...(items || []), v]));
    onChange(next);
    setValue("");
  };
  const remove = (val: string) => onChange((items || []).filter((x) => x !== val));

  return (
    <div className="space-y-2">
      <label className="text-sm font-medium text-slate-900">{label}</label>
      <div className="flex items-center gap-2">
        <Input
          value={value}
          onChange={(e) => setValue(e.target.value)}
          placeholder={placeholder || label}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              e.preventDefault();
              add();
            }
          }}
        />
        <Button variant="outline" onClick={add}>Hinzufügen</Button>
      </div>
      <TagList items={items} onRemove={remove} />
    </div>
  );
}

export default function RestrictionsModal({ open, onOpenChange, initial, onSave }: Props) {
  const [draft, setDraft] = useState<RestrictionsSettings>(initial || DEFAULTS);

  React.useEffect(() => {
    if (open) setDraft(initial || DEFAULTS);
  }, [open, initial]);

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
      title="Einschränkungen"
      subtitle="Allgemeine Regeln, Anzeige und Blocklisten"
      open={open}
      onOpenChange={onOpenChange}
      onSave={handleSave}
    >
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <Card className="bg-white border border-slate-200">
          <CardHeader>
            <CardTitle className="text-sm text-slate-900">Allgemeine Einschränkungen</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-sm text-slate-700">Artikel nur einmal retournierbar</span>
              <Switch
                checked={draft.itemReturnOnce}
                onCheckedChange={(v) => setDraft({ ...draft, itemReturnOnce: v })}
              />
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm text-slate-700">Bestellung nur einmal retournierbar</span>
              <Switch
                checked={draft.orderReturnOnce}
                onCheckedChange={(v) => setDraft({ ...draft, orderReturnOnce: v })}
              />
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm text-slate-700">Bestellnummer erforderlich</span>
              <Switch
                checked={draft.requireOrderNumber}
                onCheckedChange={(v) => setDraft({ ...draft, requireOrderNumber: v })}
              />
            </div>
          </CardContent>
        </Card>

        <Card className="bg-white border border-slate-200">
          <CardHeader>
            <CardTitle className="text-sm text-slate-900">Anzeige-Einstellungen</CardTitle>
          </CardHeader>
          <CardContent>
            <TagInput
              label="Bild-Swatches"
              items={draft.imageSwatches}
              onChange={(vals) => setDraft({ ...draft, imageSwatches: vals })}
              placeholder="#6D28D9 oder image-key"
            />
          </CardContent>
        </Card>

        <Card className="bg-white border border-slate-200">
          <CardHeader>
            <CardTitle className="text-sm text-slate-900">Gesperrte Artikel</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <TagInput
              label="Produkt-Tags"
              items={draft.productTags}
              onChange={(vals) => setDraft({ ...draft, productTags: vals })}
            />
            <TagInput
              label="SKUs"
              items={draft.skus}
              onChange={(vals) => setDraft({ ...draft, skus: vals })}
            />
          </CardContent>
        </Card>

        <Card className="bg-white border border-slate-200">
          <CardHeader>
            <CardTitle className="text-sm text-slate-900">Block List</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <TagInput
              label="Bestellnummern"
              items={draft.orderNumbers}
              onChange={(vals) => setDraft({ ...draft, orderNumbers: vals })}
            />
            <TagInput
              label="Blockierte E-Mails"
              items={draft.blockedEmails}
              onChange={(vals) => setDraft({ ...draft, blockedEmails: vals })}
              placeholder="kunde@example.com"
            />
            <TagInput
              label="Kunden-Tags"
              items={draft.customerTags}
              onChange={(vals) => setDraft({ ...draft, customerTags: vals })}
            />
            <TagInput
              label="Order-Tags"
              items={draft.orderTags}
              onChange={(vals) => setDraft({ ...draft, orderTags: vals })}
            />
          </CardContent>
        </Card>
      </div>
    </SettingsModalShell>
  );
}