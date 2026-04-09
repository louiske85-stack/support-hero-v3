import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';

export function useAgent(agentId) {
  const queryClient = useQueryClient();

  // Fetch agent with all related data
  const { data: agent, isLoading, error } = useQuery({
    queryKey: ['agent', agentId],
    queryFn: async () => {
      if (!agentId) return null;
      const { data } = await base44.functions.invoke('getAgent', { id: agentId });
      return data;
    },
    enabled: !!agentId,
  });

  // Update agent
  const updateAgent = useMutation({
    mutationFn: async (updates) => {
      const { data } = await base44.functions.invoke('updateAgent', {
        id: agentId,
        ...updates
      });
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['agent', agentId] });
    },
  });

  // Create tag
  const createTag = useMutation({
    mutationFn: async (tagData) => {
      const { data } = await base44.functions.invoke('createTag', {
        agent_id: agentId,
        ...tagData
      });
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['agent', agentId] });
    },
  });

  // Update tag
  const updateTag = useMutation({
    mutationFn: async ({ id, ...updates }) => {
      const { data } = await base44.functions.invoke('updateTag', {
        id,
        ...updates
      });
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['agent', agentId] });
    },
  });

  // Delete tag
  const deleteTag = useMutation({
    mutationFn: async (tagId) => {
      const { data } = await base44.functions.invoke('deleteTag', { id: tagId });
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['agent', agentId] });
    },
  });

  // Toggle function call
  const toggleFunctionCall = useMutation({
    mutationFn: async ({ id, is_active }) => {
      const { data } = await base44.functions.invoke('toggleFunctionCall', {
        id,
        is_active
      });
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['agent', agentId] });
    },
  });

  // Chat with agent
  const chatWithAgent = useMutation({
    mutationFn: async ({ messages, model, temperature, systemPrompt }) => {
      const { data } = await base44.functions.invoke('chatWithAgent', {
        messages,
        model,
        temperature,
        systemPrompt
      });
      return data;
    },
  });

  return {
    agent,
    isLoading,
    error,
    updateAgent,
    createTag,
    updateTag,
    deleteTag,
    toggleFunctionCall,
    chatWithAgent,
  };
}