import React, { useMemo, useState } from 'react';
import { Search, Plus } from 'lucide-react';
import FunctionCard from './FunctionCard';

// ── Funktions-Katalog ─────────────────────────────────────────────────────────
// risk: 'read' | 'low' | 'medium' | 'high'
const FUNCTIONS = [
  // ─── Informationsbeschaffung ─────────────
  { id: 'customer_data', group: 'info', source: 'Shopify', risk: 'read',
    name: 'Kundendaten abrufen',
    description: 'Ruft alle Kunden-, Bestell- und Kontaktinformationen in einem Schritt ab.',
    trigger: 'Jede Anfrage in der Kundendetails oder eine konkrete Bestellung relevant sind.' },
  { id: 'dhl_tracking', group: 'info', source: 'DHL', risk: 'read',
    name: 'DHL Sendungsverfolgung',
    description: 'Aktueller Tracking-Status einer DHL-Sendung.',
    trigger: 'Fragen zum Lieferstatus, Carrier = DHL.' },
  { id: 'hermes_tracking', group: 'info', source: 'Hermes', risk: 'read',
    name: 'Hermes Sendungsverfolgung',
    description: 'Aktueller Tracking-Status einer Hermes-Sendung.',
    trigger: 'Fragen zum Lieferstatus, Carrier = Hermes.' },
  { id: 'dpd_tracking', group: 'info', source: 'DPD', risk: 'read',
    name: 'DPD Sendungsverfolgung',
    description: 'Aktueller Tracking-Status einer DPD-Sendung.',
    trigger: 'Fragen zum Lieferstatus, Carrier = DPD.' },
  { id: 'universal_tracking', group: 'info', source: '17Track', risk: 'read',
    name: 'Universelle Sendungsverfolgung',
    description: 'Trackt weltweit über 2.500 Carrier mit automatischer Erkennung — inkl. Yunexpress, China Post, SF Express, EMS, 4PX, Aliexpress Standard, La Poste, UPS, FedEx und USPS.',
    trigger: 'Lieferanfragen mit unklarem Carrier oder internationalem Versand.' },

  // ─── Aktionen — niedriges Risiko ─────────────
  { id: 'add_note', group: 'action', source: 'Shopify', risk: 'low',
    name: 'Bestellnotiz hinzufügen',
    description: 'Interne Notiz zu einer Bestellung (nur Team-sichtbar).',
    trigger: 'Wenn der Agent internen Kontext festhalten soll.' },
  { id: 'tag_order', group: 'action', source: 'Shopify', risk: 'low',
    name: 'Bestellung taggen',
    description: 'Fügt Tags hinzu (z. B. "beschwerde", "vip", "retoure-offen").',
    trigger: 'Zur internen Kategorisierung durch den Agent.' },
  { id: 'generate_discount', group: 'action', source: 'Shopify', risk: 'low', exclusive: true,
    name: 'Rabattcode ausstellen',
    description: 'Erstellt einen personalisierten, einmalig einlösbaren Rabattcode — Höhe richtet sich nach SOP und Kundenwert (CLTV).',
    trigger: 'Bei Beschwerden zur Kundenrückgewinnung oder als Goodwill.' },

  // ─── Aktionen — mittleres Risiko ─────────────
  { id: 'edit_address', group: 'action', source: 'Shopify', risk: 'medium',
    name: 'Kundenadresse bearbeiten',
    description: 'Aktualisiert die gespeicherte Adresse eines Kunden.',
    trigger: 'Wenn Kunde Adressänderung wünscht (außerhalb einer Bestellung).' },
  { id: 'change_shipping', group: 'action', source: 'Shopify', risk: 'medium',
    name: 'Lieferadresse ändern',
    description: 'Ändert die Lieferadresse einer noch nicht versendeten Bestellung.',
    trigger: 'Vor Versand — Kunde will andere Adresse.' },
  { id: 'marketing_consent', group: 'action', source: 'Shopify', risk: 'medium',
    name: 'Marketing-Einwilligung ändern',
    description: 'Newsletter-/Marketing-Einwilligung eines Kunden aktualisieren.',
    trigger: 'Kunde fordert Opt-in oder Opt-out.' },
// ─── Aktionen — hohes Risiko ─────────────
  { id: 'cancel_order', group: 'action', source: 'Shopify', risk: 'high', requiresConfirmation: true,
    name: 'Bestellung stornieren',
    description: 'Storniert eine Bestellung vollständig. Nicht rückgängig machbar.',
    trigger: 'Expliziter Stornierungswunsch vor Versand.' },
  { id: 'refund_order', group: 'action', source: 'Shopify', risk: 'high', requiresConfirmation: true,
    name: 'Bestellung erstatten',
    description: 'Rückerstattung (ganz oder teilweise) für eine Bestellung.',
    trigger: 'Bei Beschwerden, fehlenden Artikeln oder stornierten Aufträgen.' },
  { id: 'create_return', group: 'action', source: 'Shopify', risk: 'high', requiresConfirmation: true,
    name: 'Retoure erstellen',
    description: 'Rücksendeauftrag inkl. Retourenlabel — wird direkt per E-Mail an den Kunden geschickt.',
    trigger: 'Kunde möchte Artikel zurückschicken.' },
  { id: 'replacement_order', group: 'action', source: 'Shopify', risk: 'high', requiresConfirmation: true, exclusive: true,
    name: 'Ersatzbestellung erstellen',
    description: 'Kombinierte Aktion: Erstattung der Originalbestellung + neue identische Bestellung mit kostenlosem Express-Versand — in einem Schritt.',
    trigger: 'Bei beschädigten Lieferungen, fehlenden Artikeln oder dringenden Ersatzwünschen.' },
  { id: 'photo_analysis', group: 'action', source: 'Bildanalyse', risk: 'high', requiresConfirmation: true,
    name: 'Fotos erkennen und ausführen',
    description: 'Analysiert vom Kunden hochgeladene Bilder (Schäden, falsche Artikel, Lieferbelege) und leitet daraus die passende Aktion ab — z. B. Erstattung, Ersatzlieferung oder Retoure.',
    trigger: 'Bei Reklamationen mit Bildanhang, Schadensfotos oder wenn visuelle Prüfung nötig ist.' },
];

