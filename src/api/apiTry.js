/**
 * apiTry — zentraler Wrapper für Backend-Calls mit Fehler-Feedback.
 *
 * Ersetzt das Silent-Failure-Pattern `.catch(() => {})` durch:
 * - Konsole-Log (immer)
 * - Custom-Event für globalen Toast-Handler
 * - Rückgabe `{ data, error }` ohne throw
 *
 * Usage:
 *   const { data, error } = await apiTry(() => api.entities.Foo.list());
 *   if (error) return; // UI handelt selbst (leere Liste etc.)
 *   setFoos(data);
 *
 * Optional silent: für Background-Fetches ohne Toast.
 */

export async function apiTry(fn, opts = {}) {
  const { silent = false, fallback = null, context = 'API' } = opts;
  try {
    const data = await fn();
    return { data, error: null };
  } catch (error) {
    // eslint-disable-next-line no-console
    console.warn(`[${context}]`, error?.message || error);
    if (!silent) {
      try {
        window.dispatchEvent(new CustomEvent('api:error', {
          detail: { context, message: error?.message || String(error) },
        }));
      } catch { /* SSR/Node */ }
    }
    return { data: fallback, error };
  }
}

/**
 * Convenience für den häufigen Fall „lade Liste, fallback auf []".
 */
export async function apiList(fn, context = 'List') {
  const { data } = await apiTry(fn, { fallback: [], silent: true, context });
  return Array.isArray(data) ? data : [];
}
