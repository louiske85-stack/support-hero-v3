// Zentrale Persistenz für Live-Chat-Widget-Config.
// Alle Sub-Components lesen/schreiben über diesen Store (localStorage-backed).

const PREFIX = 'sh_livechat_';

function load(key, fallback) {
  try {
    const raw = localStorage.getItem(PREFIX + key);
    if (!raw) return fallback;
    return { ...fallback, ...JSON.parse(raw) };
  } catch (_) { return fallback; }
}
function save(key, value) {
  try { localStorage.setItem(PREFIX + key, JSON.stringify(value)); } catch (_) {}
}

// ─── Appearance ─────────────────────────────────────────────────────────────
export const DEFAULT_APPEARANCE = {
  accentColor: '#645CFF',       // Support-Hero-Lila (monochrom-Akzent)
  sendButtonColor: '#645CFF',   // Send-Button in Lila
  headerGradientColor: '#FCE3DC', // Rosé-Tint am Widget-Header (Light-Theme)
  brandName: 'Support Hero',
  welcomeImage: 'agents', // 'agents' | 'logo'
  logoUrl: '',              // Master brand logo — Fallback für alle Slots
  launcherLogoUrl: '',      // Launcher-Bubble (meist Symbol-Mark)
  headerLogoUrl: '',        // Widget-Header (meist Wordmark)
  chatLogoUrl: '',          // Chat-Bot-Avatar (wenn KI antwortet)
  headerText: 'Hallo',
  welcomeMessage: 'Wie können wir helfen?',
  onlineStatus: 'Wir antworten in wenigen Minuten',
  offlineStatus: 'Wir sind gerade offline — wir melden uns sobald wir zurück sind.',
  theme: 'light',          // 'match_system' | 'light' | 'dark'
  greeting: 'Hallo',
  subGreeting: 'Wie können wir helfen?',
  enableSounds: true,
};
export const loadAppearance = () => load('appearance', DEFAULT_APPEARANCE);
export const saveAppearance = (v) => save('appearance', v);

// ─── Conversation Starters (Home-Quick-Chips) ───────────────────────────────
export const DEFAULT_STARTERS = [
  { id: 's1', enabled: true,  label: 'Wo ist mein Paket?',        intent: 'wismo' },
  { id: 's2', enabled: true,  label: 'Retoure anmelden',            intent: 'return' },
  { id: 's3', enabled: true,  label: 'Adresse ändern',              intent: 'address' },
  { id: 's4', enabled: true,  label: 'Rabattcode-Frage',            intent: 'discount' },
  { id: 's5', enabled: false, label: 'Produkt-Beratung',             intent: 'product' },
];
export const loadStarters = () => {
  try {
    const raw = localStorage.getItem(PREFIX + 'starters');
    if (!raw) return [...DEFAULT_STARTERS];
    return JSON.parse(raw);
  } catch (_) { return [...DEFAULT_STARTERS]; }
};
export const saveStarters = (v) => save('starters', v);

// Master-Toggle für die Conversation-Starter-Chips im Widget-Home.
export const loadStartersEnabled = () => {
  try {
    const raw = localStorage.getItem(PREFIX + 'starters_enabled');
    if (raw === null) return true;
    return JSON.parse(raw);
  } catch (_) { return true; }
};
export const saveStartersEnabled = (v) => save('starters_enabled', !!v);

// ─── Pre-Chat Form ──────────────────────────────────────────────────────────
export const DEFAULT_PRECHAT = {
  enabled: true,
  message: 'Kurz, bevor wir loslegen — nur damit wir dich zuordnen können:',
  requireConsent: true,
  // Business Hours Variante
  onlineFields: [
    { id: 'f1', type: 'text',    label: 'Vorname',       required: true,  placeholder: 'Dein Vorname' },
    { id: 'f2', type: 'email',   label: 'E-Mail',        required: true,  placeholder: 'name@shop.de' },
    { id: 'f3', type: 'select',  label: 'Thema',          required: false, options: ['Versand', 'Retoure', 'Defekt', 'Sonstiges'] },
  ],
  offlineFields: [
    { id: 'o1', type: 'text',    label: 'Vorname',       required: true,  placeholder: 'Dein Vorname' },
    { id: 'o2', type: 'email',   label: 'E-Mail',        required: true,  placeholder: 'name@shop.de' },
    { id: 'o3', type: 'text',    label: 'Bestellnummer (falls vorhanden)', required: false, placeholder: '#1234' },
    { id: 'o4', type: 'textarea',label: 'Deine Nachricht', required: true, placeholder: 'Beschreibe dein Anliegen…' },
  ],
};
export const loadPrechat = () => load('prechat_v2', DEFAULT_PRECHAT);
export const savePrechat = (v) => save('prechat_v2', v);

