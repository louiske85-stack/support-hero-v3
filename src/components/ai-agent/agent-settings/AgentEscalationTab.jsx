import React from 'react';
import {
  AlertTriangle, Zap, UserCheck, BookX, Wallet, Star, Users, UserPlus, Inbox,
  Truck, ShoppingBag, RotateCcw, CreditCard, MessageCircle, Shield, ChevronDown,
} from 'lucide-react';
import {
  SettingsSection, SettingsIsland, ToggleRow, Divider, T,
} from '@/components/returns-settings/SettingsPageShell';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';

/* ─────────────────────────────────────────────────────────────
   Eskalation — wann und wie der KI-Agent an einen Menschen übergibt.
   ───────────────────────────────────────────────────────────── */

const DEFAULTS = {
  triggers: {
    lowConfidence:       { enabled: true, threshold: 70 },
    negativeSentiment:   true,
    customerRequestsHuman: true,
    noKnowledgeMatch:    true,
    refundOverAmount:    { enabled: true, amount: 200 },
    vipCustomer:         true,
  },
  categoryEscalation: {
    tracking:  false,
    product:   false,
    return:    false,
    complaint: true,
    billing:   false,
    general:   false,
  },
  routing: {
    mode: 'next_available',     // 'next_available' | 'team' | 'unassigned'
    teamId: 'support',
  },
};

const CATEGORIES = [
  { id: 'tracking',  icon: Truck,          label: 'Versand & Tracking' },
  { id: 'product',   icon: ShoppingBag,    label: 'Produktfrage' },
  { id: 'return',    icon: RotateCcw,      label: 'Retoure' },
  { id: 'complaint', icon: AlertTriangle,  label: 'Reklamation' },
  { id: 'billing',   icon: CreditCard,     label: 'Zahlung & Rechnung' },
  { id: 'general',   icon: MessageCircle,  label: 'Allgemein' },
];

const DEMO_TEAMS = [
  { id: 'support',   label: 'Support-Team' },
  { id: 'lead',      label: 'Support-Lead' },
  { id: 'retouren',  label: 'Retouren-Team' },
  { id: 'billing',   label: 'Rechnungs-Team' },
];

const ROUTING_OPTIONS = [
  {
    key: 'next_available', icon: UserCheck,
    label: 'Nächste/r freie Mitarbeiter/in',
    desc: 'Das System weist den Fall automatisch dem Teammitglied mit der kürzesten Warteschlange zu.',
  },
  {
    key: 'team', icon: Users,
    label: 'Bestimmtes Team',
    desc: 'Tickets gehen direkt an ein vordefiniertes Team — niemand wird persönlich zugewiesen.',
  },
  {
    key: 'unassigned', icon: Inbox,
    label: 'Ohne Zuweisung in den Posteingang',
    desc: 'Eskalierte Tickets landen im „Nicht zugewiesen"-Filter und warten auf manuelle Übernahme.',
  },
];

/* ── Prozent/Betrag-Stepper (ähnlich DayStepper aus Ticket-Schließung) ── */
function NumberStepper({ value, onChange, min, max, step = 1, suffix = '', width = 90 }) {
  const dec = () => onChange(Math.max(min, value - step));
  const inc = () => onChange(Math.min(max, value + step));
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
        minWidth: width, textAlign: 'center',
        fontSize: 12.5, fontWeight: 500, color: T.text,
        fontVariantNumeric: 'tabular-nums',
        borderLeft: `1px solid ${T.lineFaint}`,
        borderRight: `1px solid ${T.lineFaint}`,
        height: 28, display: 'flex', alignItems: 'center', justifyContent: 'center',
      }}>
        {value}{suffix}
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

