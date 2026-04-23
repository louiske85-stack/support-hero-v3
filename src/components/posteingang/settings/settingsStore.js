// Zentrale Storage-Helpers für alle Posteingang-Settings-Bereiche.
// Jede Sub-Settings-Section hat eigenen Key, alle werden im localStorage abgelegt.

const PREFIX = 'sh_pi_';

function load(key, fallback) {
  try {
    const raw = localStorage.getItem(PREFIX + key);
    if (!raw) return fallback;
    return JSON.parse(raw);
  } catch (_) { return fallback; }
}

function save(key, value) {
  try { localStorage.setItem(PREFIX + key, JSON.stringify(value)); } catch (_) {}
}

// ─── Custom Conversation Fields ─────────────────────────────────────────────
const DEFAULT_CONVERSATION_FIELDS = [
  { key: 'order_number',     label: 'Bestellnummer',        type: 'string', required: false, agentEditable: true },
  { key: 'reason_return',    label: 'Retoure-Grund',         type: 'select', options: ['Defekt', 'Gefällt nicht', 'Falsch bestellt', 'Sonstiges'], required: false, agentEditable: true },
  { key: 'reason_cancel',    label: 'Storno-Grund',          type: 'select', options: ['Zu teuer', 'Woanders bestellt', 'Doch nicht gebraucht', 'Lieferzeit zu lang'], required: false, agentEditable: true },
  { key: 'new_address',      label: 'Neue Liefer-Adresse',   type: 'textarea', required: false, agentEditable: true },
  { key: 'updated_delivery', label: 'Neues Liefer-Datum',    type: 'date', required: false, agentEditable: true },
];
export const loadConvFields = () => load('conv_fields_v1', DEFAULT_CONVERSATION_FIELDS);
export const saveConvFields = (v) => save('conv_fields_v1', v);

// ─── Custom Customer Fields ─────────────────────────────────────────────────
const DEFAULT_CUSTOMER_FIELDS = [
  { key: 'vip',          label: 'VIP-Kunde',         type: 'bool',   required: false, agentEditable: true },
  { key: 'segment',      label: 'Segment',            type: 'select', options: ['Neu', 'Stammkunde', 'Premium', 'B2B'], required: false, agentEditable: true },
  { key: 'birthday',     label: 'Geburtstag',         type: 'date',   required: false, agentEditable: true },
];
export const loadCustomerFields = () => load('customer_fields_v1', DEFAULT_CUSTOMER_FIELDS);
export const saveCustomerFields = (v) => save('customer_fields_v1', v);

// ─── Agent Forms ─────────────────────────────────────────────────────────────
const DEFAULT_FORMS = [
  {
    id: 'f-refund',
    name: 'Erstattung',
    description: 'Pflichtfelder für eine Rückerstattung',
    triggerOn: 'close',
    fields: [
      { key: 'refund_reason', label: 'Erstattungs-Grund', type: 'select', options: ['Defekt', 'Falsch geliefert', 'Kundenwunsch', 'Kulanz'], required: true },
      { key: 'refund_amount', label: 'Betrag (€)',         type: 'number', required: true },
      { key: 'refund_method', label: 'Methode',             type: 'select', options: ['Originalzahlungsmittel', 'Gutschein', 'Überweisung'], required: true },
      { key: 'refund_note',   label: 'Interne Notiz',       type: 'textarea', required: false },
    ],
  },
  {
    id: 'f-damage',
    name: 'Defekt-Report',
    description: 'Bei Defekt-Meldung ausfüllen',
    triggerOn: 'tag:defekt',
    fields: [
      { key: 'damage_type',       label: 'Art des Defekts',   type: 'select', options: ['Produktionsfehler', 'Transportschaden', 'Gebrauchsspur', 'Fehlende Teile'], required: true },
      { key: 'damage_photo_url',  label: 'Foto-URL',            type: 'string', required: true },
      { key: 'supplier_notified', label: 'Lieferant informiert', type: 'bool',   required: false },
    ],
  },
];
export const loadForms = () => load('forms_v1', DEFAULT_FORMS);
export const saveForms = (v) => save('forms_v1', v);

// ─── Topic-Library (für Conv-Kategorisierung) ───────────────────────────────
const DEFAULT_TOPICS = [
  { key: 'versand',       label: 'Versand & Lieferung',   color: '#3B82F6' },
  { key: 'retoure',       label: 'Retoure & Umtausch',    color: '#8B5CF6' },
  { key: 'zahlung',       label: 'Zahlung & Refund',      color: '#10B981' },
  { key: 'produkt',       label: 'Produkt-Beratung',      color: '#F59E0B' },
  { key: 'account',       label: 'Account & Login',       color: '#EC4899' },
  { key: 'abo',           label: 'Abos & Subscriptions',  color: '#14B8A6' },
  { key: 'beschwerde',    label: 'Beschwerde',            color: '#EF4444' },
  { key: 'feedback',      label: 'Feedback',              color: '#6366F1' },
];
export const loadTopics = () => load('topics_v1', DEFAULT_TOPICS);
export const saveTopics = (v) => save('topics_v1', v);

