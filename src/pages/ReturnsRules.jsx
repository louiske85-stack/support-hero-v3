import React, { useState, useEffect, useRef, useLayoutEffect } from 'react';
import { createPortal } from 'react-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import api from '@/api/apiClient';
import { useWorkspace } from '@/hooks/useWorkspace';
import { toast } from 'sonner';
import {
  Plus,
  X,
  Trash2,
  Copy,
  ChevronDown,
  MessageSquare,
  Play,
  Sparkles,
  Flag,
  Euro,
  Tag as TagIcon,
  User,
  ShoppingBag,
  Hash,
  Mail,
  ShieldCheck,
  Wand2,
  ArrowRight,
  Check,
  GripVertical,
  CalendarClock,
  CreditCard,
  Barcode,
  Boxes,
  Percent,
  Repeat,
  UserCheck,
  Search,
  AlertTriangle,
} from 'lucide-react';
import SettingsPageShell, {
  SettingsSection,
  SettingsIsland,
  FieldLabel,
  TextInput,
  TextArea,
  T,
  Divider,
} from '@/components/returns-settings/SettingsPageShell';
import {
  ToggleCheck,
  Badge,
} from '@/components/returns-settings/shared';

/* ============================================================
   Storage
   ============================================================ */
const LOCAL_KEY = 'returns_portal_rules';
const loadLocal = () => {
  try { const raw = localStorage.getItem(LOCAL_KEY); return raw ? JSON.parse(raw) : null; }
  catch { return null; }
};
const saveLocalObj = (v) => {
  try { localStorage.setItem(LOCAL_KEY, JSON.stringify(v)); return true; }
  catch { return false; }
};

/* ============================================================
   Länder — wichtige Märkte für E-Commerce-Retouren.
   Gruppiert: DACH, EU-Kern, Nordeuropa, Osteuropa,
   Nordamerika & UK, Asien-Pazifik, Weitere.
   Echte SVG-Flaggen via flagcdn.com — keine Emoji-Polyfills.
   ============================================================ */
const COUNTRIES = [
  { code: 'DE', name: 'Deutschland',            region: 'DACH' },
  { code: 'AT', name: 'Österreich',             region: 'DACH' },
  { code: 'CH', name: 'Schweiz',                region: 'DACH' },
  { code: 'LI', name: 'Liechtenstein',          region: 'DACH' },
  { code: 'LU', name: 'Luxemburg',              region: 'DACH' },
  { code: 'NL', name: 'Niederlande',            region: 'EU-Kern' },
  { code: 'BE', name: 'Belgien',                region: 'EU-Kern' },
  { code: 'FR', name: 'Frankreich',             region: 'EU-Kern' },
  { code: 'IT', name: 'Italien',                region: 'EU-Kern' },
  { code: 'ES', name: 'Spanien',                region: 'EU-Kern' },
  { code: 'PT', name: 'Portugal',               region: 'EU-Kern' },
  { code: 'IE', name: 'Irland',                 region: 'EU-Kern' },
  { code: 'MT', name: 'Malta',                  region: 'EU-Kern' },
  { code: 'CY', name: 'Zypern',                 region: 'EU-Kern' },
  { code: 'DK', name: 'Dänemark',               region: 'Nordeuropa' },
  { code: 'SE', name: 'Schweden',               region: 'Nordeuropa' },
  { code: 'NO', name: 'Norwegen',               region: 'Nordeuropa' },
  { code: 'FI', name: 'Finnland',               region: 'Nordeuropa' },
  { code: 'IS', name: 'Island',                 region: 'Nordeuropa' },
  { code: 'PL', name: 'Polen',                  region: 'Osteuropa' },
  { code: 'CZ', name: 'Tschechien',             region: 'Osteuropa' },
  { code: 'SK', name: 'Slowakei',               region: 'Osteuropa' },
  { code: 'HU', name: 'Ungarn',                 region: 'Osteuropa' },
  { code: 'SI', name: 'Slowenien',              region: 'Osteuropa' },
  { code: 'HR', name: 'Kroatien',               region: 'Osteuropa' },
  { code: 'RO', name: 'Rumänien',               region: 'Osteuropa' },
  { code: 'BG', name: 'Bulgarien',              region: 'Osteuropa' },
  { code: 'GR', name: 'Griechenland',           region: 'Osteuropa' },
  { code: 'EE', name: 'Estland',                region: 'Osteuropa' },
  { code: 'LV', name: 'Lettland',               region: 'Osteuropa' },
  { code: 'LT', name: 'Litauen',                region: 'Osteuropa' },
  { code: 'GB', name: 'Vereinigtes Königreich', region: 'Nordamerika & UK' },
  { code: 'US', name: 'USA',                    region: 'Nordamerika & UK' },
  { code: 'CA', name: 'Kanada',                 region: 'Nordamerika & UK' },
  { code: 'MX', name: 'Mexiko',                 region: 'Nordamerika & UK' },
  { code: 'AU', name: 'Australien',             region: 'Asien-Pazifik' },
  { code: 'NZ', name: 'Neuseeland',             region: 'Asien-Pazifik' },
  { code: 'JP', name: 'Japan',                  region: 'Asien-Pazifik' },
  { code: 'KR', name: 'Südkorea',               region: 'Asien-Pazifik' },
  { code: 'SG', name: 'Singapur',               region: 'Asien-Pazifik' },
  { code: 'HK', name: 'Hongkong',               region: 'Asien-Pazifik' },
  { code: 'TW', name: 'Taiwan',                 region: 'Asien-Pazifik' },
  { code: 'AE', name: 'Ver. Arab. Emirate',     region: 'Asien-Pazifik' },
  { code: 'IL', name: 'Israel',                 region: 'Asien-Pazifik' },
  { code: 'TR', name: 'Türkei',                 region: 'Asien-Pazifik' },
  { code: 'BR', name: 'Brasilien',              region: 'Weitere' },
  { code: 'ZA', name: 'Südafrika',              region: 'Weitere' },
];

const COUNTRY_BY_CODE = Object.fromEntries(COUNTRIES.map((c) => [c.code, c]));

/* CountryFlag — echte SVG-Flagge über flagcdn.com (robust gecached) */
function CountryFlag({ code, size = 14 }) {
  const cc = String(code || '').toLowerCase();
  if (!cc) return null;
  return (
    <img
      src={`https://flagcdn.com/${cc}.svg`}
      alt={String(code || '').toUpperCase()}
      loading="lazy"
      width={size}
      height={Math.round(size * 0.72)}
      style={{
        display: 'inline-block',
        width: size,
        height: Math.round(size * 0.72),
        borderRadius: 2,
        objectFit: 'cover',
        boxShadow: 'inset 0 0 0 1px rgba(15,23,42,0.08)',
        flexShrink: 0,
        verticalAlign: 'middle',
      }}
    />
  );
}

const countryLabel = (code) => {
  const c = COUNTRY_BY_CODE[String(code || '').toUpperCase()];
  return c ? c.name : code || '—';
};

/* ============================================================
   Retourengründe (Standard + aus Kundenangaben)
   Die ID-Liste spiegelt die Defaults aus ReturnsSettingsCustomerFields.
   ============================================================ */
const REASON_OPTIONS = [
  { id: 'wrong_size',  label: 'Passt nicht / Falsche Größe' },
  { id: 'dont_like',   label: 'Gefällt nicht' },
  { id: 'quality',     label: 'Qualität entspricht nicht' },
  { id: 'wrong_item',  label: 'Falscher Artikel geliefert' },
  { id: 'defective',   label: 'Defekt / beschädigt' },
  { id: 'other',       label: 'Anderer Grund' },
];

const PAYMENT_METHODS = [
  { id: 'credit_card', label: 'Kreditkarte' },
  { id: 'paypal',      label: 'PayPal' },
  { id: 'klarna',      label: 'Klarna' },
  { id: 'invoice',     label: 'Rechnung' },
  { id: 'sepa',        label: 'SEPA-Lastschrift' },
  { id: 'bank',        label: 'Überweisung' },
  { id: 'shop_pay',    label: 'Shop Pay' },
  { id: 'apple_pay',   label: 'Apple Pay' },
  { id: 'google_pay',  label: 'Google Pay' },
  { id: 'amazon_pay',  label: 'Amazon Pay' },
  { id: 'giropay',     label: 'Giropay' },
  { id: 'eps',         label: 'EPS' },
];

/* ============================================================
   Bedingungs-Typen — 15 Condition-Typen nach Kategorie:
   - Bestellung & Zahlung, Produkt, Kunde, Retoure
   Jede hat: key, icon, label, group, readable, ops, valueType,
   placeholder, (unit), (options für select/boolean)
   ============================================================ */
