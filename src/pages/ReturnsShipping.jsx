import React, { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import api from '@/api/apiClient';
import { useWorkspace } from '@/hooks/useWorkspace';
import { toast } from 'sonner';
import {
  Plus,
  Trash2,
  Info,
  ArrowRight,
  Package,
  Truck,
  MapPin,
  Scale,
  Euro,
  Leaf,
  CheckCircle2,
  AlertTriangle,
} from 'lucide-react';
import SettingsPageShell, {
  SettingsSection,
  SettingsIsland,
  FieldLabel,
  TextInput,
  TextArea,
  T,
} from '@/components/returns-settings/SettingsPageShell';
import {
  FlagLanguageTabs,
  Collapsible,
  ToggleCheck,
  RulePill,
  Badge,
} from '@/components/returns-settings/shared';

/* ============================================================
   Storage
   ============================================================ */
const LOCAL_KEY = 'returns_portal_shipping';
const loadLocal = () => {
  try { const raw = localStorage.getItem(LOCAL_KEY); return raw ? JSON.parse(raw) : null; }
  catch { return null; }
};
const saveLocalObj = (v) => {
  try { localStorage.setItem(LOCAL_KEY, JSON.stringify(v)); return true; }
  catch { return false; }
};

/* ============================================================
   CARRIERS — alle unterstützten Versanddienstleister.
   ============================================================ */
const CARRIERS = [
  { id: 'dhl',       name: 'DHL',       logo: '/logos/dhl.png',    desc: 'QR-Code & Label via DHL Geschäftskunden-API', eco: false },
  { id: 'hermes',    name: 'Hermes',    logo: '/logos/hermes.png', desc: 'PaketShop-Rückgabe mit QR-Code',               eco: false },
  { id: 'dpd',       name: 'DPD',       logo: '/logos/dpd.png',    desc: 'Abgabe in über 5.000 Paketshops',              eco: false },
];

/* ============================================================
   CarrierGrid — wählbare Versanddienstleister.
   Nur EINER ist primär aktiv (für automatische Label-Generierung),
   weitere können als „verfügbar" markiert werden.
   ============================================================ */
function CarrierGrid({ primary, onPrimaryChange, enabled, onToggleEnabled }) {
  return (
    <div style={{
      display: 'grid',
      gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
      gap: 10,
    }}>
      {CARRIERS.map((c) => {
        const isPrimary = primary === c.id;
        const isOn = isPrimary || !!enabled[c.id];
        return (
          <div
            key={c.id}
            onClick={() => { if (!isPrimary) onPrimaryChange(c.id); }}
            style={{
              display: 'flex', flexDirection: 'column',
              padding: '14px 14px 12px',
              background: isPrimary ? '#EEF2FF' : isOn ? '#FFFFFF' : T.soft,
              border: `1px solid ${isPrimary ? 'rgba(99,102,241,0.35)' : isOn ? T.line : T.lineFaint}`,
              borderRadius: 10,
              cursor: 'pointer',
              position: 'relative',
              transition: 'background 120ms ease, border-color 120ms ease',
            }}
          >
            <div style={{
              display: 'flex', alignItems: 'center', gap: 10,
              marginBottom: 6,
            }}>
              <span style={{
                width: 32, height: 32,
                background: '#FFFFFF',
                border: `1px solid ${T.lineFaint}`,
                borderRadius: 7,
                display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
                flexShrink: 0,
              }}>
                <img
                  src={c.logo}
                  alt={c.name}
                  style={{ maxWidth: 22, maxHeight: 22, objectFit: 'contain' }}
                />
              </span>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{
                  display: 'flex', alignItems: 'center', gap: 6,
                  fontSize: 13, fontWeight: 600, color: T.text,
                }}>
                  {c.name}
                  {c.eco && <Badge tone="green">Eco</Badge>}
                  {isPrimary && <Badge tone="accent">Primär</Badge>}
                </div>
              </div>
              <div onClick={(e) => e.stopPropagation()}>
                <ToggleCheck
                  checked={isOn}
                  onChange={(v) => {
                    if (!v && isPrimary) { toast.info('Primärer Carrier kann nicht deaktiviert werden.'); return; }
                    onToggleEnabled(c.id, v);
                  }}
                  disabled={isPrimary}
                />
              </div>
            </div>
            <div style={{
              fontSize: 11.5, color: T.textMuted, lineHeight: 1.5,
            }}>
              {c.desc}
            </div>
          </div>
        );
      })}
    </div>
  );
}

