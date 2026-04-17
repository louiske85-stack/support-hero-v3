// Use-Case-Taxonomie — die zentrale Sprache des Systems
// Jeder Case hat: Owner (wer muss handeln), Urgency, Suggested Action, Icon-Hint, Channel-Default

export const OWNERS = {
  customer: { label: 'Kunde',     color: '#D97706', bg: '#FEF3C7' },
  supplier: { label: 'Supplier',  color: '#0369A1', bg: '#E0F2FE' },
  operator: { label: 'Operator',  color: '#B91C1C', bg: '#FEE2E2' },
  system:   { label: 'System',    color: '#475569', bg: '#F1F5F9' },
};

export const URGENCY = {
  high:   { label: 'Hoch',    color: '#B91C1C', dot: '#EF4444' },
  medium: { label: 'Mittel',  color: '#B45309', dot: '#F59E0B' },
  low:    { label: 'Niedrig', color: '#475569', dot: '#94A3B8' },
};

// personas: ['brand', 'dropship'] — bei welchen Modi dieser Case relevant ist
export const USE_CASES = {
  pickup_required: {
    label: 'Pickup Required',
    description: 'Paket wartet bei Packstation, Kunde muss abholen',
    owner: 'customer', urgency: 'high',
    suggestedAction: { label: 'Kunde benachrichtigen', channel: 'whatsapp', template: 'pickup-reminder' },
    deadlineDays: 2,
    personas: ['dropship'], // bei Brands: kein Customer-Touchpoint mehr nötig (Auto-Mail vom Carrier)
  },
  address_issue: {
    label: 'Adressproblem',
    description: 'Adresse falsch oder unvollständig',
    owner: 'customer', urgency: 'high',
    suggestedAction: { label: 'Adresse anfordern', channel: 'mail', template: 'adresse-korrektur' },
    deadlineDays: 1,
    personas: ['brand', 'dropship'], // häufigster Customer-Fall in beiden Modi
  },
  tracking_stuck: {
    label: 'Tracking hängt',
    description: 'Kein Update seit mehreren Tagen',
    owner: 'supplier', urgency: 'medium',
    suggestedAction: { label: 'Supplier-Check', channel: 'supplier', template: 'eskalation' },
    deadlineDays: 3,
    personas: ['dropship'], // Brand-Carrier sind zuverlässig
  },
  sla_breach: {
    label: 'SLA-Verstoß',
    description: 'Lieferzeit überschritten',
    owner: 'supplier', urgency: 'high',
    suggestedAction: { label: 'Supplier eskalieren', channel: 'supplier', template: 'eskalation' },
    deadlineDays: 1,
    personas: ['brand', 'dropship'],
  },
  return_risk: {
    label: 'Retoure-Risiko',
    description: 'Kunde könnte stornieren — Frist läuft',
    owner: 'operator', urgency: 'medium',
    suggestedAction: { label: 'Re-Delivery / Kontakt', channel: 'whatsapp', template: 'pickup-reminder' },
    deadlineDays: 2,
    personas: ['brand', 'dropship'],
  },
  returned_to_warehouse: {
    label: 'Im Warehouse zurück',
    description: 'Refund oder Resend entscheiden',
    owner: 'operator', urgency: 'medium',
    suggestedAction: { label: 'Entscheidung treffen', channel: 'internal' },
    deadlineDays: 5,
    personas: ['brand'], // bei Brands häufiger durch Retouren-Prozess
  },
  not_shipped: {
    label: 'Nicht versendet',
    description: 'Order vergessen, kein Tracking',
    owner: 'supplier', urgency: 'high',
    suggestedAction: { label: 'Supplier kontaktieren', channel: 'supplier', template: 'pickup-anstoß' },
    deadlineDays: 1,
    personas: ['dropship'], // bei Brands praktisch nie
  },
  damaged_product: {
    label: 'Defekt / Schaden',
    description: 'Kunde meldet Defekt mit Foto-Beweis',
    owner: 'customer', urgency: 'high',
    suggestedAction: { label: 'Ersatz oder Refund anbieten', channel: 'whatsapp', template: 'ersatz-unterwegs' },
    deadlineDays: 1,
    personas: ['dropship'],
  },
  damage_brand_supplier: {
    label: 'Defekt — Ersatz beim Supplier',
    description: 'Foto-Beweis vorhanden · Supplier soll Ersatz freigeben',
    owner: 'supplier', urgency: 'high',
    suggestedAction: { label: 'Ersatz freigeben → Draft Order', channel: 'supplier', template: 'defekt-meldung' },
    deadlineDays: 1,
    personas: ['brand'],
    needsPhoto: true,
  },
  damage_no_photo: {
    label: 'Defekt — Foto fehlt',
    description: 'Kunde meldet Defekt, kein Foto angehängt — anfordern',
    owner: 'customer', urgency: 'medium',
    suggestedAction: { label: 'Foto-Beweis anfordern', channel: 'mail' },
    deadlineDays: 2,
    personas: ['brand'],
  },
  exchange_request: {
    label: 'Umtausch / Größe',
    description: 'Kunde will tauschen (Größe, Farbe, Modell)',
    owner: 'operator', urgency: 'low',
    suggestedAction: { label: 'Umtausch-Label senden', channel: 'mail' },
    deadlineDays: 5,
    personas: ['brand'], // Brand-typisch
  },
  return_processing: {
    label: 'Retoure läuft',
    description: 'Kunde sendet Ware zurück — Refund vorbereiten',
    owner: 'operator', urgency: 'low',
    suggestedAction: { label: 'Refund vorbereiten', channel: 'internal' },
    deadlineDays: 7,
    personas: ['brand'], // bei Brands der häufigste Fall
  },
  awaiting_supplier: {
    label: 'Wartet auf Supplier',
    description: 'Antwort vom Lieferanten ausstehend',
    owner: 'supplier', urgency: 'medium',
    suggestedAction: { label: 'Nachfassen', channel: 'supplier' },
    deadlineDays: 2,
    personas: ['dropship'],
  },
  refund_requested: {
    label: 'Refund angefragt',
    description: 'Kunde will Geld zurück',
    owner: 'operator', urgency: 'medium',
    suggestedAction: { label: 'Refund auslösen', channel: 'internal' },
    deadlineDays: 1,
    personas: ['brand', 'dropship'],
  },
  delivery_refused: {
    label: 'Annahme verweigert',
    description: 'Kunde nimmt Paket nicht an',
    owner: 'operator', urgency: 'low',
    suggestedAction: { label: 'Refund + Close', channel: 'internal' },
    deadlineDays: 2,
    personas: ['brand', 'dropship'],
  },
};

