// Daten-Schema für Comment-Automation-Regeln.
//
// Orientiert an Gorgias (20 Action-Typen, 4 Condition-Kategorien, 6 WHEN-Events)
// und eDesk (40+ Conditions, Round-Robin, Webhook, SLA), auf die Use-Cases von
// Social-Comment-Moderation zugeschnitten. Siehe docs/references/ für den Scan.

export const RULE_TYPES = {
  hide:  { id: 'hide',  label: 'Auf Plattform ausblenden' },
  reply: { id: 'reply', label: 'Automatisch antworten' },
};

// ── WHEN — Event-Trigger ──────────────────────────────────────────────────
export const TRIGGER_EVENTS = [
  { id: 'comment_created',  label: 'Kommentar erhalten',      description: 'Neuer öffentlicher Kommentar, Reel-Kommentar, Ad-Kommentar oder Story-Mention' },
  { id: 'comment_updated',  label: 'Kommentar bearbeitet',    description: 'Autor hat seinen Kommentar nachträglich geändert' },
  { id: 'reply_received',   label: 'Antwort auf unsere Reply',description: 'Jemand hat auf eine von uns gesendete Antwort reagiert' },
  { id: 'mention_created',  label: 'Erwähnung erhalten',      description: 'Brand wurde in einer Story oder einem Post gementioned' },
  { id: 'time_elapsed',     label: 'Zeit verstrichen',        description: 'Zeitbasiert — z.B. Kommentar ohne Reaktion seit X Minuten' },
];

// ── Conditions — Felder, gruppiert ────────────────────────────────────────
// valueType steuert welches Widget im Editor gerendert wird.
export const CONDITION_CATEGORIES = [
  {
    id: 'comment', label: 'Kommentar',
    fields: [
      { id: 'channel',           label: 'Channel',            valueType: 'channel-multi' },
      { id: 'platform',          label: 'Plattform',          valueType: 'platform-multi' },
      { id: 'text_contains',     label: 'Text enthält',       valueType: 'words' },
      { id: 'text_not_contains', label: 'Text enthält nicht', valueType: 'words' },
      { id: 'text_contains_url', label: 'Text enthält URL',   valueType: 'boolean' },
      { id: 'text_contains_hashtag', label: 'Text enthält Hashtag', valueType: 'boolean' },
      { id: 'language',          label: 'Sprache',            valueType: 'language-multi' },
      { id: 'sentiment',         label: 'Sentiment',          valueType: 'sentiment-multi' },
      { id: 'intent',            label: 'Intent',             valueType: 'intent-multi' },
      { id: 'reactions_below',   label: 'Reactions unter',    valueType: 'number' },
      { id: 'posted_within',     label: 'Gepostet vor max.',  valueType: 'duration-hours' },
    ],
  },
  {
    id: 'author', label: 'Autor',
    fields: [
      { id: 'author_followers',      label: 'Follower',              valueType: 'number-comparison' },
      { id: 'author_verified',       label: 'Verifiziert',           valueType: 'boolean' },
      { id: 'author_account_type',   label: 'Account-Typ',           valueType: 'account-type-multi' },
      { id: 'author_username_match', label: 'Username passt auf',    valueType: 'words' },
      { id: 'author_is_customer',    label: 'Ist Bestandskunde',     valueType: 'boolean' },
      { id: 'author_is_vip',         label: 'Ist VIP-Kunde',         valueType: 'boolean' },
    ],
  },
  {
    id: 'post', label: 'Original-Post',
    fields: [
      { id: 'post_type',     label: 'Post-Typ',                 valueType: 'post-type-multi' },
      { id: 'post_is_ad',    label: 'Post ist Werbeanzeige',    valueType: 'boolean' },
      { id: 'post_age',      label: 'Post-Alter max.',          valueType: 'duration-hours' },
    ],
  },
  {
    id: 'workflow', label: 'Workflow',
    fields: [
      { id: 'already_replied',   label: 'Wurde bereits beantwortet', valueType: 'boolean' },
      { id: 'has_tag',           label: 'Hat Tag',                   valueType: 'words' },
      { id: 'not_has_tag',       label: 'Hat Tag nicht',             valueType: 'words' },
      { id: 'assignee',          label: 'Zugewiesen an',             valueType: 'agent' },
      { id: 'business_hours',    label: 'Innerhalb Geschäftszeiten', valueType: 'boolean' },
      { id: 'priority',          label: 'Priorität',                 valueType: 'priority-multi' },
    ],
  },
];

// Flache Liste für schnellen Lookup.
export const CONDITION_FIELDS = CONDITION_CATEGORIES.flatMap(cat =>
  cat.fields.map(f => ({ ...f, categoryId: cat.id, categoryLabel: cat.label }))
);