const CONDITION_TYPES = [
  // --- Bestellung & Zahlung ---
  { key: 'country',             group: 'Bestellung', icon: Flag,          label: 'Liefer-Land',            readable: 'Land',                 ops: ['is', 'not'],             valueType: 'country',  placeholder: 'z. B. Deutschland' },
  { key: 'orderTotal',          group: 'Bestellung', icon: Euro,          label: 'Bestellwert',            readable: 'Bestellwert',          ops: ['gt', 'lt', 'eq'],        valueType: 'number',   placeholder: '100', unit: '€' },
  { key: 'orderAge',            group: 'Bestellung', icon: CalendarClock, label: 'Bestellalter',           readable: 'Bestellung ist',       ops: ['gt', 'lt', 'eq'],        valueType: 'number',   placeholder: '14',  unit: 'Tage alt' },
  { key: 'paymentMethod',       group: 'Bestellung', icon: CreditCard,    label: 'Zahlungsmethode',        readable: 'Zahlung',              ops: ['is', 'not'],             valueType: 'select',   options: PAYMENT_METHODS },
  { key: 'orderTag',            group: 'Bestellung', icon: Hash,          label: 'Order-Tag',              readable: 'Bestellung hat Tag',   ops: ['is', 'not'],             valueType: 'text',     placeholder: 'z. B. b2b' },

  // --- Produkt ---
  { key: 'itemValue',           group: 'Produkt',    icon: Euro,          label: 'Artikelwert',            readable: 'Artikelwert',          ops: ['gt', 'lt', 'eq'],        valueType: 'number',   placeholder: '100', unit: '€' },
  { key: 'productTag',          group: 'Produkt',    icon: TagIcon,       label: 'Produkt-Tag',            readable: 'Produkt-Tag',          ops: ['is', 'not'],             valueType: 'text',     placeholder: 'z. B. fragile' },
  { key: 'productSku',          group: 'Produkt',    icon: Barcode,       label: 'SKU',                    readable: 'SKU',                  ops: ['is', 'not', 'contains'], valueType: 'text',     placeholder: 'z. B. HW-2024-*', monospace: true },
  { key: 'productCollection',   group: 'Produkt',    icon: Boxes,         label: 'Kollektion',             readable: 'Kollektion',           ops: ['is', 'not'],             valueType: 'text',     placeholder: 'z. B. winter-24' },
  { key: 'itemOnSale',          group: 'Produkt',    icon: Percent,       label: 'War im Sale',            readable: 'War im Sale',          ops: ['is'],                    valueType: 'boolean' },

  // --- Kunde ---
  { key: 'customerTag',         group: 'Kunde',      icon: User,          label: 'Kunden-Tag',             readable: 'Kunde hat Tag',        ops: ['is', 'not'],             valueType: 'text',     placeholder: 'z. B. vip' },
  { key: 'customerReturnCount', group: 'Kunde',      icon: Repeat,        label: 'Vorherige Retouren',     readable: 'Retouren des Kunden',  ops: ['gt', 'lt', 'eq'],        valueType: 'number',   placeholder: '3' },
  { key: 'customerOrderCount',  group: 'Kunde',      icon: ShoppingBag,   label: 'Bestellungen insgesamt', readable: 'Bestellungen insgesamt', ops: ['gt', 'lt', 'eq'],      valueType: 'number',   placeholder: '5' },
  { key: 'isRecurring',         group: 'Kunde',      icon: UserCheck,     label: 'Wiederkehrender Kunde',  readable: 'Wiederkehrend',        ops: ['is'],                    valueType: 'boolean' },

  // --- Retoure ---
  { key: 'reason',              group: 'Retoure',    icon: MessageSquare, label: 'Retourengrund',          readable: 'Grund',                ops: ['is', 'not'],             valueType: 'select',   options: REASON_OPTIONS },
];

const OP_LABELS = {
  is:       'ist',
  not:      'ist nicht',
  contains: 'enthält',
  gt:       'größer als',
  lt:       'kleiner als',
  eq:       'gleich',
};

const ACTION_DEFS = [
  {
    key: 'shippingMethod',
    emoji: '🚚',
    label: 'Rückgabemethode festlegen',
    summary: (s) => (s.methods || []).length
      ? `Rückgabemethode: ${(s.methods || []).join(', ')}`
      : 'Rückgabemethode festlegen',
  },
  {
    key: 'labelCount',
    emoji: '🏷️',
    label: 'Mehrere Labels',
    summary: (s) => `${s.count || 1} Versandlabel${(s.count || 1) === 1 ? '' : 's'} erzeugen`,
  },
  {
    key: 'addressOverride',
    emoji: '📍',
    label: 'Andere Rücksendeadresse',
    summary: (s) => s.city ? `Rücksendung nach ${s.city}` : 'Abweichende Rücksendeadresse',
  },
  {
    key: 'statusSet',
    emoji: '🎯',
    label: 'Automatisch auf Status setzen',
    summary: (s) => `Status automatisch: ${STATUS_LABELS[s.status || 'registered']}`,
  },
  {
    key: 'internalNote',
    emoji: '📝',
    label: 'Interne Notiz',
    summary: (s) => s.note ? `Notiz: „${s.note.slice(0, 40)}${s.note.length > 40 ? '…' : ''}"` : 'Interne Notiz hinzufügen',
  },
  {
    key: 'skipLastChance',
    emoji: '🔕',
    label: 'Kein Last-Chance-Angebot',
    summary: () => 'Last-Chance-Angebot überspringen',
  },
  {
    key: 'lastChanceLevel',
    emoji: '✨',
    label: 'Last-Chance-Level erzwingen',
    summary: (s) => s.levelId
      ? `Level „${s.levelLabel || s.levelId}" erzwingen`
      : 'Bestimmtes Last-Chance-Level vorgeben',
  },
];

const STATUS_LABELS = {
  registered: 'Angemeldet',
  in_progress: 'In Bearbeitung',
  shipped: 'Versandt',
  received: 'Erhalten',
  completed: 'Abgeschlossen',
};

const buildRule = (partial = {}) => ({
  id: `r_${Date.now()}`,
  name: '',
  description: '',
  aktiv: true,
  conditions: [],
  actions: {
    shippingMethod:  { enabled: false, methods: [] },
    labelCount:      { enabled: false, count: 1 },
    addressOverride: { enabled: false, company: '', street: '', zip: '', city: '', country: 'DE' },
    statusSet:       { enabled: false, status: 'registered' },
    internalNote:    { enabled: false, note: '' },
    skipLastChance:  { enabled: false },
    lastChanceLevel: { enabled: false, levelId: '', levelLabel: '' },
  },
  ...partial,
});

/* ============================================================
   TEMPLATES — schneller Einstieg mit typischen Szenarien
   ============================================================ */
// Die 6 handverlesenen Vorlagen — jede löst ein echtes Pain-Point
// im Retourenbetrieb, das ohne Automatisierung Kosten oder Abuse bedeutet.
const TEMPLATES = [
  {
    id: 'tpl_defective',
    icon: ShieldCheck,
    title: 'Defekte Fast-Track',
    hint: 'Reklamationen direkt in Bearbeitung — Team weiß Bescheid',
    build: () => buildRule({
      name: 'Defekte priorisieren',
      conditions: [{ type: 'reason', op: 'is', value: 'defective' }],
      actions: {
        ...buildRule().actions,
        statusSet:    { enabled: true, status: 'in_progress' },
        internalNote: { enabled: true, note: 'Defekt — priorisiert prüfen.' },
      },
    }),
  },
  {
    id: 'tpl_highvalue',
    icon: Euro,
    title: 'Hochpreisiges absichern',
    hint: 'Artikel > 300 € → DHL-Label erzwingen, sofort in Bearbeitung',
    build: () => buildRule({
      name: 'Hoher Wert: versichert annehmen',
      conditions: [{ type: 'itemValue', op: 'gt', value: 300 }],
      actions: {
        ...buildRule().actions,
        // DHL-Label erzwingen → sorgt für Tracking + Standard-Versicherung
        shippingMethod: { enabled: true, methods: ['DHL Label'] },
        statusSet:      { enabled: true, status: 'in_progress' },
        internalNote:   { enabled: true, note: 'Hochpreisig > 300 € — versichert annehmen, Wareneingang protokollieren.' },
      },
    }),
  },
  {
    id: 'tpl_serial',
    icon: Repeat,
    title: 'Serien-Retournierer erkennen',
    hint: 'Ab 5 vorherigen Retouren → markieren & kein Rabatt',
    build: () => buildRule({
      name: 'Serien-Retournierer markieren',
      conditions: [{ type: 'customerReturnCount', op: 'gt', value: 5 }],
      actions: {
        ...buildRule().actions,
        skipLastChance: { enabled: true },
        internalNote:   { enabled: true, note: 'Wiederholter Retoure-Kunde — Muster prüfen.' },
      },
    }),
  },
  {
    id: 'tpl_vip',
    icon: Sparkles,
    title: 'VIP-Kunden bevorzugen',
    hint: 'VIP-Tag → direkt in Bearbeitung, kein Rabatt-Popup',
    build: () => buildRule({
      name: 'VIP fast-track',
      conditions: [{ type: 'customerTag', op: 'is', value: 'vip' }],
      actions: {
        ...buildRule().actions,
        statusSet:      { enabled: true, status: 'in_progress' },
        skipLastChance: { enabled: true },
        internalNote:   { enabled: true, note: 'VIP-Kunde — bevorzugt behandeln.' },
      },
    }),
  },
  {
    id: 'tpl_oldorder',
    icon: CalendarClock,
    title: 'Alte Bestellungen prüfen',
    hint: 'Bestellung > 60 Tage → manuell, Gewährleistung klären',
    build: () => buildRule({
      name: 'Altbestellung manuell prüfen',
      conditions: [{ type: 'orderAge', op: 'gt', value: 60 }],
      actions: {
        ...buildRule().actions,
        statusSet:    { enabled: true, status: 'in_progress' },
        internalNote: { enabled: true, note: 'Altbestellung — Gewährleistung / Kulanz prüfen.' },
      },
    }),
  },
  {
    id: 'tpl_international',
    icon: Flag,
    title: 'Ausland → Selbstversand',
    hint: 'Lieferland ≠ DE → Kunde versendet selbst',
    build: () => buildRule({
      name: 'Ausland: Selbstversand',
      conditions: [{ type: 'country', op: 'not', value: 'DE' }],
      actions: {
        ...buildRule().actions,
        shippingMethod: { enabled: true, methods: ['Selbstversand'] },
        internalNote:   { enabled: true, note: 'Auslandsretoure — Versandkosten trägt Kunde.' },
      },
    }),
  },
];

/* ============================================================
   Helpers — Regel als lesbaren Satz formatieren
   ============================================================ */
function formatConditionValue(def, value) {
  if (value === '' || value === null || value === undefined) return '…';
  if (def.valueType === 'country') {
    return countryLabel(value);
  }
  if (def.valueType === 'select') {
    const opt = (def.options || []).find((o) => o.id === value);
    return opt ? opt.label : value;
  }
  if (def.valueType === 'boolean') {
    return value === true || value === 'true' ? 'ja' : 'nein';
  }
  return String(value) + (def.unit ? ` ${def.unit}` : '');
}

