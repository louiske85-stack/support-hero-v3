import { useEffect, useState } from 'react';

// Account-Level Lieferanten-Einstellungen — Sachen, die nicht pro Kontakt
// und nicht pro Flow leben, sondern global für die Lieferanten-Kommunikation:
//   • WhatsApp-Business-Connection (verbundene Nummer, Quality, Templates)
//   • Forward-Standards (was beim „An Lieferant weiterleiten" mitgeht)
//
// Pub/Sub + localStorage, identisches Pattern zu supplierContactsStore.

const STORAGE_KEY = 'sh_supplier_account_v1';

const DEFAULT_STATE = {
  whatsapp: {
    connected: true,
    businessName: 'Heimwert Operations',
    verifiedName: 'Heimwert',
    phoneNumber: '+49 30 12 34 56 78',
    phoneNumberId: '4738291029384',
    quality: 'high',          // 'high' | 'medium' | 'low' | 'unknown'
    tier: 1000,               // Messaging-Tier (1k / 10k / 100k / unlimited)
    approvedTemplates: 6,
    pendingTemplates: 1,
    lastSyncedAt: Date.now() - 1000 * 60 * 14,
  },
  forwardDefaults: {
    attachPhotos: true,
    includeOrderValue: false,
    anonymizeCustomer: false,
    autoFileReplies: true,
    requireConfirmation: false,
  },
};

function loadInitial() {
  try {
    const raw = typeof window !== 'undefined' && localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      return {
        ...DEFAULT_STATE,
        ...parsed,
        whatsapp: { ...DEFAULT_STATE.whatsapp, ...(parsed.whatsapp || {}) },
        forwardDefaults: { ...DEFAULT_STATE.forwardDefaults, ...(parsed.forwardDefaults || {}) },
      };
    }
  } catch (_) {}
  return DEFAULT_STATE;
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

export const supplierAccountStore = {
  get: () => state,

  updateWhatsApp(patch) {
    state = { ...state, whatsapp: { ...state.whatsapp, ...patch } };
    notify();
  },

  updateForwardDefaults(patch) {
    state = { ...state, forwardDefaults: { ...state.forwardDefaults, ...patch } };
    notify();
  },

  reset() {
    state = DEFAULT_STATE;
    notify();
  },
};

export function useSupplierAccount() {
  const [snapshot, setSnapshot] = useState(state);
  useEffect(() => {
    const l = (next) => setSnapshot(next);
    listeners.add(l);
    return () => listeners.delete(l);
  }, []);
  return snapshot;
}