export const OPERATORS = {
  is:           { label: 'ist' },
  is_not:       { label: 'ist nicht' },
  is_one_of:    { label: 'ist eines von' },
  contains_one: { label: 'enthält eines von' },
  contains_all: { label: 'enthält alle von' },
  not_contains: { label: 'enthält keines von' },
  greater_than: { label: 'größer als' },
  less_than:    { label: 'kleiner als' },
  is_true:      { label: 'ist wahr' },
  is_false:     { label: 'ist falsch' },
  matches:      { label: 'passt auf (Regex)' },
};

export const SENTIMENTS = [
  { id: 'positive', label: 'Positiv' },
  { id: 'neutral',  label: 'Neutral' },
  { id: 'negative', label: 'Negativ' },
  { id: 'urgent',   label: 'Dringend' },
];

export const INTENTS = [
  { id: 'question',  label: 'Frage' },
  { id: 'complaint', label: 'Beschwerde' },
  { id: 'praise',    label: 'Lob' },
  { id: 'spam',      label: 'Spam' },
  { id: 'lead',      label: 'Lead' },
  { id: 'other',     label: 'Sonstiges' },
];

export const ACCOUNT_TYPES = [
  { id: 'personal', label: 'Privat' },
  { id: 'business', label: 'Business' },
  { id: 'creator',  label: 'Creator' },
];

export const POST_TYPES = [
  { id: 'feed',   label: 'Post (Feed)' },
  { id: 'reel',   label: 'Reel' },
  { id: 'story',  label: 'Story' },
  { id: 'ad',     label: 'Ad' },
  { id: 'review', label: 'Bewertung' },
];

export const LANGUAGES = [
  { id: 'de', label: 'Deutsch' },
  { id: 'en', label: 'Englisch' },
  { id: 'fr', label: 'Französisch' },
  { id: 'es', label: 'Spanisch' },
  { id: 'it', label: 'Italienisch' },
  { id: 'other', label: 'Andere' },
];

export const PRIORITIES = [
  { id: 'low',      label: 'Niedrig' },
  { id: 'normal',   label: 'Normal' },
  { id: 'high',     label: 'Hoch' },
  { id: 'urgent',   label: 'Dringend' },
];

// ── Actions ───────────────────────────────────────────────────────────────
// Eine Regel kann MEHRERE Actions auslösen. Reihenfolge wird in der UI
// visualisiert; Execution ist im Backend top-down (Fehler eines Schritts
// bricht die nachfolgenden NICHT ab — das hält Audit-Trails ehrlich).
export const ACTION_TYPES = [
  // — Plattform-Actions (wirken auf IG/FB/TT/YT direkt) —
  { id: 'hide_on_platform',   group: 'platform', label: 'Auf Plattform ausblenden', icon: 'EyeOff' },
  { id: 'delete_on_platform', group: 'platform', label: 'Auf Plattform löschen',    icon: 'Trash2', destructive: true },
  { id: 'like_on_platform',   group: 'platform', label: 'Auf Plattform liken',      icon: 'Heart' },
  { id: 'reply_public',       group: 'platform', label: 'Öffentlich antworten',     icon: 'MessageCircle', needsTemplate: true, mode: 'public' },
  { id: 'reply_dm',           group: 'platform', label: 'Als DM antworten',         icon: 'Send',          needsTemplate: true, mode: 'dm' },

  // — Helpdesk-Actions (wirken nur intern) —
  { id: 'add_tag',            group: 'helpdesk', label: 'Tag hinzufügen',           icon: 'Tag',    needsTagSelect: true },
  { id: 'remove_tag',         group: 'helpdesk', label: 'Tag entfernen',            icon: 'X',      needsTagSelect: true },
  { id: 'set_priority',       group: 'helpdesk', label: 'Priorität setzen',         icon: 'Flag',   needsPriority: true },
  { id: 'set_status',         group: 'helpdesk', label: 'Status setzen',            icon: 'CheckCircle', needsStatus: true },
  { id: 'assign_agent',       group: 'helpdesk', label: 'Agent zuweisen',           icon: 'User',   needsAgent: true },
  { id: 'assign_team',        group: 'helpdesk', label: 'Team zuweisen',            icon: 'Users',  needsTeam: true },
  { id: 'add_internal_note',  group: 'helpdesk', label: 'Interne Notiz hinzufügen', icon: 'StickyNote', needsTemplate: true, mode: 'note' },
  { id: 'snooze',             group: 'helpdesk', label: 'Snooze für X Minuten',     icon: 'Moon',   needsDuration: true },

  // — Benachrichtigungen + Webhooks —
  { id: 'notify_admin',       group: 'notify',   label: 'Admin benachrichtigen',    icon: 'Bell',   needsNotifyChannel: true },
  { id: 'trigger_webhook',    group: 'notify',   label: 'Webhook auslösen',         icon: 'Webhook', needsWebhookUrl: true },
];

