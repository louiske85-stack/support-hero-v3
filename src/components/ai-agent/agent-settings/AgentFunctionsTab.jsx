import React, { useMemo, useState } from 'react';
import { ShoppingBag, Truck, Cpu, ChevronDown } from 'lucide-react';
import { BRAND_LOGOS } from './BrandLogos';

/* ─────────────────────────────────────────────────────────────
   Fähigkeiten — Liste aller Kompetenzen des AI-Agents.
   Layout: eingeklappte Zeilenliste, pro Gruppe ein SettingsIsland.
   Jede Zeile zeigt Name + Risiko + 3-Stufen-Regler; Details auf Klick.
   ───────────────────────────────────────────────────────────── */

// impact: 0 = reines Lesen, 1 = niedrig, 2 = mittel, 3 = hoch
const TOOLS = [
  // ─── Shop-System ────────────────────────────────────────────
  { id: 'customer_profile',    source: 'Shopify',  impact: 0, defaultMode: 'on',
    name: 'Kundenprofil abrufen',
    scope: 'Stammdaten · Historie · Kontaktkanäle',
    desc: 'Der Agent zieht den kompletten Kundensteckbrief, damit er Anliegen im Kontext bisheriger Käufe beantwortet.',
    usage: 'Sobald der Agent weiß, um welchen Kunden es geht.' },

  { id: 'order_note',          source: 'Shopify',  impact: 1, defaultMode: 'on',
    name: 'Bestellnotiz hinzufügen',
    scope: 'Team-interne Notiz — für Kunden unsichtbar',
    desc: 'Hängt eine kurze Gedächtnisstütze an einen Auftrag. Nur dein Team sieht sie, der Kunde bekommt davon nichts mit.',
    usage: 'Wenn Kontext für die Weiterbearbeitung festgehalten werden soll.' },

  { id: 'order_tags',          source: 'Shopify',  impact: 1, defaultMode: 'on',
    name: 'Bestellung taggen',
    scope: 'Tags im Shop-Backend',
    desc: 'Versieht Aufträge mit Schlagworten wie „Beschwerde", „Priorität hoch" oder „Retoure offen", damit dein Team filtern und priorisieren kann.',
    usage: 'Zur internen Kategorisierung nach erkanntem Muster.' },

  { id: 'issue_voucher',       source: 'Shopify',  impact: 1, defaultMode: 'ask',
    name: 'Rabattcode erstellen',
    scope: 'Einmalig einlösbarer Rabattcode',
    desc: 'Erstellt einen personalisierten Code als Wiedergutmachung. Höhe richtet sich nach deiner Goodwill-Richtlinie und dem Kundenwert.',
    usage: 'Zur Kundenrückgewinnung nach Beschwerden oder Verzögerungen.' },

  { id: 'edit_billing_address', source: 'Shopify', impact: 2, defaultMode: 'ask',
    name: 'Kundenadresse bearbeiten',
    scope: 'Am Kundenkonto hinterlegte Hauptadresse',
    desc: 'Ändert die Hauptadresse im Kundenprofil. Wirkt auf zukünftige Bestellungen — nicht rückwirkend auf bereits versandte.',
    usage: 'Wenn der Kunde dauerhaft umzieht.' },

  { id: 'redirect_shipping',   source: 'Shopify',  impact: 2, defaultMode: 'ask',
    name: 'Lieferadresse der Bestellung ändern',
    scope: 'Lieferadresse einer offenen Bestellung',
    desc: 'Verschiebt das Ziel eines noch nicht versendeten Auftrags. Nach Übergabe an den Carrier nicht mehr möglich.',
    usage: 'Vor Versand, wenn der Kunde spontan eine andere Adresse braucht.' },

  { id: 'newsletter_status',   source: 'Shopify',  impact: 2, defaultMode: 'ask',
    name: 'Marketing-Einwilligung ändern',
    scope: 'Newsletter- und Marketing-Status',
    desc: 'Trägt den Kunden in den Newsletter ein oder meldet ihn ab. DSGVO-konform protokolliert.',
    usage: 'Bei ausdrücklicher An- oder Abmeldung durch den Kunden.' },

  { id: 'cancel_order',        source: 'Shopify',  impact: 3, defaultMode: 'ask',
    name: 'Bestellung stornieren',
    scope: 'Vollständige Stornierung inkl. Bestandsfreigabe',
    desc: 'Storniert die Bestellung und gibt reservierten Lagerbestand wieder frei. Bereits versandte Pakete können nicht mehr zurückgerufen werden.',
    usage: 'Bei explizitem Stornowunsch vor Versand.' },

  { id: 'issue_refund',        source: 'Shopify',  impact: 3, defaultMode: 'ask',
    name: 'Bestellung erstatten',
    scope: 'Voll- oder Teilerstattung',
    desc: 'Stößt die Rückzahlung auf das ursprüngliche Zahlungsmittel an. Sobald der Zahlungsdienstleister gebucht hat, nicht mehr zurückholbar.',
    usage: 'Bei berechtigten Beschwerden oder stornierten Lieferungen.' },

  { id: 'start_return',        source: 'Shopify',  impact: 3, defaultMode: 'ask',
    name: 'Retoure erstellen',
    scope: 'Retourenauftrag inkl. Versandlabel',
    desc: 'Öffnet einen Rücksendevorgang, generiert das Retourenlabel und schickt beides automatisch per E-Mail an den Kunden.',
    usage: 'Wenn der Kunde Ware zurücksenden möchte.' },

  { id: 'express_reshipment',  source: 'Shopify',  impact: 3, defaultMode: 'ask',
    name: 'Ersatzbestellung erstellen',
    scope: 'Rückzahlung + neue Bestellung in einem Zug',
    desc: 'Kombiniert die Erstattung der ursprünglichen Lieferung mit einer priorisierten Ersatzbestellung. Alles in einem Arbeitsschritt.',
    usage: 'Bei beschädigten Paketen, fehlenden Artikeln oder dringenden Ersatzwünschen.' },

  // ─── Versand & Tracking ─────────────────────────────────────
  { id: 'track_dhl',    source: 'DHL',     impact: 0, defaultMode: 'on',
    name: 'Paket-Tracking · DHL',
    scope: 'Aktueller Sendungsstatus',
    desc: 'Liefert Zustelldatum, letzte Station und etwaige Hinweise auf Zustellhindernisse für deutsche DHL-Pakete.',
    usage: 'Bei „Wo ist mein Paket?", wenn DHL der Versender ist.' },

  { id: 'track_hermes', source: 'Hermes',  impact: 0, defaultMode: 'on',
    name: 'Paket-Tracking · Hermes',
    scope: 'Aktueller Sendungsstatus',
    desc: 'Zeigt den Zustellfortschritt inklusive PaketShop-Abholhinweisen und fehlgeschlagenen Zustellversuchen.',
    usage: 'Bei Lieferanfragen mit Hermes als Versender.' },

  { id: 'track_dpd',    source: 'DPD',     impact: 0, defaultMode: 'on',
    name: 'Paket-Tracking · DPD',
    scope: 'Aktueller Sendungsstatus',
    desc: 'Zieht den Sendungsverlauf mit exakten Zeitstempeln und der prognostizierten Zustell-Stunde.',
    usage: 'Bei Lieferanfragen mit DPD als Versender.' },

  { id: 'track_global', source: '17Track', impact: 0, defaultMode: 'on',
    name: 'Globaler Paket-Tracker',
    scope: '2500+ Carrier weltweit',
    desc: 'Erkennt den Versanddienstleister automatisch anhand der Tracking-Nummer — auch für internationale Sendungen, chinesische Großhändler und seltene Carrier.',
    usage: 'Bei unklarem Carrier oder Sendungen außerhalb DHL/Hermes/DPD.' },

  // ─── Interne Verarbeitung ───────────────────────────────────
  { id: 'visual_check', source: 'Bildanalyse', impact: 2, defaultMode: 'ask',
    name: 'Bildanalyse',
    scope: 'KI-Analyse von Kundenfotos',
    desc: 'Untersucht Kundenbilder (Transportschaden, falscher Artikel, Lieferbeleg) und schlägt dem Agent den passenden nächsten Schritt vor.',
    usage: 'Bei Reklamationen mit Bildanhang oder wenn eine Sichtprüfung nötig ist.' },

  { id: 'priority_classification', source: 'Priorisierung', impact: 1, defaultMode: 'ask',
    name: 'Prioritäts-Einstufung',
    scope: 'Dringlichkeit pro Anfrage',
    desc: 'Stuft jede eingehende Anfrage automatisch ein — von „Notfall" (z. B. Gesundheitsbeschwerde, Rechtsdrohung) über „Hoch" und „Normal" bis „Niedrig". Die Einstufung fließt direkt in deine SLA-Zeiten und die Sortierung im Posteingang ein.',
    usage: 'Bei jedem neu eingehenden Ticket, bevor es im Posteingang landet.' },

  { id: 'category_routing', source: 'Kategorisierung', impact: 1, defaultMode: 'ask',
    name: 'Kategorie-Erkennung',
    scope: 'Thema & automatisches Routing',
    desc: 'Erkennt das Anliegen des Kunden (Versand, Retoure, Produktfrage, Zahlung, Reklamation) und setzt passende Tags. Ermöglicht gezieltes Weiterleiten an Fach-Teams und saubere Reporting-Kategorien.',
    usage: 'Bei jedem neuen Ticket — auch bei mehrsprachigen Anfragen.' },

  { id: 'duplicate_detection', source: 'Duplikat-Prüfung', impact: 2, defaultMode: 'ask',
    name: 'Duplikat-Erkennung',
    scope: 'Zusammenführung doppelter Tickets',
    desc: 'Bemerkt, wenn derselbe Kunde parallel mehrere Tickets zum selben Anliegen eröffnet (z. B. per E-Mail und zusätzlich im Live-Chat) und führt die Vorgänge zusammen, damit dein Team nicht doppelt antwortet.',
    usage: 'Wenn ein neuer Kontakt auf einen bereits offenen Vorgang desselben Kunden trifft.' },
];