/* ── Routing-Auswahl als klickbare Karten ── */
function RoutingOption({ opt, active, onClick, children }) {
  const Icon = opt.icon;
  return (
    <button
      onClick={onClick}
      style={{
        display: 'flex', alignItems: 'flex-start', gap: 12,
        width: '100%', padding: '12px 14px', textAlign: 'left',
        background: active ? '#EEF2FF' : T.surface,
        border: `1px solid ${active ? '#C7D2FE' : T.line}`,
        borderRadius: 10, cursor: 'pointer',
        fontFamily: 'inherit',
        transition: 'all 100ms',
      }}
      onMouseEnter={e => { if (!active) e.currentTarget.style.background = T.soft; }}
      onMouseLeave={e => { if (!active) e.currentTarget.style.background = T.surface; }}
    >
      <div style={{
        width: 34, height: 34, borderRadius: 8,
        background: active ? T.surface : T.soft,
        border: `1px solid ${active ? '#C7D2FE' : T.lineFaint}`,
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        flexShrink: 0,
      }}>
        <Icon size={15} color={active ? '#6366F1' : T.textMuted} strokeWidth={1.8} />
      </div>
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{
          fontSize: 13, fontWeight: 600, color: T.text,
          letterSpacing: '-0.005em',
        }}>
          {opt.label}
        </div>
        <div style={{ fontSize: 12, color: T.textMuted, marginTop: 2, lineHeight: 1.5 }}>
          {opt.desc}
        </div>
        {active && children && (
          <div style={{ marginTop: 10 }}>{children}</div>
        )}
      </div>
      <div style={{
        width: 16, height: 16, borderRadius: '50%',
        border: `2px solid ${active ? '#6366F1' : T.textSoft}`,
        background: active ? '#6366F1' : 'transparent',
        flexShrink: 0, marginTop: 2,
        display: 'flex', alignItems: 'center', justifyContent: 'center',
      }}>
        {active && <div style={{ width: 5, height: 5, borderRadius: '50%', background: '#FFFFFF' }} />}
      </div>
    </button>
  );
}

/* ── Zeile in der Kategorie-Tabelle ── */
function CategoryRow({ category, checked, onChange, isLast }) {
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
      </div>
      <Select
        value={checked ? 'always' : 'never'}
        onValueChange={(v) => onChange(v === 'always')}
      >
        <SelectTrigger className="h-9 text-[13px]" style={{ width: 230 }}>
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="never" className="text-[13px]">
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>
              <span style={{ width: 6, height: 6, borderRadius: '50%', background: '#CBD5E1' }} />
              Nicht automatisch
            </span>
          </SelectItem>
          <SelectItem value="always" className="text-[13px]">
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>
              <span style={{ width: 6, height: 6, borderRadius: '50%', background: '#F59E0B' }} />
              Immer eskalieren
            </span>
          </SelectItem>
        </SelectContent>
      </Select>
    </div>
  );
}

/* ── Inline-Row für Trigger-Details (mit Eingabe rechts) ── */
function TriggerDetailRow({ label, hint, children }) {
  return (
    <div style={{
      display: 'flex', alignItems: 'center', justifyContent: 'space-between',
      gap: 16, padding: '8px 0',
    }}>
      <div style={{ minWidth: 0 }}>
        <div style={{ fontSize: 12.5, color: T.textBody }}>{label}</div>
        {hint && (
          <div style={{ fontSize: 11.5, color: T.textMuted, marginTop: 1 }}>{hint}</div>
        )}
      </div>
      {children}
    </div>
  );
}