// ─── Visibility & Position ──────────────────────────────────────────────────
export const DEFAULT_VISIBILITY = {
  desktop: {
    enabled: true,
    position: 'right',          // 'left' | 'right'
    buttonType: 'corner',       // 'corner' | 'sidebar'
    spacing: 20,
    delaySeconds: 0,
    pagesMode: 'all',           // 'all' | 'show_on' | 'hide_on'
    pagesList: '',              // komma-separiert
    countriesMode: 'all',       // 'all' | 'include' | 'exclude'
    countriesList: '',
  },
  mobile: {
    enabled: true,
    position: 'right',
    buttonType: 'corner',
    spacing: 16,
    delaySeconds: 2,
    pagesMode: 'all',
    pagesList: '',
    countriesMode: 'all',
    countriesList: '',
  },
  badge: 'chat',                // 'chat' | 'sparkles' | 'question'
};
export const loadVisibility = () => load('visibility_v2', DEFAULT_VISIBILITY);
export const saveVisibility = (v) => save('visibility_v2', v);

// ─── Multilanguage ──────────────────────────────────────────────────────────
export const DEFAULT_LANGUAGES = {
  defaultLang: 'de',
  supported: ['de', 'en'],
  autoDetect: true,
};
export const ALL_LANGUAGES = [
  { key: 'de', label: 'Deutsch',     iso: 'de' },
  { key: 'en', label: 'English',      iso: 'gb' },
  { key: 'fr', label: 'Français',     iso: 'fr' },
  { key: 'nl', label: 'Nederlands',   iso: 'nl' },
  { key: 'es', label: 'Español',      iso: 'es' },
  { key: 'it', label: 'Italiano',     iso: 'it' },
  { key: 'pl', label: 'Polski',       iso: 'pl' },
  { key: 'cs', label: 'Čeština',      iso: 'cz' },
];
export const loadLanguages = () => load('languages_v1', DEFAULT_LANGUAGES);
export const saveLanguages = (v) => save('languages_v1', v);

// ─── Modules (toggles what widget shows) ────────────────────────────────────
export const DEFAULT_MODULES = {
  liveChat: true,
  knowledgeBase: true,
  orderTopics: true,
  search: true,
  agentAvatars: true,
  agentFavorites: true,
  customerConsent: true,
};
export const loadModules = () => load('modules_v1', DEFAULT_MODULES);
export const saveModules = (v) => save('modules_v1', v);

// ─── Offline Handling ───────────────────────────────────────────────────────
export const DEFAULT_OFFLINE = {
  displayOffline: true,
  letAI: true,
  createTicket: true,
  message: 'Unser Team ist gerade offline. Lass uns deine E-Mail da — wir melden uns spätestens morgen Vormittag.',
  ticketEmailPlaceholder: 'name@shop.de',
};
export const loadOffline = () => load('offline_v1', DEFAULT_OFFLINE);
export const saveOffline = (v) => save('offline_v1', v);

// ─── Operating Hours ────────────────────────────────────────────────────────
export const DEFAULT_HOURS = {
  enabled: true,
  timezone: 'Europe/Berlin',
  days: {
    mo: { enabled: true,  from: '09:00', to: '18:00' },
    di: { enabled: true,  from: '09:00', to: '18:00' },
    mi: { enabled: true,  from: '09:00', to: '18:00' },
    do: { enabled: true,  from: '09:00', to: '18:00' },
    fr: { enabled: true,  from: '09:00', to: '17:00' },
    sa: { enabled: false, from: '10:00', to: '14:00' },
    so: { enabled: false, from: '10:00', to: '14:00' },
  },
};
export const loadHours = () => load('hours_v1', DEFAULT_HOURS);
export const saveHours = (v) => save('hours_v1', v);

