// Automation-Rules-Library für den Posteingang.
// Linear If/Then-System: When (Event) → If (Conditions AND-Chain) → Actions.
// Inspiriert von Rich Panels Rules-System, auf deutsch + DACH-E-Com-Use-Cases.

// ─── Events (When) ──────────────────────────────────────────────────────────
export const RULE_EVENTS = [
  { key: 'new_conversation',    label: 'Neue Conversation eingegangen' },
  { key: 'customer_reply',      label: 'Kunde antwortet auf offenen Case' },
  { key: 'conversation_closed', label: 'Conversation wurde geschlossen' },
  { key: 'conversation_snoozed',label: 'Conversation wurde gesnoozed' },
  { key: 'conversation_assigned', label: 'Conversation wurde zugewiesen' },
  { key: 'tag_added',           label: 'Tag wurde hinzugefügt' },
  { key: 'tag_removed',          label: 'Tag wurde entfernt' },
  { key: 'csat_submitted',      label: 'CSAT-Bewertung eingegangen' },
];

// ─── Condition-Fields (If) ──────────────────────────────────────────────────
export const CONDITION_FIELDS = [
  // Suggested
  { key: 'message_body',    label: 'Nachrichten-Text',    type: 'string', group: 'Vorgeschlagen' },
  { key: 'subject',         label: 'Betreff',              type: 'string', group: 'Vorgeschlagen' },
  { key: 'channel',         label: 'Kanal',                type: 'enum',   options: ['email', 'livechat', 'whatsapp', 'facebook', 'instagram'], group: 'Vorgeschlagen' },
  { key: 'customer_name',   label: 'Kunden-Name',          type: 'string', group: 'Vorgeschlagen' },
  { key: 'total_spent',     label: 'Gesamt-Ausgaben',      type: 'number', group: 'Vorgeschlagen' },
  { key: 'tags',            label: 'Conversation-Tags',    type: 'tags',   group: 'Vorgeschlagen' },
  // Customer
  { key: 'customer_email',  label: 'E-Mail',               type: 'string', group: 'Kunde' },
  { key: 'customer_phone',  label: 'Telefon',              type: 'string', group: 'Kunde' },
  { key: 'order_count',     label: 'Anzahl Bestellungen',  type: 'number', group: 'Kunde' },
  { key: 'last_order_days', label: 'Tage seit letzter Bestellung', type: 'number', group: 'Kunde' },
  { key: 'is_vip',          label: 'Ist VIP-Kunde',        type: 'bool',   group: 'Kunde' },
  // Order
  { key: 'order_number',    label: 'Bestellnummer',        type: 'string', group: 'Bestellung' },
  { key: 'order_status',    label: 'Bestell-Status',       type: 'enum',   options: ['pending', 'paid', 'fulfilled', 'shipped', 'delivered', 'cancelled'], group: 'Bestellung' },
  { key: 'tracking_known',  label: 'Tracking-URL bekannt', type: 'bool',   group: 'Bestellung' },
  { key: 'carrier',         label: 'Carrier',              type: 'enum',   options: ['DHL', 'DPD', 'Hermes', 'GLS', 'UPS'], group: 'Bestellung' },
  { key: 'days_since_shipped', label: 'Tage seit Versand', type: 'number', group: 'Bestellung' },
  // Business
  { key: 'business_hours',  label: 'Innerhalb Geschäftszeiten', type: 'bool', group: 'Meta' },
  { key: 'assignee',        label: 'Bearbeiter',           type: 'string', group: 'Meta' },
];

// Operator-Sets pro Typ
export const OPERATORS = {
  string: [
    { key: 'contains_any',  label: 'enthält eines von' },
    { key: 'contains_none', label: 'enthält keines von' },
    { key: 'starts_with',   label: 'beginnt mit' },
    { key: 'is_any',        label: 'ist eines von' },
    { key: 'is_none',       label: 'ist keines von' },
  ],
  number: [
    { key: 'lt', label: 'kleiner als' },
    { key: 'lte', label: 'kleiner oder gleich' },
    { key: 'eq', label: 'gleich' },
    { key: 'gte', label: 'größer oder gleich' },
    { key: 'gt', label: 'größer als' },
  ],
  enum: [
    { key: 'is_any',  label: 'ist eines von' },
    { key: 'is_none', label: 'ist keines von' },
  ],
  bool: [
    { key: 'is_true',  label: 'ist wahr' },
    { key: 'is_false', label: 'ist falsch' },
  ],
  tags: [
    { key: 'has_any',  label: 'enthält eines von' },
    { key: 'has_all',  label: 'enthält alle' },
    { key: 'has_none', label: 'enthält keines von' },
  ],
};