const GROUPS = [
  { key: 'shop',      icon: ShoppingBag, title: 'Shop-System',
    subtitle: 'Fähigkeiten, die direkt an deinem Shopify-Shop ausgeführt werden.',
    sources: ['Shopify'] },
  { key: 'logistics', icon: Truck, title: 'Versand & Tracking',
    subtitle: 'Liefer-Status bei den angebundenen Carriern.',
    sources: ['DHL', 'Hermes', 'DPD', '17Track'] },
  { key: 'internal',  icon: Cpu, title: 'Interne Verarbeitung',
    subtitle: 'Fähigkeiten, die innerhalb von Support Hero laufen — ohne externe API.',
    sources: ['Bildanalyse', 'Priorisierung', 'Kategorisierung', 'Duplikat-Prüfung'] },
];

const IMPACT_META = {
  0: { label: 'Lesezugriff',       color: '#10B981', dots: 0 },
  1: { label: 'Niedriges Risiko',  color: '#3B82F6', dots: 1 },
  2: { label: 'Mittleres Risiko',  color: '#F59E0B', dots: 2 },
  3: { label: 'Hohes Risiko',      color: '#EF4444', dots: 3 },
};

const MODE_ORDER = ['off', 'ask', 'on'];
const MODE_LABEL = { off: 'Aus', ask: 'Vorschlagen', on: 'Eigenständig' };
const MODE_ACCENT = { off: 'transparent', ask: '#10B981', on: '#10B981' };
const MODE_HINT = {
  off: 'wird derzeit nicht eingesetzt.',
  ask: 'bereitet einen Vorschlag vor, den du manuell bestätigst.',
  on:  'wird eigenständig eingesetzt, sobald die Bedingungen passen.',
};

