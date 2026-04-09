import React, { useState, useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { base44 } from "@/api/base44Client";
import {
  ChevronLeft,
  Save,
  Settings,
  Eye,
  Ban,
  ShieldX,
  CheckSquare,
  X,
} from "lucide-react";
import { toast } from "sonner";
import { cn } from "@/lib/utils";

// ========== TOGGLE ==========
function Toggle({ checked, onChange }) {
  return (
    <label className="relative inline-flex items-center cursor-pointer">
      <input
        type="checkbox"
        checked={checked}
        onChange={(e) => onChange(e.target.checked)}
        className="sr-only peer"
      />
      <div className={cn(
        "w-10 h-6 rounded-full transition-colors",
        checked ? "bg-violet-500" : "bg-gray-200",
        "after:content-[''] after:absolute after:top-0.5 after:left-0.5",
        "after:bg-white after:rounded-full after:h-5 after:w-5",
        "after:transition-transform after:shadow-sm",
        checked && "after:translate-x-4"
      )} />
    </label>
  );
}

function ToggleOption({ label, description, checked, onChange }) {
  return (
    <div className="flex items-center justify-between py-1">
      <div className="flex-1 mr-4">
        <span className="text-sm font-medium text-gray-900">{label}</span>
        <p className="text-xs text-gray-500 mt-0.5">{description}</p>
      </div>
      <Toggle checked={checked} onChange={onChange} />
    </div>
  );
}

// ========== TAG INPUT ==========
function TagInput({ value = [], onChange, placeholder }) {
  const [inputValue, setInputValue] = useState('');

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' || e.key === ',') {
      e.preventDefault();
      const newTag = inputValue.trim().replace(',', '');
      if (newTag && !value.includes(newTag)) {
        onChange([...value, newTag]);
      }
      setInputValue('');
    }
    if (e.key === 'Backspace' && !inputValue && value.length > 0) {
      onChange(value.slice(0, -1));
    }
  };

  const removeTag = (tagToRemove) => {
    onChange(value.filter(tag => tag !== tagToRemove));
  };

  return (
    <div>
      <div className="flex flex-wrap gap-2 p-3 border border-gray-200 rounded-xl bg-gray-50 min-h-[44px]">
        {value.map((tag, index) => (
          <span
            key={index}
            className="inline-flex items-center gap-1 px-2 py-1 bg-white border border-gray-200 rounded-lg text-sm text-gray-700"
          >
            {tag}
            <button
              onClick={() => removeTag(tag)}
              className="text-gray-400 hover:text-gray-600"
            >
              <X className="w-3 h-3" />
            </button>
          </span>
        ))}
        <input
          type="text"
          value={inputValue}
          onChange={(e) => setInputValue(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder={value.length === 0 ? placeholder : ''}
          className="flex-1 min-w-[120px] bg-transparent border-none outline-none text-sm text-gray-700 placeholder-gray-400"
        />
      </div>
      <p className="text-xs text-gray-400 mt-1.5">
        Enter oder Komma drücken zum Hinzufügen
      </p>
    </div>
  );
}

// ========== ALLGEMEINE EINSCHRÄNKUNGEN CARD ==========
function AllgemeineEinschraenkungenCard({ settings, setSettings }) {
  return (
    <div className="bg-white rounded-2xl border border-gray-200 p-6">
      <div className="flex items-start gap-4 mb-6">
        <div className="w-10 h-10 rounded-xl bg-gray-100 flex items-center justify-center">
          <Settings className="w-5 h-5 text-gray-600" />
        </div>
        <div>
          <h2 className="text-base font-bold text-gray-900">Allgemeine Einschränkungen</h2>
          <p className="text-sm text-gray-500">Retouren-Regeln und Einschränkungen</p>
        </div>
      </div>

      <div className="space-y-4">
        <ToggleOption
          label="Artikel nur einmal retournierbar"
          description="Bereits retournierte Artikel können nicht erneut angemeldet werden"
          checked={settings.artikelNurEinmal}
          onChange={(val) => setSettings({ ...settings, artikelNurEinmal: val })}
        />

        <div className="border-t border-gray-100" />

        <ToggleOption
          label="Bestellung nur einmal retournierbar"
          description="Pro Bestellnummer ist nur eine Retourenanmeldung möglich"
          checked={settings.bestellungNurEinmal}
          onChange={(val) => setSettings({ ...settings, bestellungNurEinmal: val })}
        />

        <div className="border-t border-gray-100" />

        <ToggleOption
          label="Bestellnummer erforderlich"
          description="Pflichtfeld bei Anmeldung"
          checked={settings.bestellnummerErforderlich}
          onChange={(val) => setSettings({ ...settings, bestellnummerErforderlich: val })}
        />
      </div>
    </div>
  );
}

// ========== ANZEIGE-EINSTELLUNGEN CARD ==========
function AnzeigeEinstellungenCard({ settings, setSettings }) {
  return (
    <div className="bg-white rounded-2xl border border-gray-200 p-6">
      <div className="flex items-start gap-4 mb-6">
        <div className="w-10 h-10 rounded-xl bg-amber-50 flex items-center justify-center">
          <Eye className="w-5 h-5 text-amber-600" />
        </div>
        <div>
          <h2 className="text-base font-bold text-gray-900">Anzeige-Einstellungen</h2>
          <p className="text-sm text-gray-500">Wie Artikel im Portal angezeigt werden</p>
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Bild-Swatches für Optionen
        </label>
        <p className="text-xs text-gray-500 mb-3">
          Varianten-Namen die als Bilder angezeigt werden sollen
        </p>
        <TagInput
          value={settings.bildSwatches || []}
          onChange={(val) => setSettings({ ...settings, bildSwatches: val })}
          placeholder="Farbe, Color..."
        />
      </div>
    </div>
  );
}

// ========== GESPERRTE ARTIKEL CARD ==========
function GesperrteArtikelCard({ settings, setSettings }) {
  return (
    <div className="bg-white rounded-2xl border border-gray-200 p-6">
      <div className="flex items-start gap-4 mb-6">
        <div className="w-10 h-10 rounded-xl bg-red-50 flex items-center justify-center">
          <Ban className="w-5 h-5 text-red-500" />
        </div>
        <div>
          <h2 className="text-base font-bold text-gray-900">Gesperrte Artikel</h2>
          <p className="text-sm text-gray-500">Artikel mit diesen Eigenschaften können nicht zurückgegeben werden</p>
        </div>
      </div>

      <div className="space-y-5">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Produkt-Tags
          </label>
          <p className="text-xs text-gray-500 mb-2">
            Artikel mit diesen Shopify Produkt-Tags sind gesperrt
          </p>
          <TagInput
            value={settings.produktTags || []}
            onChange={(val) => setSettings({ ...settings, produktTags: val })}
            placeholder="Tag eingeben..."
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            SKUs
          </label>
          <p className="text-xs text-gray-500 mb-2">
            Artikel mit diesen SKUs sind gesperrt
          </p>
          <TagInput
            value={settings.skus || []}
            onChange={(val) => setSettings({ ...settings, skus: val })}
            placeholder="SKU eingeben..."
          />
        </div>
      </div>
    </div>
  );
}

// ========== BLOCK LIST CARD ==========
function BlockListCard({ settings, setSettings }) {
  return (
    <div className="bg-white rounded-2xl border border-gray-200 p-6">
      <div className="flex items-start gap-4 mb-6">
        <div className="w-10 h-10 rounded-xl bg-orange-50 flex items-center justify-center">
          <ShieldX className="w-5 h-5 text-orange-500" />
        </div>
        <div>
          <h2 className="text-base font-bold text-gray-900">Block List</h2>
          <p className="text-sm text-gray-500">Blockiere komplette Bestellungen oder Kunden von der Retoure</p>
        </div>
      </div>

      <div className="space-y-5">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Bestellnummer blockieren
          </label>
          <p className="text-xs text-gray-500 mb-2">
            Bestellungen mit diesen Bestellnummern können nicht retourniert werden
          </p>
          <TagInput
            value={settings.blockBestellnummern || []}
            onChange={(val) => setSettings({ ...settings, blockBestellnummern: val })}
            placeholder="Bestellnummer eingeben..."
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Blockierte Kunden (E-Mail)
          </label>
          <p className="text-xs text-gray-500 mb-2">
            Kunden mit diesen E-Mail-Adressen können keine Retoure registrieren
          </p>
          <TagInput
            value={settings.blockEmails || []}
            onChange={(val) => setSettings({ ...settings, blockEmails: val })}
            placeholder="E-Mail eingeben..."
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Blockierte Kunden (Kunden-Tag)
          </label>
          <p className="text-xs text-gray-500 mb-2">
            Kunden mit diesen Tags können keine Retoure anmelden
          </p>
          <TagInput
            value={settings.blockKundenTags || []}
            onChange={(val) => setSettings({ ...settings, blockKundenTags: val })}
            placeholder="Kunden-Tag eingeben..."
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Blockierte Bestellung (Order Tag)
          </label>
          <p className="text-xs text-gray-500 mb-2">
            Bestellungen mit diesen Tags können nicht für die Retoure angemeldet werden
          </p>
          <TagInput
            value={settings.blockOrderTags || []}
            onChange={(val) => setSettings({ ...settings, blockOrderTags: val })}
            placeholder="Order-Tag eingeben..."
          />
        </div>
      </div>
    </div>
  );
}

// ========== ALLOW LIST CARD ==========
function AllowListCard({ settings, setSettings }) {
  return (
    <div className="bg-white rounded-2xl border border-gray-200 p-6">
      <div className="flex items-start gap-4 mb-6">
        <div className="w-10 h-10 rounded-xl bg-green-100 flex items-center justify-center">
          <CheckSquare className="w-5 h-5 text-green-600" />
        </div>
        <div>
          <h2 className="text-base font-bold text-gray-900">Allow List</h2>
          <p className="text-sm text-gray-500">Zugelassene Bestellungen und Kunden, die alle Einschränkungen umgehen</p>
        </div>
      </div>

      <div className="grid md:grid-cols-3 gap-6">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Zugelassene Bestellnummern
          </label>
          <p className="text-xs text-gray-500 mb-2">
            Bestellungen mit diesen Bestellnummern können immer retourniert werden
          </p>
          <TagInput
            value={settings.allowBestellnummern || []}
            onChange={(val) => setSettings({ ...settings, allowBestellnummern: val })}
            placeholder="Bestellnummer eingeben..."
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Zugelassene Kunden (E-Mail)
          </label>
          <p className="text-xs text-gray-500 mb-2">
            Kunden mit diesen E-Mail-Adressen können Retouren registrieren
          </p>
          <TagInput
            value={settings.allowEmails || []}
            onChange={(val) => setSettings({ ...settings, allowEmails: val })}
            placeholder="E-Mail eingeben..."
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Zugelassene Bestellungen (Order Tag)
          </label>
          <p className="text-xs text-gray-500 mb-2">
            Bestellungen mit diesen Order Tags können immer retourniert werden
          </p>
          <TagInput
            value={settings.allowOrderTags || []}
            onChange={(val) => setSettings({ ...settings, allowOrderTags: val })}
            placeholder="Order-Tag eingeben..."
          />
        </div>
      </div>
    </div>
  );
}

// ========== MAIN PAGE ==========
export default function ReturnsSettingsRestrictions() {
  const qc = useQueryClient();

  const ws = useQuery({
    queryKey: ['ws'],
    queryFn: async () => {
      const me = await base44.auth.me();
      const w = await base44.entities.Workspace.filter({ owner_email: me.email });
      return w[0];
    }
  });

  const data = useQuery({
    queryKey: ['rps', ws.data?.id],
    enabled: !!ws.data?.id,
    queryFn: async () => (await base44.entities.ReturnsPortalSettings.filter({ workspace_id: ws.data.id }))[0]
  });

  const [settings, setSettings] = useState({
    artikelNurEinmal: true,
    bestellungNurEinmal: true,
    bestellnummerErforderlich: true,
    bildSwatches: [],
    produktTags: [],
    skus: [],
    blockBestellnummern: [],
    blockEmails: [],
    blockKundenTags: [],
    blockOrderTags: [],
    allowBestellnummern: [],
    allowEmails: [],
    allowOrderTags: [],
  });

  useEffect(() => {
    if (data.data?.restrictions) {
      setSettings(s => ({ ...s, ...data.data.restrictions }));
    }
  }, [data.data?.id]);

  const save = useMutation({
    mutationFn: async () => {
      const payload = { restrictions: settings };
      return data.data
        ? base44.entities.ReturnsPortalSettings.update(data.data.id, payload)
        : base44.entities.ReturnsPortalSettings.create({ ...payload, workspace_id: ws.data.id });
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['rps', ws.data?.id] });
      toast.success('Einstellungen gespeichert');
    }
  });

  return (
    <div className="min-h-screen bg-gray-50">
      {/* HEADER */}
      <div className="bg-white border-b border-gray-200 px-6 py-5">
        <div className="max-w-6xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-4">
            <button
              onClick={() => window.history.back()}
              className="w-10 h-10 flex items-center justify-center border border-gray-200 rounded-xl hover:bg-gray-50 bg-white"
            >
              <ChevronLeft className="w-5 h-5 text-gray-600" />
            </button>
            <div>
              <h1 className="text-xl font-bold text-gray-900">Einschränkungen</h1>
              <p className="text-sm text-gray-500">Welche Artikel, Bestellungen oder Kunden sind gesperrt?</p>
            </div>
          </div>
          <button
            onClick={() => save.mutate()}
            disabled={save.isPending}
            className="flex items-center gap-2 px-5 py-2.5 bg-violet-500 hover:bg-violet-600 text-white rounded-xl font-medium disabled:opacity-50"
          >
            <Save className="w-4 h-4" />
            Speichern
          </button>
        </div>
      </div>

      {/* CONTENT */}
      <div className="max-w-6xl mx-auto px-6 py-6 space-y-6">
        <div className="grid md:grid-cols-2 gap-6">
          <AllgemeineEinschraenkungenCard settings={settings} setSettings={setSettings} />
          <AnzeigeEinstellungenCard settings={settings} setSettings={setSettings} />
        </div>

        <div className="grid md:grid-cols-2 gap-6">
          <GesperrteArtikelCard settings={settings} setSettings={setSettings} />
          <BlockListCard settings={settings} setSettings={setSettings} />
        </div>

        <AllowListCard settings={settings} setSettings={setSettings} />
      </div>
    </div>
  );
}