export const ACTION_GROUPS = {
  platform: { label: 'Auf Plattform' },
  helpdesk: { label: 'Im Helpdesk' },
  notify:   { label: 'Benachrichtigung' },
};

export const STATUS_OPTIONS = [
  { id: 'new',         label: 'Neu' },
  { id: 'in_progress', label: 'In Bearbeitung' },
  { id: 'resolved',    label: 'Gelöst' },
  { id: 'spam',        label: 'Spam' },
];

export const NOTIFY_CHANNELS = [
  { id: 'email', label: 'E-Mail' },
  { id: 'slack', label: 'Slack' },
  { id: 'push',  label: 'Push-Benachrichtigung' },
];

export const DEMO_AGENTS = [
  { id: 'me',        label: 'Ich' },
  { id: 'sarah',     label: 'Sarah K.' },
  { id: 'roundrobin',label: 'Round-Robin (Team)' },
];

export const DEMO_TEAMS = [
  { id: 'social-care', label: 'Social-Care-Team' },
  { id: 'community',   label: 'Community-Team' },
  { id: 'escalation',  label: 'Eskalations-Team' },
];

// ── Default-Rule-Daten ────────────────────────────────────────────────────

export const DEFAULT_HIDE_RULES = [
  {
    id: 'r-h-1',
    type: 'hide',
    name: 'Spam auf Ad-Kommentaren ausblenden',
    description: 'Alles was als Spam klassifiziert ist und unter einer Werbeanzeige steht — sofort weg und Admin-Ping.',
    enabled: true,
    trigger: 'comment_created',
    conditions: [
      { id: 'c1', field: 'channel', operator: 'is_one_of', value: ['instagram_ad_comment', 'facebook_ad_comment'] },
      { id: 'c2', field: 'intent',  operator: 'is',        value: 'spam' },
    ],
    joinOp: 'AND',
    actions: [
      { id: 'a1', type: 'hide_on_platform', delayMinutes: 0 },
      { id: 'a2', type: 'add_tag', tags: ['Spam'] },
      { id: 'a3', type: 'notify_admin', channel: 'slack' },
    ],
    lastRun: '2026-04-23T18:42:00Z',
    matchCount30d: 47,
  },
  {
    id: 'r-h-2',
    type: 'hide',
    name: 'Beleidigende Sprache auf allen Posts',
    description: 'Triggert auf eine kuratierte Wortliste. Tag „Review nötig" für spätere Prüfung.',
    enabled: true,
    trigger: 'comment_created',
    conditions: [
      { id: 'c1', field: 'platform',      operator: 'is_one_of',    value: ['instagram', 'facebook', 'tiktok'] },
      { id: 'c2', field: 'text_contains', operator: 'contains_one', value: ['idiot', 'arschloch', 'verarsche', 'betrüger', 'scam'] },
    ],
    joinOp: 'AND',
    actions: [
      { id: 'a1', type: 'hide_on_platform', delayMinutes: 0 },
      { id: 'a2', type: 'add_tag', tags: ['Review nötig'] },
      { id: 'a3', type: 'assign_agent', agentId: 'sarah' },
    ],
    lastRun: '2026-04-24T07:15:00Z',
    matchCount30d: 12,
  },
  {
    id: 'r-h-3',
    type: 'hide',
    name: 'Konkurrenz-Promo (Crypto/Sneaker-Drops)',
    description: 'Bekannte Spam-Patterns mit Link-in-Bio-Push. Autor muss wenige Follower haben.',
    enabled: false,
    trigger: 'comment_created',
    conditions: [
      { id: 'c1', field: 'text_contains',    operator: 'contains_one', value: ['link in bio', 'check my profile', 'crypto airdrop', 'free nft'] },
      { id: 'c2', field: 'author_followers', operator: 'less_than',    value: 100 },
    ],
    joinOp: 'AND',
    actions: [
      { id: 'a1', type: 'hide_on_platform', delayMinutes: 0 },
    ],
    lastRun: null,
    matchCount30d: 0,
  },
];

