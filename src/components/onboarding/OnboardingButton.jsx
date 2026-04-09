import React from 'react';
import { Button } from '@/components/ui/button';
import { Rocket } from 'lucide-react';
import { useOnboarding } from './OnboardingProvider';

export default function OnboardingButton() {
  const { startOnboarding } = useOnboarding();

  return (
    <Button
      variant="outline"
      size="sm"
      onClick={startOnboarding}
      className="text-blue-600 border-blue-200 hover:bg-blue-50"
    >
      <Rocket className="w-4 h-4 mr-2" />
      Restart Tour
    </Button>
  );
}