function readableCondition(c) {
  const def = CONDITION_TYPES.find((t) => t.key === c.type);
  if (!def) return '';
  const op = OP_LABELS[c.op] || c.op;
  const val = formatConditionValue(def, c.value);
  // Bei Boolean: „War im Sale ist ja" → kompakter als „ist ja"
  if (def.valueType === 'boolean') {
    return `${def.readable} ${val === 'ja' ? '= ja' : '= nein'}`;
  }
  return `${def.readable} ${op} „${val}"`;
}

function readableActions(actions) {
  const parts = [];
  Object.entries(actions || {}).forEach(([key, state]) => {
    if (!state?.enabled) return;
    const def = ACTION_DEFS.find((d) => d.key === key);
    if (!def) return;
    parts.push(def.summary(state));
  });
  return parts;
}

function RuleSentence({ rule }) {
  const hasConds = (rule.conditions || []).length > 0;
  const actions = readableActions(rule.actions);
  return (
    <div style={{
      fontSize: 12.5, color: T.textBody, lineHeight: 1.6,
      letterSpacing: '-0.005em',
    }}>
      <span style={{ color: T.textFaint, fontWeight: 700, marginRight: 6, fontSize: 10, letterSpacing: '0.04em' }}>WENN</span>
      {hasConds ? rule.conditions.map((c, i) => (
        <span key={i}>
          {i > 0 && <span style={{ color: T.textFaint, margin: '0 5px' }}>und</span>}
          <span style={{
            display: 'inline-flex', alignItems: 'center', gap: 4,
            padding: '1px 7px',
            background: T.soft,
            border: `1px solid ${T.lineFaint}`,
            borderRadius: 5,
            color: T.text,
            fontSize: 12,
          }}>
            {readableCondition(c)}
          </span>
        </span>
      )) : (
        <span style={{ color: T.textFaint, fontStyle: 'italic' }}>
          immer (keine Bedingung)
        </span>
      )}
      <span style={{ color: T.textFaint, fontWeight: 700, margin: '0 6px 0 10px', fontSize: 10, letterSpacing: '0.04em' }}>DANN</span>
      {actions.length > 0 ? actions.map((a, i) => (
        <span key={i}>
          {i > 0 && <span style={{ color: T.textFaint, margin: '0 5px' }}>und</span>}
          <span style={{
            display: 'inline-flex', alignItems: 'center', gap: 4,
            padding: '1px 7px',
            background: '#EEF2FF',
            border: '1px solid rgba(99,102,241,0.22)',
            borderRadius: 5,
            color: '#4338CA',
            fontSize: 12,
          }}>
            {a}
          </span>
        </span>
      )) : (
        <span style={{ color: T.textFaint, fontStyle: 'italic' }}>
          nichts festgelegt
        </span>
      )}
    </div>
  );
}

/* ============================================================
   TemplateTile — Quick-Start-Vorlage als Kachel
   ============================================================ */
function TemplateTile({ template, onUse }) {
  const [hov, setHov] = useState(false);
  const Icon = template.icon;
  return (
    <button
      type="button"
      onClick={onUse}
      onMouseEnter={() => setHov(true)}
      onMouseLeave={() => setHov(false)}
      style={{
        display: 'flex', flexDirection: 'column', gap: 8,
        padding: '12px 12px 10px',
        background: hov ? '#FFFFFF' : T.soft,
        border: `1px solid ${hov ? 'rgba(99,102,241,0.35)' : T.lineFaint}`,
        borderRadius: 9,
        cursor: 'pointer',
        textAlign: 'left',
        fontFamily: 'inherit',
        transition: 'background 120ms ease, border-color 120ms ease',
        minWidth: 0,
      }}
    >
      <div style={{
        display: 'flex', alignItems: 'center', gap: 8,
        width: '100%',
      }}>
        <span style={{
          width: 28, height: 28, borderRadius: 7,
          background: hov ? '#EEF2FF' : '#FFFFFF',
          border: `1px solid ${hov ? 'rgba(99,102,241,0.2)' : T.lineFaint}`,
          display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
          flexShrink: 0,
        }}>
          <Icon size={13} color={hov ? T.accent : T.textMuted} strokeWidth={2} />
        </span>
        <div style={{
          flex: 1, minWidth: 0,
          fontSize: 13, fontWeight: 600, color: T.text,
          letterSpacing: '-0.005em',
          lineHeight: 1.3,
        }}>
          {template.title}
        </div>
        <Plus
          size={12} strokeWidth={2.4}
          color={hov ? T.accent : T.textFaint}
          style={{ flexShrink: 0 }}
        />
      </div>
      <div style={{
        fontSize: 12, color: T.textMuted,
        lineHeight: 1.5,
      }}>
        {template.hint}
      </div>
    </button>
  );
}

/* ============================================================
   CountryPicker — Custom Dropdown mit Suche + Flaggen, nach Region
   gruppiert. Ersetzt die alte „z. B. DE"-Text-Input-UX.
   ============================================================ */
function CountryPicker({ value, onChange }) {
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState('');
  const [menuPos, setMenuPos] = useState(null);
  const btnRef = useRef(null);
  const current = COUNTRY_BY_CODE[String(value || '').toUpperCase()];
  const qn = q.trim().toLowerCase();
  const filtered = !qn
    ? COUNTRIES
    : COUNTRIES.filter((c) =>
        c.name.toLowerCase().includes(qn) ||
        c.code.toLowerCase().includes(qn)
      );
  const grouped = {};
  filtered.forEach((c) => {
    if (!grouped[c.region]) grouped[c.region] = [];
    grouped[c.region].push(c);
  });

  useLayoutEffect(() => {
    if (!open) return;
    const updatePos = () => {
      const el = btnRef.current;
      if (!el) return;
      const r = el.getBoundingClientRect();
      const MENU_HEIGHT = 320;
      const GAP = 6;
      const MIN_WIDTH = 280;
      const vpW = window.innerWidth;
      const vpH = window.innerHeight;
      const spaceBelow = vpH - r.bottom - GAP - 8;
      const spaceAbove = r.top - GAP - 8;
      const openUp = spaceBelow < Math.min(MENU_HEIGHT, 240) && spaceAbove > spaceBelow;
      const width = Math.max(r.width, MIN_WIDTH);
      let left = r.left;
      if (left + width > vpW - 8) left = Math.max(8, vpW - width - 8);
      const maxH = Math.max(160, Math.min(MENU_HEIGHT, openUp ? spaceAbove : spaceBelow));
      setMenuPos({
        top: openUp ? undefined : r.bottom + GAP,
        bottom: openUp ? (vpH - r.top + GAP) : undefined,
        left,
        width,
        maxHeight: maxH,
      });
    };
    updatePos();
    window.addEventListener('resize', updatePos);
    window.addEventListener('scroll', updatePos, true);
    return () => {
      window.removeEventListener('resize', updatePos);
      window.removeEventListener('scroll', updatePos, true);
    };
  }, [open]);

  return (
    <div style={{ position: 'relative', width: '100%' }}>
      <button
        ref={btnRef}
        type="button"
        onClick={() => setOpen((o) => !o)}
        onFocus={(e) => {
          e.currentTarget.style.borderColor = '#94A3B8';
          e.currentTarget.style.boxShadow = '0 0 0 3px #F1F5F9';
        }}
        onBlur={(e) => {
          if (!open) {
            e.currentTarget.style.borderColor = '#E2E8F0';
            e.currentTarget.style.boxShadow = 'none';
          }
        }}
        style={{
          display: 'flex', alignItems: 'center', gap: 8,
          width: '100%',
          height: 34, padding: '0 11px',
          border: `1px solid ${open ? '#94A3B8' : '#E2E8F0'}`,
          borderRadius: 7,
          background: '#FFFFFF',
          fontSize: 13, color: current ? T.text : T.textFaint,
          cursor: 'pointer', fontFamily: 'inherit',
          textAlign: 'left',
          boxShadow: open ? '0 0 0 3px #F1F5F9' : 'none',
          transition: 'border-color 100ms ease, box-shadow 100ms ease',
        }}
      >
        {current ? (
          <>
            <CountryFlag code={current.code} size={16} />
            <span style={{
              flex: 1, minWidth: 0,
              overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap',
            }}>
              {current.name}
            </span>
          </>
        ) : (
          <span style={{ flex: 1 }}>Land auswählen …</span>
        )}
        <ChevronDown size={14} strokeWidth={2} color={T.textMuted} style={{
          transform: open ? 'rotate(180deg)' : 'none',
          transition: 'transform 120ms ease',
        }} />
      </button>
      {open && menuPos && createPortal(
        <>
          <div onClick={() => setOpen(false)} style={{
            position: 'fixed', inset: 0, zIndex: 90,
          }} />
          <div style={{
            position: 'fixed',
            top: menuPos.top, bottom: menuPos.bottom,
            left: menuPos.left, width: menuPos.width,
            maxHeight: menuPos.maxHeight,
            overflowY: 'auto',
            background: '#FFFFFF',
            border: `1px solid ${T.line}`,
            borderRadius: 8,
            boxShadow: '0 12px 32px rgba(15,23,42,0.14)',
            zIndex: 91,
            padding: 6,
          }}>
            <div style={{
              display: 'flex', alignItems: 'center', gap: 6,
              padding: '4px 8px 8px',
              borderBottom: `1px solid ${T.lineFaint}`,
              marginBottom: 4,
              position: 'sticky', top: 0, background: '#FFFFFF',
            }}>
              <Search size={12} color={T.textMuted} strokeWidth={2} />
              <input
                type="text"
                value={q}
                onChange={(e) => setQ(e.target.value)}
                placeholder="Land suchen …"
                autoFocus
                style={{
                  flex: 1,
                  border: 'none', outline: 'none',
                  background: 'transparent',
                  fontSize: 12, color: T.text,
                  fontFamily: 'inherit',
                }}
              />
            </div>
            {Object.keys(grouped).length === 0 ? (
              <div style={{
                padding: '12px', textAlign: 'center',
                fontSize: 11.5, color: T.textFaint,
              }}>
                Kein Land gefunden.
              </div>
            ) : Object.entries(grouped).map(([region, items]) => (
              <div key={region} style={{ marginBottom: 4 }}>
                <div style={{
                  fontSize: 10, fontWeight: 600,
                  color: T.textFaint,
                  padding: '6px 8px 2px',
                  letterSpacing: '0.04em',
                  textTransform: 'uppercase',
                }}>
                  {region}
                </div>
                {items.map((c) => (
                  <button
                    key={c.code}
                    type="button"
                    onClick={() => { onChange(c.code); setOpen(false); setQ(''); }}
                    style={{
                      display: 'flex', alignItems: 'center', gap: 8,
                      width: '100%',
                      padding: '6px 8px',
                      background: value === c.code ? T.soft : 'transparent',
                      border: 'none', borderRadius: 5,
                      cursor: 'pointer', fontFamily: 'inherit',
                      textAlign: 'left',
                    }}
                    onMouseEnter={(e) => { if (value !== c.code) e.currentTarget.style.background = T.soft; }}
                    onMouseLeave={(e) => { if (value !== c.code) e.currentTarget.style.background = 'transparent'; }}
                  >
                    <CountryFlag code={c.code} size={14} />
                    <span style={{
                      flex: 1, minWidth: 0,
                      fontSize: 12, color: T.text,
                      overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap',
                    }}>
                      {c.name}
                    </span>
                    <span style={{
                      fontFamily: 'ui-monospace, SFMono-Regular, Menlo, monospace',
                      fontSize: 10.5, color: T.textFaint,
                    }}>
                      {c.code}
                    </span>
                    {value === c.code && <Check size={11} color={T.accent} strokeWidth={2.4} />}
                  </button>
                ))}
              </div>
            ))}
          </div>
        </>,
        document.body
      )}
    </div>
  );
}