/* ============================================================
   ReturnAddress — Rücksendeadresse mit Namen (mehrere Lager möglich).
   ============================================================ */
function ReturnAddressList({ addresses, onChange }) {
  const add = () => {
    onChange([
      ...addresses,
      {
        id: `addr_${Date.now()}`,
        name: 'Neues Lager',
        firma: '',
        strasse: '',
        plz: '',
        stadt: '',
        land: 'Deutschland',
        isDefault: addresses.length === 0,
      },
    ]);
  };
  const remove = (id) => {
    if (addresses.length <= 1) { toast.info('Mindestens eine Adresse erforderlich.'); return; }
    onChange(addresses.filter((a) => a.id !== id));
  };
  const update = (id, patch) => {
    onChange(addresses.map((a) => a.id === id ? { ...a, ...patch } : a));
  };
  const setDefault = (id) => {
    onChange(addresses.map((a) => ({ ...a, isDefault: a.id === id })));
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
      {addresses.map((a) => (
        <div
          key={a.id}
          style={{
            padding: '14px 14px 12px',
            background: '#FFFFFF',
            border: `1px solid ${a.isDefault ? 'rgba(99,102,241,0.25)' : T.lineFaint}`,
            borderRadius: 9,
          }}
        >
          <div style={{
            display: 'flex', alignItems: 'center', gap: 8,
            marginBottom: 12,
          }}>
            <MapPin size={13} color={T.textMuted} strokeWidth={2} />
            <input
              type="text"
              value={a.name}
              onChange={(e) => update(a.id, { name: e.target.value })}
              placeholder="Lager-Name"
              style={{
                flex: 1, minWidth: 0,
                fontSize: 13, fontWeight: 600,
                border: 'none', outline: 'none', padding: 0,
                background: 'transparent',
                color: T.text,
                fontFamily: 'inherit',
              }}
            />
            {a.isDefault ? (
              <Badge tone="accent">Standard</Badge>
            ) : (
              <button
                type="button"
                onClick={() => setDefault(a.id)}
                style={{
                  fontSize: 11, color: T.accent, fontWeight: 500,
                  background: 'transparent', border: 'none', cursor: 'pointer',
                  fontFamily: 'inherit',
                }}
              >
                Als Standard
              </button>
            )}
            <button
              type="button"
              onClick={() => remove(a.id)}
              title="Adresse entfernen"
              style={{
                width: 24, height: 24,
                display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
                background: 'transparent', border: 'none', borderRadius: 5,
                color: T.textFaint, cursor: 'pointer',
              }}
              onMouseEnter={(e) => (e.currentTarget.style.color = '#DC2626')}
              onMouseLeave={(e) => (e.currentTarget.style.color = T.textFaint)}
            >
              <Trash2 size={12} strokeWidth={2} />
            </button>
          </div>
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
            gap: 10,
          }}>
            <div>
              <FieldLabel>Firma</FieldLabel>
              <TextInput value={a.firma} onChange={(v) => update(a.id, { firma: v })} placeholder="Firma" />
            </div>
            <div>
              <FieldLabel>Straße & Nr.</FieldLabel>
              <TextInput value={a.strasse} onChange={(v) => update(a.id, { strasse: v })} placeholder="Musterstr. 1" />
            </div>
            <div>
              <FieldLabel>PLZ</FieldLabel>
              <TextInput value={a.plz} onChange={(v) => update(a.id, { plz: v })} placeholder="12345" />
            </div>
            <div>
              <FieldLabel>Stadt</FieldLabel>
              <TextInput value={a.stadt} onChange={(v) => update(a.id, { stadt: v })} placeholder="Stadt" />
            </div>
            <div>
              <FieldLabel>Land</FieldLabel>
              <TextInput value={a.land} onChange={(v) => update(a.id, { land: v })} placeholder="Deutschland" />
            </div>
          </div>
        </div>
      ))}
      <button
        type="button"
        onClick={add}
        style={{
          display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: 6,
          padding: '10px 14px',
          background: T.soft,
          border: `1px dashed ${T.line}`,
          borderRadius: 9,
          fontSize: 12.5, fontWeight: 500,
          color: T.textMuted,
          cursor: 'pointer',
          fontFamily: 'inherit',
        }}
        onMouseEnter={(e) => { e.currentTarget.style.background = '#FFFFFF'; e.currentTarget.style.color = T.text; }}
        onMouseLeave={(e) => { e.currentTarget.style.background = T.soft; e.currentTarget.style.color = T.textMuted; }}
      >
        <Plus size={13} strokeWidth={2} />
        Weitere Adresse
      </button>
    </div>
  );
}

