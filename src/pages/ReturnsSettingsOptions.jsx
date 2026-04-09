import React, { useState, useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { base44 } from "@/api/base44Client";
import { Package, Coins, ChevronLeft, ChevronDown, Save, Monitor, Smartphone } from "lucide-react";
import { toast } from "sonner";
import { cn } from "@/lib/utils";

// ========== PORTAL PREVIEW ==========
function PortalPreview({ options, creditOptions }) {
  const [device, setDevice] = useState('desktop');
  const [expanded, setExpanded] = useState(false);
  
  return (
    <div className="bg-white rounded-2xl border border-gray-200 p-4 mb-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span className="text-xs font-medium text-gray-500">Vorschau</span>
          <span className="text-[10px] px-1.5 py-0.5 bg-violet-100 text-violet-600 rounded font-medium">Live</span>
        </div>
        <div className="flex items-center gap-3">
          {expanded && (
            <div className="flex items-center gap-1 bg-gray-100 rounded-lg p-0.5">
              <button 
                onClick={() => setDevice('desktop')}
                className={cn("p-1 rounded", device === 'desktop' ? "bg-white shadow-sm" : "text-gray-400")}
              >
                <Monitor className="w-3.5 h-3.5" />
              </button>
              <button 
                onClick={() => setDevice('mobile')}
                className={cn("p-1 rounded", device === 'mobile' ? "bg-white shadow-sm" : "text-gray-400")}
              >
                <Smartphone className="w-3.5 h-3.5" />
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
        <div className={cn(
          "bg-gray-50 rounded-xl border border-gray-200 mx-auto overflow-hidden transition-all mt-3",
          device === 'mobile' ? "w-[280px]" : "w-full"
        )}>
          <div className="bg-white border-b border-gray-100 px-3 py-2">
            <div className="flex items-center gap-1.5">
              <div className="w-2 h-2 rounded-full bg-red-400"></div>
              <div className="w-2 h-2 rounded-full bg-yellow-400"></div>
              <div className="w-2 h-2 rounded-full bg-green-400"></div>
              <span className="ml-2 text-[10px] text-gray-400">retouren.meinshop.de</span>
            </div>
          </div>
          
          <div className="p-4">
            <p className="text-[10px] font-medium text-gray-900 mb-3">Was möchten Sie tun?</p>
            
            <div className={cn("gap-2", device === 'mobile' ? "space-y-2" : "grid grid-cols-4")}>
              {options?.exchange_enabled && (
                <div className="bg-white rounded-lg border border-gray-200 p-2 text-center">
                  <div className="w-6 h-6 mx-auto mb-1 rounded-full bg-violet-100 flex items-center justify-center">
                    <Package className="w-3 h-3 text-violet-600" />
                  </div>
                  <span className="text-[9px] text-gray-700">Umtausch</span>
                </div>
              )}
              {options?.keep_with_discount_enabled && (
                <div className="bg-white rounded-lg border border-violet-200 bg-violet-50/50 p-2 text-center">
                  <div className="w-6 h-6 mx-auto mb-1 rounded-full bg-violet-100 flex items-center justify-center">
                    <span className="text-[9px] font-bold text-violet-600">%</span>
                  </div>
                  <span className="text-[9px] text-gray-700">Behalten -{options?.keep_discount_percent || 20}%</span>
                </div>
              )}
              {creditOptions?.voucher_code_enabled && (
                <div className="bg-white rounded-lg border border-gray-200 p-2 text-center">
                  <div className="w-6 h-6 mx-auto mb-1 rounded-full bg-violet-100 flex items-center justify-center">
                    <Coins className="w-3 h-3 text-violet-600" />
                  </div>
                  <span className="text-[9px] text-gray-700">Gutschein +{creditOptions?.voucher_bonus_percent || 0}%</span>
                </div>
              )}
              {creditOptions?.refund_enabled && (
                <div className="bg-white rounded-lg border border-gray-200 p-2 text-center">
                  <div className="w-6 h-6 mx-auto mb-1 rounded-full bg-gray-100 flex items-center justify-center">
                    <span className="text-[9px] font-bold text-gray-600">€</span>
                  </div>
                  <span className="text-[9px] text-gray-700">Geld zurück</span>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// ========== TOGGLE ROW (LILA) ==========
function ToggleRow({ label, description, checked, onChange, locked }) {
  return (
    <div className={cn("flex items-center justify-between", locked && "opacity-60")}>
      <div>
        <span className={cn("font-medium", checked ? "text-gray-900" : "text-gray-500")}>
          {label}
        </span>
        <p className="text-sm text-gray-400">{description}</p>
      </div>
      
      <label className={cn("relative inline-flex items-center", locked ? "cursor-not-allowed" : "cursor-pointer")}>
        <input
          type="checkbox"
          checked={checked}
          onChange={(e) => !locked && onChange(e.target.checked)}
          className="sr-only peer"
          disabled={locked}
        />
        <div className={cn(
          "w-11 h-6 rounded-full transition-colors",
          checked ? "bg-violet-500" : "bg-gray-200",
          "after:content-[''] after:absolute after:top-0.5 after:left-0.5",
          "after:bg-white after:rounded-full after:h-5 after:w-5",
          "after:transition-transform after:shadow-sm",
          checked && "after:translate-x-5"
        )} />
      </label>
    </div>
  );
}

// ========== RADIO OPTION (LILA CIRCLE) ==========
function RadioOption({ label, description, checked, onChange }) {
  return (
    <label className="flex items-start gap-3 cursor-pointer group" onClick={onChange}>
      <div className="mt-0.5">
        <div className={cn(
          "w-4 h-4 rounded-full border-2 flex items-center justify-center transition-colors",
          checked 
            ? "border-violet-500 bg-violet-500" 
            : "border-gray-300 group-hover:border-gray-400"
        )}>
          {checked && <div className="w-1.5 h-1.5 bg-white rounded-full" />}
        </div>
      </div>
      <div>
        <span className="text-sm text-gray-700">{label}</span>
        <p className="text-xs text-gray-400">{description}</p>
      </div>
    </label>
  );
}

// ========== SLIDER ==========
function Slider({ label, value, onChange, min, max, color, prefix = '', example }) {
  const percentage = ((value - min) / (max - min)) * 100;
  
  const colors = {
    violet: { track: 'bg-violet-400', text: 'text-violet-600' },
    green: { track: 'bg-green-400', text: 'text-green-600' },
  };
  
  const style = colors[color];
  
  return (
    <div>
      <div className="flex items-center justify-between mb-2">
        <span className="text-sm text-gray-600">{label}</span>
        <span className={cn("text-sm font-bold", style.text)}>
          {prefix}{value}%
        </span>
      </div>
      
      <div className="relative h-1.5">
        <div className="absolute inset-0 bg-gray-200 rounded-full" />
        <div 
          className={cn("absolute top-0 left-0 h-full rounded-full", style.track)}
          style={{ width: `${percentage}%` }}
        />
        <div 
          className="absolute top-1/2 -translate-y-1/2 w-4 h-4 bg-white rounded-full border border-gray-300 shadow-sm pointer-events-none"
          style={{ left: `calc(${percentage}% - 8px)` }}
        />
        <input
          type="range"
          min={min}
          max={max}
          value={value}
          onChange={(e) => onChange(parseInt(e.target.value))}
          className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
        />
      </div>
      
      <div className="flex justify-between text-xs text-gray-400 mt-1">
        <span>{min}%</span>
        <span>{max}%</span>
      </div>
      
      {example && (
        <p className="text-xs text-gray-500 mt-2">{example}</p>
      )}
    </div>
  );
}

// ========== TAG ==========
function Tag({ label }) {
  return (
    <span className="px-2 py-1 bg-gray-100 text-gray-600 text-xs font-medium rounded">
      {label}
    </span>
  );
}

// ========== MAIN PAGE ==========
export default function ReturnsSettingsOptions() {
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

  const [form, setForm] = useState({
    options: {
      exchange_enabled: true,
      exchange_variant_filter_in_stock: false,
      exchange_variant_filter_with_image: false,
      keep_with_discount_enabled: true,
      keep_discount_percent: 20,
      return_shipping_enabled: true,
    },
    credit_options: {
      shop_now_enabled: true,
      shop_bonus_percent: 12,
      shop_filter_in_stock: false,
      voucher_code_enabled: true,
      voucher_bonus_percent: 15,
      refund_enabled: true,
    }
  });

  useEffect(() => {
    if (data.data) {
      setForm({
        ...data.data,
        options: { ...form.options, ...(data.data.options || {}), return_shipping_enabled: true },
        credit_options: { ...form.credit_options, ...(data.data.credit_options || {}), refund_enabled: true }
      });
    }
  }, [data.data?.id]);

  const save = useMutation({
    mutationFn: async () =>
      data.data
        ? base44.entities.ReturnsPortalSettings.update(data.data.id, form)
        : base44.entities.ReturnsPortalSettings.create({ ...form, workspace_id: ws.data.id }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['rps', ws.data?.id] });
      toast.success('Einstellungen gespeichert');
    }
  });

  const setOpt = (k, v) => setForm(p => ({ ...p, options: { ...(p.options || {}), [k]: v } }));
  const setCred = (k, v) => setForm(p => ({ ...p, credit_options: { ...(p.credit_options || {}), [k]: v } }));

  // Count active options
  const artikelAktiv = [form.options?.exchange_enabled, form.options?.keep_with_discount_enabled, form.options?.return_shipping_enabled].filter(Boolean).length;
  const guthabenAktiv = [form.credit_options?.shop_now_enabled, form.credit_options?.voucher_code_enabled, form.credit_options?.refund_enabled].filter(Boolean).length;

  return (
    <div className="min-h-screen bg-gray-50 py-8 px-6">
      <div className="max-w-5xl mx-auto">

        {/* HEADER */}
        <div className="flex items-center justify-between mb-8">
          <div className="flex items-center gap-4">
            <button
              onClick={() => window.history.back()}
              className="w-10 h-10 flex items-center justify-center border border-gray-200 rounded-xl hover:bg-gray-50 bg-white transition-colors"
            >
              <ChevronLeft className="w-5 h-5 text-gray-600" />
            </button>
            <div>
              <h1 className="text-xl font-bold text-gray-900">Optionen</h1>
              <p className="text-sm text-gray-500">Welche Möglichkeiten haben Kunden bei einer Retoure?</p>
            </div>
          </div>
          
          <button
            onClick={() => save.mutate()}
            disabled={save.isPending}
            className="flex items-center gap-2 px-5 py-2.5 bg-violet-500 hover:bg-violet-600 text-white rounded-xl font-medium transition-colors disabled:opacity-50"
          >
            <Save className="w-4 h-4" />
            Speichern
          </button>
        </div>

        {/* PORTAL PREVIEW */}
        <PortalPreview options={form.options} creditOptions={form.credit_options} />

        {/* CARDS GRID */}
        <div className="grid md:grid-cols-2 gap-6">

          {/* ARTIKELENTSCHEIDUNGEN */}
          <div className="bg-white rounded-2xl border border-gray-200 p-6">
            <div className="flex items-start justify-between mb-6">
              <div className="flex items-start gap-4">
                <div className="w-10 h-10 rounded-xl bg-violet-50 flex items-center justify-center">
                  <Package className="w-5 h-5 text-violet-600" />
                </div>
                <div>
                  <h2 className="text-base font-bold text-gray-900">Artikelentscheidungen</h2>
                  <p className="text-sm text-gray-500">Was kann der Kunde pro Artikel wählen?</p>
                </div>
              </div>
              <span className="text-xs font-medium text-violet-600 flex items-center gap-1">
                <span className="w-1.5 h-1.5 bg-violet-500 rounded-full"></span>
                {artikelAktiv} aktiv
              </span>
            </div>
            
            <div className="space-y-4">
              <ToggleRow
                label="Umtausch / Ersatz"
                description="Andere Größe, Farbe oder Ersatzlieferung"
                checked={!!form.options?.exchange_enabled}
                onChange={(val) => setOpt('exchange_enabled', val)}
              />
              
              {form.options?.exchange_enabled && (
                <div className="ml-4 pl-4 border-l-2 border-gray-100 space-y-3">
                  <p className="text-xs font-medium text-gray-400 uppercase tracking-wide">Varianten-Filter</p>
                  <RadioOption
                    label="Nur verfügbare Varianten anzeigen"
                    description="Varianten ohne Lagerbestand werden ausgeblendet"
                    checked={!!form.options?.exchange_variant_filter_in_stock}
                    onChange={() => setOpt('exchange_variant_filter_in_stock', !form.options?.exchange_variant_filter_in_stock)}
                  />
                  <RadioOption
                    label="Nur Varianten mit eigenem Bild anzeigen"
                    description="Varianten ohne eigenes Produktbild werden ausgeblendet"
                    checked={!!form.options?.exchange_variant_filter_with_image}
                    onChange={() => setOpt('exchange_variant_filter_with_image', !form.options?.exchange_variant_filter_with_image)}
                  />
                </div>
              )}
              
              <div className={cn(
                "rounded-xl p-4 -mx-2 transition-colors",
                form.options?.keep_with_discount_enabled && "bg-violet-50/50 border border-violet-100"
              )}>
                <ToggleRow
                  label="Behalten mit Rabatt"
                  description="Artikel behalten, Teilerstattung erhalten"
                  checked={!!form.options?.keep_with_discount_enabled}
                  onChange={(val) => setOpt('keep_with_discount_enabled', val)}
                />
                
                {form.options?.keep_with_discount_enabled && (
                  <div className="mt-4 bg-white rounded-lg p-4 border border-gray-100">
                    <Slider
                      label="Rabatt-Prozentsatz"
                      value={form.options?.keep_discount_percent || 20}
                      onChange={(val) => setOpt('keep_discount_percent', val)}
                      min={5}
                      max={50}
                      color="violet"
                    />
                  </div>
                )}
              </div>
              
              <ToggleRow
                label="Zurücksenden"
                description="Volle Erstattung nach Rücksendung"
                checked={true}
                onChange={() => {}}
                locked
              />
            </div>
            
            <div className="flex gap-2 mt-6 pt-4 border-t border-gray-100">
              <Tag label="Umtausch" />
              <Tag label="Gutschrift" />
              <Tag label="Behalten" />
            </div>
          </div>

          {/* GUTHABENOPTIONEN */}
          <div className="bg-white rounded-2xl border border-gray-200 p-6">
            <div className="flex items-start justify-between mb-6">
              <div className="flex items-start gap-4">
                <div className="w-10 h-10 rounded-xl bg-violet-50 flex items-center justify-center">
                  <Coins className="w-5 h-5 text-violet-600" />
                </div>
                <div>
                  <h2 className="text-base font-bold text-gray-900">Guthabenoptionen</h2>
                  <p className="text-sm text-gray-500">Wie erhält der Kunde sein Guthaben?</p>
                </div>
              </div>
              <span className="text-xs font-medium text-violet-600 flex items-center gap-1">
                <span className="w-1.5 h-1.5 bg-violet-500 rounded-full"></span>
                {guthabenAktiv} aktiv
              </span>
            </div>
            
            <div className="space-y-4">
              <ToggleRow
                label="Jetzt shoppen"
                description="Guthaben im integrierten Mini-Shop nutzen"
                checked={!!form.credit_options?.shop_now_enabled}
                onChange={(val) => setCred('shop_now_enabled', val)}
              />
              
              {form.credit_options?.shop_now_enabled && (
                <div className="space-y-4">
                  <div className="bg-gray-50 rounded-lg p-4">
                    <Slider
                      label="Bonus-Aufschlag"
                      value={form.credit_options?.shop_bonus_percent || 0}
                      onChange={(val) => setCred('shop_bonus_percent', val)}
                      min={0}
                      max={25}
                      color="violet"
                      prefix="+"
                      example={`100€ + ${form.credit_options?.shop_bonus_percent || 0}% Bonus = ${100 + (form.credit_options?.shop_bonus_percent || 0)}€ zum Einkaufen`}
                    />
                  </div>
                  
                  <div className="ml-4 pl-4 border-l-2 border-gray-100 space-y-3">
                    <p className="text-xs font-medium text-gray-400 uppercase tracking-wide">Shop-Filter</p>
                    <RadioOption
                      label="Nur Produkte mit Lagerbestand anzeigen"
                      description="Produkte ohne verfügbare Varianten werden ausgeblendet"
                      checked={!!form.credit_options?.shop_filter_in_stock}
                      onChange={() => setCred('shop_filter_in_stock', !form.credit_options?.shop_filter_in_stock)}
                    />
                  </div>
                </div>
              )}
              
              <ToggleRow
                label="Gutscheincode"
                description="Rabattcode per E-Mail erhalten"
                checked={!!form.credit_options?.voucher_code_enabled}
                onChange={(val) => setCred('voucher_code_enabled', val)}
              />
              
              {form.credit_options?.voucher_code_enabled && (
                <div className="bg-gray-50 rounded-lg p-4">
                  <Slider
                    label="Bonus-Aufschlag"
                    value={form.credit_options?.voucher_bonus_percent || 0}
                    onChange={(val) => setCred('voucher_bonus_percent', val)}
                    min={0}
                    max={25}
                    color="violet"
                    prefix="+"
                    example={`100€ + ${form.credit_options?.voucher_bonus_percent || 0}% Bonus = ${100 + (form.credit_options?.voucher_bonus_percent || 0)}€ Gutschein`}
                  />
                </div>
              )}
              
              <ToggleRow
                label="Geld zurück"
                description="Erstattung auf ursprüngliches Zahlungsmittel"
                checked={true}
                onChange={() => {}}
                locked
              />
            </div>
            
            <div className="flex gap-2 mt-6 pt-4 border-t border-gray-100">
              <Tag label="Shop" />
              <Tag label="Gutschein" />
              <Tag label="Erstattung" />
            </div>
          </div>

        </div>
      </div>
    </div>
  );
}