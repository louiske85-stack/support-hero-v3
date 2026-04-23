import React from 'react';
import {
  Truck, ShoppingBag, RotateCcw, AlertTriangle, CreditCard, MessageCircle,
  CheckCircle2, Clock, UserX, X, Plus, Shield, RefreshCw, Tag as TagIcon,
} from 'lucide-react';
import {
  SettingsSection, SettingsIsland, ToggleRow, Divider, T,
} from '@/components/returns-settings/SettingsPageShell';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';

/* ─────────────────────────────────────────────────────────────
   Ticket-Abschluss — wann der KI-Agent ein Ticket auto-schließt.
   Design-Sprache: identisch zu ReturnsSettingsRestrictions.
   ───────────────────────────────────────────────────────────── */

const CATEGORIES = [
  { id: 'tracking',  icon: Truck,          label: 'Versand & Tracking',
    hint: 'Paket-Status, Lieferzeit, Zustellprobleme.' },
  { id: 'product',   icon: ShoppingBag,    label: 'Produktfrage',
    hint: 'Eigenschaften, Verfügbarkeit, Passform, Beratung.' },
  { id: 'return',    icon: RotateCcw,      label: 'Retoure',
    hint: 'Rücksendewunsch, Umtausch, Retouren-Status.' },
  { id: 'complaint', icon: AlertTriangle,  label: 'Reklamation',
    hint: 'Transportschaden, falscher Artikel, Mangel.' },
  { id: 'billing',   icon: CreditCard,     label: 'Zahlung & Rechnung',
    hint: 'Rechnungskopie, Abbuchungen, Zahlungsmethoden.' },
  { id: 'general',   icon: MessageCircle,  label: 'Allgemein',
    hint: 'Sonstige Anfragen ohne klares Thema.' },
];

const RULE_OPTIONS = [
  { key: 'immediate', label: 'Sofort schließen',          hint: 'Direkt nach der Antwort.' },
  { key: 'after_24h', label: 'Nach 24 h Stille',           hint: 'Wenn Kunde 24 h nicht antwortet.' },
  { key: 'after_48h', label: 'Nach 48 h Stille',           hint: 'Wenn Kunde 48 h nicht antwortet.' },
  { key: 'after_72h', label: 'Nach 72 h Stille',           hint: 'Wenn Kunde 72 h nicht antwortet.' },
  { key: 'after_7d',  label: 'Nach 7 Tagen Stille',        hint: 'Wenn Kunde 7 Tage nicht antwortet.' },
  { key: 'never',     label: 'Nie — nur durch Mitarbeiter',hint: 'Der Agent antwortet, aber schließt nie selbst.' },
];

const DEFAULTS = {
  categoryRules: {
    tracking:  'immediate',
    product:   'after_72h',
    return:    'never',
    complaint: 'never',
    billing:   'after_72h',
    general:   'never',
  },
  softClose: {
    enabled: true,
    reminderDays: 3,
    finalDays: 5,
  },
  reopenOnReply: true,
  protection: {
    vipTag: true,
    humanTouched: true,
    negativeSentiment: true,
    protectedTags: ['VIP'],
  },
};

function ruleDotColor(value) {
  if (value === 'never') return '#10B981';      // grün = sicher
  if (value === 'immediate') return '#F59E0B';  // amber = aggressiv
  return '#6366F1';                              // violett = Standard-Verzögerung
}

