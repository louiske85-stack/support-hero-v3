import React, { createContext, useContext, useState, useEffect } from 'react';
import { base44 } from '@/api/base44Client';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';

const OnboardingContext = createContext();

export function OnboardingProvider({ children }) {
  const [user, setUser] = useState(null);
  const [showSetupWizard, setShowSetupWizard] = useState(false);
  const queryClient = useQueryClient();
  const inIframe = typeof window !== 'undefined' && window.self !== window.top;

  // In Preview (iframe), disable onboarding overlays to avoid click blocking
  React.useEffect(() => {
    if (inIframe) {
      setShowSetupWizard(false);
    }
  }, [inIframe]);

  useEffect(() => {
    const loadUser = async () => {
      try {
        const userData = await base44.auth.me();
        setUser(userData);
      } catch (e) {
        console.log('User not authenticated');
      }
    };
    loadUser();
  }, []);

  const { data: progress, isLoading } = useQuery({
    queryKey: ['onboardingProgress', user?.email],
    queryFn: async () => {
      if (!user) return null;
      const results = await base44.entities.OnboardingProgress.filter({ user_email: user.email });
      return results[0] || null;
    },
    enabled: !!user,
  });

  useEffect(() => {
    if (!inIframe && user && progress === null && !isLoading) {
      setShowSetupWizard(true);
    }
  }, [inIframe, user, progress, isLoading]);

  const createProgressMutation = useMutation({
    mutationFn: (data) => base44.entities.OnboardingProgress.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['onboardingProgress'] });
    },
  });

  const updateProgressMutation = useMutation({
    mutationFn: ({ id, data }) => base44.entities.OnboardingProgress.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['onboardingProgress'] });
    },
  });

  const startOnboarding = async () => {
    if (!user) return;
    
    if (progress) {
      await updateProgressMutation.mutateAsync({
        id: progress.id,
        data: { current_step: 0, dismissed: false, completed: false }
      });
    } else {
      await createProgressMutation.mutateAsync({
        user_email: user.email,
        current_step: 0,
        steps_completed: [],
        completed: false,
        dismissed: false,
      });
    }
  };

  const completeStep = async (stepId) => {
    if (!progress || !user) return;

    const stepsCompleted = [...(progress.steps_completed || [])];
    if (!stepsCompleted.includes(stepId)) {
      stepsCompleted.push(stepId);
    }

    await updateProgressMutation.mutateAsync({
      id: progress.id,
      data: { steps_completed: stepsCompleted }
    });
  };

  const setCurrentStep = async (stepIndex) => {
    if (!progress || !user) return;
    
    await updateProgressMutation.mutateAsync({
      id: progress.id,
      data: { current_step: stepIndex }
    });
  };

  const completeOnboarding = async () => {
    if (!progress || !user) return;
    
    await updateProgressMutation.mutateAsync({
      id: progress.id,
      data: { 
        completed: true, 
        completed_at: new Date().toISOString(),
        current_step: -1 
      }
    });
  };

  const dismissOnboarding = async () => {
    if (!progress || !user) return;
    
    await updateProgressMutation.mutateAsync({
      id: progress.id,
      data: { dismissed: true, current_step: -1 }
    });
  };

  const value = {
    progress,
    isLoading,
    user,
    startOnboarding,
    completeStep,
    setCurrentStep,
    completeOnboarding,
    dismissOnboarding,
    shouldShowOnboarding: progress && !progress.completed && !progress.dismissed && !inIframe,
    showSetupWizard,
    setShowSetupWizard,
  };

  return (
    <OnboardingContext.Provider value={value}>
      {children}
    </OnboardingContext.Provider>
  );
}

export function useOnboarding() {
  const context = useContext(OnboardingContext);
  if (!context) {
    throw new Error('useOnboarding must be used within OnboardingProvider');
  }
  return context;
}