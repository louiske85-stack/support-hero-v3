import React, { useState, useEffect } from 'react';
import {
  Plus,
  ArrowRight,
  Trash2,
  Mail,
  ChevronDown,
  ChevronUp,
  GripVertical,
  Send,
  Clock,
  Percent,
  Download,
  CheckCircle,
  Sparkles,
  Loader2,
  Save,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { cn } from '@/lib/utils';
import { toast } from 'sonner';
import api from '@/api/apiClient';

// ============ E-MAIL-VORLAGEN ============

const EMAIL_TEMPLATES = [
  {
    tier: 1,
    name: 'Erstes Angebot',
    subject: 'Alternative zu deiner Rücksendung – {percentage}% Rückerstattung anbieten',
    body: `Liebe/r {customer_name},

vielen Dank für deine Nachricht – und natürlich helfe ich dir gern weiter, wenn du von deinem Widerrufsrecht Gebrauch machen möchtest. Genau deshalb nehme ich mir jetzt die Zeit, dir alles in Ruhe und ganz transparent zu erklären.

Natürlich hast du bei uns das gesetzliche Widerrufsrecht von 14 Tagen ab Erhalt deiner Bestellung. Innerhalb dieses Zeitraums kannst du deine Bestellung widerrufen – Voraussetzung für eine vollständige Rückerstattung ist dabei, dass der Artikel unbenutzt, unversehrt und originalverpackt ist.

Wenn das Produkt bereits in Gebrauch war, Gebrauchsspuren aufweist oder nicht mehr im Originalzustand ist, prüfen wir bei Rückerhalt sorgfältig den Zustand – die Erstattung erfolgt dann anteilig, je nach Zustand des Artikels. Die Kosten für den Rückversand sind – wie bei vielen kleineren Online-Shops – von unseren Kund:innen selbst zu tragen.

Gerade in Zeiten steigender Paketmengen und knapper Ressourcen möchten wir aktiv dazu beitragen, unnötige Transportwege und CO₂-Ausstoß zu vermeiden. Rücksendungen bedeuten nicht nur zusätzlichen Verpackungsmüll, sondern oft auch, dass Produkte trotz einwandfreiem Zustand anschließend entsorgt werden müssen – ein Umstand, der uns ehrlich gesagt jedes Mal im Herzen wehtut.

Deshalb möchten wir dir heute eine nachhaltige und einfache Alternative anbieten, die die meisten Kunden annehmen:

**Wir erstatten dir {percentage}% des Kaufpreises – direkt und unkompliziert, ohne dass du das Produkt zurücksenden musst.**

Du brauchst nichts zu verpacken, musst kein Etikett drucken, keinen Weg zur Post auf dich nehmen und auch keine Versandkosten tragen – und bekommst trotzdem einen Teil deines Kaufbetrags zurück. Gleichzeitig leisten wir gemeinsam einen echten Beitrag zur CO₂-Vermeidung.

Vielleicht ergibt sich ja doch noch eine Möglichkeit, wie du {product_name} verwenden oder jemanden in deinem Umfeld damit glücklich machen kannst.

Wenn dieses Angebot für dich infrage kommt, gib mir einfach kurz Bescheid – ich veranlasse dann direkt alles Weitere für dich.

Mit herzlichen Grüßen
{agent_name} vom Kundenservice
{shop_name}`,
  },
  {
    tier: 2,
    name: 'Zweites Angebot',
    subject: 'Verbessertes Angebot: {percentage}% Rückerstattung',
    body: `Liebe/r {customer_name},

vielen Dank für deine ehrliche Rückmeldung – das schätze ich wirklich sehr.

Ich habe gerade noch einmal persönlich mit meiner Teamleitung gesprochen, weil ich deinen Fall gern individuell lösen wollte – und darf dir ausnahmsweise ein erweitertes Angebot machen:

**Wir erstatten dir {percentage}% des Kaufpreises – direkt und unkompliziert, ohne dass du {product_name} zurücksenden musst.**

Du brauchst nichts zu verpacken, musst kein Etikett drucken oder zur Post gehen – und bekommst trotzdem einen deutlich größeren Teil deines Kaufpreises zurück. Gleichzeitig vermeiden wir gemeinsam unnötige Transportwege und CO₂-Ausstoß, denn viele zurückgeschickte Produkte können aus hygienischen Gründen leider nicht erneut verwendet werden.

Vielleicht ergibt sich ja doch noch eine Möglichkeit, wie du {product_name} weiternutzen oder jemandem in deinem Umfeld damit eine Freude machen kannst.

Wenn dieses Angebot für dich passt, gib mir einfach kurz Bescheid – ich veranlasse dann direkt alles Weitere für dich.

Mit herzlichen Grüßen
{agent_name} vom Kundenservice
{shop_name}`,
  },
  {
    tier: 3,
    name: 'Finales Angebot',
    subject: 'Finales Angebot von der Teamleitung – {percentage}% Rückerstattung',
    body: `Liebe/r {customer_name},

mein Name ist Felix und ich bin bei {shop_name} für die Kundenbetreuung verantwortlich. {agent_name} hat mir deinen Fall heute noch einmal ausführlich geschildert – und ich wollte dir daher persönlich schreiben.

Zunächst einmal tut es mir sehr leid, dass {product_name} dich nicht überzeugen konnte – das ist natürlich nicht das Erlebnis, das wir uns für unsere Kund:innen wünschen. Gleichzeitig danke ich dir von Herzen für deine Geduld und Offenheit in der bisherigen Kommunikation.

Da du unser ursprüngliches Angebot nicht annehmen konntest, möchte ich dir nun ausnahmsweise und ganz persönlich folgendes finales Entgegenkommen anbieten:

**Wir erstatten dir {percentage}% des Kaufpreises – direkt und ohne Rücksendung des Produkts.**

Du brauchst nichts zu verpacken, musst kein Etikett drucken und kein Porto bezahlen – und erhältst dennoch den Großteil deines Kaufbetrags zurück. Für uns ist das der ehrlichste und nachhaltigste Weg: Denn eine Rücksendung wäre in deinem Fall teurer als der verbleibende Restwert – und würde obendrein zusätzlichen CO₂-Ausstoß und Verpackungsmüll verursachen.

Ich hoffe sehr, dass dieses letzte Angebot für dich passt – und wir damit zu einem guten Abschluss finden. Wenn du einverstanden bist, gibt {agent_name} direkt die Rückerstattung in die Wege.

Danke nochmals für deine Geduld – und alles Gute für dich!

Mit herzlichen Grüßen
Felix
Teamleitung Kundenservice
{shop_name}`,
  },
];

// ============ COMBINED OFFER + EMAIL CARD ============

function OfferStepCard({ step, index, isLast, onUpdate, onDelete }) {
  const [expandedSection, setExpandedSection] = useState(null);

  const toggleSection = (section) => {
    setExpandedSection(expandedSection === section ? null : section);
  };

  // Fallback card has different UI (no email, no editable fields)
  const isFallback = isLast;

  return (
    <div className={cn(
      "bg-white rounded-xl border transition-all",
      step.active ? "border-gray-200" : "border-gray-200 opacity-60"
    )}>
      {/* Header */}
      <div className={cn(
        "px-4 py-4 flex items-center justify-between bg-gray-50",
        !isFallback && "border-b border-gray-100"
      )}>
        <div className="flex items-center gap-3">
          <GripVertical className="w-4 h-4 text-gray-400 cursor-grab" />
          <div className={cn(
            "w-7 h-7 rounded-lg flex items-center justify-center font-bold text-sm",
            step.active ? "bg-emerald-100 text-emerald-700" : "bg-gray-100 text-gray-400"
          )}>
            {index + 1}
          </div>
          <div>
            <Input
              type="text"
              value={step.name}
              onChange={(e) => onUpdate({ ...step, name: e.target.value })}
              className="text-sm font-semibold text-gray-900 border-0 bg-transparent px-0 h-6 w-44 focus-visible:ring-0"
            />
            <div className="flex items-center gap-2 mt-0.5 text-xs text-gray-500">
              {isFallback ? (
                <span className="text-gray-500">100% Erstattung wenn alle Angebote abgelehnt</span>
              ) : (
                <>
                  <span className="flex items-center gap-1">
                    <Percent className="w-3 h-3" />
                    {step.percentage}%
                  </span>
                  <span className="text-gray-400">•</span>
                  <span className="flex items-center gap-1">
                    <Clock className="w-3 h-3" />
                    {index === 0 ? 'Sofort' : step.waitDays === 0 ? 'Sofort nach Ablehnung' : `${step.waitDays}d nach Ablehnung`}
                  </span>
                  {step.emailActive && (
                    <>
                      <span className="text-gray-400">•</span>
                      <span className="flex items-center gap-1 text-emerald-600">
                        <Mail className="w-3 h-3" />
                        E-Mail aktiv
                      </span>
                    </>
                  )}
                </>
              )}
            </div>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <Switch 
            checked={step.active} 
            onCheckedChange={(checked) => onUpdate({ ...step, active: checked })} 
          />
          {!isFallback && (
            <button onClick={onDelete} className="p-1.5 hover:bg-gray-200 rounded-lg transition-colors">
              <Trash2 className="w-4 h-4 text-gray-400" />
            </button>
          )}
        </div>
      </div>

      {/* Quick Settings Row - not for Fallback */}
      {!isFallback && (
        <div className="px-4 py-3 flex items-center gap-6 bg-gray-50/50">
          <div className="flex items-center gap-2">
            <Label className="text-sm text-gray-600 whitespace-nowrap">Erstattung:</Label>
            <div className="flex items-center gap-1">
              <Input 
                type="number" 
                min="0" 
                max="100" 
                value={step.percentage} 
                onChange={(e) => onUpdate({ ...step, percentage: Number(e.target.value) })} 
                className="h-8 w-16 text-sm font-semibold text-center focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none" 
              />
              <span className="text-sm text-gray-500">%</span>
            </div>
          </div>
          {index > 0 && (
            <div className="flex items-center gap-2">
              <Label className="text-sm text-gray-600 whitespace-nowrap">Nach Ablehnung:</Label>
              <Input 
                type="number" 
                min="0" 
                value={step.waitDays} 
                onChange={(e) => onUpdate({ ...step, waitDays: Number(e.target.value) })} 
                className="h-8 w-16 text-sm text-center focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500" 
              />
              <span className="text-sm text-gray-500">Tage warten</span>
            </div>
          )}
          <div className="ml-auto">
            <button 
              onClick={() => toggleSection('email')} 
              className={cn(
                "px-4 py-2 rounded-lg text-sm font-medium flex items-center gap-2 transition-colors border",
                expandedSection === 'email' 
                  ? "bg-emerald-100 text-emerald-700 border-emerald-300" 
                  : "bg-white text-gray-700 border-gray-200 hover:bg-gray-50"
              )}
            >
              <Mail className="w-4 h-4" />
              <span>E-Mail bearbeiten</span>
              {expandedSection === 'email' ? (
                <ChevronUp className="w-4 h-4" />
              ) : (
                <ChevronDown className="w-4 h-4" />
              )}
            </button>
          </div>
        </div>
      )}

      {/* Email Section - not for Fallback */}
      {!isFallback && expandedSection === 'email' && (
        <div className="px-5 py-5 border-t-2 border-green-100 bg-gradient-to-b from-green-50/50 to-white space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Mail className="w-4 h-4 text-green-600" />
              <Label className="text-sm font-semibold text-gray-800">E-Mail für Stufe {index + 1} aktivieren</Label>
            </div>
            <Switch 
              checked={step.emailActive} 
              onCheckedChange={(checked) => onUpdate({ ...step, emailActive: checked })} 
            />
          </div>
          {step.emailActive && (
            <>
              <div>
                <Label className="text-xs font-medium text-gray-600 mb-1.5 block">Betreff</Label>
                <Input 
                  type="text" 
                  value={step.emailSubject} 
                  onChange={(e) => onUpdate({ ...step, emailSubject: e.target.value })} 
                  className="h-10 text-sm border-gray-300 focus:border-green-500 focus:ring-green-500" 
                  placeholder="z.B. Ihr Angebot: {percentage}% Rückerstattung"
                />
              </div>
              <div>
                <Label className="text-xs font-medium text-gray-600 mb-1.5 block">E-Mail Nachricht</Label>
                <Textarea 
                  value={step.emailBody} 
                  onChange={(e) => onUpdate({ ...step, emailBody: e.target.value })} 
                  rows={12} 
                  className="text-sm resize-y min-h-[200px] border-gray-300 focus:border-green-500 focus:ring-green-500 leading-relaxed" 
                  placeholder="Hallo {customer_name},..."
                />
              </div>
              <div className="p-3 bg-gray-50 rounded-lg border border-gray-200">
                <p className="text-xs text-gray-500 mb-2 font-medium">Verfügbare Platzhalter (werden automatisch ersetzt):</p>
                <div className="flex flex-wrap gap-1.5">
                  {['{customer_name}', '{order_number}', '{percentage}', '{product_name}', '{shop_name}', '{agent_name}'].map(v => (
                    <code key={v} className="px-2 py-1 bg-white rounded border border-gray-200 text-xs text-green-700 font-medium">{v}</code>
                  ))}
                </div>
              </div>
            </>
          )}
        </div>
      )}
    </div>
  );
}



// ============ SETTINGS SECTION ============

function SettingsSection({ autoEscalation, setAutoEscalation, fallbackOption, setFallbackOption }) {
  return (
    <div className="bg-white rounded-xl border border-gray-200 p-5">
      <h3 className="text-sm font-bold text-gray-900 mb-4">Allgemeine Einstellungen</h3>
      
      <div className="space-y-4">
        {/* Eskalation */}
        <div>
          <Label className="text-xs font-medium text-gray-500 uppercase tracking-wider mb-2 block">Eskalation</Label>
          <div className="flex items-center justify-between py-1.5">
            <div>
              <span className="text-sm text-gray-700 block">Automatisch nächste Stufe senden</span>
              <span className="text-xs text-gray-400">Nach Ablehnung wird das nächste Angebot automatisch gesendet</span>
            </div>
            <Switch checked={autoEscalation} onCheckedChange={setAutoEscalation} />
          </div>
        </div>

        {/* Fallback Option */}
        <div className="border-t border-gray-100 pt-4">
          <Label className="text-xs font-medium text-gray-500 uppercase tracking-wider mb-3 block">
            Wenn alle Angebote abgelehnt werden
          </Label>
          <div className="space-y-2">
            <button
              onClick={() => setFallbackOption('address')}
              className={cn(
                "w-full p-4 rounded-xl border-2 text-left transition-colors",
                fallbackOption === 'address' 
                  ? "border-emerald-500 bg-emerald-50" 
                  : "border-gray-200 hover:bg-gray-50"
              )}
            >
              <div className="flex items-start gap-3">
                <div className={cn(
                  "w-5 h-5 rounded-full border-2 flex items-center justify-center mt-0.5",
                  fallbackOption === 'address' ? "border-emerald-500 bg-emerald-500" : "border-gray-300"
                )}>
                  {fallbackOption === 'address' && <div className="w-2 h-2 rounded-full bg-white" />}
                </div>
                <div>
                  <p className={cn(
                    "text-sm font-semibold",
                    fallbackOption === 'address' ? "text-emerald-700" : "text-gray-900"
                  )}>Retourenadresse senden</p>
                  <p className={cn(
                    "text-xs mt-0.5",
                    fallbackOption === 'address' ? "text-emerald-600" : "text-gray-500"
                  )}>Kunde schickt auf eigene Kosten zurück</p>
                </div>
              </div>
            </button>
            
            <button
              onClick={() => setFallbackOption('refund')}
              className={cn(
                "w-full p-4 rounded-xl border-2 text-left transition-colors",
                fallbackOption === 'refund' 
                  ? "border-emerald-500 bg-emerald-50" 
                  : "border-gray-200 hover:bg-gray-50"
              )}
            >
              <div className="flex items-start gap-3">
                <div className={cn(
                  "w-5 h-5 rounded-full border-2 flex items-center justify-center mt-0.5",
                  fallbackOption === 'refund' ? "border-emerald-500 bg-emerald-500" : "border-gray-300"
                )}>
                  {fallbackOption === 'refund' && <div className="w-2 h-2 rounded-full bg-white" />}
                </div>
                <div>
                  <p className={cn(
                    "text-sm font-medium",
                    fallbackOption === 'refund' ? "text-emerald-700" : "text-gray-900"
                  )}>Volle Erstattung ohne Rücksendung</p>
                  <p className={cn(
                    "text-xs mt-0.5",
                    fallbackOption === 'refund' ? "text-emerald-600" : "text-gray-500"
                  )}>Kunde behält Ware, bekommt 100% zurück</p>
                </div>
              </div>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

// ============ TEMPLATE SETUP BANNER ============

function TemplateSetupBanner({ onApplyTemplates, hasTemplates }) {
  if (hasTemplates) return null;

  return (
    <div className="mb-6 p-5 bg-gradient-to-br from-violet-50 to-purple-50 rounded-xl border-2 border-violet-200">
      <div className="flex items-start gap-4">
        <div className="w-11 h-11 bg-violet-600 rounded-xl flex items-center justify-center flex-shrink-0">
          <Sparkles className="w-5 h-5 text-white" />
        </div>
        <div className="flex-1">
          <h4 className="text-base font-bold text-gray-900 mb-1">
            Professionelle E-Mail-Vorlagen nutzen
          </h4>
          <p className="text-sm text-gray-600 mb-3">
            Wir haben 3 professionell geschriebene E-Mail-Vorlagen vorbereitet, die automatisch an deine Brand angepasst werden.
          </p>
          <div className="flex flex-wrap gap-3 mb-4">
            <span className="flex items-center gap-1.5 text-xs text-gray-600">
              <CheckCircle className="w-3.5 h-3.5 text-green-600" />
              Empathischer Ton
            </span>
            <span className="flex items-center gap-1.5 text-xs text-gray-600">
              <CheckCircle className="w-3.5 h-3.5 text-green-600" />
              3 Eskalationsstufen
            </span>
            <span className="flex items-center gap-1.5 text-xs text-gray-600">
              <CheckCircle className="w-3.5 h-3.5 text-green-600" />
              Nachträglich editierbar
            </span>
          </div>
          <Button onClick={onApplyTemplates} className="bg-violet-600 hover:bg-violet-700 h-9">
            <Download className="w-4 h-4 mr-2" />
            Vorlagen automatisch einfügen
          </Button>
        </div>
      </div>
    </div>
  );
}

// ============ MAIN EXPORT ============

const DEFAULT_STEPS = [
  { 
    id: 1, 
    name: 'Erstes Angebot', 
    percentage: 20, 
    waitDays: 0, 
    active: true,
    emailActive: true,
    emailSubject: EMAIL_TEMPLATES[0].subject,
    emailBody: EMAIL_TEMPLATES[0].body
  },
  { 
    id: 2, 
    name: 'Zweites Angebot', 
    percentage: 30, 
    waitDays: 2, 
    active: true,
    emailActive: true,
    emailSubject: EMAIL_TEMPLATES[1].subject,
    emailBody: EMAIL_TEMPLATES[1].body
  },
  { 
    id: 3, 
    name: 'Finales Angebot', 
    percentage: 50, 
    waitDays: 3, 
    active: true,
    emailActive: true,
    emailSubject: EMAIL_TEMPLATES[2].subject,
    emailBody: EMAIL_TEMPLATES[2].body
  },
  { 
    id: 4, 
    name: 'Volle Erstattung', 
    percentage: 100, 
    waitDays: 5, 
    active: true,
    emailActive: false,
    emailSubject: '',
    emailBody: '',
    isFallback: true
  },
];

export default function PartialRefundSettingsContent() {
  const [steps, setSteps] = useState(DEFAULT_STEPS);
  const [autoEscalation, setAutoEscalation] = useState(true);
  const [fallbackOption, setFallbackOption] = useState('address');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  // Load settings from GlobalSettings
  useEffect(() => {
    const loadSettings = async () => {
      try {
        const allSettings = await api.entities.GlobalSettings.list();
        if (allSettings.length > 0) {
          const settings = allSettings[0];
          const partialRefundSettings = settings.partial_refund_settings;
          
          if (partialRefundSettings) {
            if (partialRefundSettings.tiers && partialRefundSettings.tiers.length > 0) {
              const loadedSteps = partialRefundSettings.tiers.map((tier, index) => ({
                id: index + 1,
                name: tier.name || `Angebot ${index + 1}`,
                percentage: tier.percentage || 0,
                waitDays: tier.waitDays || 0,
                active: tier.active !== false,
                emailActive: tier.emailActive !== false,
                emailSubject: tier.emailSubject || '',
                emailBody: tier.emailBody || '',
                isFallback: tier.percentage === 100
              }));
              setSteps(loadedSteps);
            }
            
            if (partialRefundSettings.auto_escalation !== undefined) {
              setAutoEscalation(partialRefundSettings.auto_escalation);
            }
            if (partialRefundSettings.fallback_option) {
              setFallbackOption(partialRefundSettings.fallback_option);
            }
          }
        }
      } catch (error) {
        console.error('Error loading partial refund settings:', error);
      } finally {
        setLoading(false);
      }
    };
    
    loadSettings();
  }, []);

  // Save settings to GlobalSettings
  const handleSave = async () => {
    setSaving(true);
    try {
      const allSettings = await api.entities.GlobalSettings.list();
      
      const partialRefundSettings = {
        enabled: true,
        auto_escalation: autoEscalation,
        fallback_option: fallbackOption,
        tiers: steps.map(step => ({
          name: step.name,
          percentage: step.percentage,
          waitDays: step.waitDays,
          active: step.active,
          emailActive: step.emailActive,
          emailSubject: step.emailSubject,
          emailBody: step.emailBody,
        }))
      };

      if (allSettings.length > 0) {
        await api.entities.GlobalSettings.update(allSettings[0].id, {
          partial_refund_settings: partialRefundSettings
        });
      } else {
        await api.entities.GlobalSettings.create({
          partial_refund_settings: partialRefundSettings
        });
      }
      
      toast.success('Einstellungen erfolgreich gespeichert!');
    } catch (error) {
      console.error('Error saving settings:', error);
      toast.error('Fehler beim Speichern der Einstellungen');
    } finally {
      setSaving(false);
    }
  };

  const addStep = () => {
    const newStep = { 
      id: Date.now(), 
      name: `Angebot ${steps.length}`, 
      percentage: 0, 
      waitDays: 1, 
      active: true,
      emailActive: true,
      emailSubject: '',
      emailBody: ''
    };
    const newSteps = [...steps];
    newSteps.splice(steps.length - 1, 0, newStep);
    setSteps(newSteps);
  };

  const applyEmailTemplates = () => {
    const newSteps = steps.map((step, index) => {
      if (index < 3 && EMAIL_TEMPLATES[index]) {
        const template = EMAIL_TEMPLATES[index];
        return {
          ...step,
          emailActive: true,
          emailSubject: template.subject,
          emailBody: template.body,
        };
      }
      return step;
    });
    setSteps(newSteps);
    toast.success('E-Mail-Vorlagen erfolgreich eingefügt!');
  };

  const hasTemplates = steps.some(s => s.emailBody && s.emailBody.length > 100);
  const activeSteps = steps.filter(s => s.active);

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <Loader2 className="w-6 h-6 animate-spin text-gray-400" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Template Setup Banner */}
      <TemplateSetupBanner onApplyTemplates={applyEmailTemplates} hasTemplates={hasTemplates} />

      {/* Flow Preview */}
      <div className="bg-white rounded-2xl border border-gray-200 p-6">
        <div className="flex items-center justify-between mb-5">
          <h3 className="text-base font-bold text-gray-900">Ablauf-Vorschau</h3>
          <span className="text-sm text-gray-500">{activeSteps.length} Stufen aktiv • Nächste Stufe wird erst nach Kunden-Ablehnung gesendet</span>
        </div>
        <div className="flex items-center gap-3 overflow-x-auto pb-1">
          <div className="flex items-center gap-3">
            <div className="flex-shrink-0 flex items-center gap-2 px-4 py-3 bg-gray-100 rounded-xl">
              <Send className="w-4 h-4 text-gray-500" />
              <span className="text-sm text-gray-600 font-medium">Retoure angemeldet</span>
            </div>
            <ArrowRight className="w-4 h-4 text-gray-400 flex-shrink-0" />
          </div>
          {activeSteps.map((step, idx) => (
            <React.Fragment key={step.id}>
              <div className="flex items-center gap-3">
                <div className={cn(
                  "flex-shrink-0 px-5 py-3 rounded-xl border-2 text-center min-w-[100px]",
                  step.percentage === 100 
                    ? "bg-gray-100 border-gray-300" 
                    : "bg-emerald-50 border-emerald-500"
                )}>
                  <p className={cn(
                    "text-lg font-bold",
                    step.percentage === 100 ? "text-gray-600" : "text-emerald-600"
                  )}>
                    {step.percentage}%
                  </p>
                  <p className="text-xs text-gray-500">
                    {idx === 0 ? 'sofort' : `nach Ablehnung${step.waitDays > 0 ? ` +${step.waitDays}d` : ''}`}
                  </p>
                </div>
                {idx < activeSteps.length - 1 && (
                  <div className="flex flex-col items-center flex-shrink-0">
                    <span className="text-xs text-emerald-600 font-medium cursor-pointer hover:underline">✗ Ablehnung</span>
                  </div>
                )}
              </div>
              {idx < activeSteps.length - 1 && (
                <ArrowRight className="w-4 h-4 text-gray-400 flex-shrink-0" />
              )}
            </React.Fragment>
          ))}
        </div>
      </div>

      {/* Main Content: Steps + Settings */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Steps List */}
        <div className="lg:col-span-2 space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-gray-900">Angebots-Stufen & E-Mails</h3>
            <Button onClick={addStep} size="sm" className="bg-green-600 hover:bg-green-700 h-8">
              <Plus className="w-3.5 h-3.5 mr-1" />
              Stufe hinzufügen
            </Button>
          </div>
          
          {steps.map((step, index) => (
            <OfferStepCard
              key={step.id}
              step={step}
              index={index}
              isLast={index === steps.length - 1}
              onUpdate={(updated) => {
                const newSteps = [...steps];
                newSteps[index] = updated;
                setSteps(newSteps);
              }}
              onDelete={() => setSteps(steps.filter(s => s.id !== step.id))}
            />
          ))}
        </div>

        {/* Settings Sidebar */}
        <div>
          <SettingsSection 
            autoEscalation={autoEscalation}
            setAutoEscalation={setAutoEscalation}
            fallbackOption={fallbackOption}
            setFallbackOption={setFallbackOption}
          />
        </div>
      </div>

      {/* Save Button */}
      <div className="flex justify-end pt-4 border-t border-gray-200">
        <button
          type="button"
          onClick={handleSave}
          disabled={saving}
          style={{
            display: 'inline-flex', alignItems: 'center', gap: 6,
            height: 32, padding: '0 12px',
            fontSize: 12, fontWeight: 500,
            color: saving ? '#94A3B8' : '#FFFFFF',
            background: saving ? '#F1F5F9' : '#6366F1',
            border: 'none', borderRadius: 6,
            cursor: saving ? 'not-allowed' : 'pointer',
            boxShadow: saving ? 'none' : '0 1px 2px rgba(99,102,241,0.25)',
            transition: 'background 120ms ease, color 120ms ease',
          }}
          onMouseEnter={(e) => { if (!saving) e.currentTarget.style.background = '#4F46E5'; }}
          onMouseLeave={(e) => { if (!saving) e.currentTarget.style.background = '#6366F1'; }}
        >
          {saving ? (
            <><Loader2 size={14} strokeWidth={1.8} className="animate-spin" /> Speichert …</>
          ) : (
            <><Save size={14} strokeWidth={1.8} /> Speichern</>
          )}
        </button>
      </div>
    </div>
  );
}