// ─── Typografie ─────────────────────────────────────────────────────────────
export const FONT_FAMILIES = [
  { key: 'system',   label: 'System',          stack: 'system-ui, -apple-system, "Segoe UI", Roboto, sans-serif', character: 'Native · schnell' },
  { key: 'inter',    label: 'Inter',            stack: '"Inter", system-ui, sans-serif',                          character: 'Neutral · UI-Standard' },
  { key: 'dmsans',   label: 'DM Sans',          stack: '"DM Sans", system-ui, sans-serif',                        character: 'Humanist · warm' },
  { key: 'manrope',  label: 'Manrope',          stack: '"Manrope", system-ui, sans-serif',                        character: 'Modern · geometrisch' },
  { key: 'jakarta',  label: 'Plus Jakarta',     stack: '"Plus Jakarta Sans", system-ui, sans-serif',              character: 'Premium · weich' },
  { key: 'grotesk',  label: 'Space Grotesk',    stack: '"Space Grotesk", system-ui, sans-serif',                  character: 'Distinktiv · tech' },
  { key: 'sora',     label: 'Sora',             stack: '"Sora", system-ui, sans-serif',                           character: 'Rund · freundlich' },
];

export const TYPOGRAPHY_PRESETS = [
  { key: 'compact',  label: 'Kompakt',  hint: 'Dicht, effizient',   values: { baseSize: 13, headerSize: 20, lineHeight: 1.4, headingWeight: 600, bodyWeight: 400 } },
  { key: 'standard', label: 'Standard', hint: 'Ausgewogen',          values: { baseSize: 14, headerSize: 22, lineHeight: 1.5, headingWeight: 600, bodyWeight: 400 } },
  { key: 'komfort',  label: 'Komfort',  hint: 'Groß, luftig',        values: { baseSize: 16, headerSize: 26, lineHeight: 1.6, headingWeight: 600, bodyWeight: 400 } },
];
export const DEFAULT_TYPOGRAPHY = {
  fontFamily: 'inter',
  baseSize: 14,
  headerSize: 22,
  lineHeight: 1.5,
  headingWeight: 600,
  bodyWeight: 400,
};
export const loadTypography = () => load('typography_v1', DEFAULT_TYPOGRAPHY);
export const saveTypography = (v) => save('typography_v1', v);

// ─── Brand-Extras (Social Links + Custom Launcher) ──────────────────────────
export const DEFAULT_BRAND_EXTRAS = {
  // Master-Toggle für den Social-Media-Footer im Widget.
  socialEnabled: true,
  socialLinks: [
    { id: 'sl1', type: 'instagram', url: '', enabled: true },
    { id: 'sl2', type: 'facebook',  url: '', enabled: true },
    { id: 'sl3', type: 'tiktok',    url: '', enabled: false },
    { id: 'sl4', type: 'youtube',   url: '', enabled: false },
    { id: 'sl5', type: 'website',   url: '', enabled: true },
  ],
  customLauncher: {
    enabled: false,
    selector: '#open-chat',
    openOnLoad: false,
    autoGreet: false,
    greetDelay: 8,
    greetMessage: 'Brauchst du Hilfe bei deiner Bestellung?',
  },
};
export const loadBrandExtras = () => load('brand_extras_v1', DEFAULT_BRAND_EXTRAS);
export const saveBrandExtras = (v) => save('brand_extras_v1', v);

// ─── Help-Center Collections (kategorien-Kacheln im Widget-Help-View) ───────
// iconKey ist ein String aus HELP_ICON_KEYS — wird im Widget via Icon-Map aufgelöst.
// So können Shop-Betreiber Titel + Icon pro Collection frei einstellen.
export const HELP_ICON_KEYS = [
  'Truck',        // Versand
  'RotateCcw',    // Retouren
  'CreditCard',   // Zahlung
  'Package',      // Bestellung / Produkt
  'ShoppingBag',  // Shop / Produkt
  'Sparkles',     // Beratung / Tipp
  'HelpCircle',   // Allgemein / FAQ
  'BookOpen',     // Ratgeber
  'Info',         // Info
  'Shield',       // Sicherheit / Garantie
  'Headphones',   // Support-Kontakt
  'Gift',         // Aktionen / Gutscheine
  'MessageCircle',// Kontakt
  'Tag',          // Rabatte
  'User',         // Account
  'Settings',     // Einstellungen
];

