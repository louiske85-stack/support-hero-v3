// Pre-populated Macro-Library für den Posteingang.
// Jedes Macro hat: key, title (im Picker), body (Rich-Text mit Variablen),
// optional actions[] die beim Senden ausgeführt werden (Tag setzen, Close, Follow-up).
// Variablen: %Vorname%, %Bestellnummer%, %Trackingnummer%, %Carrier%, %Shop%.
//
// Action-Typen:
//   { type: 'tag',       value: 'wismo'         } — Tag hinzufügen
//   { type: 'close'                             } — Conv nach Senden schließen
//   { type: 'snooze',    duration: '1d'         } — Snoozen (1h/1d/2d/...)
//   { type: 'field',     key: 'order_status', value: 'shipped' } — Custom-Field setzen
//   { type: 'followup',  afterDays: 3           } — Automatischer Follow-up nach X Tagen
//   { type: 'priority',  level: 'high'          } — Priorität setzen

export const MACROS = [
  // ─── STANDARD-ANTWORTEN ─────────────────────────────────────────────────
  {
    key: 'greeting',
    title: 'Begrüßung',
    category: 'Standard',
    hint: 'Freundliche Eröffnung',
    body: `Hallo %Vorname%,

vielen Dank für deine Nachricht — ich kümmere mich sofort darum und melde mich schnellstmöglich zurück.

Viele Grüße
%Agent%`,
  },
  {
    key: 'thanks',
    title: 'Dank',
    category: 'Standard',
    hint: 'Danke für Geduld/Feedback',
    body: `Hallo %Vorname%,

danke dir für die Rückmeldung! Ich schaue mir das direkt an und komme gleich auf dich zurück.

Viele Grüße
%Agent%`,
  },

  // ─── VERSAND / WISMO ────────────────────────────────────────────────────
  {
    key: 'shipped-with-tracking',
    title: 'Wo ist mein Paket? (versandt)',
    category: 'Versand',
    hint: 'Tracking-Nr. ist bekannt',
    body: `Hallo %Vorname%,

dein Paket #%Bestellnummer% ist unterwegs — Versand mit %Carrier%.

Tracking: %Trackingnummer%
Live verfolgen: %Trackinglink%

Voraussichtlich am %ETA% bei dir. Wenn es länger dauert, melden wir uns automatisch.

Viele Grüße
%Shop%-Team`,
    actions: [
      { type: 'tag', value: 'wismo' },
      { type: 'close' },
    ],
  },
  {
    key: 'not-yet-shipped',
    title: 'Versand verzögert (vor Versand)',
    category: 'Versand',
    hint: 'Label noch nicht erstellt',
    body: `Hallo %Vorname%,

dein Paket #%Bestellnummer% ist aktuell noch in Vorbereitung — der Versand-Partner braucht etwas länger als üblich.

Sobald es rausgeht, bekommst du die Tracking-Nummer automatisch per Mail. Voraussichtlich innerhalb der nächsten 24h.

Entschuldige die Verzögerung!
%Shop%-Team`,
  },
  {
    key: 'eta-update',
    title: 'ETA-Update (Transit)',
    category: 'Versand',
    hint: 'Lange unterwegs',
    body: `Hallo %Vorname%,

kurzes Update zu deinem Paket #%Bestellnummer%: es ist aktuell auf dem Weg und wird voraussichtlich am %ETA% bei dir sein.

Wir behalten es im Auge — bei Verspätung melden wir uns proaktiv.

Viele Grüße
%Shop%-Team`,
  },

  // ─── ADRESS-PROBLEME ─────────────────────────────────────────────────────
  {
    key: 'address-request',
    title: 'Adresse korrigieren',
    category: 'Adresse',
    hint: 'Bitte um korrekte Anschrift',
    body: `Hallo %Vorname%,

dein Paket konnte nicht zugestellt werden — die Adresse scheint nicht korrekt zu sein.

Antworte einfach auf diese Mail mit der vollständigen Lieferadresse, dann schicken wir das Paket sofort erneut los.

Danke!
%Shop%-Team`,
    actions: [
      { type: 'tag', value: 'adresse-falsch' },
      { type: 'followup', afterDays: 3 },
    ],
  },
  {
    key: 'delivery-failed',
    title: 'Empfänger nicht angetroffen',
    category: 'Adresse',
    hint: 'Optionen für Zustellversuch',
    body: `Hallo %Vorname%,

der Carrier hat heute versucht, dein Paket #%Bestellnummer% zuzustellen — leider warst du nicht da.

Antworte einfach mit einer Option:
• 2. VERSUCH — neuer Zustellversuch morgen
• PACKSTATION — Versand an nächste Packstation
• ADRESSE — Lieferung an andere Adresse (bitte mit angeben)

Viele Grüße
%Shop%-Team`,
  },
  {
    key: 'pickup-reminder',
    title: 'Packstation-Reminder',
    category: 'Adresse',
    hint: 'Paket wartet zur Abholung',
    body: `Hallo %Vorname%,

dein Paket liegt noch in der Packstation und wartet auf dich. Die Abholfrist läuft am %ETA% ab.

Falls die Packstation nicht passt, sag uns Bescheid — wir finden eine Alternative.

Viele Grüße
%Shop%-Team`,
  },

  // ─── STORNO / REFUND ─────────────────────────────────────────────────────
  {
    key: 'cancel-confirmed',
    title: 'Storno bestätigt',
    category: 'Storno/Refund',
    hint: 'Bestellung wurde storniert',
    body: `Hallo %Vorname%,

deine Bestellung #%Bestellnummer% ist storniert — der volle Betrag wurde zurückerstattet.

Das Geld ist in 3–5 Werktagen wieder auf deinem Konto.

Schade, dass es diesmal nicht geklappt hat!
%Shop%-Team`,
  },
  {
    key: 'refund-on-way',
    title: 'Refund ausgelöst',
    category: 'Storno/Refund',
    hint: 'Erstattung ist raus',
    body: `Hallo %Vorname%,

wir haben den Refund für #%Bestellnummer% gerade ausgelöst. Der Betrag ist in 3–5 Werktagen wieder auf deinem Konto.

Solltest du Fragen haben, antworte einfach auf diese Mail.

Viele Grüße
%Shop%-Team`,
    actions: [
      { type: 'shopify_refund' },
      { type: 'tag', value: 'refund' },
      { type: 'close' },
    ],
  },

  // ─── DEFEKT / RETOURE ────────────────────────────────────────────────────
  {
    key: 'damage-photo-request',
    title: 'Defekt: Foto anfordern',
    category: 'Defekt/Retoure',
    hint: 'Wir brauchen einen Beweis',
    body: `Hallo %Vorname%,

danke für deine Meldung zu #%Bestellnummer%. Damit wir schnell Ersatz organisieren können, brauchen wir 1 Foto vom Defekt.

Antworte einfach auf diese Mail und häng das Foto an — Ersatz läuft dann innerhalb von 24h raus.

%Shop%-Team`,
    actions: [
      { type: 'tag', value: 'defekt' },
      { type: 'priority', level: 'high' },
      { type: 'followup', afterDays: 2 },
    ],
  },
  {
    key: 'replacement-on-way',
    title: 'Ersatz unterwegs',
    category: 'Defekt/Retoure',
    hint: 'Ersatz wurde versandt',
    body: `Hallo %Vorname%,

entschuldige bitte den Defekt — dein Ersatz ist heute rausgegangen.

Neue Tracking-Nr: %Trackingnummer%
Voraussichtlich am %ETA% bei dir.

Viele Grüße
%Shop%-Team`,
    actions: [
      { type: 'shopify_draft' },
      { type: 'tag', value: 'ersatz' },
      { type: 'close' },
    ],
  },

  // ─── Shopify-Workflow-Macros ─────────────────────────────────────────────
  {
    key: 'cancel-confirmed-shopify',
    title: 'Storno + Refund (Shopify)',
    category: 'Storno/Refund',
    hint: 'Order stornieren und voll erstatten',
    body: `Hallo %Vorname%,

alles klar, wir haben deine Bestellung #%Bestellnummer% storniert und den vollen Betrag erstattet. Das Geld ist in 3–5 Werktagen zurück auf deinem Konto.

Schade, dass es diesmal nicht geklappt hat!
%Shop%-Team`,
    actions: [
      { type: 'shopify_cancel' },
      { type: 'tag', value: 'storno' },
      { type: 'close' },
    ],
  },
  {
    key: 'goodwill-discount',
    title: 'Kulanz-Rabattcode',
    category: 'Storno/Refund',
    hint: 'Rabatt für nächste Bestellung als Entschuldigung',
    body: `Hallo %Vorname%,

zur Entschuldigung für den Aufwand hier ein Rabattcode für deine nächste Bestellung:

Code: %Rabattcode%
Gültig: 30 Tage

Viele Grüße
%Shop%-Team`,
    actions: [
      { type: 'discount_code', percent: 15, validDays: 30 },
      { type: 'tag', value: 'kulanz' },
    ],
  },
  {
    key: 'goodwill-giftcard',
    title: 'Kulanz-Gutschein',
    category: 'Storno/Refund',
    hint: 'Gutschein als Wiedergutmachung',
    body: `Hallo %Vorname%,

zur Wiedergutmachung haben wir dir einen Gutschein ausgestellt:

Wert: %Gutscheinbetrag% €
Gültigkeit: 12 Monate

Du findest ihn in Kürze in deiner Inbox.

Viele Grüße
%Shop%-Team`,
    actions: [
      { type: 'gift_card', amount: 20, validMonths: 12 },
      { type: 'tag', value: 'kulanz' },
    ],
  },
  {
    key: 'return-label',
    title: 'Retouren-Label senden',
    category: 'Defekt/Retoure',
    hint: 'Retoure einleiten',
    body: `Hallo %Vorname%,

gar kein Problem — hier kommt dein Retouren-Label:
%Retourenlabel%

Bitte pack die Ware in den Original-Karton und gib sie bei der nächsten %Carrier%-Filiale ab. Sobald sie bei uns eingetroffen ist, erstatten wir dir den Betrag innerhalb von 3 Werktagen.

Viele Grüße
%Shop%-Team`,
    actions: [
      { type: 'send_return_label' },
      { type: 'tag', value: 'retoure' },
      { type: 'snooze', duration: '14d' },
    ],
  },

  // ─── ESKALATION / HOLD ───────────────────────────────────────────────────
  {
    key: 'escalate-hold',
    title: 'Intern: In Klärung',
    category: 'Intern',
    hint: 'Kunde informieren, dass wir dran sind',
    body: `Hallo %Vorname%,

wir klären das gerade intern mit unserem Team. Sobald wir mehr wissen (spätestens morgen), melde ich mich zurück.

Danke für deine Geduld!
%Agent%`,
  },
];

// Suche im Macro-Titel und -Hint
export function filterMacros(query) {
  if (!query) return MACROS;
  const q = query.toLowerCase();
  return MACROS.filter(m =>
    m.title.toLowerCase().includes(q) ||
    m.hint.toLowerCase().includes(q) ||
    m.category.toLowerCase().includes(q)
  );
}

// Konvertiert body mit %Platzhaltern% zu HTML (einfacher Newline → <br>)
export function macroToHtml(body, vars = {}) {
  let out = body;
  Object.entries(vars).forEach(([k, v]) => {
    out = out.replaceAll(`%${k}%`, v);
  });
  return out.split('\n').map(line => line || '\u00A0').join('<br>');
}
