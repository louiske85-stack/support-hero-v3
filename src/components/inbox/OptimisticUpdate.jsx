import { useMutation, useQueryClient } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';

/**
 * Hook for optimistic updates on email state changes
 */
export function useOptimisticEmailUpdate() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ emailId, updates }) => {
      return base44.entities.EmailMessage.update(emailId, updates);
    },
    onMutate: async ({ emailId, updates }) => {
      // Cancel outgoing queries
      await queryClient.cancelQueries({ queryKey: ['emails'] });

      // Snapshot previous value
      const previousEmails = queryClient.getQueryData(['emails']);

      // Optimistically update
      queryClient.setQueryData(['emails'], (old = []) => {
        return old.map(email => 
          email.id === emailId ? { ...email, ...updates } : email
        );
      });

      return { previousEmails };
    },
    onError: (err, variables, context) => {
      // Rollback on error
      if (context?.previousEmails) {
        queryClient.setQueryData(['emails'], context.previousEmails);
      }
    },
    onSettled: () => {
      // Always refetch after error or success
      queryClient.invalidateQueries({ queryKey: ['emails'] });
    },
  });
}

/**
 * Hook for optimistic SOP updates
 */
export function useOptimisticSOPUpdate() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ sopId, updates }) => {
      return base44.entities.SOP.update(sopId, updates);
    },
    onMutate: async ({ sopId, updates }) => {
      await queryClient.cancelQueries({ queryKey: ['sops'] });
      const previousSOPs = queryClient.getQueryData(['sops']);

      queryClient.setQueryData(['sops'], (old = []) => {
        return old.map(sop => 
          sop.id === sopId ? { ...sop, ...updates } : sop
        );
      });

      return { previousSOPs };
    },
    onError: (err, variables, context) => {
      if (context?.previousSOPs) {
        queryClient.setQueryData(['sops'], context.previousSOPs);
      }
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: ['sops'] });
    },
  });
}