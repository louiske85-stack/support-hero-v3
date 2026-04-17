// Geteilter Mock-Datensatz für alle Supplier-Views
const CUSTOMERS = [
  'Javier Rubio','Hans Sauerwein','Manfred Traber','Claudia Lauen','Annik Burgdorfer',
  'Marc Pompetzki','Ulrich Demberger','Reinhard Johnson','Petra Schneider','Michael Boos',
  'Laura Keller','Tobias Wagner','Sandra Müller','Florian Schmidt','Mareike Fischer',
  'Kevin Becker','Julia Zimmermann','Niklas Hoffmann','Anna Weber','Patrick Bauer',
  'Sophie Richter','Lukas Meyer','Jennifer Klein','David Wolf','Katharina Schulz',
  'Sebastian Neumann','Vanessa Koch','Dominik Hahn','Melanie Lang','Tim Brandt',
];
const SHOPS = ['Klair Shop','Shower Store','Heimwert','Blood Pressure'];

const PRODUCT_POOL = {
  'Klair Shop':       [{ name: 'klair Filter Duschkopf', sku: 'KLR-DK-01', price: 39.99 }, { name: 'Filterpaket 5 Stk', sku: 'KLR-FP-05', price: 19.90 }],
  'Shower Store':     [{ name: 'Regendusche Premium', sku: 'SS-RD-PR', price: 89.00 }, { name: 'Schlauch 2m Edelstahl', sku: 'SS-SL-2M', price: 24.50 }],
  'Heimwert':         [{ name: 'Werkzeugkoffer 18-tlg', sku: 'HW-WK-18', price: 59.90 }, { name: 'Akku-Bohrer Set', sku: 'HW-AB-01', price: 79.00 }],
  'Blood Pressure':   [{ name: 'BP-Monitor Wrist', sku: 'BP-WR-01', price: 49.90 }, { name: 'Manschette Größe L', sku: 'BP-MN-L', price: 12.00 }],
};

const TEMPLATES = [
  { status: 'waiting',     statusLabel: 'In Wartestellung', sub: 'Wartet auf Label',                              event: 'Label vom Supplier angefordert',              severity: 'warn', sla: '+0',        deliveryDays: 5,    tagsPool: [] },
  { status: 'waiting',     statusLabel: 'In Wartestellung', sub: 'Abholung anstehend',                            event: 'Paket liegt beim Supplier bereit',            severity: 'warn', sla: '+4 T',      deliveryDays: 7,    tagsPool: [] },
  { status: 'warning',     statusLabel: 'Warnung',          sub: 'Adressproblem',                                 event: 'Zustellung fehlgeschlagen — Adresse prüfen',  severity: 'err',  sla: '+1 T',      deliveryDays: null, tagsPool: [] },
  { status: 'transit',     statusLabel: 'Unterwegs',        sub: 'Sortierung',                                    event: 'Paket im Sortierzentrum Köln',                severity: 'info', sla: '—',         deliveryDays: 2,    tagsPool: ['Priorität'] },
  { status: 'pickup',      statusLabel: 'Abholen',          sub: 'Abholung bereit',                               event: 'Kunde zur Abholung benachrichtigt',           severity: 'warn', sla: '+0',        deliveryDays: 1,    tagsPool: [] },
  { status: 'delivered',   statusLabel: 'Zugestellt',       sub: 'Erfolgreich',                                   event: 'Zustellung erfolgreich',                      severity: 'ok',   sla: 'Pünktlich', deliveryDays: 3,    tagsPool: [] },
  { status: 'warning',     statusLabel: 'Warnung',          sub: 'SLA-Verstoß',                                   event: 'Kein Tracking-Update seit 7 Tagen',           severity: 'err',  sla: '+7 T',      deliveryDays: null, tagsPool: [] },
  { status: 'out-for-del', statusLabel: 'Zur Lieferung',    sub: 'In Zustellung',                                 event: 'Zustellfahrzeug unterwegs',                   severity: 'info', sla: '—',         deliveryDays: 2,    tagsPool: [] },
  { status: 'warning',     statusLabel: 'Warnung',          sub: 'Defekt offen',                                  event: 'Foto-Beweis vom Supplier erhalten',           severity: 'err',  sla: '—',         deliveryDays: null, tagsPool: ['Claim'] },
  { status: 'transit',     statusLabel: 'Unterwegs',        sub: 'In Transit',                                    event: 'Paket hat Deutschland erreicht',              severity: 'info', sla: '—',         deliveryDays: 4,    tagsPool: [] },
  { status: 'not-found',   statusLabel: 'Nicht gefunden',   sub: 'Ungültige Trackingnummer',                      event: 'Tracking-Nr. konnte nicht aufgelöst werden',  severity: 'err',  sla: '—',         deliveryDays: null, tagsPool: [] },
  { status: 'transit',     statusLabel: 'Unterwegs',        sub: 'Zollverarbeitung',                              event: 'Paket im Zoll — Dokumente werden geprüft',    severity: 'info', sla: '—',         deliveryDays: 6,    tagsPool: [] },
  { status: 'out-for-del', statusLabel: 'Zur Lieferung',    sub: 'Nicht zugestellt — Empfänger nicht gefunden',  event: 'Zustellversuch fehlgeschlagen',               severity: 'warn', sla: '+1 T',      deliveryDays: null, tagsPool: [] },
  { status: 'warning',     statusLabel: 'Warnung',          sub: 'Paket beschädigt',                              event: 'Schaden vom Carrier gemeldet',                severity: 'err',  sla: '—',         deliveryDays: null, tagsPool: ['Claim'] },
  { status: 'info',        statusLabel: 'Info erhalten',    sub: 'Label erstellt',                                event: 'Versand-Label erstellt',                      severity: 'info', sla: '—',         deliveryDays: 7,    tagsPool: [] },
];

const CARRIERS_FOR_PREFIX = { DHL: 'DHL', DPD: 'DPD', Hermes: 'HER' };
const DESTS = ['Deutschland','Österreich','Deutschland','Deutschland','Schweiz'];
const LASTS = ['vor 1h','vor 2h','vor 3h','vor 5h','vor 6h','vor 1 T','vor 2 T','gestern'];
const pick = (arr, i) => arr[i % arr.length];

export const PACKAGES_EXPORT = Array.from({ length: 30 }, (_, i) => {
  const tpl = TEMPLATES[i % TEMPLATES.length];
  const carriers = ['DHL','DPD','Hermes'];
  const platforms = ['shopify','amazon','woocommerce'];
  const carrier = carriers[i % carriers.length];
  const prefix = CARRIERS_FOR_PREFIX[carrier];
  const num1 = String(11000 + i * 37).padStart(5, '0');
  const num2 = String(33000 + i * 113).padStart(5, '0');
  return {
    tracking: `${prefix}-${num1}-${num2}`,
    order: String(1435 - i),
    platform: platforms[i % 3],
    status: tpl.status,
    statusLabel: tpl.statusLabel,
    sub: tpl.sub,
    event: tpl.event,
    carrier,
    dest: pick(DESTS, i),
    deliveryDays: tpl.deliveryDays,
    tags: [...tpl.tagsPool],
    shop: pick(SHOPS, i),
    customer: CUSTOMERS[i % CUSTOMERS.length],
    severity: tpl.severity,
    sla: tpl.sla,
    last: pick(LASTS, i * 2),
    products: PRODUCT_POOL[pick(SHOPS, i)] || [],
  };
});