/* ============================================================
   Select — einheitlicher Dropdown im Premium-Stil.
   Portal + smarte Positionierung (auf/zu), damit er nie vom
   Container abgeschnitten wird.
   Props:
     - options: [{ value, label }] oder [{ group, items: [{ value, label }] }]
     - size: 'md' (Standard, matches TextInput) | 'sm' (kompakt für Inline-Chips)
   ============================================================ */
function Select({ value, onChange, options = [], placeholder = 'Bitte wählen …', size = 'md', minMenuWidth, style }) {
  const [open, setOpen] = useState(false);
  const [menuPos, setMenuPos] = useState(null);
  const btnRef = useRef(null);

  const grouped = options.length && options[0] && 'items' in options[0];
  const flatOptions = grouped
    ? options.flatMap((g) => g.items)
    : options;
  const current = flatOptions.find((o) => String(o.value) === String(value));

  useLayoutEffect(() => {
    if (!open) return;
    const updatePos = () => {
      const el = btnRef.current;
      if (!el) return;
      const r = el.getBoundingClientRect();
      const MENU_HEIGHT = 320;
      const GAP = 6;
      const MIN_WIDTH = minMenuWidth || Math.max(r.width, 180);
      const vpW = window.innerWidth;
      const vpH = window.innerHeight;
      const spaceBelow = vpH - r.bottom - GAP - 8;
      const spaceAbove = r.top - GAP - 8;
      const openUp = spaceBelow < Math.min(MENU_HEIGHT, 240) && spaceAbove > spaceBelow;
      const width = Math.max(r.width, MIN_WIDTH);
      let left = r.left;
      if (left + width > vpW - 8) left = Math.max(8, vpW - width - 8);
      const maxH = Math.max(160, Math.min(MENU_HEIGHT, openUp ? spaceAbove : spaceBelow));
      setMenuPos({
        top: openUp ? undefined : r.bottom + GAP,
        bottom: openUp ? (vpH - r.top + GAP) : undefined,
        left, width, maxHeight: maxH,
      });
    };
    updatePos();
    window.addEventListener('resize', updatePos);
    window.addEventListener('scroll', updatePos, true);
    return () => {
      window.removeEventListener('resize', updatePos);
      window.removeEventListener('scroll', updatePos, true);
    };
  }, [open, minMenuWidth]);

  const sm = size === 'sm';
  const h = sm ? 28 : 34;
  const fs = sm ? 12.5 : 13;
  const r = sm ? 6 : 7;
  const pad = sm ? '0 10px' : '0 11px';

  return (
    <div style={{ position: 'relative', minWidth: 0, ...style }}>
      <button
        ref={btnRef}
        type="button"
        onClick={() => setOpen((o) => !o)}
        style={{
          display: 'flex', alignItems: 'center', gap: 6,
          width: '100%',
          height: h, padding: pad,
          border: `1px solid ${open ? '#94A3B8' : '#E2E8F0'}`,
          borderRadius: r,
          background: '#FFFFFF',
          fontSize: fs, color: current ? T.text : T.textFaint,
          cursor: 'pointer', fontFamily: 'inherit',
          textAlign: 'left',
          boxShadow: open ? '0 0 0 3px #F1F5F9' : 'none',
          transition: 'border-color 100ms ease, box-shadow 100ms ease',
          outline: 'none',
        }}
      >
        <span style={{
          flex: 1, minWidth: 0,
          overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap',
        }}>
          {current ? current.label : placeholder}
        </span>
        <ChevronDown size={sm ? 12 : 14} strokeWidth={2} color={T.textMuted} style={{
          transform: open ? 'rotate(180deg)' : 'none',
          transition: 'transform 120ms ease',
          flexShrink: 0,
        }} />
      </button>
      {open && menuPos && createPortal(
        <>
          <div onClick={() => setOpen(false)} style={{
            position: 'fixed', inset: 0, zIndex: 90,
          }} />
          <div style={{
            position: 'fixed',
            top: menuPos.top, bottom: menuPos.bottom,
            left: menuPos.left, width: menuPos.width,
            maxHeight: menuPos.maxHeight,
            overflowY: 'auto',
            background: '#FFFFFF',
            border: `1px solid ${T.line}`,
            borderRadius: 8,
            boxShadow: '0 12px 32px rgba(15,23,42,0.14)',
            zIndex: 91,
            padding: 6,
          }}>
            {grouped ? options.map((g) => (
              <div key={g.group} style={{ marginBottom: 4 }}>
                <div style={{
                  fontSize: 10, fontWeight: 600,
                  color: T.textFaint,
                  padding: '6px 8px 2px',
                  letterSpacing: '0.04em',
                  textTransform: 'uppercase',
                }}>
                  {g.group}
                </div>
                {g.items.map((opt) => (
                  <SelectOption key={opt.value} option={opt} selected={String(value) === String(opt.value)}
                    onPick={() => { onChange(opt.value); setOpen(false); }} />
                ))}
              </div>
            )) : options.map((opt) => (
              <SelectOption key={opt.value} option={opt} selected={String(value) === String(opt.value)}
                onPick={() => { onChange(opt.value); setOpen(false); }} />
            ))}
          </div>
        </>,
        document.body
      )}
    </div>
  );
}

function SelectOption({ option, selected, onPick }) {
  return (
    <button
      type="button"
      onClick={onPick}
      style={{
        display: 'flex', alignItems: 'center', gap: 8,
        width: '100%',
        padding: '7px 10px',
        background: selected ? T.soft : 'transparent',
        border: 'none', borderRadius: 5,
        cursor: 'pointer', fontFamily: 'inherit',
        textAlign: 'left',
      }}
      onMouseEnter={(e) => { if (!selected) e.currentTarget.style.background = T.soft; }}
      onMouseLeave={(e) => { if (!selected) e.currentTarget.style.background = 'transparent'; }}
    >
      <span style={{
        flex: 1, minWidth: 0,
        fontSize: 12.5, color: T.text,
        overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap',
      }}>
        {option.label}
      </span>
      {selected && <Check size={11} color={T.accent} strokeWidth={2.4} />}
    </button>
  );
}

/* ============================================================
   ConditionRow — eine Bedingung als Feld-Operator-Wert-Zeile.
   Value-Input variiert je nach valueType:
   - country  → CountryPicker
   - select   → Dropdown mit Options
   - boolean  → Ja/Nein-Segment
   - number   → Number-Input
   - text     → Text-Input
   ============================================================ */