/* ============================================================
   SmartRulesEditor — Automatische Carrier-Zuweisung basierend auf
   Regeln (Artikelwert, Gewicht, Land).
   ============================================================ */
function SmartRulesEditor({ rules, onChange, primaryCarrier }) {
  const addRule = (type) => {
    onChange([
      ...rules,
      {
        id: `r_${Date.now()}`,
        type, // 'value' | 'weight' | 'country'
        operator: type === 'country' ? 'is' : 'gt',
        value: type === 'country' ? 'DE' : type === 'value' ? 100 : 5,
        carrier: primaryCarrier || 'dhl',
      },
    ]);
  };
  const updateRule = (id, patch) => {
    onChange(rules.map((r) => r.id === id ? { ...r, ...patch } : r));
  };
  const removeRule = (id) => {
    onChange(rules.filter((r) => r.id !== id));
  };

  const enabledCarriers = CARRIERS; // Alle Carrier als Ziel erlaubt

  return (
    <div>
      {rules.length === 0 ? (
        <div style={{
          padding: '14px',
          background: T.soft,
          border: `1px dashed ${T.line}`,
          borderRadius: 8,
          fontSize: 12, color: T.textMuted, textAlign: 'center',
          lineHeight: 1.5,
        }}>
          Keine Auto-Regeln. Der primäre Carrier wird für alle Retouren verwendet.
        </div>
      ) : (
        <div style={{
          display: 'flex', flexDirection: 'column', gap: 8,
        }}>
          {rules.map((r) => {
            const TypeIcon = r.type === 'value' ? Euro : r.type === 'weight' ? Scale : MapPin;
            return (
              <div
                key={r.id}
                style={{
                  display: 'flex', alignItems: 'center', gap: 8,
                  padding: '10px 12px',
                  background: '#FFFFFF',
                  border: `1px solid ${T.lineFaint}`,
                  borderRadius: 8,
                  flexWrap: 'wrap',
                }}
              >
                <span style={{
                  display: 'inline-flex', alignItems: 'center', gap: 5,
                  padding: '2px 8px',
                  background: T.soft,
                  border: `1px solid ${T.line}`,
                  borderRadius: 5,
                  fontSize: 11, fontWeight: 500,
                  color: T.textMuted,
                }}>
                  <TypeIcon size={11} strokeWidth={2} />
                  Wenn {r.type === 'value' ? 'Artikelwert' : r.type === 'weight' ? 'Gewicht' : 'Land'}
                </span>
                <select
                  value={r.operator}
                  onChange={(e) => updateRule(r.id, { operator: e.target.value })}
                  style={{
                    height: 26, padding: '0 8px',
                    border: `1px solid ${T.line}`,
                    borderRadius: 5,
                    fontSize: 12, color: T.textBody,
                    background: '#FFFFFF', fontFamily: 'inherit',
                  }}
                >
                  {r.type === 'country'
                    ? <><option value="is">=</option><option value="not">≠</option></>
                    : <><option value="gt">&gt;</option><option value="lt">&lt;</option><option value="eq">=</option></>
                  }
                </select>
                <input
                  type={r.type === 'country' ? 'text' : 'number'}
                  value={r.value}
                  onChange={(e) => updateRule(r.id, { value: r.type === 'country' ? e.target.value : parseFloat(e.target.value) || 0 })}
                  style={{
                    height: 26, padding: '0 8px',
                    border: `1px solid ${T.line}`,
                    borderRadius: 5,
                    fontSize: 12,
                    color: T.text, outline: 'none',
                    width: r.type === 'country' ? 64 : 70,
                    fontFamily: 'inherit',
                    fontVariantNumeric: 'tabular-nums',
                    textAlign: 'right',
                  }}
                />
                <span style={{ fontSize: 11.5, color: T.textFaint }}>
                  {r.type === 'value' ? '€' : r.type === 'weight' ? 'kg' : ''}
                </span>
                <span style={{
                  fontSize: 11.5, color: T.textMuted,
                  padding: '0 4px',
                }}>→</span>
                <select
                  value={r.carrier}
                  onChange={(e) => updateRule(r.id, { carrier: e.target.value })}
                  style={{
                    height: 26, padding: '0 8px',
                    border: `1px solid ${T.line}`,
                    borderRadius: 5,
                    fontSize: 12, color: T.textBody,
                    background: '#FFFFFF', fontFamily: 'inherit',
                  }}
                >
                  {enabledCarriers.map((c) => (
                    <option key={c.id} value={c.id}>{c.name}</option>
                  ))}
                  <option value="self">Selbstversand</option>
                </select>
                <div style={{ flex: 1 }} />
                <button
                  type="button"
                  onClick={() => removeRule(r.id)}
                  title="Regel entfernen"
                  style={{
                    width: 22, height: 22,
                    display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
                    background: 'transparent', border: 'none', borderRadius: 5,
                    color: T.textFaint, cursor: 'pointer',
                  }}
                  onMouseEnter={(e) => (e.currentTarget.style.color = '#DC2626')}
                  onMouseLeave={(e) => (e.currentTarget.style.color = T.textFaint)}
                >
                  <Trash2 size={11} strokeWidth={2} />
                </button>
              </div>
            );
          })}
        </div>
      )}
      <div style={{
        marginTop: 10,
        display: 'flex', gap: 6, flexWrap: 'wrap',
      }}>
        {[
          { t: 'value',   label: 'Artikelwert', icon: Euro },
          { t: 'weight',  label: 'Gewicht',     icon: Scale },
          { t: 'country', label: 'Land',        icon: MapPin },
        ].map((x) => (
          <button
            key={x.t}
            type="button"
            onClick={() => addRule(x.t)}
            style={{
              display: 'inline-flex', alignItems: 'center', gap: 5,
              height: 26, padding: '0 10px',
              background: '#FFFFFF',
              border: `1px solid ${T.line}`,
              borderRadius: 6,
              fontSize: 11.5, fontWeight: 500,
              color: T.textBody, cursor: 'pointer',
              fontFamily: 'inherit',
            }}
            onMouseEnter={(e) => (e.currentTarget.style.background = T.soft)}
            onMouseLeave={(e) => (e.currentTarget.style.background = '#FFFFFF')}
          >
            <Plus size={10} strokeWidth={2.4} />
            <x.icon size={11} strokeWidth={2} color={T.textMuted} />
            {x.label}
          </button>
        ))}
      </div>
    </div>
  );
}

