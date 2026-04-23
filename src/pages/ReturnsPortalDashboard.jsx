import React, { useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import ReturnsSubTabs from '@/components/returns/ReturnsSubTabs';
import PortalPreviewContent from '@/components/returns-portal/PortalPreviewContent';
import api from '@/api/apiClient';
import { toast } from 'sonner';
import {
  Save, Upload, Eye, RefreshCw, ExternalLink, Maximize2,
  Globe, Loader2, RotateCw, Lock, Signal, Wifi, Battery, X,
  Plus, Infinity as InfinityIcon, Calendar,
} from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { ColorPicker } from '@/components/ui/color-picker';
import { Switch } from '@/components/ui/switch';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useWorkspace } from '@/hooks/useWorkspace';

const COLOR_PRESETS = [
  { id: 'indigo',  name: 'Indigo',   value: '#6366F1' },
  { id: 'blue',    name: 'Blau',     value: '#3B82F6' },
  { id: 'teal',    name: 'Türkis',   value: '#14B8A6' },
  { id: 'green',   name: 'Grün',     value: '#10B981' },
  { id: 'amber',   name: 'Gold',     value: '#F59E0B' },
  { id: 'red',     name: 'Rot',      value: '#EF4444' },
  { id: 'pink',    name: 'Pink',     value: '#EC4899' },
  { id: 'purple',  name: 'Violett',  value: '#8B5CF6' },
  { id: 'slate',   name: 'Schiefer', value: '#475569' },
  { id: 'black',   name: 'Schwarz',  value: '#0F172A' },
];

const BACKGROUND_PRESETS = [
  { id: 'weiss',   name: 'Weiß',   description: 'Klar und minimal' },
  { id: 'sanft',   name: 'Sanft',  description: 'Weicher Grauverlauf' },
  { id: 'getoent', name: 'Getönt', description: 'Ton-in-Ton mit Akzentfarbe' },
  { id: 'dunkel',  name: 'Dunkel', description: 'Elegantes Nachtblau' },
];

const PORTAL_SETTINGS_KEY = 'returns_portal_settings';

const loadSettings = () => {
  try {
    const saved = localStorage.getItem(PORTAL_SETTINGS_KEY);
    if (saved) return JSON.parse(saved);
  } catch (e) {
    console.error('Failed to load portal settings:', e);
  }
  return null;
};

const saveSettingsToStorage = (settings) => {
  try {
    localStorage.setItem(PORTAL_SETTINGS_KEY, JSON.stringify(settings));
    // Andere Tabs im gleichen Browser bekommen automatisch das 'storage' event;
    // für den gleichen Tab feuern wir ein custom event, damit Previews
    // (z. B. in Kundenoptionen) ohne Reload live synchron bleiben.
    try {
      window.dispatchEvent(new CustomEvent('returns-portal:settings-updated'));
    } catch {}
  } catch (e) {
    console.error('Failed to save portal settings:', e);
  }
};

function FooterLinkField({ label, value, onChange }) {
  return (
    <div>
      <label className="text-[11px] font-medium text-[#64748B] mb-1.5 block">{label}</label>
      <div className="relative">
        <input
          type="url"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder="https://"
          className="w-full h-9 pl-3 pr-8 rounded-md border border-[#E2E8F0] bg-white text-[13px] text-[#1A1F36] outline-none focus:border-[#94A3B8] focus:ring-[3px] focus:ring-[#F1F5F9] placeholder:text-[#CBD5E1]"
        />
        {value && (
          <button
            onClick={() => onChange('')}
            className="absolute right-1.5 top-1/2 -translate-y-1/2 w-6 h-6 rounded flex items-center justify-center text-[#CBD5E1] hover:text-[#64748B] hover:bg-[#F1F5F9] transition-colors"
            title="Link entfernen"
          >
            <X className="w-3.5 h-3.5" strokeWidth={2.2} />
          </button>
        )}
      </div>
    </div>
  );
}

function BgSwatch({ id, accent }) {
  const common = 'absolute inset-0';
  if (id === 'weiss') {
    return (
      <div className={`${common} bg-white`}>
        <div className="absolute inset-3 rounded border border-[#E2E8F0]" />
      </div>
    );
  }
  if (id === 'sanft') {
    return <div className={common} style={{ background: 'linear-gradient(135deg, #F8FAFC 0%, #E2E8F0 100%)' }} />;
  }
  if (id === 'getoent') {
    return <div className={common} style={{ background: `linear-gradient(135deg, ${accent}22 0%, ${accent}0C 60%, #FFFFFF 100%)` }} />;
  }
  if (id === 'dunkel') {
    return <div className={common} style={{ background: 'linear-gradient(135deg, #0F172A 0%, #1E293B 100%)' }} />;
  }
  return null;
}

