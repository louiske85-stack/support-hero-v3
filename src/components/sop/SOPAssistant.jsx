import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';
import { 
  ArrowRight, 
  ArrowLeft, 
  Check, 
  Sparkles, 
  Package, 
  HelpCircle, 
  Truck,
  RefreshCcw,
  DollarSign,
  MessageSquare,
  Loader2,
  Wand2,
  X
} from 'lucide-react';
import { base44 } from '@/api/base44Client';
import { toast } from 'sonner';

const USE_CASE_TEMPLATES = [
  {
    id: 'return',
    icon: RefreshCcw,
    title: 'Rücksendungen',
    description: 'Bearbeitung von Rückgabe- und Rückerstattungsanfragen',
    color: 'blue',
    template: {
      title: 'Rücksendungen bearbeiten',
      description: 'Bearbeitet Kundenanfragen zu Rücksendungen und Rückerstattungen',
      coverage_criteria: {
        keywords: ['rücksendung', 'zurücksenden', 'rückgabe', 'zurückgeben', 'umtausch'],
        intent: 'return_request'
      },
      allowed_actions: ['FullRefund', 'PartialRefund', 'Replacement', 'RequestMoreInfo'],
      constraints: {
        maxRefundPercent: 100,
        requiresProof: true,
        withinReturnWindow: '30 days'
      }
    }
  },
  {
    id: 'product',
    icon: HelpCircle,
    title: 'Produktfragen',
    description: 'Beantwortung von Fragen zu Produkten und Funktionen',
    color: 'purple',
    template: {
      title: 'Produktfragen beantworten',
      description: 'Beantwortet Kundenanfragen zu Produkteigenschaften, Verfügbarkeit und Verwendung',
      coverage_criteria: {
        keywords: ['produkt', 'artikel', 'verfügbar', 'größe', 'farbe', 'material', 'funktioniert'],
        intent: 'product_inquiry'
      },
      allowed_actions: ['InfoOnly', 'RequestMoreInfo'],
      constraints: {
        provideLinks: true,
        suggestAlternatives: true
      }
    }
  },
  {
    id: 'shipping',
    icon: Truck,
    title: 'Versandstatus',
    description: 'Informationen zum Versand und zur Lieferung',
    color: 'green',
    template: {
      title: 'Versandstatus-Anfragen',
      description: 'Bearbeitet Anfragen zum Versandstatus und zur voraussichtlichen Lieferzeit',
      coverage_criteria: {
        keywords: ['versand', 'lieferung', 'tracking', 'paket', 'wo ist', 'wann kommt'],
        intent: 'shipping_inquiry'
      },
      allowed_actions: ['InfoOnly'],
      constraints: {
        includeTrackingLink: true,
        estimateDelivery: true
      }
    }
  },
  {
    id: 'complaint',
    icon: MessageSquare,
    title: 'Beschwerden',
    description: 'Bearbeitung von Beschwerden und negativem Feedback',
    color: 'red',
    template: {
      title: 'Beschwerden bearbeiten',
      description: 'Professionelle Bearbeitung von Kundenbeschwerden mit Empathie und Lösungsorientierung',
      coverage_criteria: {
        keywords: ['beschwerde', 'problem', 'unzufrieden', 'enttäuscht', 'schlecht', 'ärgerlich'],
        intent: 'complaint'
      },
      allowed_actions: ['FullRefund', 'PartialRefund', 'Replacement', 'EscalateHuman'],
      constraints: {
        requiresApology: true,
        escalateIfAngry: true,
        offerCompensation: true
      }
    }
  },
  {
    id: 'payment',
    icon: DollarSign,
    title: 'Zahlungsfragen',
    description: 'Fragen zu Zahlungen, Rechnungen und Gutschriften',
    color: 'yellow',
    template: {
      title: 'Zahlungsfragen klären',
      description: 'Beantwortet Fragen zu Zahlungsmethoden, Rechnungen und Abrechnungen',
      coverage_criteria: {
        keywords: ['zahlung', 'rechnung', 'bezahlt', 'abbuchung', 'gutschrift', 'paypal'],
        intent: 'payment_inquiry'
      },
      allowed_actions: ['InfoOnly', 'RequestMoreInfo', 'EscalateHuman'],
      constraints: {
        sensitiveData: true,
        verifyIdentity: true
      }
    }
  },
  {
    id: 'custom',
    icon: Package,
    title: 'Benutzerdefiniert',
    description: 'Erstelle eine SOP von Grund auf',
    color: 'slate',
    template: {
      title: '',
      description: '',
      coverage_criteria: { keywords: [], intent: '' },
      allowed_actions: ['InfoOnly'],
      constraints: {}
    }
  }
];

