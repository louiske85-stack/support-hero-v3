import React, { useState } from 'react';
import {
  Timer, Zap, Star, Shield, Clock, Plus, Trash2, CalendarDays, GripVertical,
} from 'lucide-react';
import {
  SettingsSection, SettingsIsland, Divider, T,
} from '@/components/returns-settings/SettingsPageShell';
import SLAPolicySlideOver from './sla/SLAPolicySlideOver';
import PriorityRuleSlideOver from './sla/PriorityRuleSlideOver';
import { uid } from '@/lib/uid';

/* ─────────────────────────────────────────────────────────────
   SLA & Priorität — Design-System-konform (analog Eskalation).
   ───────────────────────────────────────────────────────────── */

const PRIO_COLORS = { urgent: '#EF4444', high: '#F59E0B', medium: '#FBBF24', low: '#94A3B8' };
const PRIO_LABELS = { urgent: 'Urgent', high: 'High', medium: 'Medium', low: 'Low' };

const DEFAULT_POLICIES = [
  {
    id: 'p1', name: 'VIP Kunden', description: 'Kunden mit hohem Umsatz (>5.000€)', isFallback: false,
    times: { urgent: { first: '15m', resolve: '2h' }, high: { first: '30m', resolve: '4h' }, medium: { first: '1h', resolve: '8h' }, low: { first: '2h', resolve: '24h' } },
    businessHours: true, conditions: [{ field: 'cltv', operator: 'gt', value: '5000' }],
  },
  {
    id: 'p2', name: 'Standard', description: 'Greift wenn keine andere matcht', isFallback: true,
    times: { urgent: { first: '1h', resolve: '4h' }, high: { first: '2h', resolve: '8h' }, medium: { first: '4h', resolve: '24h' }, low: { first: '8h', resolve: '48h' } },
    businessHours: true, conditions: [],
  },
];

const DEFAULT_RULES = [
  { id: 'r1', name: 'Hoher Kundenwert', description: 'CLTV über 5.000€', logic: 'and',
    conditions: [{ field: 'cltv', operator: 'gt', value: '5000' }], priority: 'urgent' },
  { id: 'r2', name: 'Stammkunden', description: 'Mehr als 10 Bestellungen', logic: 'and',
    conditions: [{ field: 'orders', operator: 'gt', value: '10' }], priority: 'high' },
];

