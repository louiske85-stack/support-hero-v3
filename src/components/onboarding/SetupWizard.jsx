import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Progress } from '@/components/ui/progress';
import { Check, ArrowLeft, ArrowRight, Loader2, X } from 'lucide-react';
import { base44 } from '@/api/base44Client';
import { useOnboarding } from '@/components/onboarding/OnboardingProvider';
import { toast } from 'sonner';

const STEPS = [
  { id: 'language', title: 'Sprache', description: 'Wähle deine Sprache' },
  { id: 'company', title: 'Firmeninfo', description: 'Deine Unternehmensdetails' },
  { id: 'contact', title: 'Kontakt', description: 'Kontaktinformationen' },
  { id: 'email', title: 'Email', description: 'Email-Adresse für Support' },
  { id: 'complete', title: 'Fertig!', description: 'Du bist bereit zu starten' },
];

export default function SetupWizard({ onComplete }) {
  const { setShowSetupWizard } = useOnboarding();
  const [currentStep, setCurrentStep] = useState(0);
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    language: 'de',
    companyName: '',
    companyAddress: '',
    companyPhone: '',
    supportEmail: '',
  });

  const handleNext = () => {
    if (currentStep === STEPS.length - 2) {
      // Last step before complete - submit
      handleSubmit();
    } else {
      setCurrentStep(prev => prev + 1);
    }
  };

  const handleBack = () => {
    if (currentStep > 0) {
      setCurrentStep(prev => prev - 1);
    }
  };

  const handleDismiss = async () => {
    try {
      const user = await base44.auth.me();
      if (user?.email) {
        await base44.entities.OnboardingProgress.create({
          user_email: user.email,
          dismissed: true,
          current_step: -1,
          completed: false,
        });
      }
    } catch (_) {}
    setShowSetupWizard(false);
  };

  const handleSubmit = async () => {
    if (!formData.companyName.trim()) {
      toast.error('Firmenname erforderlich');
      return;
    }

    setLoading(true);
    try {
      const user = await base44.auth.me();
      if (!user?.email) throw new Error('Nicht authentifiziert');

      // Workspace
      const workspace = await base44.entities.Workspace.create({
        name: `${formData.companyName} Workspace`,
        owner_email: user.email,
        status: 'active'
      });

      // GlobalSettings
      await base44.entities.GlobalSettings.create({
        workspace_id: workspace.id,
        global_language: formData.language,
        company_name: formData.companyName,
        company_address: formData.companyAddress,
        company_phone: formData.companyPhone,
        support_email: formData.supportEmail,
      });

      // OnboardingProgress
      await base44.entities.OnboardingProgress.create({
        user_email: user.email,
        completed: true,
        completed_at: new Date().toISOString(),
      });

      setCurrentStep(STEPS.length - 1);
      toast.success('Setup abgeschlossen!');
      setTimeout(() => onComplete(), 1500);
    } catch (error) {
      console.error('Setup error:', error);
      toast.error(error.message || 'Fehler beim Setup');
      setLoading(false);
    }
  };

  const step = STEPS[currentStep];
  const progress = ((currentStep + 1) / STEPS.length) * 100;

  return (
    <div className="fixed inset-0 z-[10000] flex items-center justify-center bg-black/60">
      <Card className="w-full max-w-2xl mx-4">
        <CardHeader>
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <div>
                <CardTitle className="text-2xl">{step.title}</CardTitle>
                <CardDescription className="text-base mt-1">{step.description}</CardDescription>
              </div>
              <div className="flex items-center gap-3">
                <span className="text-sm font-medium text-slate-500">
                  {currentStep + 1}/{STEPS.length}
                </span>
                <Button variant="ghost" size="icon" onClick={handleDismiss} className="h-8 w-8" aria-label="Setup schließen">
                  <X className="w-4 h-4 text-slate-500" />
                </Button>
              </div>
            </div>
            <Progress value={progress} className="h-2" />
          </div>
        </CardHeader>

        <CardContent className="space-y-6">
          {/* Language */}
          {step.id === 'language' && (
            <div className="space-y-4">
              <Label htmlFor="language" className="text-base">Bevorzugte Sprache</Label>
              <select
                id="language"
                value={formData.language}
                onChange={(e) => setFormData({ ...formData, language: e.target.value })}
                className="w-full h-11 px-3 border rounded-md text-base"
              >
                <option value="de">🇩🇪 Deutsch</option>
                <option value="en">🇬🇧 English</option>
                <option value="fr">🇫🇷 Français</option>
                <option value="es">🇪🇸 Español</option>
              </select>
            </div>
          )}

          {/* Company */}
          {step.id === 'company' && (
            <div className="space-y-4">
              <div>
                <Label htmlFor="companyName" className="text-base">Firmenname *</Label>
                <Input
                  id="companyName"
                  value={formData.companyName}
                  onChange={(e) => setFormData({ ...formData, companyName: e.target.value })}
                  placeholder="z.B. Mein Online-Shop"
                  className="h-11 mt-2"
                />
              </div>
              <div>
                <Label htmlFor="companyAddress" className="text-base">Adresse</Label>
                <Input
                  id="companyAddress"
                  value={formData.companyAddress}
                  onChange={(e) => setFormData({ ...formData, companyAddress: e.target.value })}
                  placeholder="Straße und Hausnummer"
                  className="h-11 mt-2"
                />
              </div>
            </div>
          )}

          {/* Contact */}
          {step.id === 'contact' && (
            <div className="space-y-4">
              <div>
                <Label htmlFor="companyPhone" className="text-base">Telefon</Label>
                <Input
                  id="companyPhone"
                  value={formData.companyPhone}
                  onChange={(e) => setFormData({ ...formData, companyPhone: e.target.value })}
                  placeholder="+49 123 456789"
                  className="h-11 mt-2"
                />
              </div>
            </div>
          )}

          {/* Email */}
          {step.id === 'email' && (
            <div className="space-y-4">
              <div>
                <Label htmlFor="supportEmail" className="text-base">Support E-Mail</Label>
                <Input
                  id="supportEmail"
                  type="email"
                  value={formData.supportEmail}
                  onChange={(e) => setFormData({ ...formData, supportEmail: e.target.value })}
                  placeholder="support@example.com"
                  className="h-11 mt-2"
                />
              </div>
              <p className="text-sm text-slate-600">
                Diese E-Mail wird in automatischen Antworten verwendet.
              </p>
            </div>
          )}

          {/* Complete */}
          {step.id === 'complete' && (
            <div className="space-y-6 py-8 text-center">
              <div className="w-20 h-20 rounded-full bg-green-100 flex items-center justify-center mx-auto">
                <Check className="w-10 h-10 text-green-600" />
              </div>
              <div>
                <h3 className="text-2xl font-bold text-slate-900 mb-2">Alles eingerichtet!</h3>
                <p className="text-slate-600">
                  Dein Support-Hero ist jetzt bereit, deine Kundenfragen zu verwalten.
                </p>
              </div>
            </div>
          )}

          {/* Navigation */}
          <div className="flex gap-3 pt-4 border-t">
            <Button
              variant="outline"
              onClick={handleBack}
              disabled={currentStep === 0 || loading || step.id === 'complete'}
              className="gap-2"
            >
              <ArrowLeft className="w-4 h-4" />
              Zurück
            </Button>
            <div className="flex-1" />
            <Button
              onClick={handleNext}
              disabled={loading}
              className="gap-2 bg-blue-600 hover:bg-blue-700"
            >
              {loading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Wird gespeichert...
                </>
              ) : step.id === 'complete' ? (
                <>
                  <Check className="w-4 h-4" />
                  Fertig
                </>
              ) : (
                <>
                  Weiter
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}