/* ── Sensitivity indicator: 3-dot bar + Label ── */
function Sensitivity({ impact, compact }) {
  const meta = IMPACT_META[impact];
  return (
    <span style={{
      display: 'inline-flex', alignItems: 'center', gap: 7,
      fontSize: compact ? 11 : 11.5, color: '#64748B',
      whiteSpace: 'nowrap',
    }}>
      <span style={{ display: 'inline-flex', gap: 3 }}>
        {[1, 2, 3].map((n) => (
          <span key={n} style={{
            width: 5, height: 5, borderRadius: '50%',
            background: n <= meta.dots ? meta.color : '#E2E8F0',
          }} />
        ))}
      </span>
      {meta.label}
    </span>
  );
}

/* ── Segmentcontrol Aus / Nachfragen / Eigenständig ── */
function ModeSelect({ value, onChange }) {
  return (
    <div
      role="radiogroup"
      onClick={(e) => e.stopPropagation()}
      style={{
        display: 'inline-flex',
        padding: 2,
        background: '#F1F5F9',
        borderRadius: 7,
      }}
    >
      {MODE_ORDER.map((m) => {
        const active = value === m;
        return (
          <button
            key={m}
            role="radio"
            aria-checked={active}
            onClick={() => onChange(m)}
            style={{
              padding: '4px 11px',
              fontSize: 11, fontWeight: active ? 600 : 500,
              fontFamily: 'inherit',
              color: active ? '#0F172A' : '#64748B',
              background: active ? '#FFFFFF' : 'transparent',
              border: 'none',
              borderRadius: 5,
              cursor: 'pointer',
              boxShadow: active ? '0 1px 2px rgba(15,23,42,0.08)' : 'none',
              transition: 'background 120ms, color 120ms',
              whiteSpace: 'nowrap',
            }}
          >
            {MODE_LABEL[m]}
          </button>
        );
      })}
    </div>
  );
}