export default function AgentSLATab({ config, onChange }) {
  const c = config || {};
  const policies = c.slaPolicies || DEFAULT_POLICIES;
  const rules = c.priorityRules || DEFAULT_RULES;
  const holidays = c.holidays || [];

  const [editPolicy, setEditPolicy] = useState(null);
  const [editRule, setEditRule] = useState(null);
  const [dateInput, setDateInput] = useState('');

  // ── Policies
  const savePolicy = (policy) => {
    const idx = policies.findIndex(p => p.id === policy.id);
    const next = [...policies];
    if (idx >= 0) next[idx] = policy;
    else next.splice(next.length - 1, 0, { ...policy, id: uid('p') });
    onChange({ ...c, slaPolicies: next });
    setEditPolicy(null);
  };
  const deletePolicy = (id) => {
    onChange({ ...c, slaPolicies: policies.filter(p => p.id !== id) });
    setEditPolicy(null);
  };

  // ── Priority-Rules
  const saveRule = (rule) => {
    const idx = rules.findIndex(r => r.id === rule.id);
    const next = [...rules];
    if (idx >= 0) next[idx] = rule;
    else next.push({ ...rule, id: uid('r') });
    onChange({ ...c, priorityRules: next });
    setEditRule(null);
  };
  const deleteRule = (id) => {
    onChange({ ...c, priorityRules: rules.filter(r => r.id !== id) });
    setEditRule(null);
  };

  // ── Feiertage
  const addHoliday = () => {
    if (!dateInput || holidays.includes(dateInput)) return;
    onChange({ ...c, holidays: [...holidays, dateInput].sort() });
    setDateInput('');
  };
  const removeHoliday = (d) => onChange({ ...c, holidays: holidays.filter(h => h !== d) });

  const activePoliciesCount = policies.filter(p => !p.isFallback).length;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 22 }}>
      {/* Seiten-Kopf */}
      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 16 }}>
        <div>
          <h3 style={{
            fontSize: 16, fontWeight: 600, color: T.text,
            margin: '0 0 4px', letterSpacing: '-0.01em',
          }}>
            SLA & Priorität
          </h3>
          <p style={{ fontSize: 13, color: T.textMuted, lineHeight: 1.5, margin: 0, maxWidth: 680 }}>
            Zielzeiten für Reaktion und Lösung, automatische Priorisierung nach Kunden-Kriterien
            und Tage, an denen Geschäftszeiten ausgesetzt sind.
          </p>
        </div>
        <div style={{
          fontSize: 12, color: T.textMuted,
          whiteSpace: 'nowrap', flexShrink: 0, fontVariantNumeric: 'tabular-nums',
          paddingTop: 3,
        }}>
          <span style={{ fontWeight: 600, color: T.text }}>{activePoliciesCount}</span>
          <span style={{ color: T.textSoft, margin: '0 4px' }}>·</span>
          <span style={{ fontWeight: 600, color: T.text }}>{rules.length}</span>
          <span style={{ color: T.textSoft, margin: '0 4px' }}>·</span>
          <span style={{ fontWeight: 600, color: T.text }}>{holidays.length}</span>
          <span style={{ marginLeft: 4 }}>Policies / Rules / Feiertage</span>
        </div>
      </div>

      {/* Section 1 — SLA Policies */}
      <SettingsSection
        icon={Timer}
        title="SLA Policies"
        description="Zielzeiten für Erstantwort und Lösung. Policies werden in Reihenfolge geprüft — die erste passende gewinnt. Die Fallback-Policy bleibt unten und greift, wenn keine andere matcht."
      >
        <SettingsIsland padding={12}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            {policies.map((p, i) => (
              <PolicyRow key={p.id} policy={p} index={i} onClick={() => setEditPolicy(p)} />
            ))}
          </div>
          <Divider spacing={12} />
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <div style={{ fontSize: 11.5, color: T.textMuted, display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
              {Object.entries(PRIO_COLORS).map(([k, col]) => (
                <span key={k} style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                  <span style={{ width: 6, height: 6, borderRadius: '50%', background: col }} />
                  {PRIO_LABELS[k]}
                </span>
              ))}
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                <span style={{
                  fontSize: 9, fontWeight: 700, background: T.soft, borderRadius: 3, padding: '1px 5px',
                  color: T.textMuted, letterSpacing: '0.02em',
                }}>BH</span>
                = Business Hours
              </span>
            </div>
            <AddButton
              label="Neue Policy"
              onClick={() => setEditPolicy({
                id: null, name: '', description: '', isFallback: false,
                times: { urgent: { first: '', resolve: '' }, high: { first: '', resolve: '' }, medium: { first: '', resolve: '' }, low: { first: '', resolve: '' } },
                businessHours: true, conditions: [],
              })}
            />
          </div>
        </SettingsIsland>
      </SettingsSection>

      {/* Section 2 — Priority Rules */}
      <SettingsSection
        icon={Star}
        title="Priorisierungs-Regeln"
        description="Weise eingehenden Tickets automatisch eine Priorität zu — abhängig von Kundenwert, Kanal, Sprache oder anderen Merkmalen."
      >
        <SettingsIsland padding={12}>
          {rules.length === 0 ? (
            <EmptyState
              icon={Star}
              title="Noch keine Regeln"
              description="Lege Bedingungen fest, um Tickets automatisch zu priorisieren."
            />
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              {rules.map((r) => (
                <RuleRow key={r.id} rule={r} onClick={() => setEditRule(r)} />
              ))}
            </div>
          )}
          <Divider spacing={12} />
          <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
            <AddButton
              label="Neue Regel"
              onClick={() => setEditRule({
                id: null, name: '', description: '', logic: 'and',
                conditions: [{ field: 'cltv', operator: 'gt', value: '' }],
                priority: 'medium',
              })}
            />
          </div>
        </SettingsIsland>
      </SettingsSection>

      {/* Section 3 — Feiertage */}
      <SettingsSection
        icon={CalendarDays}
        title="Feiertage & Ausnahmen"
        description="An diesen Tagen gelten die Regeln für außerhalb der Geschäftszeiten. Gilt zusätzlich zu den Geschäftszeiten im Allgemein-Tab."
      >
        <SettingsIsland padding={16}>
          <div style={{ display: 'flex', gap: 8, marginBottom: holidays.length > 0 ? 14 : 0 }}>
            <input
              type="date"
              value={dateInput}
              onChange={e => setDateInput(e.target.value)}
              style={{
                padding: '8px 10px', border: `1px solid ${T.line}`, borderRadius: 7,
                fontSize: 13, color: T.text, outline: 'none', background: T.surface,
                width: 200, fontFamily: 'inherit',
              }}
            />
            <AddButton label="Hinzufügen" onClick={addHoliday} disabled={!dateInput} />
          </div>

          {holidays.length === 0 ? (
            <EmptyState
              icon={CalendarDays}
              title="Keine Feiertage eingetragen"
              description="An aufgenommenen Tagen pausiert die SLA-Berechnung in den Geschäftszeiten."
            />
          ) : (
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
              {holidays.map(d => (
                <HolidayChip key={d} date={d} onRemove={() => removeHoliday(d)} />
              ))}
            </div>
          )}
        </SettingsIsland>
      </SettingsSection>

      {/* Slide-Overs (unverändert) */}
      {editPolicy && (
        <SLAPolicySlideOver
          policy={editPolicy}
          onSave={savePolicy}
          onDelete={editPolicy.id && !editPolicy.isFallback ? () => deletePolicy(editPolicy.id) : null}
          onClose={() => setEditPolicy(null)}
        />
      )}
      {editRule && (
        <PriorityRuleSlideOver
          rule={editRule}
          onSave={saveRule}
          onDelete={editRule.id ? () => deleteRule(editRule.id) : null}
          onClose={() => setEditRule(null)}
        />
      )}
    </div>
  );
}

