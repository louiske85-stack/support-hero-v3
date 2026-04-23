// Variable-Token-Engine für Macros + Auto-Replies.
// Nimmt einen Body wie "Hallo %Vorname%," und eine Conversation und ersetzt alle
// %...%-Platzhalter mit echten Daten. Unbekannte Token bleiben stehen (fallback).

// Liste aller verfügbaren Token + Resolver.
// Jeder Resolver kriegt ({ conversation, agent, shop }) und gibt einen String zurück.
export const TOKEN_DEFS = [
  // Kunde
  { key: 'Vorname',        label: 'Vorname des Kunden',       resolve: ({ conversation }) => firstName(conversation?.customerName) },
  { key: 'Nachname',       label: 'Nachname des Kunden',      resolve: ({ conversation }) => lastName(conversation?.customerName) },
  { key: 'Kundenname',     label: 'Voller Name',               resolve: ({ conversation }) => conversation?.customerName || '' },
  { key: 'Email',          label: 'E-Mail-Adresse',            resolve: ({ conversation }) => conversation?.customerEmail || '' },

  // Bestellung
  { key: 'Bestellnummer',  label: 'Bestellnummer',             resolve: ({ conversation }) => conversation?.orderNumber || extractOrderFromSubject(conversation?.subject) || '' },
  { key: 'Bestellwert',    label: 'Gesamtbetrag',              resolve: ({ conversation }) => conversation?.orderTotal || '' },

  // Tracking / Versand
  { key: 'Trackingnummer', label: 'Tracking-Nummer',           resolve: ({ conversation }) => conversation?.trackingNumber || '' },
  { key: 'Trackinglink',   label: 'Tracking-Link',             resolve: ({ conversation }) => conversation?.trackingUrl || '' },
  { key: 'Carrier',        label: 'Versand-Carrier',           resolve: ({ conversation }) => conversation?.carrier || 'DHL' },
  { key: 'ETA',            label: 'Voraussichtliches Datum',   resolve: ({ conversation }) => conversation?.eta || formatDate(addDays(new Date(), 2)) },
  { key: 'Retourenlabel',  label: 'Retouren-Label-URL',        resolve: ({ conversation }) => conversation?.returnLabelUrl || '' },

  // Agent / Shop (Meta)
  { key: 'Agent',          label: 'Name des Agenten',          resolve: ({ agent }) => agent?.name || 'Dein Support-Team' },
  { key: 'Shop',           label: 'Shop-Name',                 resolve: ({ shop }) => shop?.name || 'Alovo' },
  { key: 'Heute',          label: 'Heutiges Datum',            resolve: () => formatDate(new Date()) },
];

const TOKEN_KEYS = new Set(TOKEN_DEFS.map(t => t.key));

export function applyTokens(body, ctx) {
  if (!body) return '';
  return body.replace(/%([A-Za-zÄÖÜäöüß]+)%/g, (match, name) => {
    if (!TOKEN_KEYS.has(name)) return match; // unbekannt → stehen lassen
    const def = TOKEN_DEFS.find(t => t.key === name);
    const val = def.resolve(ctx || {});
    return val || match;
  });
}

export function tokensInText(body) {
  if (!body) return [];
  const found = new Set();
  const re = /%([A-Za-zÄÖÜäöüß]+)%/g;
  let m;
  while ((m = re.exec(body))) {
    if (TOKEN_KEYS.has(m[1])) found.add(m[1]);
  }
  return [...found];
}

// ─── Helpers ────────────────────────────────────────────────────────────────
function firstName(full) {
  if (!full) return '';
  return String(full).trim().split(/\s+/)[0];
}

function lastName(full) {
  if (!full) return '';
  const parts = String(full).trim().split(/\s+/);
  return parts.length > 1 ? parts.slice(1).join(' ') : '';
}

function extractOrderFromSubject(subject) {
  if (!subject) return '';
  const m = subject.match(/#(\d+)/);
  return m ? m[1] : '';
}

function addDays(d, n) {
  const x = new Date(d);
  x.setDate(x.getDate() + n);
  return x;
}

function formatDate(d) {
  return `${d.getDate().toString().padStart(2, '0')}.${(d.getMonth() + 1).toString().padStart(2, '0')}.${d.getFullYear()}`;
}