/* ============================================================
   CustomShippingOptions — eigene Versandmethoden (z. B. Abholung,
   Filiale) mit multilingualer Badge-Bearbeitung.
   ============================================================ */
function CustomShippingOptions({ options, onChange }) {
  const [openIds, setOpenIds] = useState([]);

  const add = () => {
    const id = `co_${Date.now()}`;
    onChange([
      ...options,
      {
        id,
        titel: { de: 'Neue Versandoption' },
        beschreibung: { de: '' },
        badge: { de: '' },
        kostenlos: true,
        aktiv: true,
      },
    ]);
    setOpenIds((ids) => [...ids, id]);
  };
  const update = (id, patch) => {
    onChange(options.map((o) => o.id === id ? { ...o, ...patch } : o));
  };
  const remove = (id) => {
    onChange(options.filter((o) => o.id !== id));
  };
  const toggle = (id) => {
    setOpenIds((ids) => ids.includes(id) ? ids.filter((x) => x !== id) : [...ids, id]);
  };

  return (
    <div>
      {options.length === 0 ? (
        <div style={{
          padding: '16px',
          background: T.soft,
          border: `1px dashed ${T.line}`,
          borderRadius: 8,
          fontSize: 12, color: T.textMuted, textAlign: 'center',
          lineHeight: 1.5,
        }}>
          Noch keine eigenen Versandoptionen. Lege z.&nbsp;B. „Abholung im Store" an.
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          {options.map((o) => (
            <CustomOptionCard
              key={o.id}
              option={o}
              open={openIds.includes(o.id)}
              onToggle={() => toggle(o.id)}
              onUpdate={(patch) => update(o.id, patch)}
              onDelete={() => remove(o.id)}
            />
          ))}
        </div>
      )}
      <button
        type="button"
        onClick={add}
        style={{
          marginTop: 10,
          display: 'inline-flex', alignItems: 'center', gap: 6,
          height: 32, padding: '0 12px',
          background: '#FFFFFF',
          border: `1px solid ${T.line}`,
          borderRadius: 8,
          fontSize: 12.5, fontWeight: 500,
          color: T.textBody,
          cursor: 'pointer', fontFamily: 'inherit',
        }}
        onMouseEnter={(e) => (e.currentTarget.style.background = T.soft)}
        onMouseLeave={(e) => (e.currentTarget.style.background = '#FFFFFF')}
      >
        <Plus size={13} strokeWidth={2} />
        Versandoption hinzufügen
      </button>
    </div>
  );
}