/* ── Dropdown für die Kategorie-Regel (shadcn Select) ── */
function RulePicker({ value, onChange }) {
  return (
    <div style={{ flexShrink: 0, width: 230 }}>
      <Select value={value} onValueChange={onChange}>
        <SelectTrigger className="h-9 text-[13px]">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          {RULE_OPTIONS.map((o) => (
            <SelectItem key={o.key} value={o.key} className="text-[13px]">
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>
                <span style={{
                  width: 6, height: 6, borderRadius: '50%',
                  background: ruleDotColor(o.key), flexShrink: 0,
                }} />
                {o.label}
              </span>
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
}

/* ── Zeile in der Kategorie-Tabelle ── */
function CategoryRow({ category, value, onChange, isLast }) {
  const Icon = category.icon;
  return (
    <div style={{
      display: 'flex', alignItems: 'center', gap: 14,
      padding: '12px 0',
      borderBottom: isLast ? 'none' : `1px solid ${T.lineFaint}`,
    }}>
      <div style={{
        width: 30, height: 30, borderRadius: 7,
        background: T.soft, border: `1px solid ${T.lineFaint}`,
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        flexShrink: 0,
      }}>
        <Icon size={14} color={T.textMuted} strokeWidth={1.8} />
      </div>
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{
          fontSize: 13, fontWeight: 500, color: T.text,
          letterSpacing: '-0.005em', lineHeight: 1.3,
        }}>
          {category.label}
        </div>
        <div style={{ fontSize: 11.5, color: T.textMuted, marginTop: 1 }}>
          {category.hint}
        </div>
      </div>
      <RulePicker value={value} onChange={onChange} />
    </div>
  );
}

/* ── Zahlen-Stepper (Tage) ── */
function DayStepper({ value, onChange, min = 1, max = 30, suffix = 'Tage' }) {
  const dec = () => onChange(Math.max(min, value - 1));
  const inc = () => onChange(Math.min(max, value + 1));
  return (
    <div style={{
      display: 'inline-flex', alignItems: 'center',
      border: `1px solid ${T.line}`, borderRadius: 7,
      background: T.surface,
      height: 30,
    }}>
      <button
        onClick={dec}
        disabled={value <= min}
        style={{
          width: 28, height: 28, background: 'transparent',
          border: 'none', cursor: value <= min ? 'default' : 'pointer',
          color: value <= min ? T.textSoft : T.textMuted,
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          fontSize: 14,
        }}
      >−</button>
      <div style={{
        minWidth: 60, textAlign: 'center',
        fontSize: 12.5, fontWeight: 500, color: T.text,
        fontVariantNumeric: 'tabular-nums',
        borderLeft: `1px solid ${T.lineFaint}`,
        borderRight: `1px solid ${T.lineFaint}`,
        height: 28, display: 'flex', alignItems: 'center', justifyContent: 'center',
      }}>
        {value} {suffix}
      </div>
      <button
        onClick={inc}
        disabled={value >= max}
        style={{
          width: 28, height: 28, background: 'transparent',
          border: 'none', cursor: value >= max ? 'default' : 'pointer',
          color: value >= max ? T.textSoft : T.textMuted,
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          fontSize: 14,
        }}
      >+</button>
    </div>
  );
}

/* ── Tag-Chip-Fluss ── */
function TagChipFlow({ tags, onChange }) {
  const [input, setInput] = React.useState('');
  const commit = () => {
    const v = input.trim();
    if (!v || tags.includes(v)) { setInput(''); return; }
    onChange([...tags, v]);
    setInput('');
  };
  const remove = (t) => onChange(tags.filter((x) => x !== t));

  return (
    <div>
      <div style={{
        display: 'flex', flexWrap: 'wrap', alignItems: 'center',
        gap: 6,
        padding: tags.length === 0 ? '12px 14px' : '8px 10px',
        minHeight: 44,
        background: T.surface,
        border: `1px solid ${T.lineFaint}`,
        borderRadius: 7,
      }}>
        {tags.length === 0 ? (
          <span style={{ fontSize: 12, color: T.textFaint }}>
            Keine geschützten Tags — unten hinzufügen.
          </span>
        ) : (
          tags.map((t) => (
            <span key={t} style={{
              display: 'inline-flex', alignItems: 'center', gap: 5,
              padding: '3px 4px 3px 8px',
              background: T.soft,
              border: `1px solid ${T.line}`,
              borderRadius: 6,
              fontSize: 12, color: T.textBody,
            }}>
              <TagIcon size={10} strokeWidth={2} color={T.textMuted} />
              {t}
              <button
                onClick={() => remove(t)}
                style={{
                  width: 16, height: 16,
                  display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
                  background: 'transparent', border: 'none', padding: 0, marginLeft: 2,
                  color: T.textFaint, cursor: 'pointer',
                }}
                onMouseEnter={(e) => (e.currentTarget.style.color = '#DC2626')}
                onMouseLeave={(e) => (e.currentTarget.style.color = T.textFaint)}
              >
                <X size={11} strokeWidth={2.4} />
              </button>
            </span>
          ))
        )}
      </div>

      <div style={{ marginTop: 8, display: 'flex', gap: 6, alignItems: 'center' }}>
        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); commit(); } }}
          placeholder="Tag-Name eingeben (z. B. Anwalt)"
          style={{
            flex: 1, minWidth: 140, height: 30, padding: '0 10px',
            background: T.surface, border: `1px solid ${T.line}`,
            borderRadius: 6, fontSize: 12.5, color: T.text,
            fontFamily: 'inherit', outline: 'none',
          }}
        />
        <button
          onClick={commit}
          disabled={!input.trim()}
          style={{
            display: 'inline-flex', alignItems: 'center', gap: 4,
            height: 30, padding: '0 12px',
            background: input.trim() ? T.accent : T.soft,
            color: input.trim() ? '#FFFFFF' : T.textFaint,
            border: input.trim() ? 'none' : `1px solid ${T.line}`,
            borderRadius: 6, fontSize: 12, fontWeight: 500,
            cursor: input.trim() ? 'pointer' : 'not-allowed',
            fontFamily: 'inherit',
            boxShadow: input.trim() ? '0 1px 2px rgba(99,102,241,0.25)' : 'none',
          }}
        >
          <Plus size={11} strokeWidth={2.4} />
          Hinzufügen
        </button>
      </div>
    </div>
  );
}

