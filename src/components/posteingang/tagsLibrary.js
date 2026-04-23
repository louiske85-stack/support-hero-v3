// Default Tag-Library für Support-Tickets — DACH-E-Com-Fokus.
// Orientiert an Rich Panels Pre-Populated Tags, aber auf deutsch und auf
// unsere Use-Cases zugeschnitten (Versand/Retoure/Defekt/Support).

export const TAG_CATEGORIES = [
  {
    key: 'shipping',
    label: 'Versand',
    tags: [
      'wismo',                  // Where-is-my-order
      'versand-verspätet',
      'versand-international',
      'packstation',
      'adresse-falsch',
      'nicht-angetroffen',
      'annahme-verweigert',
      'sendungsverfolgung',
    ],
  },
  {
    key: 'returns',
    label: 'Retoure',
    tags: [
      'retoure',
      'umtausch',
      'defekt',
      'teile-fehlen',
      'falsche-ware',
      'retouren-label',
      'größe-passt-nicht',
    ],
  },
  {
    key: 'payment',
    label: 'Zahlung',
    tags: [
      'refund',
      'zahlungsproblem',
      'doppelt-belastet',
      'gutschein',
      'storno',
    ],
  },
  {
    key: 'product',
    label: 'Produkt',
    tags: [
      'produkt-frage',
      'verfügbarkeit',
      'produktdetails',
      'anleitung',
      'bewertung',
    ],
  },
  {
    key: 'account',
    label: 'Account',
    tags: [
      'login-problem',
      'account-löschen',
      'abo-kündigung',
      'newsletter',
    ],
  },
  {
    key: 'priority',
    label: 'Priorität',
    tags: [
      'dringend',
      'eskaliert',
      'vip-kunde',
      'beschwerde',
    ],
  },
];

// Flache Liste aller Default-Tags (für Autocomplete)
export const ALL_TAGS = TAG_CATEGORIES.flatMap(c => c.tags);

// Suche mit fuzzy-matching auf Tag-Namen
export function filterTags(query, exclude = []) {
  const excludeSet = new Set(exclude);
  if (!query) {
    return TAG_CATEGORIES.map(c => ({
      ...c,
      tags: c.tags.filter(t => !excludeSet.has(t)),
    })).filter(c => c.tags.length > 0);
  }
  const q = query.toLowerCase();
  const matches = ALL_TAGS.filter(t => !excludeSet.has(t) && t.toLowerCase().includes(q));
  if (matches.length === 0) return [];
  return [{ key: 'search', label: 'Gefunden', tags: matches }];
}
