import { useEffect } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { toast } from 'sonner';

export default function RealTimeUpdates({ workspaceId, enabled = true }) {
  const queryClient = useQueryClient();

  useEffect(() => {
    if (!enabled || !workspaceId) return;

    // Subscribe to EmailMessage changes
    const unsubscribeEmails = base44.entities.EmailMessage.subscribe((event) => {
      console.log('📧 Email event:', event.type, event.id);
      
      // Invalidate queries to trigger refetch
      queryClient.invalidateQueries({ queryKey: ['emails'] });
      
      if (event.type === 'create') {
        toast.info('Neue E-Mail empfangen', {
          description: event.data?.subject || 'Unbekannter Betreff',
          duration: 3000,
        });
      }
    });

    // Subscribe to AIDecisionLog changes
    const unsubscribeLogs = base44.entities.AIDecisionLog.subscribe((event) => {
      console.log('🤖 Decision event:', event.type, event.id);
      queryClient.invalidateQueries({ queryKey: ['decisionLogs'] });
    });

    // Cleanup subscriptions
    return () => {
      unsubscribeEmails();
      unsubscribeLogs();
    };
  }, [enabled, workspaceId, queryClient]);

  return null;
}