/* ── PolicyRow — im Stil des Escalation-CategoryRow ── */
function PolicyRow({ policy, index, onClick }) {
  const [hov, setHov] = useState(false);
  const p = policy;
  return (
    <button
      onClick={onClick}
      onMouseEnter={() => setHov(true)}
      onMouseLeave={() => setHov(false)}
      style={{
        display: 'flex', alignItems: 'center', gap: 12, width: '100%',
        padding: '12px 14px', textAlign: 'left',
        background: hov ? T.soft : T.surface,
        border: `1px solid ${T.line}`, borderRadius: 10,
        cursor: 'pointer', fontFamily: 'inherit',
        transition: 'background 120ms',
      }}
    >
      <GripVertical size={13} color={T.textSoft} style={{ flexShrink: 0 }} />
      <span style={{
        width: 22, fontSize: 11, fontWeight: 600, color: T.textMuted,
        fontVariantNumeric: 'tabular-nums',
      }}>
        #{index + 1}
      </span>
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 2 }}>
          <span style={{
            fontSize: 13, fontWeight: 600, color: T.text, letterSpacing: '-0.005em',
          }}>
            {p.name}
          </span>
          {p.isFallback && (
            <span style={{
              fontSize: 10, fontWeight: 600, color: '#4338CA',
              background: '#EEF2FF', padding: '2px 7px', borderRadius: 4,
              letterSpacing: '0.02em',
            }}>
              Fallback
            </span>
          )}
          {p.businessHours && (
            <span style={{
              fontSize: 9.5, fontWeight: 700, color: T.textMuted,
              background: T.soft, padding: '2px 5px', borderRadius: 3,
              border: `1px solid ${T.lineFaint}`,
              letterSpacing: '0.02em',
            }}>
              BH
            </span>
          )}
        </div>
        {p.description && (
          <div style={{ fontSize: 12, color: T.textMuted, lineHeight: 1.4 }}>
            {p.description}
          </div>
        )}
      </div>
      <div style={{ display: 'flex', gap: 5, flexShrink: 0, flexWrap: 'wrap', maxWidth: 280, justifyContent: 'flex-end' }}>
        {Object.entries(PRIO_COLORS).map(([k, color]) => {
          const t = p.times?.[k];
          if (!t?.first) return null;
          return (
            <span key={k} style={{
              fontSize: 10, fontWeight: 600, padding: '2px 6px', borderRadius: 4,
              color, background: color + '18', whiteSpace: 'nowrap',
              fontVariantNumeric: 'tabular-nums',
            }}>
              {t.first} / {t.resolve}
            </span>
          );
        })}
      </div>
    </button>
  );
}