/* ── Einzelzeile — zusammenklappbar ── */
function ToolRow({ tool, mode, onMode, expanded, onToggleExpand, isLast }) {
  const Logo = BRAND_LOGOS[tool.source];
  const accent = MODE_ACCENT[mode];

  return (
    <div
      style={{
        borderBottom: isLast ? 'none' : '1px solid rgba(241,245,249,0.8)',
        position: 'relative',
      }}
    >
      {/* Akzent-Stripe links (Modus-Signal) */}
      <span
        aria-hidden
        style={{
          position: 'absolute', left: 0, top: 0, bottom: 0,
          width: 2,
          background: accent,
          transition: 'background 150ms',
        }}
      />

      <button
        type="button"
        onClick={onToggleExpand}
        style={{
          width: '100%',
          background: 'transparent',
          border: 'none',
          textAlign: 'left',
          padding: '12px 14px 12px 16px',
          cursor: 'pointer',
          display: 'flex',
          alignItems: 'center',
          gap: 14,
          fontFamily: 'inherit',
          transition: 'background 100ms',
        }}
        onMouseEnter={(e) => (e.currentTarget.style.background = 'rgba(248,250,252,0.6)')}
        onMouseLeave={(e) => (e.currentTarget.style.background = 'transparent')}
      >
        {/* Logo */}
        {Logo
          ? <div style={{ flexShrink: 0 }}><Logo size={28} /></div>
          : <div style={{
              width: 28, height: 28, borderRadius: 6,
              background: '#F8FAFC', border: '1px solid #F1F5F9',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontSize: 10, fontWeight: 600, color: '#94A3B8', flexShrink: 0,
            }}>
              {tool.source.slice(0, 2).toUpperCase()}
            </div>}

        {/* Name + Scope */}
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{
            fontSize: 13, fontWeight: 600, color: '#0F172A',
            letterSpacing: '-0.005em', lineHeight: 1.3,
            whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis',
          }}>
            {tool.name}
          </div>
          {tool.scope && (
            <div style={{
              fontSize: 11.5, color: '#94A3B8', marginTop: 1,
              whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis',
            }}>
              {tool.scope}
            </div>
          )}
        </div>

        {/* Risiko */}
        <div style={{ flexShrink: 0, minWidth: 118 }}>
          <Sensitivity impact={tool.impact} compact />
        </div>

        {/* Modus */}
        <div style={{ flexShrink: 0 }}>
          <ModeSelect value={mode} onChange={onMode} />
        </div>

        {/* Chevron */}
        <ChevronDown
          size={14}
          color="#94A3B8"
          strokeWidth={1.8}
          style={{
            flexShrink: 0,
            transition: 'transform 180ms',
            transform: expanded ? 'rotate(180deg)' : 'rotate(0deg)',
          }}
        />
      </button>

      {/* Ausgeklappter Detail-Bereich — Fließtext statt Label-Raster */}
      {expanded && (
        <div style={{
          padding: '18px 20px 20px',
          borderTop: '1px solid #F1F5F9',
        }}>
          <p style={{
            fontSize: 13, color: '#1E293B', lineHeight: 1.7,
            margin: '0 0 10px', letterSpacing: '-0.005em', maxWidth: 760,
          }}>
            {tool.desc}
          </p>

          {tool.usage && (
            <p style={{
              margin: 0, fontSize: 12.5, color: '#64748B', lineHeight: 1.65,
              maxWidth: 760, letterSpacing: '-0.003em',
            }}>
              <span style={{ color: '#94A3B8' }}>Einsatz · </span>
              {tool.usage}
            </p>
          )}
        </div>
      )}
    </div>
  );
}

