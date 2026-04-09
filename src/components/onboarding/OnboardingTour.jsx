import React, { useEffect, useState } from 'react';
import { AnimatePresence } from 'framer-motion';
import { useNavigate, useLocation } from 'react-router-dom';
import { useOnboarding } from './OnboardingProvider';
import OnboardingSpotlight from './OnboardingSpotlight';
import { createPageUrl } from '@/utils';
import { toast } from 'sonner';

const tourSteps = [
  {
    id: 'welcome',
    page: 'Dashboard',
    targetId: 'dashboard-header',
    title: '👋 Los geht\'s!',
    description: 'Willkommen bei Support-Hero! Hier siehst du eine Übersicht deiner Support-Aktivitäten.',
    position: 'auto',
  },
  {
    id: 'connect-email',
    page: 'Settings',
    targetId: 'settings-integrations-tab',
    title: '📧 E-Mail-Integration',
    description: 'Verbinde dein E-Mail-Konto unter Einstellungen > Integrationen, damit die KI deine Kundenanfragen automatisch verarbeiten kann.',
    position: 'auto',
  },
  {
    id: 'navigate-sops',
    page: 'SOPs',
    targetId: 'create-sop-button',
    title: '📋 SOPs - Die Regeln für die KI',
    description: 'Erstelle hier Standard Operating Procedures (SOPs). Das sind Anleitungen für die KI, wie sie auf bestimmte Anfragen reagieren soll - z.B. Rücksendungen, Reklamationen oder Produktfragen.',
    position: 'auto',
  },
  {
    id: 'inbox-tour',
    page: 'Inbox',
    targetId: 'inbox-header',
    title: '📬 Deine Inbox',
    description: 'Alle eingehenden E-Mails landen hier. Die KI analysiert sie automatisch und erstellt Antwort-Entwürfe basierend auf deinen SOPs.',
    position: 'auto',
  },
  {
    id: 'analytics-tour',
    page: 'Analytics',
    targetId: 'analytics-header',
    title: '📊 Performance-Übersicht',
    description: 'Hier siehst du alle wichtigen Kennzahlen: Auto-Send-Rate, KI-Genauigkeit, häufigste Anfragen und mehr.',
    position: 'auto',
  },
  {
    id: 'settings-tour',
    page: 'Settings',
    targetId: 'settings-header',
    title: '⚙️ Einstellungen',
    description: 'Konfiguriere hier globale Einstellungen wie Firmeninfo, Auto-Send-Limits und maximale Erstattungsbeträge. Geschafft - du bist startklar! 🚀',
    position: 'auto',
  },
];

export default function OnboardingTour() {
  const { progress, shouldShowOnboarding, setCurrentStep, completeOnboarding, dismissOnboarding } = useOnboarding();
  const navigate = useNavigate();
  const location = useLocation();
  const [isReady, setIsReady] = useState(false);
  const inIframe = typeof window !== 'undefined' && window.self !== window.top;
  if (inIframe) return null;

  const currentStepIndex = progress?.current_step || 0;
  const currentStep = tourSteps[currentStepIndex];

  useEffect(() => {
    if (!shouldShowOnboarding || !currentStep) {
      setIsReady(false);
      return;
    }

    // Check if we're on the right page
    const currentPageMatch = location.pathname.includes(currentStep.page);
    
    if (!currentPageMatch) {
      // DON'T auto-navigate - just wait until user is on the right page
      // This prevents blocking navigation in published apps
      setIsReady(false);
    } else {
      // Wait a bit for the page to render
      const timer = setTimeout(() => {
        const element = document.getElementById(currentStep.targetId);
        if (element) {
          setIsReady(true);
          // Scroll element into view
          element.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }
      }, 300);
      
      return () => clearTimeout(timer);
    }
  }, [currentStep, location.pathname, shouldShowOnboarding]);

  const handleNext = async () => {
    if (currentStepIndex < tourSteps.length - 1) {
      await setCurrentStep(currentStepIndex + 1);
    }
  };

  const handlePrev = async () => {
    if (currentStepIndex > 0) {
      await setCurrentStep(currentStepIndex - 1);
    }
  };

  const handleSkip = async () => {
    await dismissOnboarding();
    toast.info('You can restart the tour anytime from Settings');
  };

  const handleComplete = async () => {
    await completeOnboarding();
    toast.success('🎉 Onboarding completed! Welcome to Support-Hero!');
    navigate(createPageUrl('Inbox'));
  };

  if (!shouldShowOnboarding || !currentStep || !isReady) {
    return null;
  }

  return (
    <AnimatePresence mode="wait">
      <OnboardingSpotlight
        key={currentStep.id}
        targetId={currentStep.targetId}
        title={currentStep.title}
        description={currentStep.description}
        position={currentStep.position}
        step={currentStepIndex}
        totalSteps={tourSteps.length}
        onNext={handleNext}
        onPrev={handlePrev}
        onSkip={handleSkip}
        onComplete={handleComplete}
      />
    </AnimatePresence>
  );
}