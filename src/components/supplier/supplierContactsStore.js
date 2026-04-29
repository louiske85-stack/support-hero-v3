import { useEffect, useState } from 'react';

// Zentraler Store für Lieferanten-Kontakte.
// Pub/Sub-Singleton mit localStorage-Persistenz — Pattern parallel zu
// templatesStore.js. Quelle der Wahrheit für:
//  • SupplierEinstellungenView (Pflege)
//  • ForwardToSupplierModal im Posteingang (Empfänger-Auswahl)
//
// Was am Lieferanten lebt (statt im Flow):
//  • Kanal-Defaults (WhatsApp/Mail + Adresse) — pro Supplier unterschiedlich
//  • Sprache — entscheidet, in welcher Sprache die Forward-Nachricht
//    automatisch formuliert wird
//  • productIds — auf welche Produkte der Supplier reagiert; ermöglicht
//    Auto-Vorauswahl im Forward-Modal anhand des Ticket-Produkts
//  • Region — als Tag/Filter, ohne Verhalten
//  • active — temporäres Abschalten ohne Datenverlust
//  • notes — interne Hinweise (Ansprechpartner, Eigenheiten)
//
// Bewusst NICHT hier: SLAs, Reminder-Logik, Quiet-Hours, Auto-Aktionen.
// Das alles ist Flow- bzw. Auto-Pilot-Sache.

const STORAGE_KEY = 'sh_supplier_contacts_v1';

const DEMO_CONTACTS = [
  {
    id: 's-1',
    name: 'EU-Warehouse · Mike',
    defaultChannel: 'whatsapp',
    phone: '+49 151 23 45 67',
    email: 'mike@eu-warehouse.com',
    language: 'de',
    region: 'EU',
    productIds: ['p-1', 'p-2'],
    active: true,
    notes: 'Hauptkontakt für klair-Linie. Schnellster Kanal: WhatsApp.',
  },
  {
    id: 's-2',
    name: 'Shanghai-A · Wei',
    defaultChannel: 'whatsapp',
    phone: '+86 138 1234 5678',
    email: 'wei@shanghai-a.cn',
    language: 'zh',
    region: 'Asia',
    productIds: ['p-5', 'p-6'],
    active: true,
    notes: 'Antwortet meist innerhalb 12 h Beijing-Zeit.',
  },
  {
    id: 's-3',
    name: 'DACH-DHL · Anna',
    defaultChannel: 'mail',
    phone: '',
    email: 'anna@dach-dhl.de',
    language: 'de',
    region: 'DACH',
    productIds: [],
    active: true,
    notes: 'Tracking-Eskalationen, kein direkter Produkt-Bezug.',
  },
  {
    id: 's-4',
    name: 'Warsaw-Direct · Mateusz',
    defaultChannel: 'whatsapp',
    phone: '+48 601 23 45 67',
    email: '',
    language: 'en',
    region: 'EU',
    productIds: ['p-3', 'p-4'],
    active: true,
    notes: 'NordFlex-Versand aus Warschau.',
  },
];

function loadInitial() {
  try {
    const raw = typeof window !== 'undefined' && localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length > 0) return parsed;
    }
  } catch (_) {}
  return DEMO_CONTACTS;
}

let state = loadInitial();
const listeners = new Set();

function notify() {
  try {
    if (typeof window !== 'undefined') {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    }
  } catch (_) {}
  for (const l of listeners) l(state);
}

function makeId() {
  return 's-' + Math.random().toString(36).slice(2, 9);
}

export const supplierContactsStore = {
  getAll: () => state,

  getActive: () => state.filter(s => s.active !== false),

  add(partial) {
    const next = {
      id: makeId(),
      name: '',
      defaultChannel: 'whatsapp',
      phone: '',
      email: '',
      language: 'de',
      region: '',
      productIds: [],
      active: true,
      notes: '',
      ...partial,
    };
    state = [...state, next];
    notify();
    return next;
  },

  update(id, patch) {
    state = state.map(s => (s.id === id ? { ...s, ...patch } : s));
    notify();
  },

  remove(id) {
    state = state.filter(s => s.id !== id);
    notify();
  },

  reset() {
    state = DEMO_CONTACTS;
    notify();
  },
};

export function useSupplierContacts() {
  const [snapshot, setSnapshot] = useState(state);
  useEffect(() => {
    const l = (next) => setSnapshot(next);
    listeners.add(l);
    return () => listeners.delete(l);
  }, []);
  return snapshot;
}