export const DEFAULT_HELP_COLLECTIONS = [
  { id: 'hc1', title: 'Versand & Lieferung',    count: 6, iconKey: 'Truck',      enabled: true },
  { id: 'hc2', title: 'Retouren & Erstattung',   count: 4, iconKey: 'RotateCcw',  enabled: true },
  { id: 'hc3', title: 'Zahlung & Rechnung',       count: 3, iconKey: 'CreditCard', enabled: true },
  { id: 'hc4', title: 'Produkte & Beratung',       count: 5, iconKey: 'Sparkles',   enabled: true },
];
export const loadHelpCollections = () => {
  try {
    const raw = localStorage.getItem(PREFIX + 'help_collections_v1');
    if (!raw) return [...DEFAULT_HELP_COLLECTIONS];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [...DEFAULT_HELP_COLLECTIONS];
  } catch (_) { return [...DEFAULT_HELP_COLLECTIONS]; }
};
export const saveHelpCollections = (v) => save('help_collections_v1', v);

// ─── Help-Tab Layout (Widget-Builder) ───────────────────────────────────────
// Jeder Shop-Betreiber kann 1–3 Widgets im Hilfe-Tab frei kombinieren und
// per Drag-&-Drop anordnen. Widget-Typen:
//   • collections  — Kategorie-Kacheln mit Icons (ein/zwei-spaltig)
//   • articles     — Kuratierte Artikel-Liste (Top-FAQ)
//   • contact      — Team-Karte mit "Chat starten" CTA
export const HELP_WIDGET_MAX = 3;

export const HELP_WIDGET_TYPES = [
  {
    type: 'collections',
    label: 'Kategorien',
    description: 'Icon-Kacheln mit den FAQ-Themenbereichen deines Shops.',
    iconKey: 'LayoutGrid',
  },
  {
    type: 'articles',
    label: 'Beliebte Artikel',
    description: 'Handverlesene Top-Artikel prominent ganz oben zeigen.',
    iconKey: 'FileText',
  },
  {
    type: 'contact',
    label: 'Kontakt-Karte',
    description: 'Team-Fotos + Direkt-Chat-CTA — für Kunden, die lieber reden.',
    iconKey: 'Headphones',
  },
];

export const DEFAULT_HELP_LAYOUT = [
  {
    id: 'blk1',
    type: 'collections',
    config: {
      heading: 'Kategorien',
      layout: 'list',   // 'list' | 'grid'
    },
  },
  {
    id: 'blk2',
    type: 'articles',
    config: {
      heading: 'Beliebte Artikel',
      articleIds: ['a1', 'a2', 'a3', 'a4'],
    },
  },
];

export const loadHelpLayout = () => {
  try {
    const raw = localStorage.getItem(PREFIX + 'help_layout_v1');
    if (!raw) return JSON.parse(JSON.stringify(DEFAULT_HELP_LAYOUT));
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return JSON.parse(JSON.stringify(DEFAULT_HELP_LAYOUT));
    // Legacy: nur erlaubte Typen behalten, auf Max kappen
    const allowed = new Set(HELP_WIDGET_TYPES.map(t => t.type));
    return parsed.filter(b => allowed.has(b?.type)).slice(0, HELP_WIDGET_MAX);
  } catch (_) { return JSON.parse(JSON.stringify(DEFAULT_HELP_LAYOUT)); }
};
export const saveHelpLayout = (v) => save('help_layout_v1', v);

// Default-Text für Contact-Block (kann im Editor überschrieben werden)
export const DEFAULT_HELP_CONTACT = {
  heading: 'Lieber persönlich?',
  subtitle: 'Unser Team antwortet in wenigen Minuten.',
  ctaLabel: 'Chat starten',
};

