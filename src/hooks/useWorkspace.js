import { useQuery } from '@tanstack/react-query';
import api from '@/api/apiClient';

/**
 * Authenticated user — eigener Query-Key, damit useWorkspace automatisch
 * neu fetched wenn sich der eingeloggte Nutzer ändert.
 */
export function useAuthUser() {
  return useQuery({
    queryKey: ['auth-user'],
    queryFn: () => api.auth.me(),
    staleTime: 5 * 60 * 1000,
    retry: 1,
  });
}

/**
 * Liefert den aktiven Workspace des aktuell eingeloggten Nutzers.
 *
 * Sicherheits-/Konsistenz-Garantien:
 * - Query-Key ist an `user.email` gebunden → kein Cross-Tenant-Leak beim
 *   Session-Switch (Codex-Review: „Workspace cache key is not user-scoped").
 * - Nach Filter+Create wird nochmal gefiltert und der **älteste** Workspace
 *   zurückgegeben. Rennen mehrere Tabs parallel in die Auto-Create-Logik
 *   konvergieren alle Clients auf denselben Datensatz (Codex-Review:
 *   „Auto-create-on-read is non-idempotent"). Eine echte Unique-Constraint
 *   muss backend-seitig folgen; das hier ist die clientseitige Milderung.
 */
export function useWorkspace() {
  const user = useAuthUser();
  const email = user.data?.email;
  return useQuery({
    queryKey: ['ws', email || 'anon'],
    enabled: !!email,
    queryFn: async () => {
      const existing = await api.entities.Workspace.filter(
        { owner_email: email },
        'created_date'
      );
      if (existing && existing.length > 0) return existing[0];
      await api.entities.Workspace.create({
        owner_email: email,
        name: user.data.full_name || 'Mein Workspace',
      });
      const after = await api.entities.Workspace.filter(
        { owner_email: email },
        'created_date'
      );
      return (after && after[0]) || null;
    },
    staleTime: 5 * 60 * 1000,
    retry: 1,
  });
}

export default useWorkspace;
