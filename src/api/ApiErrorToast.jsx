import { useEffect } from 'react';
import { toast } from 'sonner';

/**
 * Globaler Listener für `api:error`-Events vom apiTry-Wrapper.
 * In Layout einmal montieren.
 */
export default function ApiErrorToast() {
  useEffect(() => {
    const recent = new Map();
    const handler = (e) => {
      const { context = 'API', message = 'Unbekannter Fehler' } = e.detail || {};
      const key = `${context}:${message}`;
      const now = Date.now();
      if (recent.get(key) && now - recent.get(key) < 4000) return;
      recent.set(key, now);
      toast.error(`${context}: ${message}`);
    };
    window.addEventListener('api:error', handler);
    return () => window.removeEventListener('api:error', handler);
  }, []);
  return null;
}
