// Flow-Templates für Support Hero — Persona-aware (Brand vs Dropship)
// JEDES Template muss auf einen REALEN Pakete-Status mappen (siehe packagesData.js)
//
// Felder pro Template:
// - personas: ['brand', 'dropship']  → wer sieht das Template?
// - packageStatus: welcher Pakete-Status triggert den Flow (info/waiting/transit/out-for-del/pickup/delivered/warning/not-found)
// - messages: konkrete Mail/WA-Inhalte für die Detail-Vorschau

export const FLOW_CATEGORIES = [
  { key: 'all',         label: 'Alle' },
  { key: 'proactive',   label: 'Proaktive Updates' },
  { key: 'delay',       label: 'Verzögerung' },
  { key: 'action',      label: 'Kunden-Aktion nötig' },
  { key: 'auto',        label: 'Auto-Lösung' },
  { key: 'supplier',    label: 'Supplier-Push' },
];

export const FLOW_TEMPLATES = [
  // ─── PROAKTIVE UPDATES (kunden-fokussiert, Brand + Dropship) ──────────────
  {
    key: 'shipping-confirmation', name: 'Versand-Bestätigung', category: 'proactive',
    personas: ['brand', 'dropship'], packageStatus: 'info',
    oneliner: 'Tracking-Link sobald das Label erstellt ist',
    description: 'Sobald Shopify die Tracking-Nr. vom Carrier zurückbekommt (Pakete-Status: „Label erstellt"), geht direkt eine Versand-Bestätigung mit Live-Tracking-Link an den Kunden. Set-and-forget.',
    when: 'Wenn `order_fulfilled`-Event von Shopify eintrifft (Tracking-Nr existiert).',
    recommended: true, uses: 142, channels: ['klaviyo'],
    messages: [
      { from: 'agent', channel: 'mail', subject: 'Dein Paket #{{order}} ist unterwegs 🚚',
        body: 'Hi {{customer}},\n\ndein Paket ist heute losgeschickt mit {{carrier}}.\n\nTracking-Nr: {{tracking}}\nVoraussichtliche Zustellung: {{eta}}\n\nLive verfolgen:\n→ tracking-link.de/{{tracking}}\n\n{{shop}}' },
    ],
    nodes: [
      { id: 'n1', type: 'order_fulfilled', config: {} },
      { id: 'n2', type: 'klaviyo_mail',    config: { template: 'shipping-confirmation' } },
      { id: 'n3', type: 'end' },
    ],
  },

  {
    key: 'delivered-welcome', name: 'Willkommens-Mail nach Zustellung', category: 'proactive',
    personas: ['brand', 'dropship'], packageStatus: 'delivered',
    oneliner: 'Nach erfolgreicher Zustellung: Hilfe anbieten',
    description: 'Sobald das Paket zugestellt wurde (Pakete-Status: „Zugestellt"), geht eine kurze Mail: „Viel Spaß! Bei Fragen, defekten Produkten oder Anleitungen — wir sind da". Senkt das CS-Volumen, weil Kunden direkt die Antwort kennen.',
    when: 'Wenn Tracking-Event = `delivered` eintrifft.',
    recommended: true, uses: 89, channels: ['klaviyo'],
    messages: [
      { from: 'agent', channel: 'mail', subject: 'Dein Paket ist da — viel Spaß! 🎁',
        body: 'Hi {{customer}},\n\ndein Paket #{{order}} wurde erfolgreich zugestellt.\n\nFalls etwas nicht stimmt, das Produkt nicht funktioniert, oder du eine Anleitung brauchst — schreib uns einfach kurz, wir lösen das schnell.\n\n💚 Viel Freude!\nDein {{shop}}-Team' },
    ],
    nodes: [
      { id: 'n1', type: 'tracking_event', config: { event_types: ['delivered'] } },
      { id: 'n2', type: 'wait',           config: { duration: '2h' } },
      { id: 'n3', type: 'klaviyo_mail',   config: { template: 'delivered-welcome' } },
      { id: 'n4', type: 'end' },
    ],
  },

  {
    key: 'arrived-pickup-station', name: 'Paket bei Packstation', category: 'proactive',
    personas: ['brand', 'dropship'], packageStatus: 'pickup',
    oneliner: 'Hol-Reminder sobald Paket Status „Abholbereit" hat',
    description: 'Sobald der Carrier meldet, dass das Paket in einer Packstation oder Filiale liegt (Pakete-Status: „Abholen"), geht sofort eine Mail an den Kunden mit Standort und Frist. Verhindert vergessene Abholungen → Rückläufer.',
    when: 'Wenn Tracking-Status auf „pickup" / „abholbereit" wechselt.',
    recommended: true, uses: 67, channels: ['klaviyo'],
    messages: [
      { from: 'agent', channel: 'mail', subject: 'Dein Paket #{{order}} liegt zur Abholung bereit',
        body: 'Hi {{customer}},\n\ndein Paket ist in der Packstation angekommen!\n\nStandort: Packstation 197, Würzburger Str. 1, 30179 Hannover\nFrist: {{eta}}\n\nHole es einfach mit dem QR-Code aus deiner DHL-App ab. Bei Fragen — wir helfen gerne.\n\n{{shop}}' },
    ],
    nodes: [
      { id: 'n1', type: 'tracking_event', config: { event_types: ['pickup'] } },
      { id: 'n2', type: 'klaviyo_mail',   config: { template: 'pickup-reminder' } },
      { id: 'n3', type: 'end' },
    ],
  },

  // ─── VERZÖGERUNG (Brand + Dropship) ─────────────────────────────────────────
  {
    key: 'shipment-not-yet-out', name: 'Versand verzögert sich (vor Versand)', category: 'delay',
    personas: ['brand', 'dropship'], packageStatus: 'waiting',
    oneliner: 'Wenn das Label > 48h auf sich warten lässt',
    description: 'Wenn das Paket im Pakete-Status „Wartet auf Label" oder „Abholung anstehend" hängt (länger als 48h), bekommt der Kunde eine ehrliche Update-Mail: „Wir bereiten alles vor, dauert aktuell etwas länger". Verhindert WISMO-Anfragen vor dem eigentlichen Versand.',
    when: 'Wenn Pakete-Status seit > 48h auf „waiting" steht.',
    recommended: true, uses: 22, channels: ['klaviyo'],
    messages: [
      { from: 'agent', channel: 'mail', subject: 'Update zu deiner Bestellung #{{order}}',
        body: 'Hi {{customer}},\n\nkurzes Update: dein Paket ist aktuell noch in Vorbereitung — der Versand-Partner braucht etwas länger als üblich.\n\nWir kümmern uns aktiv darum und du bekommst die Tracking-Nr. sobald es rausgeht — voraussichtlich innerhalb der nächsten 24h.\n\n{{shop}}' },
    ],
    nodes: [
      { id: 'n1', type: 'package_stuck', config: { days_min: 2 } },
      { id: 'n2', type: 'klaviyo_mail',  config: { template: 'shipment-delay' } },
      { id: 'n3', type: 'end' },
    ],
  },

  {
    key: 'eta-proactive-update', name: 'ETA-Update bei langer Transit', category: 'delay',
    personas: ['brand', 'dropship'], packageStatus: 'transit',
    oneliner: 'Bei > 5 Tagen Transit: proaktive ETA-Mail',
    description: 'Wenn ein Paket länger als 5 Tage in Transit ist (Pakete-Status: „Unterwegs"), schickt der Flow eine Update-Mail mit aktueller ETA. Verhindert „Wo ist mein Paket?"-Anfragen.',
    when: 'Wenn Paket > 5 Tage in Transit-Status ist.',
    recommended: true, uses: 38, channels: ['klaviyo'],
    messages: [
      { from: 'agent', channel: 'mail', subject: 'Update zu deinem Paket #{{order}}',
        body: 'Hi {{customer}},\n\nkurzes Update: dein Paket ist aktuell auf dem Weg und wird voraussichtlich am {{eta}} bei dir sein.\n\nLetzter Tracking-Stand: {{event}}\n\nWir behalten es im Auge — bei Verspätung melden wir uns automatisch.\n\n{{shop}}' },
    ],
    nodes: [
      { id: 'n1', type: 'package_stuck', config: { days_min: 5 } },
      { id: 'n2', type: 'klaviyo_mail',  config: { template: 'eta-update' } },
      { id: 'n3', type: 'end' },
    ],
  },

  {
    key: 'sla-breach-customer', name: 'SLA-Verstoß: Kunde informieren', category: 'delay',
    personas: ['brand', 'dropship'], packageStatus: 'warning',
    oneliner: 'Versprochene Lieferzeit überschritten? Proaktiv informieren',
    description: 'Bei SLA-Verstoß (Pakete-Status: „Warnung — SLA-Verstoß") bekommt der Kunde sofort eine ehrliche Mail: „Dein Paket dauert leider länger als erwartet — wir kümmern uns". Verhindert Eskalation auf Kundenseite.',
    when: 'Wenn Lieferzeit-Versprechen (SLA) überschritten wurde.',
    recommended: true, uses: 36, channels: ['klaviyo'],
    messages: [
      { from: 'agent', channel: 'mail', subject: 'Wir sind ehrlich: dein Paket dauert länger',
        body: 'Hi {{customer}},\n\ndein Paket #{{order}} hätte schon da sein sollen — wir entschuldigen uns dafür.\n\nWir haben heute den Carrier nochmal kontaktiert und kümmern uns aktiv. Neue ETA folgt sobald wir Antwort haben.\n\nDanke für deine Geduld 🙏\n{{shop}}' },
    ],
    nodes: [
      { id: 'n1', type: 'sla_breach',   config: {} },
      { id: 'n2', type: 'klaviyo_mail', config: { template: 'sla-customer' } },
      { id: 'n3', type: 'end' },
    ],
  },

  // ─── KUNDEN-AKTION NÖTIG (Brand + Dropship) ────────────────────────────────
  {
    key: 'address-correction-request', name: 'Adresse korrigieren — Anfrage', category: 'action',
    personas: ['brand', 'dropship'], packageStatus: 'warning',
    oneliner: 'Falsche Adresse → Mail an Kunde mit Bitte um Korrektur',
    description: 'Bei Adress-Problem (Pakete-Status: „Warnung — Adressproblem") schickt der Flow EINE Mail an den Kunden mit der Bitte um Korrektur — und endet. Die Antwort landet im Posteingang als normaler Case (verlinkt mit dem Paket). Der Mirror-Flow „Auto-Re-Delivery bei Adress-Korrektur" triggert dann auf ein Customer-Keyword (Adresse erkannt) und führt die Aktion aus. So bleibt der Flow sauber outbound.',
    when: 'Wenn Use-Case `address_issue` erkannt wird.',
    recommended: true, uses: 24, channels: ['klaviyo'],
    messages: [
      { from: 'agent', channel: 'mail', subject: 'Wir brauchen deine Lieferadresse für #{{order}}',
        body: 'Hi {{customer}},\n\nleider konnte dein Paket nicht zugestellt werden — die Adresse scheint nicht korrekt zu sein.\n\nBitte antworte einfach kurz auf diese Mail mit der vollständigen Lieferadresse, dann schicken wir das Paket sofort erneut los.\n\nDanke!\n{{shop}}' },
    ],
    nodes: [
      { id: 'n1', type: 'usecase_detected', config: { useCase: 'address_issue' } },
      { id: 'n2', type: 'klaviyo_mail',     config: { template: 'address-request' } },
      { id: 'n3', type: 'end' },
    ],
  },

  {
    key: 'delivery-attempt-failed', name: 'Empfänger nicht angetroffen', category: 'action',
    personas: ['brand', 'dropship'], packageStatus: 'out-for-del',
    oneliner: 'Zustellversuch fehlgeschlagen → Optionen anbieten',
    description: 'Wenn der Carrier meldet „Empfänger nicht angetroffen" (Pakete-Status: „Zur Lieferung — Nicht zugestellt"), schickt der Flow EINE Mail mit drei Optionen (zweiter Versuch / Packstation / Wunsch-Adresse) — und endet. Antwortet der Kunde, landet die Antwort im Posteingang verlinkt mit dem Paket; Operator (oder ein separater keyword-getriggerter Flow) handelt danach.',
    when: 'Wenn Tracking-Event = `delivery_failed` / „Empfänger nicht angetroffen".',
    recommended: true, uses: 19, channels: ['klaviyo'],
    messages: [
      { from: 'agent', channel: 'mail', subject: 'Wir haben dich nicht angetroffen — was nun?',
        body: 'Hi {{customer}},\n\nder Carrier hat heute versucht, dein Paket #{{order}} zuzustellen — leider warst du nicht da.\n\nDamit wir es richtig bei dir abliefern, antworte einfach mit einer Option:\n\n• 2.VERSUCH — neuer Zustellversuch morgen\n• PACKSTATION — Versand an nächste Packstation\n• ADRESSE — Lieferung an andere Adresse (bitte mit angeben)\n\n{{shop}}' },
    ],
    nodes: [
      { id: 'n1', type: 'tracking_event', config: { event_types: ['delivery_failed'] } },
      { id: 'n2', type: 'klaviyo_mail',   config: { template: 'delivery-attempt-failed' } },
      { id: 'n3', type: 'end' },
    ],
  },

  {
    key: 'pickup-reminder-2step', name: 'Pickup-Erinnerung (2-stufig)', category: 'action',
    personas: ['brand', 'dropship'], packageStatus: 'pickup',
    oneliner: 'Erst freundlich, dann mit Frist-Warnung',
    description: 'Wenn der Kunde nach Packstation-Benachrichtigung in 24h nicht reagiert, kommt freundlicher Reminder. Nach 48h: Frist-Warnung mit Hinweis auf drohende Rücksendung.',
    when: 'Wenn Use-Case `pickup_required` 24h aktiv ist.',
    recommended: true, uses: 47, channels: ['klaviyo'],
    messages: [
      { from: 'agent', channel: 'mail', subject: 'Reminder: Paket #{{order}} wartet noch',
        body: 'Hi {{customer}},\n\nnur ein freundlicher Reminder — dein Paket wartet noch in der Packstation auf dich.\n\nFrist: {{eta}}\n\nFalls die Packstation nicht passt, sag uns Bescheid — wir können auch eine andere Adresse organisieren.\n\n{{shop}}' },
      { from: 'agent', channel: 'mail', subject: 'Letzte Erinnerung: Paket #{{order}} läuft ab',
        body: 'Hi {{customer}},\n\nletzte Erinnerung: dein Paket geht morgen zurück, wenn du es nicht abholst.\n\nWenn das nicht klappt, antworte einfach — wir finden eine Lösung.\n\n{{shop}}' },
    ],
    nodes: [
      { id: 'n1', type: 'usecase_detected', config: { useCase: 'pickup_required' } },
      { id: 'n2', type: 'wait',             config: { duration: '24h' } },
      { id: 'n3', type: 'klaviyo_mail',     config: { template: 'pickup-reminder-friendly' } },
      { id: 'n4', type: 'wait',             config: { duration: '24h' } },
      { id: 'n5', type: 'klaviyo_mail',     config: { template: 'pickup-reminder-final' } },
      { id: 'n6', type: 'end' },
    ],
  },

  {
    key: 'damage-photo-request', name: 'Defekt: Foto-Beweis anfordern', category: 'action',
    personas: ['brand', 'dropship'], packageStatus: 'warning',
    oneliner: 'Kunde meldet Defekt ohne Bild → Foto anfordern',
    description: 'Wenn eine Defekt-Meldung ohne Foto reinkommt (Pakete-Status: „Warnung — Defekt offen"): höfliche Mail mit Upload-Link für 1 Foto. Sobald das Foto da ist, springt automatisch der Defekt-Workflow an.',
    when: 'Wenn Use-Case `damaged_product` ohne Foto-Beweis erkannt wird.',
    recommended: true, uses: 14, channels: ['klaviyo'],
    messages: [
      { from: 'agent', channel: 'mail', subject: 'Defekt-Meldung: Foto-Beweis nötig',
        body: 'Hi {{customer}},\n\ndanke für deine Meldung zu Order #{{order}}. Damit wir schnell Ersatz organisieren können, brauchen wir 1 Foto vom Defekt.\n\n📸 Lade es hier hoch:\n→ upload.{{shop}}.de/{{order}}\n\nSobald wir das Foto haben, läuft der Ersatz automatisch innerhalb von 24h raus.\n\n{{shop}}' },
    ],
    nodes: [
      { id: 'n1', type: 'usecase_detected', config: { useCase: 'damaged_product' } },
      { id: 'n2', type: 'has_photo',        config: {} },
      { id: 'n3', type: 'klaviyo_mail',     config: { template: 'damage-photo-request' } },
      { id: 'n4', type: 'end' },
    ],
  },

  {
    key: 'refused-followup', name: 'Annahme verweigert: Follow-up', category: 'action',
    personas: ['brand', 'dropship'], packageStatus: 'out-for-del',
    oneliner: 'Warum hat der Kunde abgelehnt? Kontext einholen',
    description: 'Wenn Carrier meldet „Annahme verweigert", schickt der Flow eine kurze Mail: „Was ist passiert? Möchtest du Refund oder Ersatz?". Antwort kategorisiert automatisch (Refund / Re-Delivery / kontaktieren).',
    when: 'Wenn Tracking-Event = `refused`.',
    recommended: false, uses: 4, channels: ['klaviyo'],
    messages: [
      { from: 'agent', channel: 'mail', subject: 'Was ist passiert mit Order #{{order}}?',
        body: 'Hi {{customer}},\n\nder Carrier hat gemeldet, dass die Annahme abgelehnt wurde. Damit wir das richtig lösen — antworte einfach mit:\n\n• REFUND — wenn du Geld zurück möchtest\n• ERSATZ — wenn du das Paket doch noch willst (neue Adresse?)\n• HILFE — wenn du mit jemandem sprechen willst\n\n{{shop}}' },
    ],
    nodes: [
      { id: 'n1', type: 'tracking_event', config: { event_types: ['refused'] } },
      { id: 'n2', type: 'klaviyo_mail',   config: { template: 'refused-followup' } },
      { id: 'n3', type: 'end' },
    ],
  },

  // ─── AUTO-LÖSUNG (Brand + Dropship) ─────────────────────────────────────────
  {
    key: 'auto-refund-refused', name: 'Auto-Refund bei Annahme verweigert', category: 'auto',
    personas: ['brand', 'dropship'], packageStatus: 'out-for-del',
    oneliner: 'Verweigert? Nach 48h ohne Antwort → Refund + Mail',
    description: 'Wenn der Carrier „verweigert" meldet UND der Kunde 48h nicht antwortet, löst der Brain automatisch einen Refund in Shopify aus + sendet Bestätigung. Keine Operator-Aktion nötig.',
    when: 'Wenn Tracking-Event = `refused` UND keine Kunden-Antwort > 48h.',
    recommended: false, uses: 3, channels: ['shopify','klaviyo'],
    messages: [
      { from: 'agent', channel: 'mail', subject: 'Refund für #{{order}} ausgelöst',
        body: 'Hi {{customer}},\n\nda du dich nicht zurückgemeldet hast und das Paket nicht angenommen wurde, haben wir den vollen Betrag von €{{value}} zurückerstattet. Das Geld ist in 3-5 Werktagen bei dir.\n\nFalls du das doch noch wolltest — schreib uns einfach.\n\n{{shop}}' },
    ],
    nodes: [
      { id: 'n1', type: 'tracking_event', config: { event_types: ['refused'] } },
      { id: 'n2', type: 'wait',           config: { duration: '48h' } },
      { id: 'n3', type: 'no_reply',       config: { from: 'customer', hours_min: 48 } },
      { id: 'n4', type: 'shopify_refund', config: {} },
      { id: 'n5', type: 'klaviyo_mail',   config: { template: 'refund-confirmation' } },
      { id: 'n6', type: 'end' },
    ],
  },

  {
    key: 'auto-redeliver-corrected', name: 'Auto-Re-Delivery bei Adress-Korrektur', category: 'auto',
    personas: ['brand', 'dropship'], packageStatus: 'warning',
    oneliner: 'Kunde liefert neue Adresse → Shopify Re-Delivery automatisch',
    description: 'Sobald der Kunde auf die Adress-Anfrage mit einer neuen Adresse antwortet (Mail-Reply geparst), wird automatisch eine Re-Delivery in Shopify angestoßen. Bestätigung geht raus.',
    when: 'Wenn Customer-Reply auf Adress-Anfrage Adress-Format enthält.',
    recommended: true, uses: 8, channels: ['shopify','klaviyo'],
    messages: [
      { from: 'customer', channel: 'mail', body: 'Hauptstraße 47b, 60313 Frankfurt am Main' },
      { from: 'agent', channel: 'mail', subject: 'Adresse aktualisiert — Re-Delivery läuft',
        body: 'Hi {{customer}},\n\nperfekt, danke! Wir haben die Adresse aktualisiert und das Paket geht heute erneut raus.\n\nNeue ETA: {{eta}}\n{{shop}}' },
    ],
    nodes: [
      { id: 'n1', type: 'customer_keyword',  config: { keywords: ['straße','strasse','str.','platz','weg'] } },
      { id: 'n2', type: 'shopify_redeliver', config: {} },
      { id: 'n3', type: 'klaviyo_mail',      config: { template: 'address-confirmed' } },
      { id: 'n4', type: 'end' },
    ],
  },

  {
    key: 'auto-cancel-stale', name: 'Auto-Cancel veraltete Cases', category: 'auto',
    personas: ['brand', 'dropship'], packageStatus: 'warning',
    oneliner: 'Keine Antwort seit 14 Tagen → Order canceln + Refund',
    description: 'Bei Cases die seit 14 Tagen ohne Kunden-Reaktion sind (Adresse, Pickup, Defekt-Anfrage), wird automatisch Order gecancelt + Refund. Saubere Pipeline ohne manuelle Pflege.',
    when: 'Wenn Case > 14 Tage ohne Kunden-Antwort offen.',
    recommended: false, uses: 2, channels: ['shopify','klaviyo'],
    messages: [
      { from: 'agent', channel: 'mail', subject: 'Order #{{order}} wurde storniert',
        body: 'Hi {{customer}},\n\nda wir 14 Tage nichts von dir gehört haben, haben wir die Order storniert und den vollen Betrag erstattet.\n\nFalls du es doch noch willst — bestelle einfach neu, wir freuen uns!\n\n{{shop}}' },
    ],
    nodes: [
      { id: 'n1', type: 'no_reply',       config: { from: 'customer', hours_min: 336 } },
      { id: 'n2', type: 'shopify_cancel', config: {} },
      { id: 'n3', type: 'shopify_refund', config: {} },
      { id: 'n4', type: 'klaviyo_mail',   config: { template: 'auto-cancel' } },
      { id: 'n5', type: 'end' },
    ],
  },

  // ─── SUPPLIER-PUSH (NUR Dropship — Supplier-WhatsApp-Gruppen) ──────────────
  {
    key: 'damage-supplier-push', name: 'Defekt → WhatsApp an Supplier', category: 'supplier',
    personas: ['dropship'], packageStatus: 'warning',
    oneliner: 'Foto-Beweis vorhanden? → Direkt in Supplier-Gruppe pushen',
    description: 'Sobald Defekt-Meldung mit Foto reinkommt, wird der Case sofort in die Supplier-WhatsApp-Gruppe gepusht mit Foto + Order-Details. Reaktion „👍" → automatisch Draft Order. Reaktion „cancel" → Refund. (Dropship-only)',
    when: 'Wenn Use-Case `damaged_product` mit Foto erkannt wird.',
    recommended: true, uses: 31, channels: ['whatsapp','shopify','klaviyo'],
    messages: [
      { from: 'agent', channel: 'whatsapp',
        body: '🔴 Defekt #{{order}} — {{customer}}\n\nProdukt: {{product}}\nWert: €{{value}}\nFoto: → image.link/abc\n\nReaktion?\n👍 = Ersatz freigeben (Draft Order auto)\n💰 = Refund\n❌ = Ablehnen + Notiz' },
      { from: 'supplier', channel: 'whatsapp', body: '👍' },
      { from: 'agent', channel: 'mail', subject: 'Dein Ersatz für #{{order}} ist unterwegs',
        body: 'Hi {{customer}},\n\nentschuldige bitte den Defekt — dein Ersatz ist heute rausgegangen.\n\nNeue Tracking-Nr: {{tracking}}\nVoraussichtlich am {{eta}} bei dir.\n\n{{shop}}' },
    ],
    nodes: [
      { id: 'n1', type: 'usecase_detected',    config: { useCase: 'damaged_product' } },
      { id: 'n2', type: 'has_photo',           config: {} },
      { id: 'n3', type: 'whatsapp_supplier',   config: { template: 'defekt-meldung' } },
      { id: 'n4', type: 'wait',                config: { duration: '12h' } },
      { id: 'n5', type: 'shopify_draft',       config: {} },
      { id: 'n6', type: 'klaviyo_mail',        config: { template: 'ersatz-confirmation' } },
      { id: 'n7', type: 'end' },
    ],
  },

  {
    key: 'daily-supplier-digest', name: 'Daily Supplier-Status-Digest', category: 'supplier',
    personas: ['dropship'], packageStatus: 'waiting',
    oneliner: 'Jeden Morgen 9 Uhr: alle hängenden Pakete an Supplier',
    description: 'Cron-basiert: jeden Werktag 9 Uhr werden alle Pakete mit Tracking-Issues, SLA-Risiken oder Defekt-Anfragen in einer kompakten WhatsApp-Liste an die Supplier-Gruppe gepushed. Spart Operator-Zeit massiv. (Dropship-only)',
    when: 'Täglich Mo–Fr um 9:00 Uhr.',
    recommended: false, uses: 11, channels: ['whatsapp'],
    messages: [
      { from: 'agent', channel: 'whatsapp',
        body: '☀️ Daily-Digest 15.04.\n\n🔴 Hängend (3):\n• #1428 HER-77120 (7T)\n• #1426 DHL-11185 (5T)\n• #1433 HER-91827 (4T)\n\n🟡 SLA-Risiko (2):\n• #1431 in 24h\n• #1429 in 48h\n\nBitte heute angehen 🙏' },
    ],
    nodes: [
      { id: 'n1', type: 'schedule',          config: { cadence: 'daily', time: '09:00', weekdays: ['mo','di','mi','do','fr'] } },
      { id: 'n2', type: 'whatsapp_supplier', config: { template: 'daily-digest' } },
      { id: 'n3', type: 'end' },
    ],
  },

  {
    key: 'sla-3-stage-escalation', name: 'SLA-Eskalation an Supplier (3 Stufen)', category: 'supplier',
    personas: ['dropship'], packageStatus: 'warning',
    oneliner: 'Stufe 1: WhatsApp · Stufe 2: Manager · Stufe 3: Operator',
    description: 'Bei SLA-Verstoß: erst freundlicher WhatsApp-Push an Supplier. Nach 24h ohne Reaktion: Eskalation an Manager-Channel. Nach weiteren 24h: Operator-Notification + Auto-Refund-Vorschlag. (Dropship-only)',
    when: 'Wenn SLA verletzt + keine Supplier-Reaktion innerhalb 24h.',
    recommended: false, uses: 5, channels: ['whatsapp'],
    messages: [
      { from: 'agent', channel: 'whatsapp',
        body: 'Hi @{{supplier}}, Sendung {{tracking}} hat SLA verletzt (jetzt {{days}} Tage über Plan). Bitte heute Status-Update geben.' },
      { from: 'agent', channel: 'whatsapp',
        body: '⚠️ ESKALATION: Order #{{order}} — keine Antwort seit 24h. @manager bitte einsteigen.' },
    ],
    nodes: [
      { id: 'n1', type: 'sla_breach',          config: {} },
      { id: 'n2', type: 'whatsapp_supplier',   config: { template: 'eskalation-stufe1' } },
      { id: 'n3', type: 'wait',                config: { duration: '24h' } },
      { id: 'n4', type: 'no_reply',            config: { from: 'supplier', hours_min: 24 } },
      { id: 'n5', type: 'whatsapp_supplier',   config: { template: 'eskalation-stufe2' } },
      { id: 'n6', type: 'wait',                config: { duration: '24h' } },
      { id: 'n7', type: 'notify_operator',     config: {} },
      { id: 'n8', type: 'end' },
    ],
  },
];