function ConditionRow({ condition, onChange, onRemove }) {
  const def = CONDITION_TYPES.find((t) => t.key === condition.type) || CONDITION_TYPES[0];

  // Bedingungs-Auswahl nach Kategorie gruppieren
  const grouped = {};
  CONDITION_TYPES.forEach((t) => {
    if (!grouped[t.group]) grouped[t.group] = [];
    grouped[t.group].push(t);
  });

  return (
    <div style={{
      display: 'flex', alignItems: 'center', gap: 8,
      padding: '8px 10px',
      background: '#FFFFFF',
      border: `1px solid ${T.lineFaint}`,
      borderRadius: 8,
      flexWrap: 'wrap',
    }}>
      <div style={{ minWidth: 180, flex: '0 0 auto' }}>
        <Select
          size="sm"
          value={condition.type}
          options={Object.entries(grouped).map(([group, items]) => ({
            group,
            items: items.map((t) => ({ value: t.key, label: t.label })),
          }))}
          onChange={(v) => {
            const nd = CONDITION_TYPES.find((t) => t.key === v);
            let defaultValue = '';
            if (nd?.valueType === 'boolean') defaultValue = true;
            onChange({ ...condition, type: v, op: nd?.ops?.[0] || 'is', value: defaultValue });
          }}
        />
      </div>
      {def.valueType !== 'boolean' && (
        <div style={{ minWidth: 120, flex: '0 0 auto' }}>
          <Select
            size="sm"
            value={condition.op}
            options={def.ops.map((op) => ({ value: op, label: OP_LABELS[op] || op }))}
            onChange={(v) => onChange({ ...condition, op: v })}
          />
        </div>
      )}

      {/* Value-Input je nach Typ */}
      {def.valueType === 'country' && (
        <div style={{ flex: 1, minWidth: 160 }}>
          <CountryPicker
            value={condition.value}
            onChange={(v) => onChange({ ...condition, value: v })}
          />
        </div>
      )}
      {def.valueType === 'select' && (
        <div style={{ flex: 1, minWidth: 160 }}>
          <Select
            size="sm"
            value={condition.value || ''}
            placeholder="Bitte wählen …"
            options={(def.options || []).map((o) => ({ value: o.id, label: o.label }))}
            onChange={(v) => onChange({ ...condition, value: v })}
          />
        </div>
      )}
      {def.valueType === 'boolean' && (
        <div style={{
          display: 'inline-flex',
          padding: 2,
          background: T.soft,
          border: `1px solid ${T.line}`,
          borderRadius: 6,
          gap: 1,
        }}>
          {[
            { v: true,  label: 'ja'   },
            { v: false, label: 'nein' },
          ].map((opt) => {
            const on = condition.value === opt.v || condition.value === String(opt.v);
            return (
              <button
                key={String(opt.v)}
                type="button"
                onClick={() => onChange({ ...condition, value: opt.v })}
                style={{
                  height: 22, padding: '0 10px',
                  background: on ? '#FFFFFF' : 'transparent',
                  color: on ? T.text : T.textMuted,
                  border: 'none', borderRadius: 4,
                  fontSize: 11.5, fontWeight: on ? 600 : 500,
                  cursor: 'pointer', fontFamily: 'inherit',
                  boxShadow: on ? '0 1px 2px rgba(15,23,42,0.06)' : 'none',
                }}
              >
                {opt.label}
              </button>
            );
          })}
        </div>
      )}
      {(def.valueType === 'text' || def.valueType === 'number') && (
        <div style={{
          display: 'inline-flex', alignItems: 'center', gap: 4,
          flex: 1, minWidth: 160,
        }}>
          <input
            type={def.valueType === 'number' ? 'number' : 'text'}
            value={condition.value || ''}
            onChange={(e) => onChange({ ...condition, value: e.target.value })}
            placeholder={def.placeholder}
            style={{
              flex: 1, minWidth: 0,
              height: 28, padding: '0 10px',
              border: `1px solid ${T.line}`, borderRadius: 6,
              background: '#FFFFFF', fontSize: 12.5, color: T.text,
              outline: 'none', fontFamily: def.monospace
                ? 'ui-monospace, SFMono-Regular, Menlo, monospace'
                : 'inherit',
            }}
          />
          {def.unit && (
            <span style={{ fontSize: 12, color: T.textMuted, whiteSpace: 'nowrap' }}>{def.unit}</span>
          )}
        </div>
      )}
      <button
        type="button"
        onClick={onRemove}
        title="Bedingung entfernen"
        style={{
          width: 26, height: 26,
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
  );
}

/* ============================================================
   ActionTile — Aktion als auswählbare Kachel
   ============================================================ */
function ActionTile({ def, state, onChange }) {
  const enabled = !!state.enabled;
  const [expanded, setExpanded] = useState(enabled);

  const toggleEnabled = () => {
    const next = !enabled;
    onChange({ ...state, enabled: next });
    if (next) setExpanded(true);
  };

  return (
    <div style={{
      background: enabled ? '#FFFFFF' : T.soft,
      border: `1px solid ${enabled ? 'rgba(99,102,241,0.25)' : T.lineFaint}`,
      borderRadius: 9,
      overflow: 'hidden',
    }}>
      <button
        type="button"
        onClick={toggleEnabled}
        style={{
          display: 'flex', alignItems: 'center', gap: 10,
          width: '100%',
          padding: '10px 12px',
          background: 'transparent', border: 'none',
          cursor: 'pointer', textAlign: 'left',
          fontFamily: 'inherit',
        }}
      >
        <span style={{
          width: 28, height: 28, borderRadius: 7,
          background: enabled ? '#FFFFFF' : T.soft,
          border: `1px solid ${enabled ? T.line : T.lineFaint}`,
          display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
          flexShrink: 0,
          fontSize: 15, lineHeight: 1,
          filter: enabled ? 'none' : 'grayscale(0.35)',
        }}>
          <span style={{ transform: 'translateY(-0.5px)' }}>{def.emoji}</span>
        </span>
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{
            fontSize: 13, fontWeight: 600,
            color: enabled ? T.text : T.textBody,
            letterSpacing: '-0.005em',
          }}>
            {def.label}
          </div>
          {enabled && def.summary(state) !== def.label && (
            <div style={{
              fontSize: 11.5, color: T.accent,
              marginTop: 2, lineHeight: 1.45,
            }}>
              {def.summary(state)}
            </div>
          )}
        </div>
        <span style={{
          display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
          width: 18, height: 18, borderRadius: 4,
          background: enabled ? T.accent : '#FFFFFF',
          border: enabled ? 'none' : `1px solid ${T.line}`,
          flexShrink: 0,
        }}>
          {enabled && <Check size={11} color="#FFFFFF" strokeWidth={3} />}
        </span>
      </button>
      {enabled && (
        <div style={{
          padding: '0 12px 12px 50px',
        }}>
          {def.key === 'shippingMethod' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                {[
                  { id: 'DHL Label',        label: 'DHL Label',         hint: 'Wir erstellen das Label' },
                  { id: 'Selbstversand',    label: 'Selbstversand',     hint: 'Kunde versendet selbst' },
                  { id: 'Abholung',         label: 'Abholung',          hint: 'Kurier holt ab' },
                  { id: 'Keine Rücksendung', label: 'Nicht zurücksenden', hint: 'Kunde behält die Ware' },
                ].map((m) => {
                  const on = (state.methods || []).includes(m.id);
                  const keep = m.id === 'Keine Rücksendung';
                  return (
                    <button
                      key={m.id}
                      type="button"
                      title={m.hint}
                      onClick={() => {
                        let methods;
                        if (keep) {
                          methods = on ? [] : [m.id];
                        } else if (on) {
                          methods = (state.methods || []).filter((x) => x !== m.id);
                        } else {
                          methods = [
                            ...((state.methods || []).filter((x) => x !== 'Keine Rücksendung')),
                            m.id,
                          ];
                        }
                        onChange({ ...state, methods });
                      }}
                      style={{
                        padding: '4px 10px',
                        background: on ? '#EEF2FF' : '#FFFFFF',
                        border: `1px solid ${on ? 'rgba(99,102,241,0.35)' : T.line}`,
                        borderRadius: 6,
                        fontSize: 11.5, fontWeight: 500,
                        color: on ? '#4338CA' : T.textBody,
                        cursor: 'pointer', fontFamily: 'inherit',
                      }}
                    >
                      {m.label}
                    </button>
                  );
                })}
              </div>
              {(state.methods || []).includes('Keine Rücksendung') && (
                <div style={{
                  padding: '8px 10px',
                  background: T.soft,
                  border: `1px solid ${T.line}`,
                  borderRadius: 6,
                  fontSize: 11.5, color: T.textBody, lineHeight: 1.5,
                }}>
                  Der Kunde muss nichts zurückschicken und erhält trotzdem die gewählte Erstattung. Typisch bei defekter Ware unter Wiederbeschaffungswert oder bei Kulanz.
                </div>
              )}
            </div>
          )}
          {def.key === 'labelCount' && (
            <div style={{
              display: 'inline-flex', alignItems: 'center', gap: 8,
              padding: '6px 10px',
              background: T.soft,
              border: `1px solid ${T.lineFaint}`,
              borderRadius: 6,
              fontSize: 12,
            }}>
              <span style={{ color: T.textMuted }}>Anzahl:</span>
              <input
                type="number"
                min={1}
                value={state.count || 1}
                onChange={(e) => onChange({ ...state, count: Math.max(1, parseInt(e.target.value) || 1) })}
                style={{
                  width: 48,
                  height: 22, padding: '0 6px',
                  border: `1px solid ${T.line}`,
                  borderRadius: 4,
                  fontSize: 12, background: '#FFFFFF',
                  textAlign: 'right',
                  outline: 'none',
                  fontVariantNumeric: 'tabular-nums',
                  fontFamily: 'inherit',
                }}
              />
            </div>
          )}
          {def.key === 'addressOverride' && (
            <div style={{
              display: 'flex', flexDirection: 'column', gap: 10,
              maxWidth: 720,
            }}>
              <div>
                <FieldLabel>Firma</FieldLabel>
                <TextInput
                  value={state.company || ''}
                  onChange={(v) => onChange({ ...state, company: v })}
                  placeholder="z. B. Retourenlager GmbH"
                />
              </div>
              <div style={{
                display: 'grid',
                gridTemplateColumns: 'minmax(0, 2fr) minmax(0, 1fr)',
                columnGap: 12,
              }}>
                <div>
                  <FieldLabel>Straße &amp; Nr.</FieldLabel>
                  <TextInput
                    value={state.street || ''}
                    onChange={(v) => onChange({ ...state, street: v })}
                    placeholder="Musterstr. 1"
                  />
                </div>
                <div>
                  <FieldLabel>PLZ</FieldLabel>
                  <TextInput
                    value={state.zip || ''}
                    onChange={(v) => onChange({ ...state, zip: v })}
                    placeholder="12345"
                  />
                </div>
              </div>
              <div style={{
                display: 'grid',
                gridTemplateColumns: 'minmax(0, 1fr) minmax(0, 1fr)',
                columnGap: 12,
              }}>
                <div>
                  <FieldLabel>Stadt</FieldLabel>
                  <TextInput
                    value={state.city || ''}
                    onChange={(v) => onChange({ ...state, city: v })}
                    placeholder="Berlin"
                  />
                </div>
                <div>
                  <FieldLabel>Land</FieldLabel>
                  <CountryPicker
                    value={state.country || 'DE'}
                    onChange={(v) => onChange({ ...state, country: v })}
                  />
                </div>
              </div>
            </div>
          )}
          {def.key === 'statusSet' && (
            <div style={{ maxWidth: 360 }}>
              <Select
                value={state.status || 'registered'}
                options={Object.entries(STATUS_LABELS).map(([k, label]) => ({ value: k, label }))}
                onChange={(v) => onChange({ ...state, status: v })}
              />
            </div>
          )}
          {def.key === 'internalNote' && (
            <TextArea
              value={state.note || ''}
              onChange={(v) => onChange({ ...state, note: v })}
              placeholder="Interne Notiz für das Team …"
              rows={2}
            />
          )}
          {def.key === 'lastChanceLevel' && (() => {
            let lcLevels = [];
            try {
              const raw = localStorage.getItem('returns_portal_last_chance');
              if (raw) {
                const parsed = JSON.parse(raw);
                lcLevels = (parsed?.levels || [])
                  .filter((l) => l.aktiv)
                  .map((l, i) => ({
                    value: l.id,
                    label: `Level ${i + 1} · ${l.prozent} % Rabatt`,
                    prozent: l.prozent,
                  }));
              }
            } catch {}
            if (lcLevels.length === 0) {
              return (
                <div style={{
                  padding: '10px 12px',
                  background: T.soft,
                  border: `1px solid ${T.line}`,
                  borderRadius: 7,
                  fontSize: 11.5, color: T.textBody, lineHeight: 1.5,
                }}>
                  Keine aktiven Last-Chance-Level gefunden. Lege zuerst unter{' '}
                  <a href="/ReturnsLastChance" style={{ color: T.accent, fontWeight: 600 }}>
                    Einstellungen → Last-Chance-Angebote
                  </a>{' '}
                  mindestens ein Level an.
                </div>
              );
            }
            return (
              <div style={{ maxWidth: 360 }}>
                <Select
                  value={state.levelId || ''}
                  placeholder="Level wählen …"
                  options={lcLevels}
                  onChange={(v) => {
                    const picked = lcLevels.find((l) => l.value === v);
                    onChange({
                      ...state,
                      levelId: v,
                      levelLabel: picked ? `${picked.prozent} %` : '',
                    });
                  }}
                />
              </div>
            );
          })()}
        </div>
      )}
    </div>
  );
}

