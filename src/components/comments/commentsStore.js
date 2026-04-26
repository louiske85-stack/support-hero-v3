import { useState, useEffect } from 'react';
import { DEMO_COMMENTS } from './commentsDemoData';

// Modul-Singleton-Store für Kommentare.
// Grund: HubSidebar (im Layout) und CommentsShell (in der Page) müssen sich
// denselben State teilen — aber sie sind über die React-Baumgrenze hinweg
// getrennt. Ein simpler Pub/Sub-Store reicht und ist leichter zu reviewen
// als ein globaler Context-Provider.

let state = DEMO_COMMENTS;
const listeners = new Set();

function notify() {
  for (const l of listeners) l(state);
}

export const commentsStore = {
  getAll: () => state,

  update(id, patch) {
    state = state.map(c => (c.id === id ? { ...c, ...patch } : c));
    notify();
  },

  // Setzt den gesamten State (z.B. nach Reset).
  reset() {
    state = DEMO_COMMENTS;
    notify();
  },
};

// Hook — gibt die aktuelle Comment-Liste zurück und re-rendert bei Mutationen.
export function useComments() {
  const [snapshot, setSnapshot] = useState(state);
  useEffect(() => {
    const l = (next) => setSnapshot(next);
    listeners.add(l);
    return () => listeners.delete(l);
  }, []);
  return snapshot;
}

// Helper: Ist ein Kommentar „offen" (= sollte in der aktiven Inbox auftauchen)?
// Snoozed-Kommentare gelten hier als offen, weil sie später wieder aktiv werden
// und noch keinen abschließenden Status haben.
export function isOpen(c) {
  return c.status === 'new' || c.status === 'in_progress';
}

export function isArchived(c) {
  return c.status === 'resolved'
      || c.status === 'replied'
      || c.status === 'hidden'
      || c.status === 'deleted';
}

export function isDraft(c) {
  return !!(c.draftReply && c.draftReply.trim());
}

export function isAutomated(c) {
  return !!c.automation;
}

// Zählt offene Kommentare pro Plattform (für die HubSidebar-Badges).
export function countOpenByPlatform(comments) {
  const map = { instagram: 0, facebook: 0, tiktok: 0, youtube: 0 };
  for (const c of comments) {
    if (isOpen(c) && map[c.platform] != null) map[c.platform] += 1;
  }
  return map;
}
