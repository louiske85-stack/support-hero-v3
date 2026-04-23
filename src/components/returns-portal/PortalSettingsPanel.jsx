import React from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import api from "@/api/apiClient";
import { toast } from "sonner";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { useWorkspace } from "@/hooks/useWorkspace";

const Section = ({ title, subtitle, children, first }) => (
  <div className={first ? "" : "border-t border-slate-200 pt-5 mt-5"}>
    <div className="mb-4">
      <h3 className="text-sm font-medium text-slate-900">{title}</h3>
      {subtitle && <p className="text-xs text-slate-500 mt-1">{subtitle}</p>}
    </div>
    <div className="space-y-4">{children}</div>
  </div>
);

const defaults = {
  subdomain: "mein-shop",
  footer_links: {},
  withdrawal: { enabled: false, days: 14 },
  customer_fields: { reasons:{enabled:true,required:true,options:["Zu groß","Zu klein","Gefällt nicht"], allow_other:true, other_requires_text:false}, item_condition:{enabled:true, required:false, options:["Ungeöffnet","Geöffnet","Defekt"]}, proof_photos:{ enabled:false, required:false } },
  options: { refund_enabled:true, store_credit_enabled:true, exchange_enabled:false, keep_with_discount_enabled:false, keep_discount_percent:20 }
};

export default function PortalSettingsPanel({ value, onChange }) {
  const qc = useQueryClient();
  const wsQuery = useWorkspace();
  const settingsQuery = useQuery({
    queryKey:['rps', wsQuery.data?.id],
    enabled: !!wsQuery.data?.id,
    queryFn: async()=>{ const rows=await api.entities.ReturnsPortalSettings.filter({workspace_id: wsQuery.data.id}); return rows[0] || null; },
    staleTime: 10000
  });
  const [form, setForm] = React.useState(value || defaults);
  React.useEffect(()=>{
    if (value) setForm(value);
    else if (settingsQuery.data) setForm({ ...defaults, ...settingsQuery.data });
  },[value, settingsQuery.data?.id]);

  const saveMutation = useMutation({
    mutationFn: async()=>{
      const wsId = wsQuery.data?.id;
      if (!wsId) throw new Error('Workspace nicht verfügbar — bitte Seite neu laden');
      if (settingsQuery.data) return api.entities.ReturnsPortalSettings.update(settingsQuery.data.id, { ...form, workspace_id: wsId });
      return api.entities.ReturnsPortalSettings.create({ ...form, workspace_id: wsId });
    },
    onSuccess: ()=> {
      qc.invalidateQueries({ queryKey:['rps', wsQuery.data?.id] });
      qc.invalidateQueries({ queryKey:['rps-for-portal'] });
      try { window.dispatchEvent(new CustomEvent('returns-portal:settings-updated')); } catch {}
      toast.success('Einstellungen gespeichert');
    },
    onError: (err) => {
      console.error('[PortalSettingsPanel] Save failed:', err);
      toast.error(err?.message || 'Speichern fehlgeschlagen');
    },
  });

  const set = (k, v)=> setForm(prev=>{ const next={ ...prev, [k]: v }; onChange && onChange(next); return next; });
  const setFooter = (k, v)=> setForm(prev=>{ const next={ ...prev, footer_links: { ...(prev.footer_links||{}), [k]: v } }; onChange && onChange(next); return next; });

  return (
    <div className="bg-white rounded-xl border border-slate-200 p-5 max-h-[calc(100vh-220px)] overflow-y-auto thin-scrollbar">
      <div className="flex items-center justify-between mb-4">
        <div className="text-sm text-slate-500">Einstellungen werden pro Workspace gespeichert</div>
        <Button size="sm" onClick={()=>saveMutation.mutate()} disabled={saveMutation.isPending}>Speichern</Button>
      </div>

      <Section title="Basis-Informationen" subtitle="Grundlegende Einstellungen für dein Retourenportal" first>
        <div>
          <label className="block text-xs text-slate-500 mb-1">Subdomain</label>
          <div className="flex items-center gap-2">
            <Input value={form.subdomain||""} onChange={e=>set('subdomain', e.target.value)} placeholder="shopname" className="h-9" />
            <span className="text-sm text-slate-500">.retoure-anmelden.de</span>
          </div>
          <p className="text-xs text-slate-400 mt-1">Nur Kleinbuchstaben, Zahlen und Bindestriche</p>
        </div>
      </Section>

      <Section title="Logo">
        <div>
          <label className="block text-xs text-slate-500 mb-1">Logo URL</label>
          <Input value={form.logo_url||""} onChange={e=>set('logo_url', e.target.value)} placeholder="https://…" className="h-9" />
        </div>
      </Section>

      <Section title="Design & Branding" subtitle="Farben und Hintergrundbild">
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-xs text-slate-500 mb-1">Primärfarbe (Hex)</label>
            <Input value={form.primary_color||""} onChange={e=>set('primary_color', e.target.value)} className="h-9" placeholder="#6D28D9" />
          </div>
          <div>
            <label className="block text-xs text-slate-500 mb-1">Sekundärfarbe (Hex)</label>
            <Input value={form.secondary_color||""} onChange={e=>set('secondary_color', e.target.value)} className="h-9" placeholder="#EEF2FF" />
          </div>
        </div>
        <div>
          <label className="block text-xs text-slate-500 mb-1">Hintergrundbild URL</label>
          <Input value={form.background_image_url||""} onChange={e=>set('background_image_url', e.target.value)} className="h-9" placeholder="https://…" />
        </div>
      </Section>

      <Section title="Footer Links">
        <div className="space-y-3">
          <div>
            <label className="block text-xs text-slate-500 mb-1">Impressum</label>
            <Input value={form.footer_links?.imprint||""} onChange={e=>setFooter('imprint', e.target.value)} className="h-9" />
          </div>
          <div>
            <label className="block text-xs text-slate-500 mb-1">Datenschutz</label>
            <Input value={form.footer_links?.privacy||""} onChange={e=>setFooter('privacy', e.target.value)} className="h-9" />
          </div>
          <div>
            <label className="block text-xs text-slate-500 mb-1">Widerruf</label>
            <Input value={form.footer_links?.cancellation||""} onChange={e=>setFooter('cancellation', e.target.value)} className="h-9" />
          </div>
        </div>
      </Section>

      <div className="mt-5 flex justify-end">
        <Button onClick={()=>saveMutation.mutate()} disabled={saveMutation.isPending}>Speichern</Button>
      </div>
    </div>
  );
}