function CustomOptionCard({ option, open, onToggle, onUpdate, onDelete }) {
  const [lang, setLang] = useState('de');
  const titel = option.titel?.[lang] || '';
  const desc = option.beschreibung?.[lang] || '';
  const badge = option.badge?.[lang] || '';
  const deTitel = option.titel?.de || '';
  const deDesc = option.beschreibung?.de || '';
  const deBadge = option.badge?.de || '';

  return (
    <div style={{
      background: '#FFFFFF',
      border: `1px solid ${T.line}`,
      borderRadius: 9,
      overflow: 'hidden',
    }}>
      <div style={{
        display: 'flex', alignItems: 'center', gap: 10,
        padding: '10px 14px',
        cursor: 'pointer',
      }} onClick={onToggle}>
        <div onClick={(e) => e.stopPropagation()}>
          <ToggleCheck checked={!!option.aktiv} onChange={(v) => onUpdate({ aktiv: v })} />
        </div>
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{
            fontSize: 13, fontWeight: 500,
            color: T.text,
            overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap',
          }}>
            {deTitel || 'Versandoption'}
          </div>
          {deBadge && (
            <div style={{ fontSize: 11, color: T.textMuted, marginTop: 2 }}>
              Badge: {deBadge}
            </div>
          )}
        </div>
        {option.kostenlos && <Badge tone="green">Kostenlos</Badge>}
        <button
          type="button"
          onClick={(e) => { e.stopPropagation(); onDelete(); }}
          title="Entfernen"
          style={{
            width: 24, height: 24,
            display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
            background: 'transparent', border: 'none', borderRadius: 5,
            color: T.textFaint, cursor: 'pointer',
          }}
          onMouseEnter={(e) => (e.currentTarget.style.color = '#DC2626')}
          onMouseLeave={(e) => (e.currentTarget.style.color = T.textFaint)}
        >
          <Trash2 size={12} strokeWidth={2} />
        </button>
      </div>

      {open && (
        <div style={{
          padding: '14px',
          borderTop: `1px solid ${T.lineFaint}`,
          background: T.soft,
        }}>
          <div style={{
            display: 'flex', alignItems: 'center', justifyContent: 'space-between',
            gap: 12, marginBottom: 12, flexWrap: 'wrap',
          }}>
            <FlagLanguageTabs value={lang} onChange={setLang} translations={option.titel} size="sm" />
            <div style={{
              display: 'flex', alignItems: 'center', gap: 8,
              fontSize: 12, color: T.textMuted,
            }}>
              Kostenlos
              <ToggleCheck checked={!!option.kostenlos} onChange={(v) => onUpdate({ kostenlos: v })} />
            </div>
          </div>
          <div style={{
            display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
            gap: 10,
          }}>
            <div>
              <FieldLabel hint={lang !== 'de' && !titel ? `DE: ${deTitel}` : undefined}>Titel</FieldLabel>
              <TextInput
                value={titel}
                onChange={(v) => onUpdate({ titel: { ...(option.titel || {}), [lang]: v } })}
                placeholder={lang === 'de' ? 'z. B. Abholung im Store' : deTitel}
              />
            </div>
            <div>
              <FieldLabel hint={lang !== 'de' && !badge ? `DE: ${deBadge}` : 'optional'}>Badge</FieldLabel>
              <TextInput
                value={badge}
                onChange={(v) => onUpdate({ badge: { ...(option.badge || {}), [lang]: v } })}
                placeholder={lang === 'de' ? 'z. B. Schnell & kostenlos' : deBadge}
              />
            </div>
            <div style={{ gridColumn: '1 / -1' }}>
              <FieldLabel hint={lang !== 'de' && !desc ? `DE: ${deDesc}` : undefined}>Beschreibung</FieldLabel>
              <TextArea
                value={desc}
                onChange={(v) => onUpdate({ beschreibung: { ...(option.beschreibung || {}), [lang]: v } })}
                placeholder={lang === 'de' ? 'Kurze Erklärung für den Kunden …' : deDesc}
                rows={2}
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

/* ============================================================
   MAIN PAGE
   ============================================================ */
export default function ReturnsShipping() {
  const qc = useQueryClient();
  const ws = useWorkspace();

  const data = useQuery({
    queryKey: ['rps', ws.data?.id],
    enabled: !!ws.data?.id,
    queryFn: async () => (await api.entities.ReturnsPortalSettings.filter({ workspace_id: ws.data.id }))[0],
  });

  const [state, setState] = useState({
    primaryCarrier: 'dhl',
    enabledCarriers: { dhl: true, hermes: false, dpd: false },
    carrierConfig: { dhl: { accountId: '', participationNumber: '' } },
    addresses: [
      {
        id: 'addr_1', name: 'Hauptlager',
        firma: '', strasse: '', plz: '', stadt: '', land: 'Deutschland',
        isDefault: true,
      },
    ],
    smartRules: [],
    selbstversandAktiv: true,
    selbstversandAnweisungen: '',
    selbstversandBadge: { de: 'Keine Abzüge', en: '', fr: '', es: '', it: '', nl: '' },
    ecoTracking: false,
    customOptions: [],
  });

  useEffect(() => {
    const local = loadLocal();
    if (local) setState((s) => ({ ...s, ...local }));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (data.data?.shipping) setState((s) => ({ ...s, ...data.data.shipping }));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [data.data?.id]);

  const patch = (p) => setState((s) => ({ ...s, ...p }));
  const patchCarrierConfig = (cid, p) => setState((s) => ({
    ...s, carrierConfig: { ...s.carrierConfig, [cid]: { ...(s.carrierConfig?.[cid] || {}), ...p } },
  }));

  const save = useMutation({
    mutationFn: async () => {
      saveLocalObj(state);
      try {
        window.dispatchEvent(new CustomEvent('returns-portal:settings-updated', {
          detail: { shipping: state },
        }));
      } catch {}
      let wid = ws.data?.id;
      if (!wid) return { local: true };
      try {
        const payload = { shipping: state };
        if (data.data) await api.entities.ReturnsPortalSettings.update(data.data.id, payload);
        else await api.entities.ReturnsPortalSettings.create({ ...payload, workspace_id: wid });
        return { local: true, remote: true };
      } catch {
        return { local: true, remote: false };
      }
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['rps', ws.data?.id] });
      baselineRef.current = JSON.stringify(state);
      toast.success('Einstellungen gespeichert');
    },
    onError: (err) => toast.error(err?.message || 'Speichern fehlgeschlagen'),
  });

  const baselineRef = useRef(null);
  if (baselineRef.current === null) baselineRef.current = JSON.stringify(state);
  const hasChanges = JSON.stringify(state) !== baselineRef.current;

  const [selbstLang, setSelbstLang] = useState('de');

  return (
    <SettingsPageShell
      eyebrow="Einstellungen · Versand"
      title="Rücksendung"
      description="Welche Versandwege stehen zur Verfügung, und welcher wird wann automatisch gewählt?"
      onSave={() => save.mutate()}
      isSaving={save.isPending}
      hasChanges={hasChanges}
    >
      <div style={{ display: 'flex', flexDirection: 'column', gap: 22 }}>

        {/* CARRIERS */}
        <SettingsSection
          title="Versanddienstleister"
          description="Wähle den primären Carrier — weitere Anbieter lassen sich für Auto-Regeln aktivieren."
        >
          <SettingsIsland padding={16}>
            <CarrierGrid
              primary={state.primaryCarrier}
              onPrimaryChange={(c) => patch({ primaryCarrier: c, enabledCarriers: { ...state.enabledCarriers, [c]: true } })}
              enabled={state.enabledCarriers}
              onToggleEnabled={(c, v) => patch({ enabledCarriers: { ...state.enabledCarriers, [c]: v } })}
            />
            <div style={{
              marginTop: 14,
              padding: '10px 12px',
              background: T.soft,
              border: `1px solid ${T.line}`,
              borderRadius: 8,
              display: 'flex', alignItems: 'flex-start', gap: 8,
              fontSize: 12, color: T.textBody, lineHeight: 1.5,
            }}>
              <Info size={13} color={T.textMuted} strokeWidth={2} style={{ marginTop: 1, flexShrink: 0 }} />
              <div>
                Um automatisch Retourenlabels zu erzeugen, verbinde den Carrier in den{' '}
                <Link to={createPageUrl('Integrations')} style={{ color: T.accent, fontWeight: 500 }}>
                  Integrationen
                </Link>.
              </div>
            </div>
          </SettingsIsland>
        </SettingsSection>

        {/* SMART RULES */}
        <SettingsSection
          title="Smart-Zuweisung"
          description="Automatisch den passenden Carrier wählen — abhängig von Artikelwert, Gewicht oder Land."
        >
          <SettingsIsland padding={16}>
            <SmartRulesEditor
              rules={state.smartRules || []}
              onChange={(rules) => patch({ smartRules: rules })}
              primaryCarrier={state.primaryCarrier}
            />
          </SettingsIsland>
        </SettingsSection>

        {/* ADDRESSES */}
        <SettingsSection
          title="Rücksendeadressen"
          description="Einer oder mehrere Rücksende-Standorte — der Standard gilt für alle Retouren ohne explizite Regel."
        >
          <SettingsIsland padding={16}>
            <ReturnAddressList
              addresses={state.addresses || []}
              onChange={(a) => patch({ addresses: a })}
            />
          </SettingsIsland>
        </SettingsSection>

        {/* SELBSTVERSAND */}
        <SettingsSection
          title="Selbstversand"
          description="Kunde bringt das Paket selbst zur Post — ohne automatisches Label von uns."
        >
          <SettingsIsland padding={18}>
            <RulePill
              title="Selbstversand erlauben"
              description="Der Kunde sieht im Portal die Option, selbst zu versenden."
              checked={!!state.selbstversandAktiv}
              onChange={(v) => patch({ selbstversandAktiv: v })}
            >
              <div style={{ marginTop: 4 }}>
                <div style={{
                  display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                  gap: 12, marginBottom: 10, flexWrap: 'wrap',
                }}>
                  <FlagLanguageTabs
                    value={selbstLang}
                    onChange={setSelbstLang}
                    translations={state.selbstversandBadge}
                    size="sm"
                  />
                </div>
                <div style={{
                  display: 'grid',
                  gridTemplateColumns: 'minmax(0, 1fr) minmax(0, 240px)',
                  gap: 10,
                }}>
                  <div>
                    <FieldLabel hint="wird im Portal gezeigt">Anweisungen</FieldLabel>
                    <TextArea
                      value={state.selbstversandAnweisungen || ''}
                      onChange={(v) => patch({ selbstversandAnweisungen: v })}
                      placeholder="Bitte ausreichend frankieren und an die oben genannte Adresse senden."
                      rows={2}
                    />
                  </div>
                  <div>
                    <FieldLabel hint={selbstLang !== 'de' ? `DE: ${state.selbstversandBadge?.de || ''}` : 'optional'}>
                      Badge
                    </FieldLabel>
                    <TextInput
                      value={state.selbstversandBadge?.[selbstLang] || ''}
                      onChange={(v) => patch({
                        selbstversandBadge: { ...(state.selbstversandBadge || {}), [selbstLang]: v },
                      })}
                      placeholder={selbstLang === 'de' ? 'z. B. Keine Abzüge' : state.selbstversandBadge?.de || ''}
                    />
                  </div>
                </div>
              </div>
            </RulePill>
          </SettingsIsland>
        </SettingsSection>

        {/* ECO */}
        <SettingsSection
          title={
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>
              Nachhaltigkeit
              <Badge tone="green">Neu</Badge>
            </span>
          }
          description="Kompensiere CO₂ jeder Retouren-Sendung automatisch — der Kunde sieht ein Eco-Badge im Portal."
        >
          <SettingsIsland padding={18}>
            <RulePill
              title="Klimaneutral versenden"
              description={'Pro Paket ein kleiner CO₂-Beitrag. Der Kunde sieht automatisch den „klimaneutral"-Hinweis.'}
              checked={!!state.ecoTracking}
              onChange={(v) => patch({ ecoTracking: v })}
            />
          </SettingsIsland>
        </SettingsSection>

        {/* CUSTOM OPTIONS */}
        <SettingsSection
          title="Eigene Versandoptionen"
          description="Abholungen, Filial-Rückgabe oder Sonderwege — alles, was nicht zu Carriern passt."
        >
          <SettingsIsland padding={16}>
            <CustomShippingOptions
              options={state.customOptions || []}
              onChange={(c) => patch({ customOptions: c })}
            />
          </SettingsIsland>
        </SettingsSection>
      </div>
    </SettingsPageShell>
  );
}