const GROUPS = {
  info:   { title: 'Informationsbeschaffung', desc: 'Daten abrufen und recherchieren — verändert nichts.' },
  action: { title: 'Aktionen',                desc: 'Bearbeiten, erstatten, stornieren — verändert Daten.' },
};

export default function AgentFunctionsTab({ config, onChange }) {
  const c = config || {};
  const enabledFunctions = c.enabledFunctions || {};
  const [search, setSearch] = useState('');
  const [riskFilter, setRiskFilter] = useState('all'); // all | read | low | medium | high

  const toggleFn = (id) => {
    const willEnable = !isFnEnabled(id);
    const next = { ...enabledFunctions, [id]: willEnable };
    const fn = FUNCTIONS.find(f => f.id === id);
    onChange({ ...c, enabledFunctions: next }, {
      key: `fn:${id}`,
      label: `Funktion „${fn?.name || id}"`,
      valueLabel: willEnable ? 'Aktiviert' : 'Deaktiviert',
    });
  };
  const isFnEnabled = (id) => enabledFunctions[id] !== false;

  const filtered = useMemo(() => FUNCTIONS.filter(fn => {
    const q = search.toLowerCase();
    const matchSearch = !q || fn.name.toLowerCase().includes(q) || fn.description.toLowerCase().includes(q) || (fn.source || '').toLowerCase().includes(q);
    const matchRisk = riskFilter === 'all' || fn.risk === riskFilter;
    return matchSearch && matchRisk;
  }), [search, riskFilter]);

  const byGroup = useMemo(() => ({
    info: filtered.filter(f => f.group === 'info'),
    action: filtered.filter(f => f.group === 'action'),
  }), [filtered]);

  const riskCount = (r) => FUNCTIONS.filter(f => r === 'all' || f.risk === r).length;
  const enabledCount = FUNCTIONS.filter(f => isFnEnabled(f.id)).length;

  return (
    <div>
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 16, marginBottom: 20 }}>
        <div>
          <h3 style={{ fontSize: 15, fontWeight: 600, color: '#0F172A', margin: '0 0 4px' }}>Funktionsaufrufe</h3>
          <p style={{ fontSize: 13, color: '#64748B', lineHeight: 1.5, margin: 0 }}>
            API-Funktionen, die der AI-Agent bei passenden Anfragen automatisch aufrufen darf.
          </p>
        </div>
        <div style={{ fontSize: 12, color: '#64748B', background: '#F8FAFC', border: '1px solid #F1F5F9', padding: '6px 10px', borderRadius: 8, whiteSpace: 'nowrap' }}>
          <span style={{ fontWeight: 600, color: '#0F172A' }}>{enabledCount}</span> / {FUNCTIONS.length} aktiv
        </div>
      </div>

      {/* Filter Bar */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 20 }}>
        <div style={{ position: 'relative', flex: 1, maxWidth: 320 }}>
          <Search size={14} color="#94A3B8" style={{ position: 'absolute', left: 11, top: '50%', transform: 'translateY(-50%)' }} />
          <input
            value={search} onChange={e => setSearch(e.target.value)}
            placeholder="Funktion suchen…"
            style={{
              width: '100%', padding: '8px 10px 8px 32px', fontSize: 13, color: '#0F172A',
              background: '#FFF', border: '1px solid #E2E8F0', borderRadius: 8,
              outline: 'none', boxSizing: 'border-box',
            }}
          />
        </div>
        <div style={{ display: 'flex', gap: 4, padding: 3, background: '#F1F5F9', borderRadius: 8 }}>
          {[
            { k: 'all', label: 'Alle' },
            { k: 'read', label: 'Lesend' },
            { k: 'low', label: 'Niedrig' },
            { k: 'medium', label: 'Mittel' },
            { k: 'high', label: 'Hoch' },
          ].map(({ k, label }) => (
            <button key={k} onClick={() => setRiskFilter(k)}
              style={{
                padding: '5px 10px', borderRadius: 5, border: 'none', cursor: 'pointer',
                fontSize: 12, fontWeight: 500,
                background: riskFilter === k ? '#FFF' : 'transparent',
                color: riskFilter === k ? '#0F172A' : '#64748B',
                boxShadow: riskFilter === k ? '0 1px 2px rgba(15,23,42,0.06)' : 'none',
              }}>
              {label} <span style={{ color: '#94A3B8', marginLeft: 2 }}>· {riskCount(k)}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Groups */}
      {['info', 'action'].map(groupKey => {
        const items = byGroup[groupKey];
        if (!items.length) return null;
        const meta = GROUPS[groupKey];
        return (
          <div key={groupKey} style={{ marginBottom: 28 }}>
            <div style={{ marginBottom: 12 }}>
              <span style={{ fontSize: 13, fontWeight: 600, color: '#0F172A' }}>{meta.title}</span>
              <span style={{ fontSize: 12, color: '#94A3B8', marginLeft: 8 }}>{meta.desc}</span>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: 12 }}>
              {items.map(fn => (
                <FunctionCard
                  key={fn.id} {...fn}
                  enabled={isFnEnabled(fn.id)}
                  onToggle={() => toggleFn(fn.id)}
                />
              ))}
            </div>
          </div>
        );
      })}

      {filtered.length === 0 && (
        <div style={{ padding: 40, textAlign: 'center', color: '#94A3B8', fontSize: 13 }}>
          Keine Funktion gefunden.
        </div>
      )}
    </div>
  );
}