/* ============================================================
   InlineTest — lebendiger Test direkt in der Regel-Card
   ============================================================ */
function InlineTest({ rule }) {
  const [order, setOrder] = useState({
    country: 'DE',
    reason: 'defective',
    itemValue: 120,
    orderTotal: 250,
    orderAge: 7,
    paymentMethod: 'paypal',
    orderTag: '',
    productTag: '',
    productSku: '',
    productCollection: '',
    itemOnSale: false,
    customerTag: '',
    customerReturnCount: 0,
    customerOrderCount: 3,
    isRecurring: false,
  });

  // Nur Bedingungs-Typen rendern, die in der aktuellen Regel verwendet werden.
  const usedTypes = Array.from(new Set((rule.conditions || []).map((c) => c.type)));
  const visibleFields = usedTypes.length === 0
    ? ['country', 'reason', 'itemValue', 'orderTotal'] // Default-Ansicht
    : usedTypes;

  const evalCondition = (cond) => {
    const got = order[cond.type];
    const v = cond.value;
    // Boolean-Spezialfall
    const def = CONDITION_TYPES.find((t) => t.key === cond.type);
    if (def?.valueType === 'boolean') {
      return !!got === (v === true || v === 'true');
    }
    if (got === undefined || got === '') return false;
    if (cond.op === 'is')       return String(got).toLowerCase() === String(v).toLowerCase();
    if (cond.op === 'not')      return String(got).toLowerCase() !== String(v).toLowerCase();
    if (cond.op === 'contains') return String(got).toLowerCase().includes(String(v).toLowerCase());
    if (cond.op === 'gt')       return Number(got) > Number(v);
    if (cond.op === 'lt')       return Number(got) < Number(v);
    if (cond.op === 'eq')       return Number(got) === Number(v);
    return false;
  };
  const conditions = rule.conditions || [];
  const matches = conditions.length === 0 || conditions.every(evalCondition);
  const enabledActions = Object.entries(rule.actions || {}).filter(([, v]) => v?.enabled);

  return (
    <div style={{
      background: T.soft,
      border: `1px solid ${T.lineFaint}`,
      borderRadius: 9,
      padding: 14,
    }}>
      <div style={{
        display: 'flex', alignItems: 'center', gap: 6,
        marginBottom: 10,
      }}>
        <Play size={12} color={T.textMuted} strokeWidth={2} />
        <div style={{ fontSize: 12.5, fontWeight: 600, color: T.text }}>
          Live-Test mit Beispiel-Bestellung
        </div>
      </div>
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
        gap: 8,
        marginBottom: 10,
      }}>
        {visibleFields.map((key) => {
          const def = CONDITION_TYPES.find((t) => t.key === key);
          if (!def) return null;
          const current = order[key];
          const update = (v) => setOrder({ ...order, [key]: v });
          return (
            <div key={key}>
              <FieldLabel>{def.label}{def.unit ? ` (${def.unit})` : ''}</FieldLabel>
              {def.valueType === 'country' && (
                <CountryPicker value={current} onChange={update} />
              )}
              {def.valueType === 'select' && (
                <Select
                  size="sm"
                  value={current || ''}
                  placeholder="—"
                  options={(def.options || []).map((o) => ({ value: o.id, label: o.label }))}
                  onChange={update}
                />
              )}
              {def.valueType === 'boolean' && (
                <div style={{
                  display: 'inline-flex',
                  padding: 2,
                  background: '#FFFFFF',
                  border: `1px solid ${T.line}`,
                  borderRadius: 6,
                  gap: 1,
                }}>
                  {[{v:true,l:'ja'},{v:false,l:'nein'}].map((o) => (
                    <button
                      key={String(o.v)}
                      type="button"
                      onClick={() => update(o.v)}
                      style={{
                        height: 22, padding: '0 10px',
                        background: current === o.v ? T.soft : 'transparent',
                        color: current === o.v ? T.text : T.textMuted,
                        border: 'none', borderRadius: 4,
                        fontSize: 11.5, fontWeight: current === o.v ? 600 : 500,
                        cursor: 'pointer', fontFamily: 'inherit',
                      }}
                    >
                      {o.l}
                    </button>
                  ))}
                </div>
              )}
              {(def.valueType === 'text' || def.valueType === 'number') && (
                <TextInput
                  value={current ?? ''}
                  onChange={(v) => update(def.valueType === 'number' ? (parseFloat(v) || 0) : v)}
                />
              )}
            </div>
          );
        })}
      </div>
      <div style={{
        display: 'flex', alignItems: 'center', gap: 10,
        padding: '10px 12px',
        background: T.soft,
        border: `1px solid ${T.line}`,
        borderRadius: 8,
      }}>
        <span style={{
          width: 22, height: 22, borderRadius: '50%',
          background: matches ? '#10B981' : '#DC2626',
          color: '#FFFFFF',
          display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
          fontSize: 12, fontWeight: 700,
          flexShrink: 0,
        }}>
          {matches ? '✓' : '×'}
        </span>
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{
            fontSize: 12.5, fontWeight: 600,
            color: T.text,
          }}>
            {matches ? 'Regel trifft zu' : 'Regel trifft nicht zu'}
          </div>
          <div style={{
            fontSize: 11, color: T.textMuted,
            marginTop: 2, lineHeight: 1.5,
          }}>
            {matches
              ? enabledActions.length > 0
                ? `${enabledActions.length} Aktion${enabledActions.length === 1 ? '' : 'en'} würde${enabledActions.length === 1 ? '' : 'n'} ausgelöst.`
                : 'Regel greift — aber keine Aktion konfiguriert.'
              : 'Mindestens eine Bedingung trifft nicht zu.'}
          </div>
        </div>
      </div>
    </div>
  );
}

/* ============================================================
   DeleteRuleDialog — In-App-Bestätigung im DeleteCustomerDialog-
   Stil: Icon-Box rot, klare Beschreibung, roter Löschen-Button.
   ============================================================ */
function DeleteRuleDialog({ ruleName, onClose, onConfirm }) {
  const [loading, setLoading] = useState(false);
  const handleConfirm = async () => {
    setLoading(true);
    try { await onConfirm(); } finally { setLoading(false); }
  };
  return (
    <>
      <div
        onClick={onClose}
        style={{ position: 'fixed', inset: 0, background: 'rgba(15,23,42,0.35)', zIndex: 1000 }}
      />
      <div
        role="dialog"
        style={{
          position: 'fixed', top: '50%', left: '50%', transform: 'translate(-50%,-50%)',
          width: 'min(460px, 92vw)',
          background: '#FFFFFF',
          border: '1px solid #E2E8F0', borderRadius: 12,
          boxShadow: '0 1px 2px rgba(15,23,42,0.04), 0 12px 32px rgba(15,23,42,0.12)',
          zIndex: 1001, overflow: 'hidden',
        }}
      >
        <div style={{ padding: 20 }}>
          <div style={{ display: 'flex', gap: 14, alignItems: 'flex-start' }}>
            <div style={{
              width: 36, height: 36, borderRadius: 10, flexShrink: 0,
              background: '#FEF2F2',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
            }}>
              <AlertTriangle size={18} color="#DC2626" strokeWidth={2} />
            </div>
            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={{ fontSize: 15, fontWeight: 600, color: '#0F172A' }}>
                Regel löschen?
              </div>
              <div style={{ fontSize: 13, color: '#64748B', lineHeight: 1.55, marginTop: 6 }}>
                Die Regel <strong style={{ color: '#0F172A' }}>
                  „{ruleName || 'Unbenannt'}"
                </strong> wird entfernt. Bestehende Retouren sind nicht betroffen —
                ab jetzt wird die Regel aber nicht mehr angewendet.
              </div>
              <div style={{
                marginTop: 14,
                padding: '10px 12px',
                background: T.soft,
                border: `1px solid ${T.line}`,
                borderRadius: 8,
                fontSize: 12, color: T.textBody, lineHeight: 1.5,
              }}>
                Diese Aktion kann <strong style={{ color: T.text }}>nicht rückgängig</strong> gemacht werden.
              </div>
            </div>
          </div>
          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8, marginTop: 22 }}>
            <button
              type="button"
              onClick={onClose}
              disabled={loading}
              style={{
                padding: '8px 16px', fontSize: 13, fontWeight: 500,
                color: '#334155', background: '#FFFFFF',
                border: '1px solid #E2E8F0', borderRadius: 8,
                cursor: loading ? 'default' : 'pointer', opacity: loading ? 0.5 : 1,
                fontFamily: 'inherit',
              }}
            >
              Abbrechen
            </button>
            <button
              type="button"
              onClick={handleConfirm}
              disabled={loading}
              style={{
                padding: '8px 16px', fontSize: 13, fontWeight: 500,
                color: '#FFFFFF', background: loading ? '#FCA5A5' : '#DC2626',
                border: 'none', borderRadius: 8,
                cursor: loading ? 'default' : 'pointer',
                fontFamily: 'inherit',
              }}
            >
              {loading ? 'Wird gelöscht …' : 'Endgültig löschen'}
            </button>
          </div>
        </div>
      </div>
    </>
  );
}