// ─── Knowledge-Base (General Topics) ────────────────────────────────────────
export const DEFAULT_KB_ARTICLES = [
  { id: 'a1', slug: 'versand-dauer',     title: 'Wie lange dauert der Versand?',           category: 'Versand',     status: 'published', views: 1243, updated: '2026-04-10', body: 'Der Standardversand dauert 2–4 Werktage innerhalb Deutschlands…' },
  { id: 'a2', slug: 'retouren-anmelden', title: 'Wie melde ich eine Retoure an?',          category: 'Retouren',    status: 'published', views: 892,  updated: '2026-04-12', body: 'Klicke auf dein Bestellkonto → Bestellung auswählen → Retoure anmelden…' },
  { id: 'a3', slug: 'zahlungsmittel',    title: 'Welche Zahlungsmittel akzeptiert ihr?',   category: 'Zahlung',      status: 'published', views: 654,  updated: '2026-04-08', body: 'Wir akzeptieren: Kreditkarte (Visa, Mastercard, Amex), PayPal, Klarna, Sofortüberweisung…' },
  { id: 'a4', slug: 'groessenberater',   title: 'Größenberater für unsere Kleidung',       category: 'Produkt',       status: 'published', views: 1872, updated: '2026-03-28', body: 'Unsere Kleidung fällt in der Regel leicht schlanker aus…' },
  { id: 'a5', slug: 'rabattcode',        title: 'Rabattcode einlösen — so geht\'s',         category: 'Zahlung',      status: 'published', views: 421,  updated: '2026-04-01', body: 'Im Checkout findest du das Feld "Rabattcode"…' },
  { id: 'a6', slug: 'adresse-aendern',   title: 'Adresse nachträglich ändern',              category: 'Bestellung',   status: 'draft',     views: 0,    updated: '2026-04-18', body: 'Solange deine Bestellung noch nicht versendet wurde…' },
  { id: 'a7', slug: 'datenschutz',       title: 'Was ist mit meinen Daten?',                category: 'Allgemein',     status: 'published', views: 238,  updated: '2026-02-14', body: 'Wir behandeln deine Daten gemäß DSGVO. Weitere Infos…' },
];
export const KB_CATEGORIES = ['Versand', 'Retouren', 'Zahlung', 'Produkt', 'Bestellung', 'Allgemein'];
export const loadKBArticles = () => {
  try {
    const raw = localStorage.getItem(PREFIX + 'kb_articles_v1');
    if (!raw) return [...DEFAULT_KB_ARTICLES];
    return JSON.parse(raw);
  } catch (_) { return [...DEFAULT_KB_ARTICLES]; }
};
export const saveKBArticles = (v) => save('kb_articles_v1', v);

// ─── Order-Topics (kontextuelle Artikel pro Order-Status) ───────────────────
export const DEFAULT_ORDER_TOPICS = [
  { id: 'ot1', status: 'unbezahlt',         articleIds: ['a3', 'a5'],     enabled: true },
  { id: 'ot2', status: 'bezahlt',            articleIds: ['a1', 'a6'],     enabled: true },
  { id: 'ot3', status: 'versendet',          articleIds: ['a1'],            enabled: true },
  { id: 'ot4', status: 'geliefert',          articleIds: ['a2', 'a4'],     enabled: true },
  { id: 'ot5', status: 'storniert',          articleIds: ['a3'],            enabled: false },
  { id: 'ot6', status: 'retoure_angemeldet', articleIds: ['a2'],            enabled: true },
];
export const loadOrderTopics = () => {
  try {
    const raw = localStorage.getItem(PREFIX + 'order_topics_v1');
    if (!raw) return [...DEFAULT_ORDER_TOPICS];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [...DEFAULT_ORDER_TOPICS];
  } catch (_) { return [...DEFAULT_ORDER_TOPICS]; }
};
export const saveOrderTopics = (v) => save('order_topics_v1', v);

// ─── Helpcenter-Domain & Topic-Sync ─────────────────────────────────────────
export const DEFAULT_KB_DOMAIN = {
  customDomain: '',
  subdomain: 'help.alovo',
  sslEnabled: true,
  sitemapEnabled: true,
  topicSync: {
    enabled: false,
    source: 'none', // 'none' | 'notion' | 'gitbook' | 'readme' | 'confluence'
    lastSync: null,
    syncInterval: 'daily',
    apiKey: '',
  },
  seo: {
    metaTitle: 'Hilfe & FAQ — Alovo',
    metaDescription: 'Alle Antworten rund um Versand, Retouren und Bestellung.',
    ogImage: '',
  },
};
export const loadKBDomain = () => load('kb_domain_v1', DEFAULT_KB_DOMAIN);
export const saveKBDomain = (v) => save('kb_domain_v1', v);