/* ── Gruppe ── */
function GroupIsland({ group, tools, getMode, onMode, expandedId, onExpand }) {
  const activeCount = tools.filter((t) => getMode(t) !== 'off').length;
  const Icon = group.icon;

  return (
    <section style={{ marginBottom: 26 }}>
      {/* Kopf außerhalb des Islands */}
      <div style={{
        display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between',
        gap: 12, marginBottom: 10, paddingLeft: 2,
      }}>
        <div style={{ display: 'flex', alignItems: 'flex-start', gap: 10, minWidth: 0 }}>
          <div style={{
            width: 28, height: 28, borderRadius: 7,
            background: '#F8FAFC', border: '1px solid #F1F5F9',
            display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
            flexShrink: 0, marginTop: 2,
          }}>
            <Icon size={13} color="#64748B" strokeWidth={1.8} />
          </div>
          <div style={{ minWidth: 0 }}>
            <div style={{
              fontSize: 13.5, fontWeight: 600, color: '#1E293B',
              letterSpacing: '-0.005em', lineHeight: 1.25,
            }}>
              {group.title}
            </div>
            <div style={{ fontSize: 12, color: '#64748B', marginTop: 1, lineHeight: 1.5 }}>
              {group.subtitle}
            </div>
          </div>
        </div>
        <div style={{
          fontSize: 11, color: '#64748B',
          whiteSpace: 'nowrap', flexShrink: 0,
          fontVariantNumeric: 'tabular-nums',
        }}>
          <span style={{ fontWeight: 600, color: '#0F172A' }}>{activeCount}</span>
          <span style={{ color: '#CBD5E1', margin: '0 4px' }}>/</span>
          {tools.length} aktiv
        </div>
      </div>

      {/* Island mit Zeilenliste */}
      <div style={{
        background: '#FFFFFF',
        border: '1px solid rgba(226,232,240,0.8)',
        borderRadius: 10,
        boxShadow: '0 1px 2px rgba(15,23,42,0.02)',
        overflow: 'hidden',
      }}>
        {tools.map((tool, idx) => (
          <ToolRow
            key={tool.id}
            tool={tool}
            mode={getMode(tool)}
            onMode={(m) => onMode(tool, m)}
            expanded={expandedId === tool.id}
            onToggleExpand={() => onExpand(expandedId === tool.id ? null : tool.id)}
            isLast={idx === tools.length - 1}
          />
        ))}
      </div>
    </section>
  );
}