/* ── RuleRow ── */
function RuleRow({ rule, onClick }) {
  const [hov, setHov] = useState(false);
  const color = PRIO_COLORS[rule.priority] || '#94A3B8';
  return (
    <button
      onClick={onClick}
      onMouseEnter={() => setHov(true)}
      onMouseLeave={() => setHov(false)}
      style={{
        display: 'flex', alignItems: 'center', gap: 12, width: '100%',
        padding: '12px 14px', textAlign: 'left',
        background: hov ? T.soft : T.surface,
        border: `1px solid ${T.line}`, borderRadius: 10,
        cursor: 'pointer', fontFamily: 'inherit',
        transition: 'background 120ms',
      }}
    >
      <div style={{
        width: 30, height: 30, borderRadius: 7,
        background: color + '18',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        flexShrink: 0,
      }}>
        <Star size={13} color={color} strokeWidth={1.8} fill={color} />
      </div>
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ fontSize: 13, fontWeight: 600, color: T.text, letterSpacing: '-0.005em', marginBottom: 2 }}>
          {rule.name}
        </div>
        {rule.description && (
          <div style={{ fontSize: 12, color: T.textMuted, lineHeight: 1.4 }}>
            {rule.description}
          </div>
        )}
      </div>
      <span style={{
        fontSize: 10, fontWeight: 700, padding: '3px 9px', borderRadius: 4,
        color, background: color + '18',
        textTransform: 'uppercase', letterSpacing: '0.04em', flexShrink: 0,
      }}>
        {PRIO_LABELS[rule.priority] || rule.priority}
      </span>
    </button>
  );
}

/* ── HolidayChip ── */
function HolidayChip({ date, onRemove }) {
  const [hov, setHov] = useState(false);
  const parts = date.split('-');
  const formatted = parts.length === 3 ? `${parts[2]}.${parts[1]}.${parts[0]}` : date;
  return (
    <span
      onMouseEnter={() => setHov(true)}
      onMouseLeave={() => setHov(false)}
      style={{
        display: 'inline-flex', alignItems: 'center', gap: 6,
        padding: '5px 10px',
        background: hov ? T.soft : T.surface,
        border: `1px solid ${T.line}`, borderRadius: 6,
        fontSize: 12, color: T.text, fontVariantNumeric: 'tabular-nums',
        transition: 'background 120ms',
      }}
    >
      <CalendarDays size={12} color={T.textMuted} />
      {formatted}
      <button
        onClick={onRemove}
        title="Entfernen"
        style={{
          background: 'none', border: 'none', cursor: 'pointer', padding: 0,
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          width: 14, height: 14, borderRadius: 3,
          color: hov ? '#EF4444' : T.textSoft,
          transition: 'color 120ms',
        }}
      >
        <Trash2 size={11} strokeWidth={1.8} />
      </button>
    </span>
  );
}

/* ── AddButton ── */
function AddButton({ label, onClick, disabled }) {
  const [hov, setHov] = useState(false);
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      onMouseEnter={() => setHov(true)}
      onMouseLeave={() => setHov(false)}
      style={{
        display: 'inline-flex', alignItems: 'center', gap: 6,
        padding: '7px 14px',
        fontSize: 12.5, fontWeight: 500,
        color: '#FFFFFF',
        background: disabled ? '#CBD5E1' : (hov ? '#4F46E5' : '#6366F1'),
        border: 'none', borderRadius: 7,
        cursor: disabled ? 'default' : 'pointer',
        fontFamily: 'inherit',
        boxShadow: disabled ? 'none' : '0 1px 2px rgba(99,102,241,0.25)',
        transition: 'background 120ms',
      }}
    >
      <Plus size={13} strokeWidth={2} /> {label}
    </button>
  );
}

/* ── EmptyState ── */
function EmptyState({ icon: Icon, title, description }) {
  return (
    <div style={{
      textAlign: 'center', padding: '28px 16px',
      display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8,
    }}>
      <Icon size={22} color={T.textSoft} strokeWidth={1.6} />
      <div style={{ fontSize: 13, fontWeight: 600, color: T.text }}>{title}</div>
      {description && (
        <div style={{ fontSize: 12, color: T.textMuted, maxWidth: 360, lineHeight: 1.5 }}>
          {description}
        </div>
      )}
    </div>
  );
}