/* ── Haupt-Tab ── */
export default function AgentEscalationTab({ config, onChange }) {
  const c = config || {};
  const esc = { ...DEFAULTS, ...(c.escalation || {}) };
  esc.triggers = { ...DEFAULTS.triggers, ...(esc.triggers || {}) };
  esc.triggers.lowConfidence = { ...DEFAULTS.triggers.lowConfidence, ...(esc.triggers.lowConfidence || {}) };
  esc.triggers.refundOverAmount = { ...DEFAULTS.triggers.refundOverAmount, ...(esc.triggers.refundOverAmount || {}) };
  esc.categoryEscalation = { ...DEFAULTS.categoryEscalation, ...(esc.categoryEscalation || {}) };
  esc.routing = { ...DEFAULTS.routing, ...(esc.routing || {}) };

  const update = (path, value, label) => {
    const next = { ...esc };
    const parts = path.split('.');
    let cursor = next;
    for (let i = 0; i < parts.length - 1; i++) {
      cursor[parts[i]] = { ...cursor[parts[i]] };
      cursor = cursor[parts[i]];
    }
    cursor[parts[parts.length - 1]] = value;
    onChange(
      { ...c, escalation: next },
      label ? { key: `esc:${path}`, label, valueLabel: String(value) } : undefined
    );
  };

  // Counter — wie viele Trigger aktiv
  const activeTriggers = [
    esc.triggers.lowConfidence.enabled,
    esc.triggers.negativeSentiment,
    esc.triggers.customerRequestsHuman,
    esc.triggers.noKnowledgeMatch,
    esc.triggers.refundOverAmount.enabled,
    esc.triggers.vipCustomer,
  ].filter(Boolean).length;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 22 }}>
      {/* Seiten-Kopf */}
      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 16 }}>
        <div>
          <h3 style={{
            fontSize: 16, fontWeight: 600, color: T.text,
            margin: '0 0 4px', letterSpacing: '-0.01em',
          }}>
            Eskalation
          </h3>
          <p style={{ fontSize: 13, color: T.textMuted, lineHeight: 1.5, margin: 0, maxWidth: 680 }}>
            Wann und wie der KI-Agent ein Ticket an einen Menschen übergibt — automatisch bei Überforderung
            oder bei kritischen Themen, plus das Routing an das richtige Team.
          </p>
        </div>
        <div style={{
          fontSize: 12, color: T.textMuted,
          whiteSpace: 'nowrap', flexShrink: 0, fontVariantNumeric: 'tabular-nums',
          paddingTop: 3,
        }}>
          <span style={{ fontWeight: 600, color: T.text }}>{activeTriggers}</span>
          <span style={{ color: T.textSoft, margin: '0 4px' }}>von</span>
          6 Auslösern aktiv
        </div>
      </div>

      {/* Section 1 — Auto-Eskalations-Trigger */}
      <SettingsSection
        icon={Zap}
        title="Auto-Eskalation"
        description="Wann der Agent von selbst an einen Menschen übergibt."
      >
        <SettingsIsland padding={16}>
          <ToggleRow
            title="Konfidenz unter Schwellwert"
            description="Bewertet der Agent seine eigene Antwort als unsicher, reicht er weiter."
            checked={esc.triggers.lowConfidence.enabled}
            onChange={(v) => update('triggers.lowConfidence.enabled', v, 'Eskalation bei niedriger Konfidenz')}
          >
            <TriggerDetailRow
              label="Schwellwert"
              hint="Liegt die Selbstbewertung unter diesem Wert, wird eskaliert."
            >
              <NumberStepper
                value={esc.triggers.lowConfidence.threshold}
                onChange={(v) => update('triggers.lowConfidence.threshold', v)}
                min={30} max={95} step={5} suffix=" %" width={72}
              />
            </TriggerDetailRow>
          </ToggleRow>

          <Divider spacing={10} />

          <ToggleRow
            title="Negativer Tonfall erkannt"
            description={'Bei wütenden, frustrierten oder beleidigenden Nachrichten übergibt der Agent sofort. Benötigt die Fähigkeit „Stimmungs-Analyse".'}
            checked={esc.triggers.negativeSentiment}
            onChange={(v) => update('triggers.negativeSentiment', v, 'Eskalation bei negativem Ton')}
          />

          <Divider spacing={10} />

          <ToggleRow
            title="Kunde verlangt Mitarbeiter"
            description={'Wenn Formulierungen wie „mit Mitarbeiter sprechen" oder „echter Mensch" auftauchen, wird automatisch übergeben.'}
            checked={esc.triggers.customerRequestsHuman}
            onChange={(v) => update('triggers.customerRequestsHuman', v, 'Eskalation bei Kunden-Anfrage')}
          />

          <Divider spacing={10} />

          <ToggleRow
            title="Keine passende Wissensquelle"
            description={'Findet der Agent keinen Artikel, der zur Anfrage passt, leitet er weiter statt zu spekulieren.'}
            checked={esc.triggers.noKnowledgeMatch}
            onChange={(v) => update('triggers.noKnowledgeMatch', v, 'Eskalation bei fehlendem Wissen')}
          />

          <Divider spacing={10} />

          <ToggleRow
            title="Erstattung über Betragsgrenze"
            description="Für finanziell relevante Fälle wird grundsätzlich ein Mensch hinzugezogen."
            checked={esc.triggers.refundOverAmount.enabled}
            onChange={(v) => update('triggers.refundOverAmount.enabled', v, 'Eskalation bei hoher Erstattung')}
          >
            <TriggerDetailRow
              label="Grenzbetrag"
              hint="Ab diesem Betrag wird jede Erstattungs-Anfrage eskaliert."
            >
              <NumberStepper
                value={esc.triggers.refundOverAmount.amount}
                onChange={(v) => update('triggers.refundOverAmount.amount', v)}
                min={50} max={2000} step={50} suffix=" €" width={80}
              />
            </TriggerDetailRow>
          </ToggleRow>

          <Divider spacing={10} />

          <ToggleRow
            title="VIP-Kunden"
            description={'Tickets von Kunden mit dem Tag „VIP" gehen immer an einen Mitarbeiter, unabhängig vom Inhalt.'}
            checked={esc.triggers.vipCustomer}
            onChange={(v) => update('triggers.vipCustomer', v, 'Eskalation bei VIP-Kunde')}
          />
        </SettingsIsland>
      </SettingsSection>

      {/* Section 2 — Kategorie-Eskalation */}
      <SettingsSection
        icon={Shield}
        title="Kategorie-Eskalation"
        description={'Für bestimmte Themen wird immer eskaliert — unabhängig von Konfidenz oder Tonfall. Setzt die Fähigkeit „Kategorie-Erkennung" voraus.'}
      >
        <SettingsIsland padding={16}>
          {CATEGORIES.map((cat, idx) => (
            <CategoryRow
              key={cat.id}
              category={cat}
              checked={esc.categoryEscalation[cat.id] || false}
              onChange={(v) => update(`categoryEscalation.${cat.id}`, v, `Kategorie „${cat.label}"`)}
              isLast={idx === CATEGORIES.length - 1}
            />
          ))}
        </SettingsIsland>
      </SettingsSection>

      {/* Section 3 — Routing */}
      <SettingsSection
        icon={UserPlus}
        title="Routing"
        description="Wohin eskalierte Tickets gehen, sobald der Agent die Übergabe ausgelöst hat."
      >
        <SettingsIsland padding={12}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            {ROUTING_OPTIONS.map((opt) => {
              const active = esc.routing.mode === opt.key;
              return (
                <RoutingOption
                  key={opt.key}
                  opt={opt}
                  active={active}
                  onClick={() => update('routing.mode', opt.key, 'Routing-Modus')}
                >
                  {opt.key === 'team' && (
                    <div style={{ maxWidth: 280 }}>
                      <Select
                        value={esc.routing.teamId || 'support'}
                        onValueChange={(v) => update('routing.teamId', v)}
                      >
                        <SelectTrigger className="h-9 text-[13px]">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          {DEMO_TEAMS.map(t => (
                            <SelectItem key={t.id} value={t.id} className="text-[13px]">
                              {t.label}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                  )}
                </RoutingOption>
              );
            })}
          </div>
        </SettingsIsland>
      </SettingsSection>
    </div>
  );
}