// Mappt Sub-Status-Strings auf einen Use-Case
const SUB_TO_USECASE = {
  'Wartet auf Label':       'not_shipped',
  'Abholung anstehend':     'pickup_required',
  'Adressproblem':          'address_issue',
  'Sortierung':             null,
  'Abholung bereit':        'pickup_required',
  'Erfolgreich':            null,
  'SLA-Verstoß':            'sla_breach',
  'In Zustellung':          null,
  'Defekt offen':           'damaged_product',
  'In Transit':             null,
  'Ungültige Trackingnummer': 'tracking_stuck',
  'Zollverarbeitung':       null,
  'Nicht zugestellt — Empfänger nicht gefunden': 'address_issue',
  'Paket beschädigt':       'damaged_product',
  'Label erstellt':         null,
};

// Brand-Modus: Defekt splitten je nach Foto-Vorhandensein
function brandReclassify(useCaseKey, pkg, settings) {
  if (!useCaseKey) return null;
  const orderNum = parseInt(pkg.order, 10);
  if (useCaseKey === 'damaged_product') {
    const hasPhoto = orderNum % 2 === 0;
    if (hasPhoto) return 'damage_brand_supplier';
    return settings?.requirePhotoEvidence ? 'damage_no_photo' : 'damage_brand_supplier';
  }
  return useCaseKey;
}

export function classifyUseCase(pkg, persona = 'dropship', settings = {}) {
  let key = SUB_TO_USECASE[pkg.sub] || null;
  if (persona === 'brand') key = brandReclassify(key, pkg, settings);
  if (!key) return null;
  return USE_CASES[key]?.personas?.includes(persona) ? key : null;
}
