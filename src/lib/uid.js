/**
 * Generiert eine kollisionssichere UID.
 * Nutzt crypto.randomUUID wenn verfügbar (alle modernen Browser).
 */
export function uid(prefix = '') {
  const raw = (typeof crypto !== 'undefined' && crypto.randomUUID)
    ? crypto.randomUUID()
    : `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}-${Math.random().toString(36).slice(2, 10)}`;
  return prefix ? `${prefix}-${raw}` : raw;
}