// ─── Actions ────────────────────────────────────────────────────────────────
export const RULE_ACTIONS = [
  { key: 'reply',           label: 'Antwort senden',                hasBody: true, hasSubject: true },
  { key: 'private_note',    label: 'Private Notiz hinzufügen',      hasBody: true },
  { key: 'assign',          label: 'Zuweisen an …',                 needsAssignee: true },
  { key: 'close',           label: 'Conversation schließen' },
  { key: 'reopen',          label: 'Conversation öffnen' },
  { key: 'tag',             label: 'Tag hinzufügen',                needsTag: true },
  { key: 'untag',           label: 'Tag entfernen',                 needsTag: true },
  { key: 'high_priority',   label: 'Als dringend markieren' },
  { key: 'low_priority',    label: 'Priorität normal setzen' },
  { key: 'snooze',          label: 'Snoozen',                        needsDuration: true },
  { key: 'webhook',         label: 'Webhook aufrufen',              needsUrl: true },
  { key: 'notify_operator', label: 'Operator benachrichtigen' },
];

// ─── Pre-Built Default-Library (10 Rules, alle Paused) ──────────────────────
export const DEFAULT_RULES = [
  {
    id: 'r-wismo-shipped',
    name: 'Wo ist mein Paket? — Versandt (Tracking bekannt)',
    enabled: false,
    tab: 'auto_reply',
    event: 'new_conversation',
    conditions: [
      { field: 'message_body', op: 'contains_any', value: 'tracking,versand,wo ist,sendung,nicht erhalten,status,verfolgen' },
      { field: 'message_body', op: 'contains_none', value: 'refund,storno,cancel' },
      { field: 'tracking_known', op: 'is_true', value: '' },
      { field: 'days_since_shipped', op: 'lte', value: '30' },
    ],
    actions: [
      { type: 'reply', subject: '', body: 'Hallo %Vorname%,\n\ndein Paket #%Bestellnummer% ist unterwegs mit %Carrier%.\n\nTracking: %Trackingnummer%\nLive verfolgen: %Trackinglink%\n\nVoraussichtlich am %ETA% bei dir.\n\nViele Grüße\n%Shop%-Team' },
      { type: 'tag', value: 'wismo' },
      { type: 'close' },
    ],
    skipSubsequent: true,
  },
  {
    id: 'r-wismo-not-shipped-old',
    name: 'Wo ist mein Paket? — Nicht versandt (> 3 Tage alt)',
    enabled: false,
    tab: 'auto_reply',
    event: 'new_conversation',
    conditions: [
      { field: 'message_body', op: 'contains_any', value: 'wo ist,versand,status,nicht erhalten' },
      { field: 'tracking_known', op: 'is_false', value: '' },
      { field: 'last_order_days', op: 'gte', value: '3' },
    ],
    actions: [
      { type: 'reply', body: 'Hallo %Vorname%,\n\ndanke für deine Nachricht. Deine Bestellung #%Bestellnummer% ist noch in Vorbereitung — der Versand-Partner braucht aktuell etwas länger als üblich.\n\nSobald das Paket rausgeht, bekommst du die Tracking-Nr. automatisch per Mail.\n\nEntschuldige die Verzögerung!\n%Shop%-Team' },
      { type: 'tag', value: 'versand-verspätet' },
      { type: 'high_priority' },
    ],
  },
  {
    id: 'r-cancel-order',
    name: 'Storno-Anfrage → High Priority',
    enabled: false,
    tab: 'assignment',
    event: 'new_conversation',
    conditions: [
      { field: 'message_body', op: 'contains_any', value: 'stornieren,storno,cancel,kündigen,zurücktreten' },
    ],
    actions: [
      { type: 'high_priority' },
      { type: 'tag', value: 'storno' },
      { type: 'assign', value: 'team:customer_support' },
    ],
  },
  {
    id: 'r-address-change',
    name: 'Adress-Änderung → Anfrage an Kunde',
    enabled: false,
    tab: 'auto_reply',
    event: 'new_conversation',
    conditions: [
      { field: 'message_body', op: 'contains_any', value: 'adresse ändern,neue adresse,andere adresse,falsche adresse,umzug' },
    ],
    actions: [
      { type: 'reply', body: 'Hallo %Vorname%,\n\nkein Problem, wir passen die Lieferadresse an. Bitte antworte auf diese Mail mit der vollständigen neuen Adresse (Straße, PLZ, Ort).\n\nSobald wir das haben, korrigieren wir das direkt.\n\nViele Grüße\n%Shop%-Team' },
      { type: 'tag', value: 'adresse-falsch' },
    ],
  },
  {
    id: 'r-damage',
    name: 'Defekt-Meldung → Foto anfordern',
    enabled: false,
    tab: 'auto_reply',
    event: 'new_conversation',
    conditions: [
      { field: 'message_body', op: 'contains_any', value: 'kaputt,defekt,beschädigt,ist hin,kaputtgegangen,zerbrochen,gerissen' },
    ],
    actions: [
      { type: 'reply', body: 'Hallo %Vorname%,\n\ndanke für deine Meldung zu #%Bestellnummer%. Damit wir schnell Ersatz organisieren können, brauchen wir 1 Foto vom Defekt.\n\nAntworte einfach auf diese Mail und häng das Foto an — Ersatz läuft dann innerhalb von 24h raus.\n\n%Shop%-Team' },
      { type: 'tag', value: 'defekt' },
      { type: 'high_priority' },
    ],
  },
  {
    id: 'r-missing-items',
    name: 'Teile fehlen → High Priority',
    enabled: false,
    tab: 'assignment',
    event: 'new_conversation',
    conditions: [
      { field: 'message_body', op: 'contains_any', value: 'fehlt,fehlen,nicht dabei,unvollständig,teile fehlen' },
    ],
    actions: [
      { type: 'tag', value: 'teile-fehlen' },
      { type: 'high_priority' },
      { type: 'assign', value: 'team:customer_support' },
    ],
  },
  {
    id: 'r-wrong-item',
    name: 'Falsche Ware erhalten',
    enabled: false,
    tab: 'assignment',
    event: 'new_conversation',
    conditions: [
      { field: 'message_body', op: 'contains_any', value: 'falscher artikel,falsche ware,falsche bestellung,nicht bestellt' },
    ],
    actions: [
      { type: 'tag', value: 'falsche-ware' },
      { type: 'high_priority' },
    ],
  },
  {
    id: 'r-return-request',
    name: 'Retouren-Anfrage → Label senden',
    enabled: false,
    tab: 'auto_reply',
    event: 'new_conversation',
    conditions: [
      { field: 'message_body', op: 'contains_any', value: 'retoure,zurück schicken,zurückschicken,retournieren,rückgabe' },
    ],
    actions: [
      { type: 'reply', body: 'Hallo %Vorname%,\n\ngar kein Problem — hier kommt dein Retouren-Label:\n%Retourenlabel%\n\nPack die Ware in den Original-Karton und gib sie bei der nächsten %Carrier%-Filiale ab. Sobald sie bei uns eingetroffen ist, erstatten wir dir den Betrag innerhalb von 3 Werktagen.\n\nViele Grüße\n%Shop%-Team' },
      { type: 'tag', value: 'retoure' },
    ],
  },
  {
    id: 'r-spam-filter',
    name: 'Spam-Keywords → Papierkorb',
    enabled: false,
    tab: 'tagging',
    event: 'new_conversation',
    conditions: [
      { field: 'message_body', op: 'contains_any', value: 'bitcoin,crypto,investieren,lottogewinn,nigerian prince' },
    ],
    actions: [
      { type: 'tag', value: 'spam' },
      { type: 'close' },
    ],
    skipSubsequent: true,
  },
  {
    id: 'r-default-autoresponder',
    name: 'Auto-Responder (Empfangsbestätigung)',
    enabled: false,
    tab: 'auto_reply',
    event: 'new_conversation',
    conditions: [
      { field: 'business_hours', op: 'is_false', value: '' },
    ],
    actions: [
      { type: 'reply', body: 'Hallo %Vorname%,\n\ndanke für deine Nachricht! Unser Team ist gerade außerhalb der Geschäftszeiten. Wir melden uns spätestens morgen Vormittag bei dir zurück.\n\nViele Grüße\n%Shop%-Team' },
    ],
  },
];

export const RULE_TABS = [
  { key: 'all',        label: 'Alle' },
  { key: 'auto_reply', label: 'Auto-Antworten' },
  { key: 'assignment', label: 'Zuweisung' },
  { key: 'tagging',    label: 'Tagging' },
];

const STORAGE_KEY = 'sh_posteingang_rules_v1';

export function loadRules() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_RULES.map(r => ({ ...r }));
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return DEFAULT_RULES.map(r => ({ ...r }));
    return parsed;
  } catch (_) {
    return DEFAULT_RULES.map(r => ({ ...r }));
  }
}

export function saveRules(rules) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(rules));
  } catch (_) {}
}

export function resetRulesToDefault() {
  localStorage.removeItem(STORAGE_KEY);
  return DEFAULT_RULES.map(r => ({ ...r }));
}