// ─── Conversation Behavior (Intercom-Pattern) ───────────────────────────────
export const START_CONVERSATION_OPTIONS = [
  { key: 'send_message',    label: 'Sende uns eine Nachricht' },
  { key: 'ask_question',    label: 'Frage stellen' },
  { key: 'chat',            label: 'Mit uns chatten' },
  { key: 'start_chat',      label: 'Gespräch starten' },
  { key: 'contact',         label: 'Kontakt aufnehmen' },
  { key: 'contact_support', label: 'Support kontaktieren' },
];
export const DEFAULT_CONVERSATION = {
  startButtonText: 'send_message',
  startButtonCustom: '',
  replyExpectations: {
    enabled: true,
    showDuringHours: true,
    showOutsideHoursMessage: true,
    outsideHoursMessage: 'Wir sind gerade offline — wir melden uns sobald wir zurück sind.',
  },
  teamIntro: {
    enabled: true,
    heading: 'Unser Support-Team',
    body: 'Freundlich, schnell und lösungsorientiert — wir helfen dir gern.',
    showAvatars: true,
  },
  specialNotice: {
    enabled: false,
    body: 'Aufgrund hoher Nachfrage können Antworten aktuell etwas länger dauern.',
    severity: 'info',  // 'info' | 'warning'
  },
  assistant: 'fin',        // 'fin' (AI-first, default) | 'teammates' (Team-first)
  finGreeting: 'Ich antworte dir sofort und hole das Team dazu, falls nötig.',
};
export const loadConversation = () => load('conversation_v1', DEFAULT_CONVERSATION);
export const saveConversation = (v) => save('conversation_v1', v);

// ─── Spaces (Widget-Tabs, fokussiert auf E-Commerce) ───────────────────────
// 3 Spaces sind relevant: Messages, Home, Help Center.
// News/Tasks wurden bewusst entfernt (News → Marketing-Kanal, Tasks → SaaS-
// Onboarding-Pattern, beides nicht relevant für Shop-Support).
export const DEFAULT_SPACES = [
  { id: 'messages', label: 'Messages',  description: 'Inbox für Konversationen und Tickets',      Icon: 'MessageCircle', enabled: true, locked: true  },
  { id: 'home',     label: 'Home',       description: 'Landing-Page mit Greeting und Quick-Links', Icon: 'Home',          enabled: true, locked: false },
  { id: 'help',     label: 'Help Center', description: 'Wissensdatenbank im Widget durchsuchbar',  Icon: 'BookOpen',      enabled: true, locked: false },
];
const ALLOWED_SPACE_IDS = new Set(DEFAULT_SPACES.map((s) => s.id));
export const loadSpaces = () => {
  try {
    const raw = localStorage.getItem(PREFIX + 'spaces_v1');
    if (!raw) return [...DEFAULT_SPACES];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [...DEFAULT_SPACES];
    // Legacy-Einträge (news/tasks) herausfiltern.
    const cleaned = parsed.filter((s) => ALLOWED_SPACE_IDS.has(s?.id));
    // Fehlende Default-Spaces ergänzen (Reihenfolge beibehalten).
    for (const def of DEFAULT_SPACES) {
      if (!cleaned.some((s) => s.id === def.id)) cleaned.push({ ...def });
    }
    return cleaned;
  } catch (_) { return [...DEFAULT_SPACES]; }
};
export const saveSpaces = (v) => save('spaces_v1', v);

// ─── Launch-Behavior (Intercom) ─────────────────────────────────────────────
export const DEFAULT_LAUNCH = {
  launchDirectlyToConversation: false,
  showLauncher: true,
  openOnMobile: true,
  autoShowNewMessages: true,
  gradientBackground: false,
};
export const loadLaunch = () => load('launch_v1', DEFAULT_LAUNCH);
export const saveLaunch = (v) => save('launch_v1', v);