/* ── Haupt-Tab ── */
export default function AgentResolutionTab({ config, onChange }) {
  const c = config || {};
  const res = { ...DEFAULTS, ...(c.ticketResolution || {}) };
  // Deep-merge für nested
  res.categoryRules = { ...DEFAULTS.categoryRules, ...(res.categoryRules || {}) };
  res.softClose = { ...DEFAULTS.softClose, ...(res.softClose || {}) };
  res.protection = { ...DEFAULTS.protection, ...(res.protection || {}) };

  const update = (path, value, label) => {
    const next = { ...res };
    // path: 'categoryRules.tracking' etc.
    const parts = path.split('.');
    let cursor = next;
    for (let i = 0; i < parts.length - 1; i++) {
      cursor[parts[i]] = { ...cursor[parts[i]] };
      cursor = cursor[parts[i]];
    }
    cursor[parts[parts.length - 1]] = value;
    onChange(
      { ...c, ticketResolution: next },
      label ? { key: `res:${path}`, label, valueLabel: String(value) } : undefined
    );
  };

  // Statistik fürs Header-Badge
  const autoClosedCategories = CATEGORIES.filter(
    (cat) => (res.categoryRules[cat.id] || 'never') !== 'never'
  ).length;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 22 }}>
      {/* Seiten-Kopf */}
      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 16 }}>
        <div>
          <h3 style={{
            fontSize: 16, fontWeight: 600, color: T.text,
            margin: '0 0 4px', letterSpacing: '-0.01em',
          }}>
            Ticket-Schließung
          </h3>
          <p style={{ fontSize: 13, color: T.textMuted, lineHeight: 1.5, margin: 0, maxWidth: 640 }}>
            Entscheide, wann der KI-Agent Tickets automatisch als gelöst markiert —
            pro Anliegen unterschiedlich, mit Schutzregeln für sensible Fälle.
          </p>
        </div>
        <div style={{
          fontSize: 12, color: T.textMuted,
          whiteSpace: 'nowrap', flexShrink: 0, fontVariantNumeric: 'tabular-nums',
          paddingTop: 3,
        }}>
          <span style={{ fontWeight: 600, color: T.text }}>{autoClosedCategories}</span>
          <span style={{ color: T.textSoft, margin: '0 4px' }}>von</span>
          {CATEGORIES.length} Kategorien auto
        </div>
      </div>

      {/* Section 1 — Regel pro Kategorie */}
      <SettingsSection
        icon={CheckCircle2}
        title="Regel pro Kategorie"
        description={'Der Agent erkennt das Anliegen und wendet die hier hinterlegte Abschluss-Regel an. Setzt die Fähigkeit „Kategorie-Erkennung" voraus.'}
      >
        <SettingsIsland padding={16}>
          {CATEGORIES.map((cat, idx) => (
            <CategoryRow
              key={cat.id}
              category={cat}
              value={res.categoryRules[cat.id] || 'never'}
              onChange={(v) =>
                update(`categoryRules.${cat.id}`, v, `Kategorie „${cat.label}"`)
              }
              isLast={idx === CATEGORIES.length - 1}
            />
          ))}
        </SettingsIsland>
      </SettingsSection>

      {/* Section 2 — Weicher Abschluss */}
      <SettingsSection
        icon={Clock}
        title="Weicher Abschluss"
        description="Bevor der Agent ein Ticket endgültig schließt, hakt er beim Kunden nochmal nach."
      >
        <SettingsIsland padding={16}>
          <ToggleRow
            title="Erinnerungs-Nachricht vor dem Abschluss"
            description={'Der Agent fragt nach einigen Tagen Stille nochmal: „Konnten wir helfen?".'}
            checked={res.softClose.enabled}
            onChange={(v) => update('softClose.enabled', v, 'Weicher Abschluss')}
          >
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10, marginTop: 4 }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 16 }}>
                <div style={{ minWidth: 0 }}>
                  <div style={{ fontSize: 12.5, color: T.textBody }}>
                    Erinnerung nach
                  </div>
                  <div style={{ fontSize: 11.5, color: T.textMuted, marginTop: 1 }}>
                    Tage Stille, bevor der Agent nochmal nachfragt.
                  </div>
                </div>
                <DayStepper
                  value={res.softClose.reminderDays}
                  onChange={(v) => update('softClose.reminderDays', v)}
                  min={1} max={14}
                />
              </div>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 16 }}>
                <div style={{ minWidth: 0 }}>
                  <div style={{ fontSize: 12.5, color: T.textBody }}>
                    Endgültiger Abschluss nach
                  </div>
                  <div style={{ fontSize: 11.5, color: T.textMuted, marginTop: 1 }}>
                    Gesamte Wartezeit, bis das Ticket geschlossen wird.
                  </div>
                </div>
                <DayStepper
                  value={res.softClose.finalDays}
                  onChange={(v) => update('softClose.finalDays', v)}
                  min={Math.max(res.softClose.reminderDays + 1, 2)} max={30}
                />
              </div>
            </div>
          </ToggleRow>
        </SettingsIsland>
      </SettingsSection>

      {/* Section 3 — Wiedereröffnung */}
      <SettingsSection
        icon={RefreshCw}
        title="Automatische Wiedereröffnung"
        description="Was passiert, wenn der Kunde nach einem Abschluss nochmal schreibt."
      >
        <SettingsIsland padding={16}>
          <ToggleRow
            title="Antwortet der Kunde, öffnet das Ticket automatisch wieder"
            description="Statt ein neues Ticket zu erzeugen, wird der bestehende Vorgang fortgesetzt — inkl. vollständiger Historie."
            checked={res.reopenOnReply}
            onChange={(v) => update('reopenOnReply', v, 'Auto-Wiedereröffnung')}
          />
        </SettingsIsland>
      </SettingsSection>

      {/* Section 4 — Schutzregeln */}
      <SettingsSection
        icon={Shield}
        title="Schutzregeln"
        description="Der Agent schließt in diesen Fällen niemals automatisch — selbst wenn die Kategorie-Regel es erlauben würde."
      >
        <SettingsIsland padding={16}>
          <ToggleRow
            title="VIP-Kunden"
            description={'Tickets von Kunden mit dem Tag „VIP" bleiben offen, bis ein Mitarbeiter sie bearbeitet.'}
            checked={res.protection.vipTag}
            onChange={(v) => update('protection.vipTag', v, 'Schutz: VIP')}
          />
          <Divider spacing={10} />
          <ToggleRow
            title="Ticket bereits von Mitarbeitenden berührt"
            description="Sobald jemand aus dem Team einmal geantwortet oder intern notiert hat, übernimmt der Agent den Abschluss nicht mehr eigenständig."
            checked={res.protection.humanTouched}
            onChange={(v) => update('protection.humanTouched', v, 'Schutz: Mensch bearbeitet')}
          />
          <Divider spacing={10} />
          <ToggleRow
            title="Negativer Tonfall oder Beschwerde erkannt"
            description={'Verbunden mit der Fähigkeit „Stimmungs-Analyse" — bei wütenden oder frustrierten Kunden wird nicht auto-geschlossen.'}
            checked={res.protection.negativeSentiment}
            onChange={(v) => update('protection.negativeSentiment', v, 'Schutz: Negativer Ton')}
          />
          <Divider spacing={10} />
          <div>
            <div style={{
              fontSize: 13, fontWeight: 500, color: T.text,
              lineHeight: 1.4, marginBottom: 2,
            }}>
              Zusätzlich geschützte Tags
            </div>
            <div style={{
              fontSize: 12.5, color: T.textMuted,
              marginBottom: 10, lineHeight: 1.5,
            }}>
              Tickets mit einem dieser Tags werden ebenfalls nie automatisch geschlossen.
            </div>
            <TagChipFlow
              tags={res.protection.protectedTags}
              onChange={(tags) => update('protection.protectedTags', tags)}
            />
          </div>
        </SettingsIsland>
      </SettingsSection>
    </div>
  );
}