/* ── Haupt-Tab ── */
export default function AgentFunctionsTab({ config, onChange }) {
  const c = config || {};
  const toolModes = c.toolModes || {};
  const legacy = c.enabledFunctions || {};
  const [expandedId, setExpandedId] = useState(null);

  const getMode = (tool) => {
    if (toolModes[tool.id]) return toolModes[tool.id];
    if (legacy[tool.id] === false) return 'off';
    return tool.defaultMode || 'ask';
  };

  const setMode = (tool, mode) => {
    const next = { ...toolModes, [tool.id]: mode };
    onChange({ ...c, toolModes: next }, {
      key: `tool:${tool.id}`,
      label: `Fähigkeit „${tool.name}"`,
      valueLabel: MODE_LABEL[mode],
    });
  };

  const grouped = useMemo(() => GROUPS.map((g) => ({
    ...g,
    tools: TOOLS.filter((t) => g.sources.includes(t.source)),
  })), []);

  const activeTotal = TOOLS.filter((t) => getMode(t) !== 'off').length;

  return (
    <div>
      {/* Seiten-Kopf */}
      <div style={{
        display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between',
        gap: 16, marginBottom: 22,
      }}>
        <div>
          <h3 style={{
            fontSize: 16, fontWeight: 600, color: '#0F172A',
            margin: '0 0 4px', letterSpacing: '-0.01em',
          }}>
            Fähigkeiten
          </h3>
          <p style={{ fontSize: 13, color: '#64748B', lineHeight: 1.5, margin: 0, maxWidth: 640 }}>
            Entscheide für jede Fähigkeit, ob der Agent sie ignorieren, vor Nutzung Rückfrage halten oder eigenständig einsetzen soll.
          </p>
        </div>
        <div style={{
          fontSize: 12, color: '#64748B',
          whiteSpace: 'nowrap', flexShrink: 0, fontVariantNumeric: 'tabular-nums',
          paddingTop: 3,
        }}>
          <span style={{ fontWeight: 600, color: '#0F172A' }}>{activeTotal}</span>
          <span style={{ color: '#CBD5E1', margin: '0 4px' }}>von</span>
          {TOOLS.length} aktiv
        </div>
      </div>

      {/* Legende */}
      <div style={{
        display: 'flex', flexWrap: 'wrap', gap: 18, alignItems: 'center',
        fontSize: 11, color: '#64748B',
        padding: '8px 2px 18px',
        borderBottom: '1px solid rgba(241,245,249,0.8)',
        marginBottom: 22,
      }}>
        <span style={{
          fontSize: 10.5, fontWeight: 600, color: '#94A3B8',
          textTransform: 'uppercase', letterSpacing: '0.05em',
        }}>
          Risiko
        </span>
        {[0, 1, 2, 3].map((i) => {
          const m = IMPACT_META[i];
          return (
            <span key={i} style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
              <span style={{ display: 'inline-flex', gap: 3 }}>
                {[1, 2, 3].map((n) => (
                  <span key={n} style={{
                    width: 5, height: 5, borderRadius: '50%',
                    background: n <= m.dots ? m.color : '#E2E8F0',
                  }} />
                ))}
              </span>
              {m.label}
            </span>
          );
        })}
      </div>

      {grouped.map((g) => {
        if (!g.tools.length) return null;
        return (
          <GroupIsland
            key={g.key}
            group={g}
            tools={g.tools}
            getMode={getMode}
            onMode={setMode}
            expandedId={expandedId}
            onExpand={setExpandedId}
          />
        );
      })}
    </div>
  );
}