export const DEFAULT_REPLY_RULES = [
  {
    id: 'r-r-1',
    type: 'reply',
    name: 'Versand-Frage → Standard-Antwort',
    description: 'Antwortet bei Lieferzeit-Fragen öffentlich und zieht den Kommentar ins Social-Care-Team.',
    enabled: true,
    trigger: 'comment_created',
    conditions: [
      { id: 'c1', field: 'intent',        operator: 'is',           value: 'question' },
      { id: 'c2', field: 'text_contains', operator: 'contains_one', value: ['lieferung', 'versand', 'wann kommt', 'tracking', 'paket'] },
    ],
    joinOp: 'AND',
    actions: [
      {
        id: 'a1', type: 'reply_public', delayMinutes: 5,
        template: 'Hi {{username}} — die Lieferung dauert in der Regel 2–4 Werktage in DE 📦 Wenn du eine Bestellnummer hast, schreib sie uns gern per DM!',
      },
      { id: 'a2', type: 'add_tag', tags: ['Versand'] },
      { id: 'a3', type: 'assign_team', teamId: 'social-care' },
    ],
    lastRun: '2026-04-24T06:32:00Z',
    matchCount30d: 23,
  },
  {
    id: 'r-r-2',
    type: 'reply',
    name: '5-Sterne-Review liken + danken',
    description: 'Positive Bewertung: Like setzen und kurze Antwort senden — ohne Queue zu belasten.',
    enabled: true,
    trigger: 'comment_created',
    conditions: [
      { id: 'c1', field: 'channel',   operator: 'is',         value: 'facebook_review' },
      { id: 'c2', field: 'sentiment', operator: 'is',         value: 'positive' },
    ],
    joinOp: 'AND',
    actions: [
      { id: 'a1', type: 'like_on_platform', delayMinutes: 0 },
      {
        id: 'a2', type: 'reply_public', delayMinutes: 30,
        template: 'Danke {{displayName}}, das freut uns riesig! 🙏 Hab einen tollen Tag.',
      },
      { id: 'a3', type: 'set_status', status: 'resolved' },
    ],
    lastRun: '2026-04-23T14:11:00Z',
    matchCount30d: 8,
  },
  {
    id: 'r-r-3',
    type: 'reply',
    name: 'UGC-Story-Mention danken (per DM)',
    description: 'Antwortet auf @-Mentions in Stories mit einem persönlichen Danke, fragt nach Repost-Erlaubnis.',
    enabled: false,
    trigger: 'mention_created',
    conditions: [
      { id: 'c1', field: 'channel',   operator: 'is',       value: 'instagram_mention' },
      { id: 'c2', field: 'sentiment', operator: 'is_one_of',value: ['positive', 'neutral'] },
    ],
    joinOp: 'AND',
    actions: [
      {
        id: 'a1', type: 'reply_dm', delayMinutes: 60,
        template: 'Hey {{username}} — danke für deinen Spot 💜 Dürfen wir das auf unserer Story reposten?',
      },
      { id: 'a2', type: 'add_tag', tags: ['UGC'] },
    ],
    lastRun: null,
    matchCount30d: 0,
  },
];

// ── Helpers ──────────────────────────────────────────────────────────────

export function formatRelative(iso) {
  if (!iso) return 'noch nie';
  const ms = Date.now() - new Date(iso).getTime();
  const m = Math.floor(ms / 60000);
  if (m < 1) return 'gerade';
  if (m < 60) return `vor ${m} Min`;
  const h = Math.floor(m / 60);
  if (h < 24) return `vor ${h} Std`;
  const d = Math.floor(h / 24);
  return `vor ${d} T`;
}

export function summarizeCondition(cond) {
  const field = CONDITION_FIELDS.find(f => f.id === cond.field);
  const op = OPERATORS[cond.operator];
  if (!field || !op) return JSON.stringify(cond);
  let valLabel = '';
  if (Array.isArray(cond.value)) {
    valLabel = cond.value.length <= 2
      ? cond.value.join(', ')
      : `${cond.value.slice(0, 2).join(', ')} +${cond.value.length - 2}`;
  } else if (cond.value != null && cond.value !== '') {
    valLabel = String(cond.value);
  }
  return `${field.label} ${op.label}${valLabel ? ` ${valLabel}` : ''}`;
}

export function summarizeAction(action) {
  const type = ACTION_TYPES.find(t => t.id === action.type);
  if (!type) return action.type;
  let detail = '';
  if (action.tags && action.tags.length) detail = ` · ${action.tags.slice(0, 2).join(', ')}`;
  if (action.agentId) {
    const a = DEMO_AGENTS.find(x => x.id === action.agentId);
    detail = ` · ${a?.label || action.agentId}`;
  }
  if (action.teamId) {
    const t = DEMO_TEAMS.find(x => x.id === action.teamId);
    detail = ` · ${t?.label || action.teamId}`;
  }
  if (action.status) {
    const s = STATUS_OPTIONS.find(x => x.id === action.status);
    detail = ` · ${s?.label || action.status}`;
  }
  if (action.priority) {
    const p = PRIORITIES.find(x => x.id === action.priority);
    detail = ` · ${p?.label || action.priority}`;
  }
  if (action.channel) {
    const n = NOTIFY_CHANNELS.find(x => x.id === action.channel);
    detail = ` · ${n?.label || action.channel}`;
  }
  return `${type.label}${detail}`;
}
