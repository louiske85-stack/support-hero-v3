import React, { useState, useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { base44 } from "@/api/base44Client";
import { ChevronLeft, Save, Plus, X } from "lucide-react";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';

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

// ========== AKTION CARD ==========
function AktionCard({ title, description, enabled, onToggle, children }) {
  return (
    <div className={cn(
      "rounded-xl border transition-colors",
      enabled ? "bg-white border-gray-200" : "bg-gray-50 border-gray-100"
    )}>
      <div className="flex items-center justify-between p-4">
        <div>
          <span className={cn("font-medium", enabled ? "text-gray-900" : "text-gray-500")}>
            {title}
          </span>
          <p className={cn("text-xs mt-0.5", enabled ? "text-gray-500" : "text-gray-400")}>
            {description}
          </p>
        </div>
        <Toggle checked={enabled} onChange={onToggle} />
      </div>
      {enabled && children && (
        <div className="px-4 pb-4 pt-0">
          {children}
        </div>
      )}
    </div>
  );
}

// ========== BEDINGUNG ITEM ==========
function BedingungItem({ bedingung, onChange, onRemove }) {
  return (
    <div className="flex items-center gap-3 p-3 bg-white rounded-lg border border-gray-200">
      <Select value={bedingung.feld || 'land'} onValueChange={(v) => onChange({ ...bedingung, feld: v })}>
        <SelectTrigger className="flex-1 h-9 text-sm"><SelectValue /></SelectTrigger>
        <SelectContent>
          <SelectItem value="land">Land</SelectItem>
          <SelectItem value="retourengrund">Retourengrund</SelectItem>
          <SelectItem value="artikelwert">Artikelwert</SelectItem>
          <SelectItem value="produkt_tag">Produkt-Tag</SelectItem>
          <SelectItem value="kunden_tag">Kunden-Tag</SelectItem>
          <SelectItem value="order_tag">Order-Tag</SelectItem>
        </SelectContent>
      </Select>
      <Select value={bedingung.operator || 'ist'} onValueChange={(v) => onChange({ ...bedingung, operator: v })}>
        <SelectTrigger className="h-9 w-[140px] text-sm"><SelectValue /></SelectTrigger>
        <SelectContent>
          <SelectItem value="ist">ist</SelectItem>
          <SelectItem value="ist_nicht">ist nicht</SelectItem>
          <SelectItem value="enthaelt">enthält</SelectItem>
          <SelectItem value="groesser">größer als</SelectItem>
          <SelectItem value="kleiner">kleiner als</SelectItem>
        </SelectContent>
      </Select>
      <input
        type="text"
        value={bedingung.wert || ''}
        onChange={(e) => onChange({ ...bedingung, wert: e.target.value })}
        placeholder="Wert..."
        className="flex-1 px-3 py-2 border border-gray-200 rounded-lg text-sm"
      />
      <button onClick={onRemove} className="p-2 hover:bg-gray-100 rounded-lg">
        <X className="w-4 h-4 text-gray-400" />
      </button>
    </div>
  );
}

// ========== WENN SECTION ==========
function WennSection({ bedingungen, onChange }) {
  const addBedingung = () => {
    onChange([...bedingungen, { feld: 'land', operator: 'ist', wert: '' }]);
  };

  const updateBedingung = (index, newBedingung) => {
    const newBedingungen = [...bedingungen];
    newBedingungen[index] = newBedingung;
    onChange(newBedingungen);
  };

  const removeBedingung = (index) => {
    onChange(bedingungen.filter((_, i) => i !== index));
  };

  return (
    <div className="mb-8">
      <div className="mb-3">
        <h3 className="text-base font-bold text-gray-900">WENN</h3>
        <p className="text-sm text-gray-500">Bedingungen</p>
      </div>

      <div className="border border-dashed border-gray-200 rounded-xl p-6 bg-amber-50/30">
        {bedingungen.length === 0 ? (
          <div className="text-center">
            <p className="text-sm text-gray-500 mb-4">
              Keine Bedingungen = Regel gilt immer
            </p>
            <button
              onClick={addBedingung}
              className="flex items-center gap-2 px-4 py-2 border border-gray-200 rounded-lg text-sm font-medium text-gray-700 hover:bg-white mx-auto"
            >
              <Plus className="w-4 h-4" />
              Bedingung hinzufügen
            </button>
          </div>
        ) : (
          <div className="space-y-3">
            {bedingungen.map((bedingung, index) => (
              <BedingungItem
                key={index}
                bedingung={bedingung}
                onChange={(newB) => updateBedingung(index, newB)}
                onRemove={() => removeBedingung(index)}
              />
            ))}
            <button
              onClick={addBedingung}
              className="flex items-center gap-2 px-4 py-2 border border-gray-200 rounded-lg text-sm font-medium text-gray-700 hover:bg-white"
            >
              <Plus className="w-4 h-4" />
              Bedingung hinzufügen
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

// ========== DANN SECTION ==========
function DannSection({ aktionen, onChange }) {
  const updateAktion = (key, value) => {
    onChange({ ...aktionen, [key]: { ...aktionen[key], ...value } });
  };

  const toggleMethode = (methode) => {
    const current = aktionen.rueckgabemethoden.methoden || [];
    const newMethoden = current.includes(methode)
      ? current.filter(m => m !== methode)
      : [...current, methode];
    updateAktion('rueckgabemethoden', { methoden: newMethoden });
  };

  return (
    <div>
      <div className="mb-3">
        <h3 className="text-base font-bold text-gray-900">DANN</h3>
        <p className="text-sm text-gray-500">Aktionen</p>
      </div>

      <div className="space-y-4">
        {/* Rückgabemethoden festlegen */}
        <AktionCard
          title="Rückgabemethoden festlegen"
          description="Welche Versandoptionen dem Kunden angezeigt werden"
          enabled={aktionen.rueckgabemethoden?.enabled}
          onToggle={(val) => updateAktion('rueckgabemethoden', { enabled: val })}
        >
          <div className="flex flex-wrap gap-2 mb-2">
            {['DHL Label', 'Selbst versenden', 'Unbenannt'].map((methode) => (
              <button
                key={methode}
                onClick={() => toggleMethode(methode)}
                className={cn(
                  "px-3 py-1.5 rounded-lg text-sm font-medium border transition-colors",
                  aktionen.rueckgabemethoden?.methoden?.includes(methode)
                    ? "bg-violet-100 border-violet-300 text-violet-700"
                    : "bg-white border-gray-200 text-gray-600 hover:bg-gray-50"
                )}
              >
                {methode}
              </button>
            ))}
          </div>
          <p className="text-xs text-violet-600">
            Mindestens eine Versandmethode auswählen
          </p>
        </AktionCard>

        {/* Anzahl Versandetiketten */}
        <AktionCard
          title="Anzahl Versandetiketten"
          description="Wie viele Labels erstellt werden sollen"
          enabled={aktionen.anzahlLabels?.enabled}
          onToggle={(val) => updateAktion('anzahlLabels', { enabled: val })}
        >
          <div className="flex items-center gap-4">
            <label className="text-sm text-gray-600">Anzahl Labels:</label>
            <input
              type="number"
              value={aktionen.anzahlLabels?.anzahl || 1}
              onChange={(e) => updateAktion('anzahlLabels', { anzahl: parseInt(e.target.value) || 1 })}
              min="1"
              className="w-20 px-3 py-2 border border-gray-200 rounded-lg text-sm bg-gray-50"
            />
          </div>
        </AktionCard>

        {/* Abweichende Retourenadresse */}
        <AktionCard
          title="Abweichende Retourenadresse"
          description="Alternative Adresse für diese Regel"
          enabled={aktionen.abweichendeAdresse?.enabled}
          onToggle={(val) => updateAktion('abweichendeAdresse', { enabled: val })}
        >
          <div className="grid grid-cols-2 gap-4 mb-4">
            <div>
              <label className="block text-xs text-gray-500 mb-1">Firma</label>
              <input
                type="text"
                value={aktionen.abweichendeAdresse?.firma || ''}
                onChange={(e) => updateAktion('abweichendeAdresse', { firma: e.target.value })}
                className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm"
              />
            </div>
            <div>
              <label className="block text-xs text-gray-500 mb-1">Straße</label>
              <input
                type="text"
                value={aktionen.abweichendeAdresse?.strasse || ''}
                onChange={(e) => updateAktion('abweichendeAdresse', { strasse: e.target.value })}
                className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm"
              />
            </div>
            <div>
              <label className="block text-xs text-gray-500 mb-1">PLZ</label>
              <input
                type="text"
                value={aktionen.abweichendeAdresse?.plz || ''}
                onChange={(e) => updateAktion('abweichendeAdresse', { plz: e.target.value })}
                className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm"
              />
            </div>
            <div>
              <label className="block text-xs text-gray-500 mb-1">Stadt</label>
              <input
                type="text"
                value={aktionen.abweichendeAdresse?.stadt || ''}
                onChange={(e) => updateAktion('abweichendeAdresse', { stadt: e.target.value })}
                className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm"
              />
            </div>
          </div>
          <div>
            <label className="block text-xs text-gray-500 mb-1">DHL Receiver-ID</label>
            <input
              type="text"
              value={aktionen.abweichendeAdresse?.dhlReceiverId || ''}
              onChange={(e) => updateAktion('abweichendeAdresse', { dhlReceiverId: e.target.value })}
              placeholder="z.B. DE-123456789"
              className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm"
            />
            <p className="text-xs text-gray-400 mt-1">
              DHL Empfänger-ID für Retourenlabels (überschreibt Standard-ID)
            </p>
          </div>
        </AktionCard>

        {/* Status automatisch setzen */}
        <AktionCard
          title="Status automatisch setzen"
          description="Status nach Registrierung der Retoure"
          enabled={aktionen.statusSetzen?.enabled}
          onToggle={(val) => updateAktion('statusSetzen', { enabled: val })}
        >
          <Select value={aktionen.statusSetzen?.status || 'angemeldet'} onValueChange={(v) => updateAktion('statusSetzen', { status: v })}>
            <SelectTrigger className="w-full h-9 text-sm"><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="angemeldet">Angemeldet</SelectItem>
              <SelectItem value="in_bearbeitung">In Bearbeitung</SelectItem>
              <SelectItem value="versendet">Versendet</SelectItem>
              <SelectItem value="erhalten">Erhalten</SelectItem>
              <SelectItem value="abgeschlossen">Abgeschlossen</SelectItem>
            </SelectContent>
          </Select>
        </AktionCard>

        {/* Notiz hinzufügen */}
        <AktionCard
          title="Notiz hinzufügen"
          description="Automatische Notiz zur Retoure"
          enabled={aktionen.notizHinzufuegen?.enabled}
          onToggle={(val) => updateAktion('notizHinzufuegen', { enabled: val })}
        >
          <textarea
            value={aktionen.notizHinzufuegen?.notiz || ''}
            onChange={(e) => updateAktion('notizHinzufuegen', { notiz: e.target.value })}
            placeholder="Interne Notiz, die automatisch hinzugefügt wird..."
            rows={3}
            className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm resize-none"
          />
        </AktionCard>

        {/* Finales Angebot deaktivieren */}
        <AktionCard
          title="Finales Angebot deaktivieren"
          description="Last-Chance-Angebot im Versandschritt ausblenden"
          enabled={aktionen.finalesAngebotDeaktivieren?.enabled}
          onToggle={(val) => updateAktion('finalesAngebotDeaktivieren', { enabled: val })}
        >
          <p className="text-xs text-gray-500">
            Kein finales Angebot aktiviert. Konfiguriere ein finales Angebot unter Einstellungen → Last-Chance Angebote.
          </p>
        </AktionCard>
      </div>
    </div>
  );
}

// ========== REGELN SIDEBAR ==========
function RegelnSidebar({ regeln, activeId, onSelect, onNewRegel }) {
  return (
    <div className="w-64 flex-shrink-0">
      <div className="flex items-center justify-between mb-4">
        <span className="text-sm text-gray-500">{regeln.length} Regeln</span>
        <button
          onClick={onNewRegel}
          className="flex items-center gap-2 px-3 py-2 border border-gray-200 rounded-lg text-sm font-medium text-gray-700 hover:bg-gray-50 bg-white"
        >
          <Plus className="w-4 h-4" />
          Neue Regel
        </button>
      </div>

      <div className="space-y-2">
        {regeln.length === 0 ? (
          <div className="text-sm text-gray-400 text-center py-8">
            Noch keine Regeln erstellt
          </div>
        ) : (
          regeln.map((regel) => (
            <button
              key={regel.id}
              onClick={() => onSelect(regel)}
              className={cn(
                "w-full text-left p-3 rounded-xl border transition-colors",
                activeId === regel.id
                  ? "bg-violet-50 border-violet-200"
                  : "bg-white border-gray-200 hover:bg-gray-50"
              )}
            >
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium text-gray-900 truncate">
                  {regel.name || 'Unbenannte Regel'}
                </span>
                {regel.aktiv && (
                  <span className="w-2 h-2 bg-green-500 rounded-full flex-shrink-0" />
                )}
              </div>
              {regel.beschreibung && (
                <p className="text-xs text-gray-500 truncate mt-1">
                  {regel.beschreibung}
                </p>
              )}
            </button>
          ))
        )}
      </div>
    </div>
  );
}

// ========== REGEL EDITOR ==========
function RegelEditor({ regel, onChange }) {
  return (
    <div className="flex-1 bg-white rounded-2xl border border-gray-200 p-6">
      <div className="flex items-center justify-between mb-6 pb-4 border-b border-gray-100">
        <h2 className="text-lg font-bold text-gray-900">
          {regel.id === 'new' ? 'Neue Regel' : 'Regel bearbeiten'}
        </h2>
        <div className="flex items-center gap-2">
          <span className="text-sm text-gray-600">Regel ist aktiv</span>
          <Toggle
            checked={regel.aktiv}
            onChange={(val) => onChange({ ...regel, aktiv: val })}
          />
        </div>
      </div>

      <div className="space-y-4 mb-8">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">Name</label>
          <input
            type="text"
            value={regel.name}
            onChange={(e) => onChange({ ...regel, name: e.target.value })}
            placeholder="z.B. DE + Umtausch → DHL kostenlos"
            className="w-full px-4 py-3 border border-gray-200 rounded-xl text-sm"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">Beschreibung</label>
          <textarea
            value={regel.beschreibung}
            onChange={(e) => onChange({ ...regel, beschreibung: e.target.value })}
            placeholder="Optionale Beschreibung der Regel"
            rows={3}
            className="w-full px-4 py-3 border border-gray-200 rounded-xl text-sm resize-none"
          />
        </div>
      </div>

      <WennSection
        bedingungen={regel.bedingungen}
        onChange={(bedingungen) => onChange({ ...regel, bedingungen })}
      />

      <DannSection
        aktionen={regel.aktionen}
        onChange={(aktionen) => onChange({ ...regel, aktionen })}
      />
    </div>
  );
}

// ========== INITIAL REGEL ==========
const initialRegel = {
  id: 'new',
  name: '',
  beschreibung: '',
  aktiv: true,
  bedingungen: [],
  aktionen: {
    rueckgabemethoden: { enabled: true, methoden: [] },
    anzahlLabels: { enabled: true, anzahl: 1 },
    abweichendeAdresse: { enabled: false, firma: '', strasse: '', plz: '', stadt: '', dhlReceiverId: '' },
    statusSetzen: { enabled: true, status: 'angemeldet' },
    notizHinzufuegen: { enabled: false, notiz: '' },
    finalesAngebotDeaktivieren: { enabled: false },
  }
};

// ========== MAIN PAGE ==========
export default function ReturnsRules() {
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

  const [regeln, setRegeln] = useState([]);
  const [activeRegel, setActiveRegel] = useState({ ...initialRegel });

  useEffect(() => {
    if (data.data?.rules) {
      setRegeln(data.data.rules);
      if (data.data.rules.length > 0) {
        setActiveRegel(data.data.rules[0]);
      }
    }
  }, [data.data?.id]);

  const save = useMutation({
    mutationFn: async () => {
      let newRegeln = [...regeln];
      if (activeRegel.id === 'new') {
        const newId = `regel_${Date.now()}`;
        newRegeln.push({ ...activeRegel, id: newId });
        setActiveRegel({ ...activeRegel, id: newId });
      } else {
        newRegeln = newRegeln.map(r => r.id === activeRegel.id ? activeRegel : r);
      }
      setRegeln(newRegeln);

      const payload = { rules: newRegeln };
      return data.data
        ? base44.entities.ReturnsPortalSettings.update(data.data.id, payload)
        : base44.entities.ReturnsPortalSettings.create({ ...payload, workspace_id: ws.data.id });
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['rps', ws.data?.id] });
      toast.success('Regeln gespeichert');
    }
  });

  const handleNewRegel = () => {
    setActiveRegel({ ...initialRegel });
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* HEADER */}
      <div className="bg-white border-b border-gray-200 px-6 py-5">
        <div className="max-w-7xl mx-auto">
          <div className="flex items-center gap-2 text-sm text-gray-500 mb-4">
            <span className="hover:text-violet-600 cursor-pointer">Retouren</span>
            <span>/</span>
            <span className="hover:text-violet-600 cursor-pointer">Einstellungen</span>
            <span>/</span>
            <span className="text-gray-900 font-medium">Regeln</span>
          </div>

          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <button
                onClick={() => window.history.back()}
                className="w-10 h-10 flex items-center justify-center border border-gray-200 rounded-xl hover:bg-gray-50 bg-white"
              >
                <ChevronLeft className="w-5 h-5 text-gray-600" />
              </button>
              <div>
                <h1 className="text-xl font-bold text-gray-900">Regeln</h1>
                <p className="text-sm text-gray-500">
                  Erstelle WENN-DANN Regeln für automatische Aktionen bei Retouren
                </p>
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
      </div>

      {/* CONTENT */}
      <div className="max-w-7xl mx-auto px-6 py-6">
        <div className="flex gap-6">
          <RegelnSidebar
            regeln={regeln}
            activeId={activeRegel.id}
            onSelect={setActiveRegel}
            onNewRegel={handleNewRegel}
          />
          <RegelEditor
            regel={activeRegel}
            onChange={setActiveRegel}
          />
        </div>
      </div>
    </div>
  );
}