// ─── CSAT ────────────────────────────────────────────────────────────────────
const DEFAULT_CSAT = {
  enabled: false,
  triggerOn: 'close',
  delayMinutes: 0,
  scale: 'stars_5',             // stars_5 / thumbs / nps_10
  introText: 'Wie zufrieden warst du mit unserem Service?',
  followupOnLow: true,
  followupMinScore: 3,
};
export const loadCsat = () => load('csat_v1', DEFAULT_CSAT);
export const saveCsat = (v) => save('csat_v1', v);

// ─── Assignment-Engine ──────────────────────────────────────────────────────
const DEFAULT_ASSIGNMENT = {
  method: 'manual',             // manual / balanced / round_robin
  assignOnFirstMessage: true,
  reassignOnReplyIfOffline: false,
  notifyAllAgents: false,
  chatCapacity: 4,
  ticketCapacity: 10,
  chatFirstResponseMin: 5,
  ticketFirstResponseDays: 1,
};
export const loadAssignment = () => load('assignment_v1', DEFAULT_ASSIGNMENT);
export const saveAssignment = (v) => save('assignment_v1', v);

// ─── Business Hours + Shifts ────────────────────────────────────────────────
const DEFAULT_BUSINESS_HOURS = {
  timezone: 'Europe/Berlin',
  days: {
    mo: { enabled: true, from: '09:00', to: '18:00' },
    di: { enabled: true, from: '09:00', to: '18:00' },
    mi: { enabled: true, from: '09:00', to: '18:00' },
    do: { enabled: true, from: '09:00', to: '18:00' },
    fr: { enabled: true, from: '09:00', to: '17:00' },
    sa: { enabled: false, from: '10:00', to: '14:00' },
    so: { enabled: false, from: '10:00', to: '14:00' },
  },
  holidaysText: 'Karfreitag, Ostermontag, 1. Mai, 3. Oktober, 25.-26. Dezember',
};
export const loadBusinessHours = () => load('business_hours_v1', DEFAULT_BUSINESS_HOURS);
export const saveBusinessHours = (v) => save('business_hours_v1', v);

const DEFAULT_SHIFTS = [
  { id: 's-early',  label: 'Frühschicht', agent: 'Louis K.',    days: ['mo','di','mi','do','fr'], from: '08:00', to: '14:00' },
  { id: 's-late',   label: 'Spätschicht', agent: 'Sarah K.',     days: ['mo','di','mi','do','fr'], from: '14:00', to: '20:00' },
  { id: 's-weekend',label: 'Wochenende',   agent: 'On-Call',     days: ['sa','so'],                from: '10:00', to: '16:00' },
];
export const loadShifts = () => load('shifts_v1', DEFAULT_SHIFTS);
export const saveShifts = (v) => save('shifts_v1', v);

// ─── Brands (Multi-Brand-Workspace) ─────────────────────────────────────────
const DEFAULT_BRANDS = [
  { id: 'b-alovo', name: 'Alovo',    primaryColor: '#645CFF', fromEmail: 'support@alovo.de',    active: true },
];
export const loadBrands = () => load('brands_v1', DEFAULT_BRANDS);
export const saveBrands = (v) => save('brands_v1', v);

// ─── HTTP Webhooks ──────────────────────────────────────────────────────────
const DEFAULT_WEBHOOKS = [];
export const loadWebhooks = () => load('webhooks_v1', DEFAULT_WEBHOOKS);
export const saveWebhooks = (v) => save('webhooks_v1', v);

// ─── Audit Logs (Mock) ──────────────────────────────────────────────────────
const DEFAULT_AUDIT_LOGS = [
  { id: 'a1', when: Date.now() - 2 * 60 * 60 * 1000,      actor: 'Louis K.',  action: 'Regel erstellt',        target: 'WISMO Versandt', category: 'rule' },
  { id: 'a2', when: Date.now() - 5 * 60 * 60 * 1000,      actor: 'Sarah K.',   action: 'Macro bearbeitet',       target: 'Retouren-Label', category: 'macro' },
  { id: 'a3', when: Date.now() - 24 * 60 * 60 * 1000,     actor: 'Louis K.',  action: 'Tag gelöscht',           target: 'alt-intern',      category: 'tag' },
  { id: 'a4', when: Date.now() - 3 * 24 * 60 * 60 * 1000, actor: 'System',     action: 'Backup erstellt',         target: 'conversations',   category: 'system' },
  { id: 'a5', when: Date.now() - 7 * 24 * 60 * 60 * 1000, actor: 'Louis K.',  action: 'Agent eingeladen',        target: 'sarah@alovo.de',  category: 'user' },
];
export const loadAuditLogs = () => load('audit_logs_v1', DEFAULT_AUDIT_LOGS);

// ─── Importer-Status ────────────────────────────────────────────────────────
export const loadImportStatus = () => load('import_status_v1', { lastImport: null, source: null, count: 0 });
export const saveImportStatus = (v) => save('import_status_v1', v);