/* ============================================================
   RuleCard — kollabierbare Regel-Karte mit Summary + Editor
   ============================================================ */
function RuleCard({ rule, index, open, onToggleOpen, onUpdate, onDuplicate, onDelete }) {
  const [showTest, setShowTest] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);

  const updateAction = (key, next) => {
    onUpdate({
      ...rule,
      actions: { ...(rule.actions || {}), [key]: next },
    });
  };

  return (
    <div style={{
      background: '#FFFFFF',
      border: `1px solid ${open ? 'rgba(99,102,241,0.35)' : T.line}`,
      borderRadius: 10,
      boxShadow: '0 1px 2px rgba(15,23,42,0.02)',
      overflow: 'hidden',
      transition: 'border-color 120ms ease',
    }}>
      {/* Kopfzeile */}
      <div style={{
        display: 'flex', alignItems: 'center', gap: 10,
        padding: '14px 16px',
        background: rule.aktiv ? '#FFFFFF' : T.soft,
        opacity: rule.aktiv ? 1 : 0.75,
      }}>
        <GripVertical
          size={14} color={T.textFaint} strokeWidth={1.8}
          style={{ cursor: 'grab', flexShrink: 0 }}
        />
        <span style={{
          width: 22, height: 22, borderRadius: 5,
          background: T.soft,
          color: T.accent,
          display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
          fontSize: 11, fontWeight: 700,
          flexShrink: 0,
          border: `1px solid ${T.lineFaint}`,
          fontVariantNumeric: 'tabular-nums',
        }}>
          {index + 1}
        </span>
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{
            fontSize: 13, fontWeight: 600, color: T.text,
            letterSpacing: '-0.005em',
            overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap',
            marginBottom: 4,
          }}>
            {rule.name || 'Unbenannte Regel'}
          </div>
          <RuleSentence rule={rule} />
        </div>
        <ToggleCheck
          checked={!!rule.aktiv}
          onChange={(v) => onUpdate({ ...rule, aktiv: v })}
        />
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            setConfirmDelete(true);
          }}
          title="Regel löschen"
          style={{
            width: 28, height: 28,
            display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
            background: 'transparent', border: `1px solid ${T.line}`, borderRadius: 6,
            color: T.textFaint, cursor: 'pointer',
          }}
          onMouseEnter={(e) => { e.currentTarget.style.borderColor = '#FCA5A5'; e.currentTarget.style.color = '#DC2626'; }}
          onMouseLeave={(e) => { e.currentTarget.style.borderColor = T.line; e.currentTarget.style.color = T.textFaint; }}
        >
          <Trash2 size={12} strokeWidth={2} />
        </button>
        <button
          type="button"
          onClick={onToggleOpen}
          title={open ? 'Schließen' : 'Bearbeiten'}
          style={{
            width: 28, height: 28,
            display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
            background: 'transparent', border: `1px solid ${T.line}`, borderRadius: 6,
            color: T.textMuted, cursor: 'pointer',
          }}
          onMouseEnter={(e) => { e.currentTarget.style.background = T.soft; }}
          onMouseLeave={(e) => { e.currentTarget.style.background = 'transparent'; }}
        >
          <ChevronDown
            size={13} strokeWidth={2}
            style={{ transform: open ? 'rotate(180deg)' : 'none', transition: 'transform 150ms ease' }}
          />
        </button>
      </div>

      {/* Editor */}
      {open && (
        <div style={{
          padding: 18,
          borderTop: `1px solid ${T.lineFaint}`,
          display: 'flex', flexDirection: 'column', gap: 18,
        }}>
          {/* Name + Beschreibung */}
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'minmax(0, 1fr) auto',
            gap: 10, alignItems: 'flex-start',
          }}>
            <div>
              <FieldLabel>Name</FieldLabel>
              <TextInput
                value={rule.name}
                onChange={(v) => onUpdate({ ...rule, name: v })}
                placeholder="z. B. Defekte direkt bearbeiten"
              />
            </div>
            <div style={{ display: 'inline-flex', gap: 6, marginTop: 22 }}>
              <button
                type="button"
                onClick={onDuplicate}
                title="Regel duplizieren"
                style={{
                  display: 'inline-flex', alignItems: 'center', gap: 4,
                  height: 34, padding: '0 10px',
                  background: '#FFFFFF', border: `1px solid ${T.line}`, borderRadius: 7,
                  fontSize: 12, color: T.textMuted, cursor: 'pointer',
                  fontFamily: 'inherit',
                }}
                onMouseEnter={(e) => { e.currentTarget.style.background = T.soft; }}
                onMouseLeave={(e) => { e.currentTarget.style.background = '#FFFFFF'; }}
              >
                <Copy size={12} strokeWidth={2} />
                Duplizieren
              </button>
              <button
                type="button"
                onClick={() => setConfirmDelete(true)}
                title="Regel löschen"
                style={{
                  display: 'inline-flex', alignItems: 'center', gap: 4,
                  height: 34, padding: '0 10px',
                  background: '#FFFFFF', border: `1px solid ${T.line}`, borderRadius: 7,
                  fontSize: 12, color: T.textMuted, cursor: 'pointer',
                  fontFamily: 'inherit',
                }}
                onMouseEnter={(e) => { e.currentTarget.style.borderColor = '#FCA5A5'; e.currentTarget.style.color = '#DC2626'; }}
                onMouseLeave={(e) => { e.currentTarget.style.borderColor = T.line; e.currentTarget.style.color = T.textMuted; }}
              >
                <Trash2 size={12} strokeWidth={2} />
                Löschen
              </button>
            </div>
          </div>

          {/* WENN */}
          <div>
            <div style={{
              display: 'flex', alignItems: 'center', gap: 6,
              marginBottom: 8,
            }}>
              <span style={{
                fontSize: 11, fontWeight: 700,
                color: T.accent,
                letterSpacing: '0.04em',
                background: '#EEF2FF',
                border: '1px solid rgba(99,102,241,0.22)',
                padding: '2px 8px',
                borderRadius: 4,
              }}>
                WENN
              </span>
              <span style={{ fontSize: 11.5, color: T.textMuted }}>
                Bedingungen (alle müssen zutreffen)
              </span>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
              {(rule.conditions || []).length === 0 ? (
                /* Empty-State: Button IST der Platzhalter — kein doppeltes Element */
                <button
                  type="button"
                  onClick={() => {
                    const first = CONDITION_TYPES[0];
                    onUpdate({
                      ...rule,
                      conditions: [{ type: first.key, op: first.ops[0], value: '' }],
                    });
                  }}
                  style={{
                    display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8,
                    padding: '16px',
                    background: T.soft,
                    border: `1px dashed ${T.line}`,
                    borderRadius: 8,
                    fontSize: 12.5, fontWeight: 500,
                    color: T.textMuted, cursor: 'pointer',
                    fontFamily: 'inherit',
                    transition: 'background 120ms ease, border-color 120ms ease, color 120ms ease',
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.background = '#FFFFFF';
                    e.currentTarget.style.borderColor = 'rgba(99,102,241,0.35)';
                    e.currentTarget.style.color = T.accent;
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.background = T.soft;
                    e.currentTarget.style.borderColor = T.line;
                    e.currentTarget.style.color = T.textMuted;
                  }}
                >
                  <Plus size={13} strokeWidth={2.4} />
                  Bedingung hinzufügen — sonst greift die Regel immer
                </button>
              ) : (
                <>
                  {rule.conditions.map((c, idx) => (
                    <ConditionRow
                      key={idx}
                      condition={c}
                      onChange={(nc) => {
                        const next = [...rule.conditions];
                        next[idx] = nc;
                        onUpdate({ ...rule, conditions: next });
                      }}
                      onRemove={() => {
                        const next = rule.conditions.filter((_, i) => i !== idx);
                        onUpdate({ ...rule, conditions: next });
                      }}
                    />
                  ))}
                  <button
                    type="button"
                    onClick={() => {
                      const first = CONDITION_TYPES[0];
                      onUpdate({
                        ...rule,
                        conditions: [
                          ...(rule.conditions || []),
                          { type: first.key, op: first.ops[0], value: '' },
                        ],
                      });
                    }}
                    style={{
                      display: 'inline-flex', alignItems: 'center', gap: 5,
                      alignSelf: 'flex-start',
                      height: 28, padding: '0 10px',
                      background: '#FFFFFF',
                      border: `1px dashed ${T.line}`,
                      borderRadius: 6,
                      fontSize: 12, fontWeight: 500,
                      color: T.textMuted, cursor: 'pointer',
                      fontFamily: 'inherit',
                    }}
                    onMouseEnter={(e) => { e.currentTarget.style.background = T.soft; e.currentTarget.style.color = T.text; }}
                    onMouseLeave={(e) => { e.currentTarget.style.background = '#FFFFFF'; e.currentTarget.style.color = T.textMuted; }}
                  >
                    <Plus size={11} strokeWidth={2.4} />
                    Weitere Bedingung
                  </button>
                </>
              )}
            </div>
          </div>

          {/* DANN */}
          <div>
            <div style={{
              display: 'flex', alignItems: 'center', gap: 6,
              marginBottom: 8,
            }}>
              <span style={{
                fontSize: 11, fontWeight: 700,
                color: '#047857',
                letterSpacing: '0.04em',
                background: '#ECFDF5',
                border: '1px solid rgba(5,150,105,0.22)',
                padding: '2px 8px',
                borderRadius: 4,
              }}>
                DANN
              </span>
              <span style={{ fontSize: 11.5, color: T.textMuted }}>
                Aktionen, die bei Treffer ausgeführt werden
              </span>
            </div>
            <div style={{
              display: 'flex', flexDirection: 'column', gap: 8,
            }}>
              {ACTION_DEFS.map((def) => (
                <ActionTile
                  key={def.key}
                  def={def}
                  state={rule.actions?.[def.key] || {}}
                  onChange={(next) => updateAction(def.key, next)}
                />
              ))}
            </div>
          </div>

          {/* Live-Test */}
          <div>
            <button
              type="button"
              onClick={() => setShowTest((s) => !s)}
              style={{
                display: 'inline-flex', alignItems: 'center', gap: 6,
                height: 28, padding: '0 10px',
                background: showTest ? '#EEF2FF' : '#FFFFFF',
                border: `1px solid ${showTest ? 'rgba(99,102,241,0.35)' : T.line}`,
                borderRadius: 6,
                fontSize: 12, fontWeight: 500,
                color: showTest ? T.accent : T.textBody,
                cursor: 'pointer',
                fontFamily: 'inherit',
              }}
            >
              <Play size={11} strokeWidth={2} />
              {showTest ? 'Test ausblenden' : 'Regel testen'}
            </button>
            {showTest && (
              <div style={{ marginTop: 10 }}>
                <InlineTest rule={rule} />
              </div>
            )}
          </div>
        </div>
      )}
      {confirmDelete && (
        <DeleteRuleDialog
          ruleName={rule.name}
          onClose={() => setConfirmDelete(false)}
          onConfirm={async () => {
            setConfirmDelete(false);
            onDelete();
          }}
        />
      )}
    </div>
  );
}