export default function ReturnsPortalDashboard() {
  const navigate = useNavigate();
  const qc = useQueryClient();
  const savedSettings = loadSettings();

  // Portal läuft als Pfad auf der Shop-Domain
  const [portalPath, setPortalPath] = useState(savedSettings?.portalPath || 'retourenportal');

  // Alle Domains des verbundenen Shopify-Stores laden
  const domainsQuery = useQuery({
    queryKey: ['shopify-store-domains'],
    queryFn: async () => {
      try {
        const accounts = await api.entities.IntegrationAccount.filter({ provider: 'Shopify', status: 'Connected' });
        if (accounts?.length > 0) {
          const acc = accounts[0];
          const domains = [];
          // Primäre Domain
          if (acc.primary_domain) {
            domains.push({ domain: acc.primary_domain, label: 'Primär', primary: true });
          }
          // Custom / Alias Domains
          if (acc.custom_domain && acc.custom_domain !== acc.primary_domain) {
            domains.push({ domain: acc.custom_domain, label: 'Custom' });
          }
          // Shop-Domain (myshopify)
          if (acc.shop_domain) {
            const already = domains.some(d => d.domain === acc.shop_domain);
            if (!already) {
              domains.push({ domain: acc.shop_domain, label: 'Shopify' });
            }
          }
          // Weitere Alias-Domains (falls als JSON-Array gespeichert)
          if (acc.alias_domains) {
            try {
              const aliases = typeof acc.alias_domains === 'string'
                ? JSON.parse(acc.alias_domains)
                : acc.alias_domains;
              if (Array.isArray(aliases)) {
                aliases.forEach(d => {
                  const name = typeof d === 'string' ? d : d.domain;
                  if (name && !domains.some(x => x.domain === name)) {
                    domains.push({ domain: name, label: 'Alias' });
                  }
                });
              }
            } catch {}
          }
          return domains.length > 0 ? domains : null;
        }
      } catch {}
      return null;
    },
    staleTime: 300000,
    retry: 1,
  });

  const availableDomains = domainsQuery.data || [];
  const [selectedDomain, setSelectedDomain] = useState(savedSettings?.selectedDomain || null);
  // Auto-select: gespeicherte Wahl, oder primäre Domain, oder erste verfügbare
  const shopDomain = selectedDomain
    || availableDomains.find(d => d.primary)?.domain
    || availableDomains[0]?.domain
    || savedSettings?.shopDomain
    || null;
  const subdomain = shopDomain ? `${shopDomain}/${portalPath}` : null;
  const defaultBrandName = shopDomain
    ? shopDomain.replace(/\.myshopify\.com$/, '').split('.')[0].replace(/(^.)|(-.)/g, m => m.toUpperCase())
    : 'Dein Shop';
  const brandName = savedSettings?.brandName || defaultBrandName;

  const [logoPreview, setLogoPreview] = useState(savedSettings?.logoPreview || null);
  const [logoFile, setLogoFile] = useState(null);
  const [primaryColor, setPrimaryColor] = useState(savedSettings?.primaryColor || '#6366F1');
  const [backgroundStyle, setBackgroundStyle] = useState(savedSettings?.backgroundStyle || 'weiss');
  const [customBackground, setCustomBackground] = useState(savedSettings?.customBackground || null);
  const [impressum, setImpressum] = useState(savedSettings?.impressum || '');
  const [datenschutz, setDatenschutz] = useState(savedSettings?.datenschutz || '');
  const [widerruf, setWiderruf] = useState(savedSettings?.widerruf || '');

  // Widerrufsfrist — Default 14 Tage gemäß §355 BGB
  const [windowEnabled, setWindowEnabled] = useState(savedSettings?.windowEnabled ?? true);
  const [windowDays, setWindowDays] = useState(savedSettings?.windowDays ?? 14);
  const [windowExceptions, setWindowExceptions] = useState(savedSettings?.windowExceptions ?? []);
  // Basis-Datum für Retourenfenster — Default Zustelldatum (benötigt Carrier-Integration),
  // Fallback auf Bestelldatum wenn kein Zustelldatum verfügbar
  const [windowBaseDate, setWindowBaseDate] = useState(savedSettings?.windowBaseDate ?? 'delivery');

  // Workspace aus dem zentralen Hook (auto-creates falls keiner existiert)
  const wsQuery = useWorkspace();
  const settingsQuery = useQuery({
    queryKey: ['rps-for-portal', wsQuery.data?.id],
    enabled: !!wsQuery.data?.id,
    queryFn: async () => {
      try {
        const list = await api.entities.ReturnsPortalSettings.filter({ workspace_id: wsQuery.data.id });
        return list?.[0] || null;
      } catch { return null; }
    },
  });
  const configuredReasons = settingsQuery.data?.customer_fields?.gruende || [
    // Fallback bis der User eigene Gründe konfiguriert hat
    'Gefällt nicht', 'Passt nicht / Falsche Größe', 'Qualität entspricht nicht', 'Defekt / beschädigt', 'Falscher Artikel geliefert',
  ];

  // Optionen + Erstattungsformen aus der gleichen Entity wie in Kundenoptionen,
  // damit beide Previews 100% konsistent bleiben.
  const portalOptions = settingsQuery.data?.options || null;
  const portalCreditOptions = settingsQuery.data?.credit_options || null;

  // Wenn Kundenoptionen (oder eine andere Stelle) speichert, lebt die
  // neue Version auch hier sofort — via globalem Event + Query-Refetch.
  React.useEffect(() => {
    const refresh = () => {
      qc.invalidateQueries({ queryKey: ['rps-for-portal'] });
    };
    const onStorage = (e) => { if (e.key === PORTAL_SETTINGS_KEY) refresh(); };
    window.addEventListener('returns-portal:settings-updated', refresh);
    window.addEventListener('storage', onStorage);
    return () => {
      window.removeEventListener('returns-portal:settings-updated', refresh);
      window.removeEventListener('storage', onStorage);
    };
  }, [qc]);
  const usedReasons = new Set(windowExceptions.map(e => e.reason).filter(Boolean));
  const availableReasons = configuredReasons.filter(r => !usedReasons.has(r));

  const [hasChanges, setHasChanges] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [previewMode, setPreviewMode] = useState('desktop');
  const [previewKey, setPreviewKey] = useState(0);
  const [isFullscreen, setIsFullscreen] = useState(false);

  const bgInputRef = useRef(null);

  const handleTabChange = (key) => {
    const map = {
      overview: 'Returns',
      sheet: 'ReturnsPortalDashboard',
      analytics: 'ReturnsAnalytics',
      settings: 'ReturnsSettings',
    };
    navigate(createPageUrl(map[key]));
  };

  const handleLogoUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!['image/png', 'image/jpeg', 'image/svg+xml'].includes(file.type)) {
      toast.error('Nur PNG, JPG oder SVG erlaubt');
      return;
    }
    if (file.size > 2 * 1024 * 1024) {
      toast.error('Datei zu groß (max. 2MB)');
      return;
    }
    setLogoFile(file);
    const reader = new FileReader();
    reader.onloadend = () => {
      setLogoPreview(reader.result);
      setHasChanges(true);
    };
    reader.readAsDataURL(file);
  };

  const handleBackgroundUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onloadend = () => {
      setCustomBackground(reader.result);
      setBackgroundStyle('custom');
      setHasChanges(true);
    };
    reader.readAsDataURL(file);
  };

  const handleSave = async () => {
    setIsSaving(true);
    let uploadedLogoUrl = logoPreview;

    try {
      // Logo-Upload ist optional — fällt bei Fehler auf lokalen Preview zurück
      if (logoFile) {
        try {
          const { file_url } = await api.integrations.Core.UploadFile({ file: logoFile });
          uploadedLogoUrl = file_url;
        } catch (uploadErr) {
          console.warn('Logo-Upload fehlgeschlagen, Preview bleibt lokal:', uploadErr);
        }
      }

      const payload = {
        portalPath,
        shopDomain,
        selectedDomain: shopDomain,
        logoPreview: uploadedLogoUrl,
        primaryColor,
        backgroundStyle,
        customBackground,
        impressum,
        datenschutz,
        widerruf,
        windowEnabled,
        windowDays,
        windowExceptions,
        windowBaseDate,
      };

      // localStorage-Save mit Quota-Recovery — zu großer Hintergrund wird weggelassen
      try {
        localStorage.setItem(PORTAL_SETTINGS_KEY, JSON.stringify(payload));
      } catch (storageErr) {
        const isQuota =
          storageErr?.name === 'QuotaExceededError' ||
          storageErr?.code === 22 ||
          /quota/i.test(storageErr?.message || '');
        if (isQuota) {
          try {
            localStorage.setItem(
              PORTAL_SETTINGS_KEY,
              JSON.stringify({ ...payload, customBackground: null })
            );
            toast.warning('Hintergrundbild zu groß – andere Einstellungen gespeichert.');
          } catch {
            throw storageErr;
          }
        } else {
          throw storageErr;
        }
      }

      // Previews (z. B. in Kundenoptionen) im gleichen Tab informieren
      try {
        window.dispatchEvent(new CustomEvent('returns-portal:settings-updated'));
      } catch {}

      setLogoPreview(uploadedLogoUrl);
      toast.success('Einstellungen gespeichert');
      setHasChanges(false);
      setLogoFile(null);
    } catch (error) {
      console.error('Save error:', error);
      toast.error(`Fehler beim Speichern: ${error?.message || 'Unbekannt'}`);
    } finally {
      setIsSaving(false);
    }
  };

  const markChanged = () => setHasChanges(true);

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex items-end justify-between gap-4">
        <div>
          <h1 className="text-[22px] font-semibold text-[#1A1F36] tracking-[-0.01em] leading-tight">Retourenportal</h1>
          <p className="text-sm text-slate-500 mt-1 max-w-xl">
            Gestalte das Portal, über das deine Kunden Retouren anmelden — Branding, Hintergrund und rechtliche Links.
          </p>
        </div>
        <button
          type="button"
          onClick={handleSave}
          disabled={!hasChanges || isSaving}
          style={{
            display: 'inline-flex', alignItems: 'center', gap: 6,
            height: 32, padding: '0 12px',
            fontSize: 12, fontWeight: 500,
            color: (!hasChanges || isSaving) ? '#94A3B8' : '#FFFFFF',
            background: (!hasChanges || isSaving) ? '#F1F5F9' : '#6366F1',
            border: 'none', borderRadius: 6,
            cursor: (!hasChanges || isSaving) ? 'not-allowed' : 'pointer',
            boxShadow: (!hasChanges || isSaving) ? 'none' : '0 1px 2px rgba(99,102,241,0.25)',
            transition: 'background 120ms ease, color 120ms ease',
            flexShrink: 0,
          }}
          onMouseEnter={(e) => { if (hasChanges && !isSaving) e.currentTarget.style.background = '#4F46E5'; }}
          onMouseLeave={(e) => { if (hasChanges && !isSaving) e.currentTarget.style.background = '#6366F1'; }}
        >
          {isSaving ? (
            <>
              <Loader2 size={14} strokeWidth={1.8} className="animate-spin" /> Speichert …
            </>
          ) : (
            <>
              <Save size={14} strokeWidth={1.8} /> Speichern
            </>
          )}
        </button>
      </div>

      {/* Tabs */}
      <ReturnsSubTabs activeKey="sheet" onChange={handleTabChange} />

      {/* Main Content */}
      <div className="grid grid-cols-1 xl:grid-cols-[minmax(0,420px)_minmax(0,1fr)] gap-5">

        {/* ── LEFT COLUMN — Section-Titel außerhalb, größer ─── */}
        <div className="space-y-7">

          {/* Branding */}
          <div>
            <div className="mb-3">
              <h3 className="text-[15px] font-semibold text-[#1A1F36] tracking-[-0.01em]">Branding</h3>
              <p className="text-[12.5px] text-slate-500 mt-0.5">Logo und Adresse des Portals.</p>
            </div>
            <div className="bg-white rounded-xl border border-[#E2E8F0] p-4 space-y-4">
              <div>
                <label className="text-[11px] font-medium text-[#64748B] mb-1.5 block">Logo</label>
                <label className="block w-full h-[104px] rounded-lg bg-[#F8FAFC] border border-dashed border-[#CBD5E1] hover:border-[#94A3B8] hover:bg-[#F1F5F9] transition-colors cursor-pointer overflow-hidden relative group">
                  {(() => {
                    const isValidLogo = logoPreview && typeof logoPreview === 'string'
                      && (logoPreview.startsWith('data:image/') || logoPreview.startsWith('http://') || logoPreview.startsWith('https://') || logoPreview.startsWith('/'));
                    return isValidLogo ? (
                      <>
                        <img
                          src={logoPreview}
                          alt="Logo"
                          className="w-full h-full object-contain p-3"
                          onError={() => setLogoPreview(null)}
                        />
                        <div className="absolute inset-0 bg-[#0F172A]/0 group-hover:bg-[#0F172A]/60 transition-colors flex items-center justify-center">
                          <span className="opacity-0 group-hover:opacity-100 inline-flex items-center gap-1.5 text-[11px] font-semibold text-white px-2.5 h-7 rounded-md bg-white/15 backdrop-blur-sm border border-white/20">
                            <Upload className="w-3 h-3" strokeWidth={2.2} />
                            Logo ersetzen
                          </span>
                        </div>
                      </>
                    ) : (
                      <div className="w-full h-full flex flex-col items-center justify-center gap-1">
                        <Upload className="w-4 h-4 text-[#64748B]" strokeWidth={1.8} />
                        <span className="text-[13px] font-medium text-[#1A1F36]">Logo hochladen</span>
                        <span className="text-[11px] text-[#94A3B8]">PNG, JPG oder SVG · max. 2 MB</span>
                      </div>
                    );
                  })()}
                  <input type="file" accept="image/png, image/jpeg, image/svg+xml" onChange={handleLogoUpload} className="hidden" />
                </label>
              </div>

              <div>
                <label className="text-[11px] font-medium text-[#64748B] mb-1.5 block">Portal-Adresse</label>
                {availableDomains.length > 0 ? (
                  <>
                    {/* Domain selector + path input */}
                    <div className="flex items-stretch h-9 rounded-md border border-[#E2E8F0] bg-white overflow-hidden focus-within:border-[#94A3B8] focus-within:ring-[3px] focus-within:ring-[#F1F5F9]">
                      {availableDomains.length === 1 ? (
                        <span className="flex items-center pl-3 pr-1.5 text-[13px] text-[#64748B] bg-[#F8FAFC] border-r border-[#E2E8F0] whitespace-nowrap">
                          {shopDomain}/
                        </span>
                      ) : (
                        <Select
                          value={shopDomain}
                          onValueChange={(v) => { setSelectedDomain(v); markChanged(); }}
                        >
                          <SelectTrigger className="h-full border-0 border-r border-[#E2E8F0] rounded-none bg-[#F8FAFC] px-2.5 text-[13px] text-[#64748B] min-w-0 w-auto shadow-none focus:ring-0">
                            <SelectValue />
                            <span className="text-[#94A3B8] ml-0.5">/</span>
                          </SelectTrigger>
                          <SelectContent>
                            {availableDomains.map((d) => (
                              <SelectItem key={d.domain} value={d.domain}>
                                <div className="flex items-center gap-2">
                                  <span className="text-[13px]">{d.domain}</span>
                                  <span className="text-[10px] px-1.5 py-0.5 rounded bg-[#F1F5F9] text-[#94A3B8] font-medium">
                                    {d.label}
                                  </span>
                                </div>
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      )}
                      <input
                        value={portalPath}
                        onChange={(e) => { setPortalPath(e.target.value.replace(/[^a-zA-Z0-9-]/g, '')); markChanged(); }}
                        className="flex-1 min-w-0 px-2.5 text-[13px] text-[#1A1F36] bg-transparent outline-none font-medium"
                      />
                    </div>
                    <p className="text-[10.5px] text-[#94A3B8] mt-1.5">
                      {availableDomains.length > 1
                        ? 'Wähle die Domain, unter der dein Retourenportal erreichbar sein soll.'
                        : 'Die Domain wird automatisch von deinem verbundenen Shopify-Store übernommen.'}
                    </p>
                  </>
                ) : (
                  <>
                    <div className="flex items-stretch h-9 rounded-md border border-[#E2E8F0] bg-white overflow-hidden">
                      <span className="flex items-center pl-3 pr-2 text-[13px] text-[#CBD5E1] bg-[#F8FAFC] border-r border-[#E2E8F0] whitespace-nowrap">
                        ihre-domain.de
                      </span>
                      <span className="flex-1 min-w-0 flex items-center px-2.5 text-[13px] text-[#CBD5E1]">
                        /{portalPath || 'returns'}
                      </span>
                    </div>
                    <p className="text-[10.5px] text-[#94A3B8] mt-1.5 flex items-center gap-1.5">
                      {domainsQuery.isLoading ? (
                        <span>Lade Domains …</span>
                      ) : (
                        <>
                          <span>Noch kein Shopify-Store verbunden.</span>
                          <button
                            type="button"
                            onClick={() => navigate(createPageUrl('Integrations'))}
                            className="text-[#6366F1] hover:text-[#4F46E5] font-medium"
                          >
                            Jetzt verbinden →
                          </button>
                        </>
                      )}
                    </p>
                  </>
                )}
              </div>
            </div>
          </div>

          {/* Akzentfarbe */}
          <div>
            <div className="mb-3">
              <h3 className="text-[15px] font-semibold text-[#1A1F36] tracking-[-0.01em]">Akzentfarbe</h3>
              <p className="text-[12.5px] text-slate-500 mt-0.5">Wird für Buttons, Links und aktive Auswahlen verwendet.</p>
            </div>
            <div className="bg-white rounded-xl border border-[#E2E8F0] p-4">
              <ColorPicker
                value={primaryColor}
                onValueChange={(v) => { setPrimaryColor(v.hex.toUpperCase()); markChanged(); }}
                swatches={COLOR_PRESETS.map(c => c.value)}
                hideDefaultSwatches
              >
                <button className="w-full flex items-center gap-3 h-[52px] p-1.5 pr-3 rounded-lg border border-[#E2E8F0] bg-white hover:border-[#CBD5E1] hover:bg-[#FAFBFC] transition-all text-left group">
                  <span
                    className="h-10 w-10 rounded-md flex-shrink-0 relative overflow-hidden"
                    style={{
                      backgroundColor: primaryColor,
                      boxShadow: 'inset 0 0 0 1px rgba(15,23,42,0.08), inset 0 1px 0 rgba(255,255,255,0.25)',
                    }}
                  >
                    <span className="absolute inset-0" style={{
                      background: `linear-gradient(135deg, rgba(255,255,255,0.18) 0%, transparent 45%, rgba(0,0,0,0.08) 100%)`,
                    }} />
                  </span>
                  <span className="flex-1 min-w-0 flex flex-col justify-center gap-0.5">
                    {(() => {
                      const match = COLOR_PRESETS.find(c => c.value.toUpperCase() === primaryColor.toUpperCase());
                      if (match) {
                        return (
                          <>
                            <span className="text-[13px] font-semibold text-[#1A1F36] leading-none">
                              {match.name}
                            </span>
                            <span className="text-[11.5px] text-[#94A3B8] tracking-[0.08em] leading-none font-medium">
                              {primaryColor.toUpperCase()}
                            </span>
                          </>
                        );
                      }
                      return (
                        <span className="text-[14px] font-semibold text-[#1A1F36] tracking-[0.04em] leading-none">
                          {primaryColor.toUpperCase()}
                        </span>
                      );
                    })()}
                  </span>
                  <span className="text-[11px] font-medium text-[#64748B] group-hover:text-[#1A1F36] transition-colors">
                    Anpassen
                  </span>
                </button>
              </ColorPicker>

              <div className="flex items-center gap-2.5 flex-wrap mt-4 px-0.5">
                {COLOR_PRESETS.map((color) => {
                  const isActive = primaryColor.toUpperCase() === color.value.toUpperCase();
                  return (
                    <button
                      key={color.id}
                      onClick={() => { setPrimaryColor(color.value); markChanged(); }}
                      title={`${color.name} · ${color.value}`}
                      className={`w-[22px] h-[22px] rounded-full transition-all duration-150 ${
                        isActive
                          ? 'scale-110'
                          : 'hover:scale-110'
                      }`}
                      style={{
                        backgroundColor: color.value,
                        boxShadow: isActive
                          ? `0 0 0 2px #FFFFFF, 0 0 0 4px ${color.value}, 0 1px 2px rgba(15,23,42,0.12)`
                          : '0 0 0 1px rgba(15,23,42,0.08), 0 1px 2px rgba(15,23,42,0.04)',
                      }}
                    />
                  );
                })}
              </div>
            </div>
          </div>

          {/* Hintergrund */}
          <div>
            <div className="mb-3">
              <h3 className="text-[15px] font-semibold text-[#1A1F36] tracking-[-0.01em]">Hintergrund</h3>
              <p className="text-[12.5px] text-slate-500 mt-0.5">Füllt die Fläche außerhalb der Portal-Karte.</p>
            </div>
            <div className="bg-white rounded-xl border border-[#E2E8F0] p-4 space-y-2.5">
              <div className="grid grid-cols-2 gap-2">
                {BACKGROUND_PRESETS.map((bg) => (
                  <button
                    key={bg.id}
                    onClick={() => { setBackgroundStyle(bg.id); markChanged(); }}
                    className={`relative aspect-[16/9] rounded-md overflow-hidden transition-all text-left ${
                      backgroundStyle === bg.id
                        ? 'ring-2 ring-[#1A1F36] ring-offset-2'
                        : 'ring-1 ring-[#E2E8F0] hover:ring-[#CBD5E1]'
                    }`}
                  >
                    <BgSwatch id={bg.id} accent={primaryColor} />
                    <div className="absolute inset-x-0 bottom-0 px-2 py-1 bg-white/95 backdrop-blur-sm border-t border-black/5">
                      <div className="text-[11.5px] font-semibold text-[#1A1F36] leading-tight">{bg.name}</div>
                      <div className="text-[10px] text-[#64748B] leading-tight">{bg.description}</div>
                    </div>
                  </button>
                ))}
              </div>

              <button
                onClick={() => bgInputRef.current?.click()}
                className={`w-full flex items-center gap-2.5 h-10 px-3 rounded-md border-2 border-dashed transition-colors text-left ${
                  backgroundStyle === 'custom' && customBackground
                    ? 'border-[#1A1F36] bg-[#F8FAFC]'
                    : 'border-[#E2E8F0] hover:border-[#CBD5E1] hover:bg-[#F8FAFC]'
                }`}
              >
                {backgroundStyle === 'custom' && customBackground ? (
                  <>
                    <img src={customBackground} alt="Custom" className="w-6 h-6 rounded object-cover flex-shrink-0" />
                    <span className="flex-1 text-[12.5px] font-medium text-[#1A1F36] truncate">Eigenes Bild</span>
                    <span className="text-[11px] text-[#64748B]">Austauschen</span>
                  </>
                ) : (
                  <>
                    <div className="w-6 h-6 rounded bg-[#F1F5F9] flex items-center justify-center flex-shrink-0">
                      <Upload className="w-3 h-3 text-[#64748B]" strokeWidth={2} />
                    </div>
                    <span className="flex-1 text-[12.5px] font-medium text-[#64748B]">Eigenes Bild hochladen</span>
                  </>
                )}
                <input ref={bgInputRef} type="file" accept="image/*" onChange={handleBackgroundUpload} className="hidden" />
              </button>
            </div>
          </div>

          {/* Retouren-Fenster */}
          <div>
            <div className="mb-3 flex items-start justify-between gap-3">
              <div className="min-w-0">
                <h3 className="text-[15px] font-semibold text-[#1A1F36] tracking-[-0.01em]">Retouren-Fenster</h3>
                <p className="text-[12.5px] text-slate-500 mt-0.5">
                  Wie lange nach dem Kauf darf eine Retoure angemeldet werden?
                </p>
              </div>
              <Switch
                checked={windowEnabled}
                onCheckedChange={(c) => { setWindowEnabled(c); markChanged(); }}
                className="mt-0.5"
              />
            </div>
            <div className={`bg-white rounded-xl border border-[#E2E8F0] p-4 transition-opacity ${windowEnabled ? '' : 'opacity-50 pointer-events-none'}`}>
              {/* Widerrufsfrist — alles in einer Zeile: Input + „Tage ab" + Radios */}
              <div>
                <div className="flex items-baseline justify-between mb-1.5">
                  <label className="text-[11px] font-medium text-[#64748B]">Widerrufsfrist</label>
                  <span className="text-[10px] text-[#94A3B8]">§ 355 BGB · 14 Tage empfohlen</span>
                </div>
                <div className="flex items-center gap-3 flex-wrap">
                  <input
                    type="text"
                    inputMode="numeric"
                    pattern="[0-9]*"
                    value={windowDays}
                    onChange={(e) => {
                      const n = parseInt(e.target.value.replace(/\D/g, ''), 10);
                      if (!isNaN(n)) { setWindowDays(Math.max(1, Math.min(365, n))); markChanged(); }
                      else if (e.target.value === '') { setWindowDays(1); markChanged(); }
                    }}
                    className="w-[72px] h-9 px-0 rounded-md border border-[#E2E8F0] bg-white text-[14px] font-semibold text-[#1A1F36] outline-none focus:border-[#94A3B8] focus:ring-[3px] focus:ring-[#F1F5F9] tabular-nums text-center"
                  />
                  <span className="text-[13px] text-[#64748B]">Tage ab</span>
                  <div
                    role="radiogroup"
                    aria-label="Basis-Datum für Retourenfenster"
                    className="inline-flex items-center p-[3px] bg-[#F1F5F9] rounded-md"
                  >
                    {[
                      { value: 'delivery', label: 'Zustelldatum' },
                      { value: 'order',    label: 'Bestelldatum' },
                    ].map((opt) => {
                      const selected = windowBaseDate === opt.value;
                      return (
                        <button
                          key={opt.value}
                          type="button"
                          role="radio"
                          aria-checked={selected}
                          onClick={() => { setWindowBaseDate(opt.value); markChanged(); }}
                          className={`h-[26px] px-3 text-[12.5px] rounded-[5px] transition-all ${
                            selected
                              ? 'bg-white text-[#1A1F36] font-medium shadow-[0_1px_2px_rgba(15,23,42,0.06)]'
                              : 'text-[#64748B] font-normal hover:text-[#1A1F36]'
                          }`}
                        >
                          {opt.label}
                        </button>
                      );
                    })}
                  </div>
                </div>
                {windowBaseDate === 'delivery' && (
                  <p className="text-[11px] text-[#94A3B8] mt-2 leading-relaxed">
                    Benötigt Carrier-Integration in Shopify. Fallback auf Bestelldatum, wenn kein Zustelldatum verfügbar.
                  </p>
                )}
              </div>

              {/* Ausnahmen */}
              <div className="mt-4 pt-4 border-t border-[#F1F5F9]">
                <div className="flex items-center justify-between mb-0.5">
                  <label className="text-[11px] font-medium text-[#64748B]">Ausnahmen pro Grund</label>
                  <span className="text-[10px] text-[#94A3B8]">Überschreibt die Widerrufsfrist</span>
                </div>
                <p className="text-[11px] text-slate-500 mb-2.5 leading-relaxed">
                  Längere Fenster für bestimmte Retourengründe — z.&nbsp;B. Unbegrenzt bei Defekten (gesetzliche Gewährleistung: 2 Jahre).
                </p>
                <div className="space-y-1.5">
                  {windowExceptions.map((ex, i) => {
                    // Dropdown soll den aktuell gewählten Grund + alle noch freien Gründe anzeigen
                    const reasonOptions = [
                      ...(ex.reason && !configuredReasons.includes(ex.reason) ? [ex.reason] : []),
                      ...configuredReasons.filter(r => r === ex.reason || !usedReasons.has(r) || r === ex.reason),
                    ];
                    const isUnlimited = ex.days === null;
                    return (
                      <div key={i} className="flex items-center gap-2">
                        <Select
                          value={ex.reason || ''}
                          onValueChange={(v) => {
                            const next = [...windowExceptions];
                            next[i] = { ...next[i], reason: v };
                            setWindowExceptions(next); markChanged();
                          }}
                        >
                          <SelectTrigger className="flex-1 h-9 text-[12.5px]">
                            <SelectValue placeholder="Retourengrund auswählen…" />
                          </SelectTrigger>
                          <SelectContent>
                            {reasonOptions.length === 0 ? (
                              <div className="px-3 py-2 text-[12px] text-slate-400">Alle Gründe bereits verwendet</div>
                            ) : reasonOptions.map((r) => (
                              <SelectItem key={r} value={r}>{r}</SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                        <div className="flex items-stretch h-9 rounded-md border border-[#E2E8F0] bg-white overflow-hidden w-[132px] focus-within:border-[#94A3B8] focus-within:ring-[3px] focus-within:ring-[#F1F5F9]">
                          {isUnlimited ? (
                            <div className="flex-1 flex items-center justify-center gap-1 bg-[#F8FAFC] text-[11.5px] font-semibold text-[#1A1F36]">
                              <InfinityIcon className="w-3 h-3" /> Unbegrenzt
                            </div>
                          ) : (
                            <>
                              <input
                                type="number" min={1} max={365}
                                value={ex.days}
                                onChange={(e) => {
                                  const next = [...windowExceptions];
                                  next[i] = { ...next[i], days: Math.max(1, Math.min(365, Number(e.target.value) || 1)) };
                                  setWindowExceptions(next); markChanged();
                                }}
                                className="flex-1 min-w-0 px-2 text-[12.5px] font-semibold text-[#1A1F36] bg-transparent outline-none tabular-nums text-center"
                              />
                              <span className="flex items-center px-2 text-[11.5px] text-[#64748B] bg-[#F8FAFC] border-l border-[#E2E8F0]">Tage</span>
                            </>
                          )}
                        </div>
                        <button
                          onClick={() => {
                            const next = [...windowExceptions];
                            next[i] = { ...next[i], days: isUnlimited ? 60 : null };
                            setWindowExceptions(next); markChanged();
                          }}
                          title={isUnlimited ? 'In Tage ändern' : 'Auf unbegrenzt setzen'}
                          className={`w-7 h-9 rounded-md flex items-center justify-center transition-colors flex-shrink-0 ${
                            isUnlimited ? 'text-[#1A1F36] bg-[#F1F5F9]' : 'text-[#94A3B8] hover:text-[#1A1F36] hover:bg-[#F1F5F9]'
                          }`}
                        >
                          <InfinityIcon className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => {
                            setWindowExceptions(windowExceptions.filter((_, idx) => idx !== i));
                            markChanged();
                          }}
                          className="w-7 h-9 rounded-md flex items-center justify-center text-[#CBD5E1] hover:text-[#DC2626] hover:bg-[#FEF2F2] transition-colors flex-shrink-0"
                          title="Entfernen"
                        >
                          <X className="w-3.5 h-3.5" strokeWidth={2.2} />
                        </button>
                      </div>
                    );
                  })}
                </div>

                <button
                  onClick={() => {
                    setWindowExceptions([...windowExceptions, { reason: '', days: 60 }]);
                    markChanged();
                  }}
                  disabled={availableReasons.length === 0}
                  className={`mt-2 flex items-center gap-1.5 h-8 px-2.5 rounded-md text-[12px] font-medium transition-colors ${
                    availableReasons.length === 0
                      ? 'text-[#CBD5E1] cursor-not-allowed'
                      : 'text-[#64748B] hover:text-[#1A1F36] hover:bg-[#F8FAFC]'
                  }`}
                >
                  <Plus className="w-3.5 h-3.5" strokeWidth={2.2} />
                  Ausnahme hinzufügen
                  {availableReasons.length === 0 && <span className="text-[10px] ml-1">(alle Gründe verwendet)</span>}
                </button>
              </div>
            </div>
          </div>

          {/* Rechtliche Seiten */}
          <div>
            <div className="mb-3">
              <h3 className="text-[15px] font-semibold text-[#1A1F36] tracking-[-0.01em]">Rechtliche Seiten</h3>
              <p className="text-[12.5px] text-slate-500 mt-0.5">Werden im Portal-Footer verlinkt. Leere Felder werden weggelassen.</p>
            </div>
            <div className="bg-white rounded-xl border border-[#E2E8F0] p-4 space-y-3.5">
              <FooterLinkField label="Impressum" value={impressum} onChange={(v) => { setImpressum(v); markChanged(); }} />
              <FooterLinkField label="Datenschutzerklärung" value={datenschutz} onChange={(v) => { setDatenschutz(v); markChanged(); }} />
              <FooterLinkField label="Widerrufsbelehrung" value={widerruf} onChange={(v) => { setWiderruf(v); markChanged(); }} />
            </div>
          </div>
        </div>

        {/* ── RIGHT COLUMN: Live-Vorschau ── */}
        <div className="xl:sticky xl:top-5 self-start">
          <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">

            {/* Preview Header */}
            <div className="flex items-center justify-between px-5 py-3.5 border-b border-slate-200 bg-white">
              <div className="flex items-center gap-2">
                <Eye className="w-4 h-4 text-slate-500" />
                <span className="text-[13px] font-semibold text-[#1A1F36]">Live-Vorschau</span>
              </div>

              <div className="flex items-center gap-2">
                <div className="flex items-center gap-0.5 p-0.5 bg-slate-100 rounded-md">
                  <button
                    onClick={() => setPreviewMode('desktop')}
                    className={`px-2.5 h-7 rounded text-xs font-medium transition-colors ${
                      previewMode === 'desktop'
                        ? 'bg-white text-[#1A1F36] shadow-sm'
                        : 'text-slate-600 hover:text-[#1A1F36]'
                    }`}
                  >
                    Desktop
                  </button>
                  <button
                    onClick={() => setPreviewMode('mobile')}
                    className={`px-2.5 h-7 rounded text-xs font-medium transition-colors ${
                      previewMode === 'mobile'
                        ? 'bg-white text-[#1A1F36] shadow-sm'
                        : 'text-slate-600 hover:text-[#1A1F36]'
                    }`}
                  >
                    Mobil
                  </button>
                </div>

                <div className="h-5 w-px bg-slate-200" />

                <button
                  onClick={() => setPreviewKey(k => k + 1)}
                  className="w-7 h-7 flex items-center justify-center hover:bg-slate-100 rounded-md transition-colors"
                  title="Vorschau zurücksetzen"
                >
                  <RefreshCw className="w-3.5 h-3.5 text-slate-500" />
                </button>
                <button
                  onClick={() => window.open(`https://${subdomain}`, '_blank', 'noopener,noreferrer')}
                  className="w-7 h-7 flex items-center justify-center hover:bg-slate-100 rounded-md transition-colors"
                  title="Portal in neuem Tab öffnen"
                >
                  <ExternalLink className="w-3.5 h-3.5 text-slate-500" />
                </button>
                <button
                  onClick={() => setIsFullscreen(true)}
                  className="w-7 h-7 flex items-center justify-center hover:bg-slate-100 rounded-md transition-colors"
                  title="Vollbild"
                >
                  <Maximize2 className="w-3.5 h-3.5 text-slate-500" />
                </button>
              </div>
            </div>

            {/* Preview Stage */}
            <div
              className={`flex items-center justify-center bg-slate-100 ${previewMode === 'desktop' ? 'p-6' : 'p-8'}`}
              style={{ minHeight: 'calc(100vh - 280px)' }}
            >
              {previewMode === 'desktop' ? (
                <div className="w-full max-w-[920px]">
                  <div className="bg-white rounded-lg shadow-[0_25px_50px_-12px_rgba(15,23,42,0.25)] overflow-hidden border border-slate-300">
                    <div className="bg-slate-100 border-b border-slate-200 px-3 py-2 flex items-center gap-2">
                      <div className="flex items-center gap-1.5 flex-shrink-0">
                        <div className="w-2.5 h-2.5 rounded-full bg-[#FF5F56]" />
                        <div className="w-2.5 h-2.5 rounded-full bg-[#FFBD2E]" />
                        <div className="w-2.5 h-2.5 rounded-full bg-[#27C93F]" />
                      </div>
                      <div className="relative flex-1 bg-white rounded-md h-6 flex items-center justify-center ml-2 border border-slate-200 px-7 overflow-hidden">
                        <Lock className="w-3 h-3 text-emerald-600 absolute left-2 top-1/2 -translate-y-1/2" />
                        <span className="text-[11px] text-slate-600 font-medium truncate text-center max-w-full">
                          {subdomain}
                        </span>
                      </div>
                    </div>
                    <div className="relative overflow-hidden" style={{ height: '640px' }}>
                      <PortalPreviewContent
                        key={`desk-${previewKey}`}
                        logoPreview={logoPreview}
                        subdomain={subdomain}
                        brandName={brandName}
                        primaryColor={primaryColor}
                        backgroundStyle={backgroundStyle}
                        customBackground={customBackground}
                        impressum={impressum}
                        datenschutz={datenschutz}
                        widerruf={widerruf}
                        options={portalOptions}
                        creditOptions={portalCreditOptions}
                        demoMode
                        isMobile={false}
                      />
                    </div>
                  </div>
                </div>
              ) : (
                <div className="relative w-[320px] bg-slate-900 rounded-[46px] p-2 shadow-[0_25px_60px_-15px_rgba(15,23,42,0.55)]">
                  <div className="relative bg-white rounded-[38px] overflow-hidden" style={{ height: '680px' }}>

                    {/* Status bar */}
                    <div className="absolute top-0 left-0 right-0 h-11 flex items-center justify-between px-7 pt-1 z-30">
                      <span className="text-[13px] font-semibold text-slate-900 tabular-nums">9:41</span>
                      <div className="flex items-center gap-1">
                        <Signal className="w-3.5 h-3.5 text-slate-900" />
                        <Wifi className="w-3.5 h-3.5 text-slate-900" />
                        <Battery className="w-5 h-3.5 text-slate-900" />
                      </div>
                    </div>

                    {/* Dynamic Island */}
                    <div className="absolute top-[10px] left-1/2 -translate-x-1/2 w-[104px] h-[28px] bg-slate-900 rounded-full z-40" />

                    {/* URL Bar */}
                    <div className="absolute top-11 left-0 right-0 px-3 pt-1 pb-2 z-20 bg-slate-50/90 backdrop-blur-md border-b border-slate-200">
                      <div className="relative bg-white rounded-lg h-7 flex items-center justify-center border border-slate-200 px-8 overflow-hidden">
                        <span className="absolute left-2.5 top-1/2 -translate-y-1/2 flex items-center">
                          {logoPreview ? (
                            <img src={logoPreview} alt="Favicon" className="w-3 h-3 object-contain" />
                          ) : (
                            <Globe className="w-3 h-3 text-slate-400" />
                          )}
                        </span>
                        <span className="text-[11px] text-slate-600 truncate text-center max-w-full">{subdomain}</span>
                        <RotateCw className="w-3 h-3 text-slate-400 absolute right-2.5 top-1/2 -translate-y-1/2" />
                      </div>
                    </div>

                    {/* Portal Content */}
                    <div className="absolute left-0 right-0 bottom-0 overflow-hidden" style={{ top: 88 }}>
                      <PortalPreviewContent
                        key={`mob-${previewKey}`}
                        logoPreview={logoPreview}
                        subdomain={subdomain}
                        brandName={brandName}
                        primaryColor={primaryColor}
                        backgroundStyle={backgroundStyle}
                        customBackground={customBackground}
                        impressum={impressum}
                        datenschutz={datenschutz}
                        widerruf={widerruf}
                        options={portalOptions}
                        creditOptions={portalCreditOptions}
                        demoMode
                        isMobile={true}
                      />
                    </div>

                    {/* Home Indicator */}
                    <div className="absolute bottom-1.5 left-1/2 -translate-x-1/2 w-[108px] h-[4px] bg-slate-900 rounded-full z-30" />
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

      </div>

      {/* Fullscreen Preview */}
      {isFullscreen && (
        <div className="fixed inset-0 z-50 bg-slate-900/80 backdrop-blur-sm flex items-center justify-center p-6">
          <button
            onClick={() => setIsFullscreen(false)}
            className="absolute top-4 right-4 w-10 h-10 rounded-full bg-white/10 hover:bg-white/20 backdrop-blur text-white flex items-center justify-center transition-colors"
            title="Schließen"
          >
            <X className="w-5 h-5" />
          </button>
          <div className="bg-white rounded-xl overflow-hidden shadow-2xl" style={{ width: 'min(1200px, 100%)', height: 'min(800px, 100%)' }}>
            <PortalPreviewContent
              key={`full-${previewKey}`}
              logoPreview={logoPreview}
              subdomain={subdomain}
              brandName={brandName}
              primaryColor={primaryColor}
              backgroundStyle={backgroundStyle}
              customBackground={customBackground}
              impressum={impressum}
              datenschutz={datenschutz}
              widerruf={widerruf}
              options={portalOptions}
              creditOptions={portalCreditOptions}
              demoMode
              isMobile={false}
            />
          </div>
        </div>
      )}
    </div>
  );
}