const steps = [
  { id: 'usecase', title: 'Anwendungsfall', description: 'Wähle einen Typ' },
  { id: 'criteria', title: 'Kriterien', description: 'Wann wird diese SOP verwendet?' },
  { id: 'actions', title: 'Aktionen', description: 'Was darf die KI tun?' },
  { id: 'response', title: 'Antwort-Vorlage', description: 'Erstelle eine Antwort' },
  { id: 'review', title: 'Überprüfen', description: 'Finalisieren' }
];

export default function SOPAssistant({ onComplete, onCancel }) {
  const [currentStep, setCurrentStep] = useState(0);
  const [selectedUseCase, setSelectedUseCase] = useState(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    keywords: [],
    intent: '',
    allowed_actions: ['InfoOnly'],
    auto_send_allowed: false,
    auto_send_confidence_threshold: 0.85,
    response_template: '',
    constraints: {}
  });

  const handleSelectUseCase = (useCase) => {
    setSelectedUseCase(useCase);
    setFormData({
      ...formData,
      title: useCase.template.title,
      description: useCase.template.description,
      keywords: useCase.template.coverage_criteria.keywords || [],
      intent: useCase.template.coverage_criteria.intent || '',
      allowed_actions: useCase.template.allowed_actions,
      constraints: useCase.template.constraints || {}
    });
    setCurrentStep(1);
  };

  const generateAISuggestion = async (field) => {
    setIsGenerating(true);
    try {
      let prompt = '';
      
      if (field === 'response') {
        prompt = `Erstelle eine professionelle deutsche E-Mail-Antwort-Vorlage für folgenden Support-Fall:
Titel: ${formData.title}
Beschreibung: ${formData.description}
Erlaubte Aktionen: ${formData.allowed_actions.join(', ')}

Die Vorlage sollte:
- Freundlich und professionell sein
- Platzhalter für variable Informationen enthalten (z.B. {{customer_name}}, {{order_number}})
- Eine klare Struktur haben
- Die erlaubten Aktionen berücksichtigen

Erstelle nur die E-Mail-Vorlage, ohne zusätzliche Erklärungen.`;
      } else if (field === 'keywords') {
        prompt = `Erstelle eine Liste von deutschen Keywords/Suchbegriffen für folgenden Support-Fall:
Titel: ${formData.title}
Beschreibung: ${formData.description}

Gib 10-15 relevante Keywords zurück, die Kunden in ihren E-Mails verwenden könnten.
Antworte nur mit den Keywords, getrennt durch Kommas.`;
      }

      const result = await base44.integrations.Core.InvokeLLM({
        prompt,
        add_context_from_internet: false
      });

      if (field === 'response') {
        setFormData({ ...formData, response_template: result });
      } else if (field === 'keywords') {
        const keywords = result.split(',').map(k => k.trim()).filter(k => k);
        setFormData({ ...formData, keywords });
      }

      toast.success('KI-Vorschlag generiert');
    } catch (error) {
      toast.error('Fehler beim Generieren des Vorschlags');
    } finally {
      setIsGenerating(false);
    }
  };

  const handleNext = () => {
    if (currentStep === 0) {
      toast.error('Bitte wähle einen Anwendungsfall');
      return;
    }
    if (currentStep === 1 && (!formData.title || formData.keywords.length === 0)) {
      toast.error('Bitte fülle alle Pflichtfelder aus');
      return;
    }
    if (currentStep === 2 && formData.allowed_actions.length === 0) {
      toast.error('Bitte wähle mindestens eine Aktion');
      return;
    }
    setCurrentStep(prev => Math.min(prev + 1, steps.length - 1));
  };

  const handleBack = () => {
    setCurrentStep(prev => Math.max(prev - 1, 0));
  };

  const handleSubmit = async () => {
    try {
      // Ensure workspace id
      const { data } = await base44.functions.invoke('ensureWorkspace', {});
      const workspace_id = data?.workspace_id;

      const sopData = {
        workspace_id,
        name: formData.title,
        description: formData.description,
        keywords: formData.keywords,
        exclude_keywords: formData.exclude_keywords || [],
        auto_send_enabled: !!formData.auto_send_allowed,
        min_confidence: formData.auto_send_confidence_threshold,
        email_template: formData.response_template,
        status: 'draft',
        is_template: false,
        steps: {}
      };

      await base44.entities.SOP.create(sopData);
      toast.success('SOP erfolgreich erstellt');
      onComplete();
    } catch (error) {
      toast.error('Fehler beim Erstellen der SOP');
    }
  };

  const addKeyword = (keyword) => {
    if (keyword && !formData.keywords.includes(keyword)) {
      setFormData({ ...formData, keywords: [...formData.keywords, keyword] });
    }
  };

  const removeKeyword = (keyword) => {
    setFormData({ ...formData, keywords: formData.keywords.filter(k => k !== keyword) });
  };

  const toggleAction = (action) => {
    const actions = formData.allowed_actions.includes(action)
      ? formData.allowed_actions.filter(a => a !== action)
      : [...formData.allowed_actions, action];
    setFormData({ ...formData, allowed_actions: actions });
  };

  const progress = ((currentStep + 1) / steps.length) * 100;

  return (
    <div className="fixed inset-0 z-[10000] flex items-center justify-center bg-black/60 backdrop-blur-sm">
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="w-full max-w-3xl mx-4 max-h-[90vh] overflow-auto"
      >
        <Card className="shadow-2xl border-2 border-violet-500/30">
          <CardHeader className="space-y-4 pb-4">
            <div className="flex items-center justify-between">
              <div>
                <CardTitle className="text-2xl flex items-center gap-2">
                  <Sparkles className="w-6 h-6 text-violet-600" />
                  SOP-Assistent
                </CardTitle>
                <CardDescription className="text-base mt-1">
                  {steps[currentStep]?.description}
                </CardDescription>
              </div>
              <Button variant="ghost" size="icon" onClick={onCancel}>
                <X className="w-5 h-5" />
              </Button>
            </div>
            <Progress value={progress} className="h-2" />
            <div className="flex items-center gap-2">
              {steps.map((step, idx) => (
                <div key={step.id} className="flex items-center flex-1">
                  <div className={`text-xs font-medium ${idx === currentStep ? 'text-violet-600' : idx < currentStep ? 'text-green-600' : 'text-slate-400'}`}>
                    {idx < currentStep ? <Check className="w-4 h-4 inline" /> : `${idx + 1}.`} {step.title}
                  </div>
                </div>
              ))}
            </div>
          </CardHeader>

          <CardContent className="space-y-6 pb-6">
            <AnimatePresence mode="wait">
              <motion.div
                key={currentStep}
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                transition={{ duration: 0.2 }}
                className="min-h-[400px]"
              >
                {/* Step 0: Use Case Selection */}
                {currentStep === 0 && (
                  <div className="space-y-4">
                    <h3 className="font-semibold text-lg">Wähle einen Anwendungsfall</h3>
                    <div className="grid grid-cols-2 gap-4">
                      {USE_CASE_TEMPLATES.map((useCase) => {
                        const Icon = useCase.icon;
                        return (
                          <button
                            key={useCase.id}
                            onClick={() => handleSelectUseCase(useCase)}
                            className="p-4 rounded-xl border-2 border-slate-200 hover:border-violet-500 hover:bg-violet-50 transition-all text-left group"
                          >
                            <div className={`w-12 h-12 rounded-lg bg-${useCase.color}-100 flex items-center justify-center mb-3 group-hover:scale-110 transition-transform`}>
                              <Icon className={`w-6 h-6 text-${useCase.color}-600`} />
                            </div>
                            <h4 className="font-semibold text-slate-900 mb-1">{useCase.title}</h4>
                            <p className="text-sm text-slate-600">{useCase.description}</p>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}

                {/* Step 1: Criteria */}
                {currentStep === 1 && (
                  <div className="space-y-4">
                    <div>
                      <Label htmlFor="title" className="text-base">Titel der SOP *</Label>
                      <Input
                        id="title"
                        value={formData.title}
                        onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                        placeholder="z.B. Rücksendungen bearbeiten"
                        className="mt-2 h-12"
                      />
                    </div>

                    <div>
                      <Label htmlFor="description" className="text-base">Beschreibung</Label>
                      <Textarea
                        id="description"
                        value={formData.description}
                        onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                        placeholder="Beschreibe, wann diese SOP angewendet werden soll..."
                        className="mt-2"
                        rows={3}
                      />
                    </div>

                    <div>
                      <div className="flex items-center justify-between mb-2">
                        <Label className="text-base">Keywords *</Label>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => generateAISuggestion('keywords')}
                          disabled={isGenerating || !formData.title}
                        >
                          {isGenerating ? (
                            <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                          ) : (
                            <Wand2 className="w-4 h-4 mr-2" />
                          )}
                          KI-Vorschlag
                        </Button>
                      </div>
                      <div className="flex gap-2 mb-2">
                        <Input
                          placeholder="Keyword hinzufügen..."
                          onKeyPress={(e) => {
                            if (e.key === 'Enter') {
                              e.preventDefault();
                              addKeyword(e.target.value);
                              e.target.value = '';
                            }
                          }}
                          className="h-10"
                        />
                      </div>
                      <div className="flex flex-wrap gap-2">
                        {formData.keywords.map((keyword) => (
                          <Badge key={keyword} variant="secondary" className="pl-3 pr-2 py-1">
                            {keyword}
                            <button
                              onClick={() => removeKeyword(keyword)}
                              className="ml-2 hover:text-red-600"
                            >
                              <X className="w-3 h-3" />
                            </button>
                          </Badge>
                        ))}
                      </div>
                    </div>

                    <div>
                      <Label htmlFor="intent" className="text-base">Intent (optional)</Label>
                      <Input
                        id="intent"
                        value={formData.intent}
                        onChange={(e) => setFormData({ ...formData, intent: e.target.value })}
                        placeholder="z.B. return_request, product_inquiry"
                        className="mt-2 h-10"
                      />
                    </div>
                  </div>
                )}

                {/* Step 2: Actions */}
                {currentStep === 2 && (
                  <div className="space-y-4">
                    <div>
                      <Label className="text-base mb-3 block">Erlaubte Aktionen *</Label>
                      <div className="space-y-2">
                        {[
                          { id: 'InfoOnly', label: 'Nur Information', description: 'Reine Informations-E-Mail ohne Aktion' },
                          { id: 'RequestMoreInfo', label: 'Mehr Infos anfragen', description: 'Nachfragen beim Kunden' },
                          { id: 'PartialRefund', label: 'Teilrückerstattung', description: 'Teilweiser Betrag zurückerstatten' },
                          { id: 'FullRefund', label: 'Vollrückerstattung', description: 'Vollständiger Betrag zurückerstatten' },
                          { id: 'Replacement', label: 'Ersatz senden', description: 'Ersatzprodukt verschicken' },
                          { id: 'EscalateHuman', label: 'An Mensch eskalieren', description: 'Menschliche Bearbeitung erforderlich' }
                        ].map((action) => (
                          <div
                            key={action.id}
                            onClick={() => toggleAction(action.id)}
                            className={`p-4 rounded-lg border-2 cursor-pointer transition-all ${
                              formData.allowed_actions.includes(action.id)
                                ? 'border-violet-500 bg-violet-50'
                                : 'border-slate-200 hover:border-violet-300'
                            }`}
                          >
                            <div className="flex items-start gap-3">
                              <div className={`mt-0.5 w-5 h-5 rounded border-2 flex items-center justify-center ${
                                formData.allowed_actions.includes(action.id)
                                  ? 'bg-violet-600 border-violet-600'
                                  : 'border-slate-300'
                              }`}>
                                {formData.allowed_actions.includes(action.id) && (
                                  <Check className="w-3 h-3 text-white" />
                                )}
                              </div>
                              <div className="flex-1">
                                <p className="font-medium text-slate-900">{action.label}</p>
                                <p className="text-sm text-slate-600">{action.description}</p>
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>

                    <div className="p-4 bg-blue-50 rounded-lg border border-blue-200">
                      <Label className="flex items-center gap-2 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={formData.auto_send_allowed}
                          onChange={(e) => setFormData({ ...formData, auto_send_allowed: e.target.checked })}
                          className="w-4 h-4 text-violet-600 rounded"
                        />
                        <span className="text-sm font-medium">Automatisches Senden erlauben</span>
                      </Label>
                      {formData.auto_send_allowed && (
                        <div className="mt-3">
                          <Label className="text-xs text-slate-600">
                            Min. Konfidenz: {(formData.auto_send_confidence_threshold * 100).toFixed(0)}%
                          </Label>
                          <input
                            type="range"
                            min="0.5"
                            max="1"
                            step="0.05"
                            value={formData.auto_send_confidence_threshold}
                            onChange={(e) => setFormData({ ...formData, auto_send_confidence_threshold: parseFloat(e.target.value) })}
                            className="w-full mt-1"
                          />
                        </div>
                      )}
                    </div>
                  </div>
                )}

                {/* Step 3: Response Template */}
                {currentStep === 3 && (
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <Label className="text-base">Antwort-Vorlage</Label>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => generateAISuggestion('response')}
                        disabled={isGenerating || !formData.title}
                      >
                        {isGenerating ? (
                          <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                        ) : (
                          <Wand2 className="w-4 h-4 mr-2" />
                        )}
                        KI-Vorschlag generieren
                      </Button>
                    </div>
                    <Textarea
                      value={formData.response_template}
                      onChange={(e) => setFormData({ ...formData, response_template: e.target.value })}
                      placeholder="Sehr geehrte/r {{customer_name}},&#10;&#10;vielen Dank für Ihre Nachricht...&#10;&#10;Mit freundlichen Grüßen"
                      rows={15}
                      className="font-mono text-sm"
                    />
                    <div className="p-3 bg-slate-50 rounded-lg text-xs text-slate-600">
                      <p className="font-medium mb-1">Verfügbare Platzhalter:</p>
                      <div className="grid grid-cols-2 gap-2">
                        <span>{'{{customer_name}}'}</span>
                        <span>{'{{order_number}}'}</span>
                        <span>{'{{product_name}}'}</span>
                        <span>{'{{tracking_number}}'}</span>
                      </div>
                    </div>
                  </div>
                )}

                {/* Step 4: Review */}
                {currentStep === 4 && (
                  <div className="space-y-4">
                    <div className="p-4 bg-gradient-to-r from-violet-50 to-purple-50 rounded-lg border border-violet-200">
                      <h3 className="font-semibold text-lg mb-2 flex items-center gap-2">
                        <Check className="w-5 h-5 text-violet-600" />
                        SOP bereit zur Erstellung
                      </h3>
                      <p className="text-sm text-slate-600">
                        Überprüfe die Details deiner SOP bevor du sie erstellst.
                      </p>
                    </div>

                    <div className="space-y-3">
                      <div className="p-3 bg-slate-50 rounded-lg">
                        <p className="text-xs text-slate-500 mb-1">Titel</p>
                        <p className="font-medium">{formData.title}</p>
                      </div>

                      <div className="p-3 bg-slate-50 rounded-lg">
                        <p className="text-xs text-slate-500 mb-1">Beschreibung</p>
                        <p className="text-sm">{formData.description || 'Keine Beschreibung'}</p>
                      </div>

                      <div className="p-3 bg-slate-50 rounded-lg">
                        <p className="text-xs text-slate-500 mb-2">Keywords ({formData.keywords.length})</p>
                        <div className="flex flex-wrap gap-1">
                          {formData.keywords.map((keyword) => (
                            <Badge key={keyword} variant="secondary" className="text-xs">
                              {keyword}
                            </Badge>
                          ))}
                        </div>
                      </div>

                      <div className="p-3 bg-slate-50 rounded-lg">
                        <p className="text-xs text-slate-500 mb-2">Erlaubte Aktionen ({formData.allowed_actions.length})</p>
                        <div className="flex flex-wrap gap-1">
                          {formData.allowed_actions.map((action) => (
                            <Badge key={action} variant="outline" className="text-xs">
                              {action}
                            </Badge>
                          ))}
                        </div>
                      </div>

                      {formData.auto_send_allowed && (
                        <div className="p-3 bg-green-50 rounded-lg border border-green-200">
                          <p className="text-xs text-green-700 font-medium flex items-center gap-1">
                            <Check className="w-3 h-3" />
                            Automatisches Senden aktiviert (ab {(formData.auto_send_confidence_threshold * 100).toFixed(0)}% Konfidenz)
                          </p>
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </motion.div>
            </AnimatePresence>

            {/* Navigation */}
            <div className="flex items-center justify-between pt-4 border-t">
              <Button
                variant="outline"
                onClick={handleBack}
                disabled={currentStep === 0}
              >
                <ArrowLeft className="w-4 h-4 mr-2" />
                Zurück
              </Button>

              {currentStep < steps.length - 1 ? (
                <Button onClick={handleNext} className="bg-violet-600 hover:bg-violet-700">
                  Weiter
                  <ArrowRight className="w-4 h-4 ml-2" />
                </Button>
              ) : (
                <Button onClick={handleSubmit} className="bg-green-600 hover:bg-green-700">
                  <Check className="w-4 h-4 mr-2" />
                  SOP erstellen
                </Button>
              )}
            </div>
          </CardContent>
        </Card>
      </motion.div>
    </div>
  );
}