/* ============================================================
   MAIN
   ============================================================ */
export default function ReturnsRules() {
  const qc = useQueryClient();
  const ws = useWorkspace();

  const data = useQuery({
    queryKey: ['rps', ws.data?.id],
    enabled: !!ws.data?.id,
    queryFn: async () => (await api.entities.ReturnsPortalSettings.filter({ workspace_id: ws.data.id }))[0],
  });

  const [rules, setRules] = useState([]);
  const [openId, setOpenId] = useState(null);

  useEffect(() => {
    const local = loadLocal();
    if (local?.rules?.length) setRules(local.rules);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (Array.isArray(data.data?.rules) && data.data.rules.length) {
      setRules(data.data.rules);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [data.data?.id]);

  const addFromTemplate = (tpl) => {
    const rule = tpl.build();
    setRules((rs) => [...rs, rule]);
    setOpenId(rule.id);
    toast.success(`Regel aus Vorlage „${tpl.title}" erstellt`);
  };

  const addBlank = () => {
    const rule = buildRule({ name: `Regel ${rules.length + 1}` });
    setRules((rs) => [...rs, rule]);
    setOpenId(rule.id);
  };

  const updateRule = (id, next) => {
    setRules((rs) => rs.map((r) => r.id === id ? next : r));
  };
  const duplicateRule = (id) => {
    const r = rules.find((x) => x.id === id);
    if (!r) return;
    const copy = { ...JSON.parse(JSON.stringify(r)), id: `r_${Date.now()}`, name: `${r.name} (Kopie)` };
    setRules((rs) => [...rs, copy]);
    setOpenId(copy.id);
  };
  const removeRule = (id) => {
    setRules((rs) => rs.filter((r) => r.id !== id));
    if (openId === id) setOpenId(null);
  };

  const save = useMutation({
    mutationFn: async () => {
      saveLocalObj({ rules });
      try {
        window.dispatchEvent(new CustomEvent('returns-portal:settings-updated', {
          detail: { rules },
        }));
      } catch {}
      let wid = ws.data?.id;
      if (!wid) return { local: true };
      try {
        const payload = { rules };
        if (data.data) await api.entities.ReturnsPortalSettings.update(data.data.id, payload);
        else await api.entities.ReturnsPortalSettings.create({ ...payload, workspace_id: wid });
        return { local: true, remote: true };
      } catch {
        return { local: true, remote: false };
      }
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['rps', ws.data?.id] });
      baselineRef.current = JSON.stringify(rules);
      toast.success('Regeln gespeichert');
    },
    onError: (err) => toast.error(err?.message || 'Speichern fehlgeschlagen'),
  });

  const baselineRef = useRef(null);
  if (baselineRef.current === null) baselineRef.current = JSON.stringify(rules);
  const hasChanges = JSON.stringify(rules) !== baselineRef.current;

  const activeCount = rules.filter((r) => r.aktiv).length;
  const hasRules = rules.length > 0;
  const [templatesExpanded, setTemplatesExpanded] = useState(!hasRules);
  useEffect(() => { if (!hasRules) setTemplatesExpanded(true); }, [hasRules]);

  return (
    <SettingsPageShell
      eyebrow="Einstellungen · Automatisierung"
      title="Regeln"
      description="Wenn-Dann-Automatisierungen für deine Retouren — als lesbare Sätze, nicht als Formular."
      onSave={() => save.mutate()}
      isSaving={save.isPending}
      hasChanges={hasChanges}
    >
      <div style={{ display: 'flex', flexDirection: 'column', gap: 22 }}>

        {/* VORLAGEN — automatisch offen solange keine Regel existiert,
            danach kollabiert und optional wieder ausklappbar. */}
        <SettingsSection
          title="Vorlagen"
          description={
            hasRules
              ? 'Weitere Vorlage als Regel übernehmen.'
              : 'Häufige Regeln mit einem Klick übernehmen — danach beliebig anpassen.'
          }
          action={
            hasRules ? (
              <button
                type="button"
                onClick={() => setTemplatesExpanded((s) => !s)}
                style={{
                  display: 'inline-flex', alignItems: 'center', gap: 4,
                  height: 26, padding: '0 10px',
                  background: 'transparent',
                  border: `1px solid ${T.line}`,
                  borderRadius: 6,
                  fontSize: 11.5, fontWeight: 500,
                  color: T.textMuted, cursor: 'pointer',
                  fontFamily: 'inherit',
                }}
                onMouseEnter={(e) => { e.currentTarget.style.background = T.soft; }}
                onMouseLeave={(e) => { e.currentTarget.style.background = 'transparent'; }}
              >
                <ChevronDown
                  size={11} strokeWidth={2}
                  style={{ transform: templatesExpanded ? 'rotate(180deg)' : 'none', transition: 'transform 150ms ease' }}
                />
                {templatesExpanded ? 'Vorlagen ausblenden' : 'Vorlagen anzeigen'}
              </button>
            ) : null
          }
        >
          {templatesExpanded && (
            <div style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))',
              gap: 8,
            }}>
              {TEMPLATES.map((t) => (
                <TemplateTile
                  key={t.id}
                  template={t}
                  onUse={() => addFromTemplate(t)}
                />
              ))}
            </div>
          )}
        </SettingsSection>

        {/* MEINE REGELN */}
        <SettingsSection
          title={
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>
              Meine Regeln
              <Badge tone={activeCount > 0 ? 'green' : 'neutral'}>
                {activeCount} aktiv
              </Badge>
            </span>
          }
          description="Regel anklicken zum Bearbeiten — Reihenfolge per Drag bestimmt die Priorität."
          action={
            <button
              type="button"
              onClick={addBlank}
              style={{
                display: 'inline-flex', alignItems: 'center', gap: 5,
                height: 30, padding: '0 12px',
                background: '#FFFFFF',
                border: `1px solid ${T.line}`,
                borderRadius: 7,
                fontSize: 12, fontWeight: 500,
                color: T.textBody,
                cursor: 'pointer',
                fontFamily: 'inherit',
              }}
              onMouseEnter={(e) => (e.currentTarget.style.background = T.soft)}
              onMouseLeave={(e) => (e.currentTarget.style.background = '#FFFFFF')}
            >
              <Plus size={12} strokeWidth={2} />
              Leere Regel
            </button>
          }
        >
          {rules.length === 0 ? (
            <SettingsIsland padding={28}>
              <div style={{
                display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8,
                textAlign: 'center',
              }}>
                <Wand2 size={20} color={T.textFaint} strokeWidth={1.5} />
                <div style={{ fontSize: 13, fontWeight: 600, color: T.text }}>
                  Noch keine Regeln
                </div>
                <div style={{
                  fontSize: 12, color: T.textMuted, lineHeight: 1.5,
                  maxWidth: 380,
                }}>
                  Nutze eine Vorlage oben als Startpunkt, oder lege eine leere Regel an.
                </div>
              </div>
            </SettingsIsland>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              {rules.map((r, i) => (
                <RuleCard
                  key={r.id}
                  rule={r}
                  index={i}
                  open={openId === r.id}
                  onToggleOpen={() => setOpenId(openId === r.id ? null : r.id)}
                  onUpdate={(next) => updateRule(r.id, next)}
                  onDuplicate={() => duplicateRule(r.id)}
                  onDelete={() => removeRule(r.id)}
                />
              ))}
            </div>
          )}
        </SettingsSection>
      </div>
    </SettingsPageShell>
  );
}
