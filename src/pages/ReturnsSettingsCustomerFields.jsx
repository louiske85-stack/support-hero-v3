import React, { useState, useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { base44 } from "@/api/base44Client";
import {
  ChevronLeft,
  ChevronDown,
  Save,
  Tag,
  ClipboardList,
  Camera,
  Plus,
  Shuffle,
  Globe,
  Monitor,
  Smartphone,
  Package,
  GripVertical,
  Edit3,
  Trash2,
} from "lucide-react";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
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

function ToggleWithLabel({ label, checked, onChange }) {
  return (
    <div className="flex items-center gap-2">
      <Toggle checked={checked} onChange={onChange} />
      <span className="text-sm text-gray-600">{label}</span>
    </div>
  );
}

// ========== ITEM ROW ==========
function ItemRow({ label, onEdit, onDelete }) {
  return (
    <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg group">
      <div className="flex items-center gap-3">
        <GripVertical className="w-4 h-4 text-gray-300 cursor-grab" />
        <span className="text-sm text-gray-700">{label}</span>
      </div>
      <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
        <button onClick={onEdit} className="p-1.5 hover:bg-gray-200 rounded">
          <Edit3 className="w-4 h-4 text-gray-500" />
        </button>
        <button onClick={onDelete} className="p-1.5 hover:bg-red-100 rounded">
          <Trash2 className="w-4 h-4 text-red-500" />
        </button>
      </div>
    </div>
  );
}

// ========== LANGUAGE TAB ==========
function LanguageTab({ code, label, active, onClick }) {
  return (
    <button
      onClick={onClick}
      className={cn(
        "flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium transition-colors",
        active
          ? "bg-gray-900 text-white"
          : "bg-gray-100 text-gray-600 hover:bg-gray-200"
      )}
    >
      <span className="text-xs">{code}</span>
      {label}
    </button>
  );
}

// ========== PREVIEW SECTION ==========
function PreviewSection({ settings }) {
  const [device, setDevice] = useState('desktop');
  const [expanded, setExpanded] = useState(false);

  return (
    <div className="bg-white rounded-2xl border border-gray-200 overflow-hidden">
      <div className="flex items-center justify-between px-4 py-3">
        <div className="flex items-center gap-4">
          <span className="text-sm font-medium text-gray-900">Vorschau</span>
          <span className="px-2 py-0.5 bg-violet-100 text-violet-600 text-xs font-medium rounded">
            Live
          </span>
        </div>
        <div className="flex items-center gap-3">
          {expanded && (
            <div className="flex items-center gap-1 bg-gray-100 rounded-lg p-1">
              <button
                onClick={() => setDevice('desktop')}
                className={cn("p-1.5 rounded", device === 'desktop' ? "bg-white shadow-sm" : "")}
              >
                <Monitor className="w-4 h-4 text-gray-600" />
              </button>
              <button
                onClick={() => setDevice('mobile')}
                className={cn("p-1.5 rounded", device === 'mobile' ? "bg-white shadow-sm" : "")}
              >
                <Smartphone className="w-4 h-4 text-gray-600" />
              </button>
            </div>
          )}
          <button
            onClick={() => setExpanded(!expanded)}
            className="flex items-center gap-1.5 text-xs text-gray-500 hover:text-gray-700"
          >
            {expanded ? 'Ausblenden' : 'Einblenden'}
            <ChevronDown className={cn("w-3.5 h-3.5 transition-transform", expanded && "rotate-180")} />
          </button>
        </div>
      </div>

      {expanded && (
      <div className="p-6 bg-gray-50 border-t border-gray-100">
        <div className={cn(
          "bg-white rounded-xl border border-gray-200 shadow-sm mx-auto",
          device === 'mobile' ? "max-w-sm" : "max-w-2xl"
        )}>
          <div className="flex items-center gap-2 px-4 py-2 border-b border-gray-100">
            <div className="flex gap-1.5">
              <div className="w-3 h-3 rounded-full bg-red-400" />
              <div className="w-3 h-3 rounded-full bg-yellow-400" />
              <div className="w-3 h-3 rounded-full bg-green-400" />
            </div>
            <div className="flex-1 ml-2">
              <div className="text-xs text-gray-400 bg-gray-50 rounded px-2 py-1">
                retouren.meinshop.de
              </div>
            </div>
          </div>

          <div className="p-6">
            {settings.gruendeAktiviert && (
              <>
                <p className="text-sm text-gray-700 mb-3">
                  Warum möchten Sie den Artikel zurückgeben?
                  {settings.gruendePflicht && <span className="text-red-500 ml-1">*</span>}
                </p>
                <div className="mb-4">
                  <Select>
                    <SelectTrigger className="w-full h-9 text-sm"><SelectValue placeholder="Grund auswählen..." /></SelectTrigger>
                    <SelectContent>
                      {settings.gruende?.map((g, i) => <SelectItem key={i} value={String(g)}>{g}</SelectItem>)}
                    </SelectContent>
                  </Select>
                </div>
              </>
            )}

            {settings.zustandAktiviert && (
              <>
                <p className="text-sm text-gray-700 mb-3">
                  In welchem Zustand ist der Artikel?
                  {settings.zustandPflicht && <span className="text-red-500 ml-1">*</span>}
                </p>
                <div className={cn("gap-3 mb-4", device === 'mobile' ? "space-y-2" : "flex")}>
                  {(settings.zustaende?.length > 0 ? settings.zustaende : ['Unbenutzt', 'Benutzt']).map((z, i) => (
                    <div
                      key={i}
                      className={cn(
                        "flex-1 p-3 border rounded-lg text-center",
                        i === 1 ? "border-violet-500 bg-violet-50" : "border-gray-200"
                      )}
                    >
                      <Package className={cn("w-5 h-5 mx-auto mb-1", i === 1 ? "text-violet-600" : "text-gray-400")} />
                      <span className={cn("text-xs", i === 1 ? "text-violet-700" : "text-gray-600")}>{z}</span>
                    </div>
                  ))}
                </div>
              </>
            )}

            {settings.bilderAktiviert && (
              <>
                <p className="text-sm text-gray-700 mb-3">
                  Foto hochladen {settings.bilderPflicht ? '' : '(optional)'}
                  {settings.bilderPflicht && <span className="text-red-500 ml-1">*</span>}
                </p>
                <div className="border-2 border-dashed border-gray-200 rounded-lg p-4 text-center">
                  <Camera className="w-6 h-6 text-gray-400 mx-auto mb-2" />
                  <span className="text-xs text-gray-500">Klicken oder ziehen</span>
                </div>
              </>
            )}
          </div>
        </div>
      </div>
      )}
    </div>
  );
}

// ========== RETOURENGRÜNDE CARD ==========
function RetourengruendeCard({ settings, setSettings }) {
  const [newGrund, setNewGrund] = useState('');
  const [showInput, setShowInput] = useState(false);

  const addGrund = () => {
    if (!newGrund.trim()) return;
    setSettings(s => ({ ...s, gruende: [...(s.gruende || []), newGrund.trim()] }));
    setNewGrund('');
    setShowInput(false);
  };

  const deleteGrund = (idx) => {
    setSettings(s => ({ ...s, gruende: s.gruende.filter((_, i) => i !== idx) }));
  };

  return (
    <div className="bg-white rounded-2xl border border-gray-200 p-6">
      <div className="flex items-start gap-4 mb-5">
        <div className="w-10 h-10 rounded-xl bg-violet-50 flex items-center justify-center">
          <Tag className="w-5 h-5 text-violet-600" />
        </div>
        <div className="flex-1">
          <h2 className="text-base font-bold text-gray-900">Retourengründe</h2>
          <p className="text-sm text-gray-500">Gründe, die Kunden auswählen können</p>
        </div>
      </div>

      <div className="flex items-center gap-6 mb-5 flex-wrap">
        <ToggleWithLabel
          label="Aktiviert"
          checked={settings.gruendeAktiviert}
          onChange={(val) => setSettings({ ...settings, gruendeAktiviert: val })}
        />
        <ToggleWithLabel
          label="Pflichtfeld"
          checked={settings.gruendePflicht}
          onChange={(val) => setSettings({ ...settings, gruendePflicht: val })}
        />
        <div className="flex items-center gap-2 text-sm text-gray-500">
          <Shuffle className="w-4 h-4" />
          <span>Zufall</span>
          <Toggle
            checked={settings.gruendeZufall}
            onChange={(val) => setSettings({ ...settings, gruendeZufall: val })}
          />
        </div>
        <div className="flex-1" />
        <button
          onClick={() => setShowInput(true)}
          className="flex items-center gap-2 px-4 py-2 border border-gray-200 rounded-lg text-sm font-medium text-gray-700 hover:bg-gray-50"
        >
          <Plus className="w-4 h-4" />
          Hinzufügen
        </button>
      </div>

      {showInput && (
        <div className="flex gap-2 mb-4">
          <input
            type="text"
            value={newGrund}
            onChange={(e) => setNewGrund(e.target.value)}
            placeholder="Neuer Retourengrund..."
            className="flex-1 px-3 py-2 border border-gray-200 rounded-lg text-sm"
            onKeyDown={(e) => e.key === 'Enter' && addGrund()}
            autoFocus
          />
          <button onClick={addGrund} className="px-4 py-2 bg-violet-500 text-white rounded-lg text-sm font-medium">
            Speichern
          </button>
          <button onClick={() => setShowInput(false)} className="px-4 py-2 border border-gray-200 rounded-lg text-sm">
            Abbrechen
          </button>
        </div>
      )}

      {(!settings.gruende || settings.gruende.length === 0) ? (
        <div className="border border-dashed border-gray-200 rounded-xl p-8 text-center">
          <Tag className="w-8 h-8 text-gray-300 mx-auto mb-3" />
          <p className="text-sm text-gray-500 mb-4">Noch keine Retourengründe definiert</p>
          <button
            onClick={() => setShowInput(true)}
            className="flex items-center gap-2 px-4 py-2 border border-gray-200 rounded-lg text-sm font-medium text-gray-700 hover:bg-gray-50 mx-auto"
          >
            <Plus className="w-4 h-4" />
            Ersten Grund erstellen
          </button>
        </div>
      ) : (
        <div className="space-y-2">
          {settings.gruende.map((grund, index) => (
            <ItemRow key={index} label={grund} onDelete={() => deleteGrund(index)} />
          ))}
        </div>
      )}
    </div>
  );
}

// ========== ARTIKELZUSTAND CARD ==========
function ArtikelzustandCard({ settings, setSettings }) {
  const [newZustand, setNewZustand] = useState('');
  const [showInput, setShowInput] = useState(false);

  const addZustand = () => {
    if (!newZustand.trim()) return;
    setSettings(s => ({ ...s, zustaende: [...(s.zustaende || []), newZustand.trim()] }));
    setNewZustand('');
    setShowInput(false);
  };

  const deleteZustand = (idx) => {
    setSettings(s => ({ ...s, zustaende: s.zustaende.filter((_, i) => i !== idx) }));
  };

  return (
    <div className="bg-white rounded-2xl border border-gray-200 p-6">
      <div className="flex items-start gap-4 mb-5">
        <div className="w-10 h-10 rounded-xl bg-amber-50 flex items-center justify-center">
          <ClipboardList className="w-5 h-5 text-amber-600" />
        </div>
        <div className="flex-1">
          <h2 className="text-base font-bold text-gray-900">Artikelzustand</h2>
          <p className="text-sm text-gray-500">Kunden können den Zustand des Artikels angeben</p>
        </div>
      </div>

      <div className="flex items-center gap-6 mb-5 flex-wrap">
        <ToggleWithLabel
          label="Aktiviert"
          checked={settings.zustandAktiviert}
          onChange={(val) => setSettings({ ...settings, zustandAktiviert: val })}
        />
        <ToggleWithLabel
          label="Pflichtfeld"
          checked={settings.zustandPflicht}
          onChange={(val) => setSettings({ ...settings, zustandPflicht: val })}
        />
        <div className="flex items-center gap-2 text-sm text-gray-500">
          <Shuffle className="w-4 h-4" />
          <span>Zufall</span>
          <Toggle
            checked={settings.zustandZufall}
            onChange={(val) => setSettings({ ...settings, zustandZufall: val })}
          />
        </div>
        <div className="flex-1" />
        <button
          onClick={() => setShowInput(true)}
          className="flex items-center gap-2 px-4 py-2 border border-gray-200 rounded-lg text-sm font-medium text-gray-700 hover:bg-gray-50"
        >
          <Plus className="w-4 h-4" />
          Hinzufügen
        </button>
      </div>

      {showInput && (
        <div className="flex gap-2 mb-4">
          <input
            type="text"
            value={newZustand}
            onChange={(e) => setNewZustand(e.target.value)}
            placeholder="Neuer Zustand..."
            className="flex-1 px-3 py-2 border border-gray-200 rounded-lg text-sm"
            onKeyDown={(e) => e.key === 'Enter' && addZustand()}
            autoFocus
          />
          <button onClick={addZustand} className="px-4 py-2 bg-violet-500 text-white rounded-lg text-sm font-medium">
            Speichern
          </button>
          <button onClick={() => setShowInput(false)} className="px-4 py-2 border border-gray-200 rounded-lg text-sm">
            Abbrechen
          </button>
        </div>
      )}

      {(!settings.zustaende || settings.zustaende.length === 0) ? (
        <div className="border border-dashed border-gray-200 rounded-xl p-8 text-center">
          <ClipboardList className="w-8 h-8 text-gray-300 mx-auto mb-3" />
          <p className="text-sm text-gray-500 mb-4">Noch keine Zustände definiert</p>
          <button
            onClick={() => setShowInput(true)}
            className="flex items-center gap-2 px-4 py-2 border border-gray-200 rounded-lg text-sm font-medium text-gray-700 hover:bg-gray-50 mx-auto"
          >
            <Plus className="w-4 h-4" />
            Ersten Zustand erstellen
          </button>
        </div>
      ) : (
        <div className="space-y-2">
          {settings.zustaende.map((zustand, index) => (
            <ItemRow key={index} label={zustand} onDelete={() => deleteZustand(index)} />
          ))}
        </div>
      )}
    </div>
  );
}

// ========== SONSTIGE-OPTION SECTION ==========
function SonstigeOptionSection({ settings, setSettings }) {
  const [expanded, setExpanded] = useState(true);

  return (
    <div className="bg-white rounded-2xl border border-gray-200 p-6">
      <div className="flex items-center justify-between mb-5">
        <span className="font-medium text-gray-900">Sonstige-Option</span>
        <div className="flex items-center gap-6">
          <ToggleWithLabel
            label="Aktiviert"
            checked={settings.sonstigeAktiviert}
            onChange={(val) => setSettings({ ...settings, sonstigeAktiviert: val })}
          />
          <ToggleWithLabel
            label="Text erforderlich"
            checked={settings.sonstigeTextErforderlich}
            onChange={(val) => setSettings({ ...settings, sonstigeTextErforderlich: val })}
          />
        </div>
      </div>

      {settings.sonstigeAktiviert && (
        <div className="border-t border-gray-100 pt-5">
          <button
            onClick={() => setExpanded(!expanded)}
            className="flex items-center gap-2 text-sm text-gray-600 mb-4"
          >
            <ChevronDown className={cn("w-4 h-4 transition-transform", expanded && "rotate-180")} />
            Texte anpassen
          </button>

          {expanded && (
            <div className="space-y-4">
              <div>
                <div className="flex items-center gap-2 mb-3">
                  <Globe className="w-4 h-4 text-gray-400" />
                  <span className="text-sm text-gray-600">Sprache</span>
                </div>
                <div className="flex gap-2">
                  <LanguageTab
                    code="DE"
                    label="Deutsch"
                    active={settings.sonstigeSprache === 'de'}
                    onClick={() => setSettings({ ...settings, sonstigeSprache: 'de' })}
                  />
                  <LanguageTab
                    code="GB"
                    label="English"
                    active={settings.sonstigeSprache === 'en'}
                    onClick={() => setSettings({ ...settings, sonstigeSprache: 'en' })}
                  />
                  <LanguageTab
                    code="FR"
                    label="Français"
                    active={settings.sonstigeSprache === 'fr'}
                    onClick={() => setSettings({ ...settings, sonstigeSprache: 'fr' })}
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm text-gray-600 mb-2">Dropdown-Label</label>
                  <input
                    type="text"
                    value={settings.sonstigeDropdownLabel || ''}
                    onChange={(e) => setSettings({ ...settings, sonstigeDropdownLabel: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm"
                    placeholder="Sonstiges (bitte angeben)"
                  />
                </div>
                <div>
                  <label className="block text-sm text-gray-600 mb-2">Textfeld-Platzhalter</label>
                  <input
                    type="text"
                    value={settings.sonstigePlatzhalter || ''}
                    onChange={(e) => setSettings({ ...settings, sonstigePlatzhalter: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm"
                    placeholder="Bitte Grund angeben..."
                  />
                </div>
              </div>

              <p className="text-xs text-gray-400">
                Diese Texte werden im Dropdown und im Eingabefeld angezeigt.
              </p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

// ========== BEWEISBILDER SECTION ==========
function BeweisbilderSection({ settings, setSettings }) {
  const [expanded, setExpanded] = useState(false);

  return (
    <div className="bg-white rounded-2xl border border-gray-200 p-6">
      <div className="flex items-start gap-4 mb-5">
        <div className="w-10 h-10 rounded-xl bg-gray-100 flex items-center justify-center">
          <Camera className="w-5 h-5 text-gray-600" />
        </div>
        <div className="flex-1">
          <h2 className="text-base font-bold text-gray-900">Beweisbilder</h2>
          <p className="text-sm text-gray-500">Kunden können Fotos vom Artikelzustand hochladen</p>
        </div>
      </div>

      <div className="flex items-center gap-6 mb-5">
        <ToggleWithLabel
          label="Aktiviert"
          checked={settings.bilderAktiviert}
          onChange={(val) => setSettings({ ...settings, bilderAktiviert: val })}
        />
        <ToggleWithLabel
          label="Pflichtfeld"
          checked={settings.bilderPflicht}
          onChange={(val) => setSettings({ ...settings, bilderPflicht: val })}
        />
      </div>

      {settings.bilderAktiviert && (
        <div className="grid grid-cols-3 gap-4 mb-4">
          <div>
            <label className="block text-sm text-gray-600 mb-2">Min. Bilder</label>
            <input
              type="number"
              value={settings.minBilder || 1}
              onChange={(e) => setSettings({ ...settings, minBilder: parseInt(e.target.value) || 0 })}
              className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm bg-gray-50"
              min="0"
            />
          </div>
          <div>
            <label className="block text-sm text-gray-600 mb-2">Max. Bilder</label>
            <input
              type="number"
              value={settings.maxBilder || 5}
              onChange={(e) => setSettings({ ...settings, maxBilder: parseInt(e.target.value) || 1 })}
              className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm bg-gray-50"
              min="1"
            />
          </div>
          <div>
            <label className="block text-sm text-gray-600 mb-2">Max. MB</label>
            <input
              type="number"
              value={settings.maxMB || 10}
              onChange={(e) => setSettings({ ...settings, maxMB: parseInt(e.target.value) || 1 })}
              className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm bg-gray-50"
              min="1"
            />
          </div>
        </div>
      )}

      <button
        onClick={() => setExpanded(!expanded)}
        className="flex items-center gap-2 text-sm text-gray-600"
      >
        <ChevronDown className={cn("w-4 h-4 transition-transform", expanded && "rotate-180")} />
        Texte anpassen
      </button>
    </div>
  );
}

// ========== MAIN PAGE ==========
export default function ReturnsSettingsCustomerFields() {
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
    gruendeAktiviert: true,
    gruendePflicht: true,
    gruendeZufall: true,
    gruende: [],
    zustandAktiviert: true,
    zustandPflicht: true,
    zustandZufall: false,
    zustaende: [],
    sonstigeAktiviert: true,
    sonstigeTextErforderlich: true,
    sonstigeSprache: 'de',
    sonstigeDropdownLabel: 'Sonstiges (bitte angeben)',
    sonstigePlatzhalter: 'Bitte Grund angeben...',
    bilderAktiviert: true,
    bilderPflicht: false,
    minBilder: 1,
    maxBilder: 5,
    maxMB: 10,
  });

  useEffect(() => {
    if (data.data?.customer_fields) {
      setSettings(s => ({ ...s, ...data.data.customer_fields }));
    }
  }, [data.data?.id]);

  const save = useMutation({
    mutationFn: async () => {
      const payload = { customer_fields: settings };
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
              <h1 className="text-xl font-bold text-gray-900">Kundenangaben</h1>
              <p className="text-sm text-gray-500">Was muss der Kunde bei der Retoure angeben?</p>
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
        <PreviewSection settings={settings} />

        <div className="grid md:grid-cols-2 gap-6">
          <RetourengruendeCard settings={settings} setSettings={setSettings} />
          <ArtikelzustandCard settings={settings} setSettings={setSettings} />
        </div>

        <SonstigeOptionSection settings={settings} setSettings={setSettings} />
        <BeweisbilderSection settings={settings} setSettings={setSettings} />
      </div>
    </div>
  );
}