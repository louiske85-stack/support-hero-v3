import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import ReturnsSubTabs from '@/components/returns/ReturnsSubTabs';
import {
  DollarSign,
  Settings,
  Plus,
  Info,
  ArrowRight,
  Trash2,
  Mail,
  Eye,
  AlertTriangle,
  ChevronDown,
  ChevronUp,
  Package,
  Ban,
  Globe,
  GripVertical,
  Save,
  Loader2,
} from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';

// ============ OFFER TIER CARD ============

function OfferTierCard({ tier, index, isLast, onUpdate, onDelete }) {
  const [showConditions, setShowConditions] = useState(false);

  return (
    <div className="bg-white rounded-xl border-2 border-gray-200 p-6">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <div className="cursor-grab text-gray-400 hover:text-gray-600">
            <GripVertical className="w-5 h-5" />
          </div>
          <div className="w-10 h-10 bg-green-100 rounded-lg flex items-center justify-center">
            <span className="text-lg font-bold text-green-600">{index + 1}</span>
          </div>
          <div>
            <Input
              type="text"
              value={tier.name}
              onChange={(e) => onUpdate({ ...tier, name: e.target.value })}
              className="text-base font-bold text-gray-900 border-0 border-b border-transparent hover:border-gray-300 focus:border-green-500 bg-transparent px-1 h-auto py-0"
            />
          </div>
        </div>

        <div className="flex items-center gap-3">
          <Switch
            checked={tier.active}
            onCheckedChange={(checked) => onUpdate({ ...tier, active: checked })}
          />
          {!isLast && (
            <Button
              variant="ghost"
              size="icon"
              onClick={onDelete}
              className="text-red-600 hover:bg-red-50 hover:text-red-700"
            >
              <Trash2 className="w-4 h-4" />
            </Button>
          )}
        </div>
      </div>

      {/* Settings Grid */}
      <div className="grid grid-cols-3 gap-4 mb-6">
        {/* Percentage */}
        <div>
          <Label className="text-xs font-semibold text-gray-700 mb-2 block">
            Rückerstattung
          </Label>
          <div className="relative">
            <Input
              type="number"
              min="0"
              max="100"
              value={tier.percentage}
              onChange={(e) => onUpdate({ ...tier, percentage: Number(e.target.value) })}
              className="pr-8 font-bold"
            />
            <span className="absolute right-3 top-1/2 -translate-y-1/2 text-sm font-semibold text-gray-500">
              %
            </span>
          </div>
        </div>

        {/* Wait Days */}
        <div>
          <Label className="text-xs font-semibold text-gray-700 mb-2 block">
            Wartezeit (Tage)
          </Label>
          <Input
            type="number"
            min="0"
            value={tier.waitDays}
            onChange={(e) => onUpdate({ ...tier, waitDays: Number(e.target.value) })}
            placeholder="0 = Sofort"
          />
        </div>

        {/* Max Uses */}
        <div>
          <Label className="text-xs font-semibold text-gray-700 mb-2 block">
            Max. pro Monat
          </Label>
          <Input
            type="number"
            min="0"
            placeholder="Unbegrenzt"
            value={tier.maxPerMonth || ''}
            onChange={(e) => onUpdate({ ...tier, maxPerMonth: e.target.value ? Number(e.target.value) : null })}
          />
        </div>
      </div>

      {/* Message Template */}
      <div>
        <Label className="text-xs font-semibold text-gray-700 mb-2 block">
          Angebots-Nachricht
        </Label>
        <Textarea
          value={tier.message}
          onChange={(e) => onUpdate({ ...tier, message: e.target.value })}
          rows={3}
          placeholder="z.B. Behalte die Ware und erhalte {percentage}% zurück"
          className="resize-none"
        />
        <p className="text-xs text-gray-500 mt-1.5">
          Variablen:{' '}
          <code className="px-1.5 py-0.5 bg-gray-100 rounded text-green-600">{'{percentage}'}</code>,
          <code className="px-1.5 py-0.5 bg-gray-100 rounded text-green-600 ml-1">{'{customer_name}'}</code>,
          <code className="px-1.5 py-0.5 bg-gray-100 rounded text-green-600 ml-1">{'{order_number}'}</code>
        </p>
      </div>

      {/* Conditions (Advanced) */}
      <div className="mt-4">
        <button
          onClick={() => setShowConditions(!showConditions)}
          className="flex items-center gap-2 text-sm font-semibold text-gray-700 hover:text-gray-900"
        >
          {showConditions ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
          Bedingungen (Optional)
        </button>
        
        {showConditions && (
          <div className="mt-3 space-y-3 pl-4 border-l-2 border-gray-200">
            <div>
              <Label className="text-xs font-medium text-gray-600 mb-1.5 block">
                Nur für Produkte unter
              </Label>
              <div className="flex items-center gap-2">
                <Input
                  type="number"
                  placeholder="z.B. 50"
                  className="w-32"
                  value={tier.maxProductPrice || ''}
                  onChange={(e) => onUpdate({ ...tier, maxProductPrice: e.target.value ? Number(e.target.value) : null })}
                />
                <span className="text-sm text-gray-600">€</span>
              </div>
            </div>

            <div>
              <Label className="text-xs font-medium text-gray-600 mb-1.5 block">
                Nur für Retourengründe
              </Label>
              <select 
                className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm"
                value={tier.returnReasons || 'all'}
                onChange={(e) => onUpdate({ ...tier, returnReasons: e.target.value })}
              >
                <option value="all">Alle Gründe</option>
                <option value="size">Passt nicht / Falsche Größe</option>
                <option value="dislike">Gefällt nicht</option>
                <option value="quality">Qualität entspricht nicht</option>
              </select>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

// ============ OFFER TIERS SECTION ============

function OfferTiersSection() {
  const [tiers, setTiers] = useState([
    {
      id: 1,
      name: 'Erstes Angebot',
      percentage: 20,
      message: 'Behalte die Ware und erhalte {percentage}% zurück',
      waitDays: 0,
      active: true,
    },
    {
      id: 2,
      name: 'Zweites Angebot',
      percentage: 30,
      message: 'Wir erhöhen auf {percentage}% Rückerstattung',
      waitDays: 2,
      active: true,
    },
    {
      id: 3,
      name: 'Drittes Angebot',
      percentage: 50,
      message: 'Finales Angebot: {percentage}% Rückerstattung',
      waitDays: 3,
      active: true,
    },
    {
      id: 4,
      name: 'Automatischer Wechsel',
      percentage: 100,
      message: 'Wechsel zum klassischen Retourenprozess',
      waitDays: 5,
      active: true,
    },
  ]);

  const addTier = () => {
    const newTier = {
      id: Date.now(),
      name: `Angebot ${tiers.length}`,
      percentage: 0,
      message: '',
      waitDays: 0,
      active: true,
    };
    // Insert before last item (which is the fallback)
    const newTiers = [...tiers];
    newTiers.splice(tiers.length - 1, 0, newTier);
    setTiers(newTiers);
  };

  const activeTiers = tiers.filter(t => t.active);

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h3 className="text-lg font-bold text-gray-900 mb-1">Angebots-Stufen</h3>
          <p className="text-sm text-gray-500">
            Definiere die Rückerstattungs-Angebote, die automatisch per E-Mail versendet werden
          </p>
        </div>
        <Button onClick={addTier} className="bg-green-600 hover:bg-green-700">
          <Plus className="w-4 h-4 mr-2" />
          Stufe hinzufügen
        </Button>
      </div>

      {/* Info Banner */}
      <div className="mb-6 p-4 bg-blue-50 rounded-lg border border-blue-200">
        <div className="flex items-start gap-3">
          <Info className="w-5 h-5 text-blue-600 flex-shrink-0 mt-0.5" />
          <div className="flex-1">
            <p className="text-sm text-blue-900 font-medium mb-1">So funktioniert's:</p>
            <ul className="text-sm text-blue-800 space-y-1">
              <li>• Kunde meldet Retoure an → Erhält Stufe 1 Angebot sofort</li>
              <li>• Lehnt Kunde ab → Nach X Tagen wird Stufe 2 automatisch gesendet</li>
              <li>• System eskaliert automatisch durch alle Stufen</li>
              <li>• Kunde behält die Ware, keine Rücksendung nötig</li>
            </ul>
          </div>
        </div>
      </div>

      {/* Tiers List */}
      <div className="space-y-4">
        {tiers.map((tier, index) => (
          <OfferTierCard
            key={tier.id}
            tier={tier}
            index={index}
            isLast={index === tiers.length - 1}
            onUpdate={(updated) => {
              const newTiers = [...tiers];
              newTiers[index] = updated;
              setTiers(newTiers);
            }}
            onDelete={() => {
              setTiers(tiers.filter(t => t.id !== tier.id));
            }}
          />
        ))}
      </div>

      {/* Preview Flow */}
      <div className="mt-8 p-6 bg-gray-50 rounded-xl border border-gray-200">
        <h4 className="text-sm font-bold text-gray-900 mb-4">Ablauf-Vorschau:</h4>
        <div className="flex items-center gap-3 overflow-x-auto pb-2">
          {activeTiers.map((tier, idx) => (
            <React.Fragment key={tier.id}>
              <div className="flex-shrink-0">
                <div className="w-32 p-3 bg-white rounded-lg border-2 border-green-500 text-center">
                  <div className="text-xs font-semibold text-gray-600 mb-1">Stufe {idx + 1}</div>
                  <div className="text-lg font-bold text-green-600">{tier.percentage}%</div>
                  <div className="text-xs text-gray-500 mt-1">
                    {tier.waitDays > 0 ? `Nach ${tier.waitDays}d` : 'Sofort'}
                  </div>
                </div>
              </div>
              {idx < activeTiers.length - 1 && (
                <ArrowRight className="w-5 h-5 text-gray-400 flex-shrink-0" />
              )}
            </React.Fragment>
          ))}
        </div>
      </div>
    </div>
  );
}

// ============ EMAIL TEMPLATE CARD ============

function EmailTemplateCard({ template, onUpdate }) {
  const [isExpanded, setIsExpanded] = useState(false);

  return (
    <div className="bg-white rounded-xl border-2 border-gray-200 overflow-hidden">
      {/* Header */}
      <div className="p-5 flex items-center justify-between bg-gray-50 border-b border-gray-200">
        <div className="flex items-center gap-3">
          <Mail className="w-5 h-5 text-gray-600" />
          <div>
            <div className="font-bold text-gray-900">{template.name}</div>
            <div className="text-xs text-gray-500">Stufe {template.tier}</div>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setIsExpanded(!isExpanded)}
          >
            {isExpanded ? 'Schließen' : 'Bearbeiten'}
          </Button>
          <Switch
            checked={template.active}
            onCheckedChange={(checked) => onUpdate({ ...template, active: checked })}
          />
        </div>
      </div>

      {/* Expanded Content */}
      {isExpanded && (
        <div className="p-5 space-y-4">
          {/* Subject */}
          <div>
            <Label className="text-sm font-semibold text-gray-700 mb-2 block">Betreff</Label>
            <Input
              type="text"
              value={template.subject}
              onChange={(e) => onUpdate({ ...template, subject: e.target.value })}
            />
          </div>

          {/* Body */}
          <div>
            <Label className="text-sm font-semibold text-gray-700 mb-2 block">E-Mail-Inhalt</Label>
            <Textarea
              value={template.body}
              onChange={(e) => onUpdate({ ...template, body: e.target.value })}
              rows={12}
              className="font-mono text-sm resize-none"
            />
          </div>

          {/* Variables Info */}
          <div className="p-3 bg-blue-50 rounded-lg">
            <p className="text-xs font-semibold text-blue-900 mb-2">Verfügbare Variablen:</p>
            <div className="flex flex-wrap gap-2 text-xs">
              <code className="px-2 py-1 bg-white rounded text-blue-700">{'{customer_name}'}</code>
              <code className="px-2 py-1 bg-white rounded text-blue-700">{'{order_number}'}</code>
              <code className="px-2 py-1 bg-white rounded text-blue-700">{'{percentage}'}</code>
              <code className="px-2 py-1 bg-white rounded text-blue-700">{'{shop_name}'}</code>
              <code className="px-2 py-1 bg-white rounded text-blue-700">{'{accept_button}'}</code>
              <code className="px-2 py-1 bg-white rounded text-blue-700">{'{decline_button}'}</code>
            </div>
          </div>

          {/* Preview Button */}
          <Button variant="outline" className="gap-2">
            <Eye className="w-4 h-4" />
            Vorschau anzeigen
          </Button>
        </div>
      )}
    </div>
  );
}

// ============ EMAIL TEMPLATES SECTION ============

function EmailTemplatesSection() {
  const [templates, setTemplates] = useState([
    {
      id: 1,
      name: 'Erstes Angebot',
      subject: 'Alternative zur Rücksendung: {percentage}% Rückerstattung',
      body: `Hallo {customer_name},

vielen Dank für deine Retouren-Anfrage zu Bestellung #{order_number}.

Wir möchten dir ein besonderes Angebot machen: Behalte den Artikel und erhalte {percentage}% des Kaufpreises zurück. So sparst du dir die Rücksendung und wir können dir schneller helfen.

{accept_button}

Wenn du lieber den normalen Retourenprozess möchtest, klicke hier:
{decline_button}

Beste Grüße
Dein {shop_name} Team`,
      tier: 1,
      active: true,
    },
    {
      id: 2,
      name: 'Zweites Angebot (Erhöht)',
      subject: 'Verbessertes Angebot: {percentage}% Rückerstattung',
      body: `Hallo {customer_name},

wir möchten dir ein verbessertes Angebot machen: {percentage}% Rückerstattung bei Behalten der Ware.

{accept_button}

Alternativ kannst du den klassischen Retourenprozess nutzen:
{decline_button}

Beste Grüße
Dein {shop_name} Team`,
      tier: 2,
      active: true,
    },
    {
      id: 3,
      name: 'Finales Angebot',
      subject: 'Letztes Angebot: {percentage}% Rückerstattung',
      body: `Hallo {customer_name},

dies ist unser finales Angebot: {percentage}% Rückerstattung, wenn du den Artikel behältst.

{accept_button}

Nach Ablehnung dieses Angebots wechseln wir zum klassischen Retourenprozess mit Rücksendung.

{decline_button}

Beste Grüße
Dein {shop_name} Team`,
      tier: 3,
      active: true,
    },
  ]);

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h3 className="text-lg font-bold text-gray-900 mb-1">E-Mail-Vorlagen</h3>
          <p className="text-sm text-gray-500">
            Vorlagen für automatische Angebots-E-Mails an Kunden
          </p>
        </div>
      </div>

      {/* Warning Banner */}
      <div className="mb-6 p-4 bg-amber-50 rounded-lg border border-amber-200">
        <div className="flex items-start gap-3">
          <AlertTriangle className="w-5 h-5 text-amber-600 flex-shrink-0 mt-0.5" />
          <div>
            <p className="text-sm font-semibold text-amber-900 mb-1">
              Automatische Synchronisation mit KI-Autopilot
            </p>
            <p className="text-sm text-amber-800">
              Diese Vorlagen werden automatisch in der KI-Autopilot Datenbank unter "Retouren" gespeichert
              und stehen dem AI-Agent zur Verfügung.
            </p>
          </div>
        </div>
      </div>

      {/* Templates List */}
      <div className="space-y-4">
        {templates.map((template) => (
          <EmailTemplateCard
            key={template.id}
            template={template}
            onUpdate={(updated) => {
              setTemplates(templates.map(t => t.id === template.id ? updated : t));
            }}
          />
        ))}
      </div>
    </div>
  );
}

// ============ ESCALATION RULES SECTION ============

function EscalationRulesSection() {
  const [autoEscalation, setAutoEscalation] = useState(true);
  const [fallbackToClassic, setFallbackToClassic] = useState(true);
  const [maxOffers, setMaxOffers] = useState(3);

  return (
    <div className="bg-white rounded-xl border border-gray-200 p-6">
      <h3 className="text-lg font-bold text-gray-900 mb-4">Eskalations-Regeln</h3>

      <div className="space-y-4">
        <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
          <div>
            <div className="font-semibold text-gray-900 mb-1">Automatische Eskalation</div>
            <div className="text-sm text-gray-600">
              System sendet nächstes Angebot automatisch nach Ablehnung
            </div>
          </div>
          <Switch checked={autoEscalation} onCheckedChange={setAutoEscalation} />
        </div>

        <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
          <div>
            <div className="font-semibold text-gray-900 mb-1">Wechsel zu Klassisch</div>
            <div className="text-sm text-gray-600">
              Nach Ablehnung aller Angebote → klassischer Retourenprozess
            </div>
          </div>
          <Switch checked={fallbackToClassic} onCheckedChange={setFallbackToClassic} />
        </div>

        <div>
          <Label className="text-sm font-semibold text-gray-700 mb-2 block">
            Max. Angebote pro Kunde
          </Label>
          <Input
            type="number"
            value={maxOffers}
            onChange={(e) => setMaxOffers(Number(e.target.value))}
            className="w-32"
          />
        </div>
      </div>
    </div>
  );
}

// ============ CUSTOMER INPUT SECTION ============

function CustomerInputSection() {
  const [returnReason, setReturnReason] = useState(true);
  const [itemCondition, setItemCondition] = useState(true);
  const [uploadPhotos, setUploadPhotos] = useState(false);

  return (
    <div className="bg-white rounded-xl border border-gray-200 p-6">
      <h3 className="text-lg font-bold text-gray-900 mb-4">Kundenangaben</h3>
      <p className="text-sm text-gray-600 mb-6">
        Welche Informationen soll der Kunde bei der Retouren-Anmeldung angeben?
      </p>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className={`p-4 rounded-lg border-2 ${returnReason ? 'border-green-500 bg-green-50' : 'border-gray-200 bg-white'}`}>
          <div className="flex items-center justify-between mb-2">
            <span className="font-semibold text-gray-900">Retourengrund</span>
            <Switch checked={returnReason} onCheckedChange={setReturnReason} />
          </div>
          <span className="text-xs text-gray-500">5 Gründe konfiguriert</span>
        </div>

        <div className={`p-4 rounded-lg border-2 ${itemCondition ? 'border-green-500 bg-green-50' : 'border-gray-200 bg-white'}`}>
          <div className="flex items-center justify-between mb-2">
            <span className="font-semibold text-gray-900">Artikelzustand</span>
            <Switch checked={itemCondition} onCheckedChange={setItemCondition} />
          </div>
          <span className="text-xs text-gray-500">3 Optionen</span>
        </div>

        <div className={`p-4 rounded-lg border-2 ${uploadPhotos ? 'border-green-500 bg-green-50' : 'border-gray-200 bg-white'}`}>
          <div className="flex items-center justify-between mb-2">
            <span className="font-semibold text-gray-900">Fotos hochladen</span>
            <Switch checked={uploadPhotos} onCheckedChange={setUploadPhotos} />
          </div>
          <span className="text-xs text-gray-500">Optional</span>
        </div>
      </div>
    </div>
  );
}

// ============ RESTRICTIONS SECTION ============

function RestrictionsSection() {
  const [productBlocklist, setProductBlocklist] = useState('');
  const [customerBlocklist, setCustomerBlocklist] = useState('');

  return (
    <div className="bg-white rounded-xl border border-gray-200 p-6">
      <h3 className="text-lg font-bold text-gray-900 mb-4">Einschränkungen</h3>

      <div className="space-y-4">
        <div>
          <Label className="text-sm font-semibold text-gray-700 mb-2 block">
            Produkt-Blockliste
          </Label>
          <p className="text-xs text-gray-500 mb-2">
            Diese Produkte erhalten KEINE Teilrückerstattungs-Angebote
          </p>
          <Input
            type="text"
            placeholder="SKU oder Produktname eingeben..."
            value={productBlocklist}
            onChange={(e) => setProductBlocklist(e.target.value)}
          />
        </div>

        <div>
          <Label className="text-sm font-semibold text-gray-700 mb-2 block">
            Kunden-Sperrungen
          </Label>
          <p className="text-xs text-gray-500 mb-2">
            Kunden, die keine Angebote erhalten sollen
          </p>
          <Input
            type="text"
            placeholder="E-Mail-Adresse eingeben..."
            value={customerBlocklist}
            onChange={(e) => setCustomerBlocklist(e.target.value)}
          />
        </div>
      </div>
    </div>
  );
}

// ============ STRATEGY BANNER ============

function StrategyBanner({ onSettingsClick }) {
  return (
    <div className="bg-gradient-to-r from-green-600 to-green-500 rounded-2xl p-5 mb-6">
      <div className="flex items-center justify-between">
        {/* Left: Icon + Info */}
        <div className="flex items-center gap-4">
          <div className="relative">
            <div className="w-12 h-12 rounded-xl bg-white/20 backdrop-blur flex items-center justify-center">
              <DollarSign className="w-6 h-6 text-white" />
            </div>
            <span className="absolute -bottom-0.5 -left-0.5 flex h-3 w-3">
              <span className="animate-ping absolute h-full w-full rounded-full bg-green-400 opacity-75"></span>
              <span className="relative rounded-full h-3 w-3 bg-green-500 border-2 border-white"></span>
            </span>
          </div>

          <div>
            <div className="flex items-center gap-2 mb-0.5">
              <h2 className="text-lg font-semibold text-white">Partial Refund</h2>
              <span className="px-2 py-0.5 bg-green-400 text-white rounded text-xs font-medium">
                Aktiv
              </span>
            </div>
            <p className="text-sm text-white/80">
              Angebote per E-Mail. Kunde behält Ware.
            </p>
          </div>
        </div>

        {/* Middle: Stats */}
        <div className="text-right mr-6">
          <p className="text-white/60 text-xs uppercase tracking-wider">EINGESPART DIESEN MONAT</p>
          <p className="text-3xl font-bold text-white">€892</p>
        </div>

        {/* Right: Settings Button */}
        <Button
          onClick={onSettingsClick}
          variant="outline"
          className="bg-white/10 hover:bg-white/20 border-white/30 text-white"
        >
          <Settings className="w-4 h-4 mr-2" />
          Strategie ändern
        </Button>
      </div>
    </div>
  );
}

// ============ MAIN PAGE ============

export default function ReturnsSettingsPartialRefund() {
  const navigate = useNavigate();
  const [isSaving, setIsSaving] = useState(false);
  const [hasChanges, setHasChanges] = useState(true);

  const handleSave = async () => {
    setIsSaving(true);
    try {
      await new Promise((r) => setTimeout(r, 450));
      toast.success('Einstellungen gespeichert');
      setHasChanges(false);
    } catch {
      toast.error('Fehler beim Speichern');
    } finally {
      setIsSaving(false);
    }
  };

  const handleTabChange = (key) => {
    const map = {
      overview: 'Returns',
      sheet: 'ReturnsPortalDashboard',
      analytics: 'ReturnsAnalytics',
      settings: 'ReturnsSettings',
    };
    navigate(createPageUrl(map[key]));
  };

  return (
    <div className="space-y-6 pb-12">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-semibold text-gray-900">Einstellungen</h1>
        <p className="text-sm text-gray-500 mt-1">Konfiguriere dein Retourenportal</p>
      </div>

      {/* Tabs */}
      <ReturnsSubTabs activeKey="settings" onChange={handleTabChange} />

      {/* Strategy Banner */}
      <StrategyBanner onSettingsClick={() => navigate(createPageUrl('ReturnsSettings'))} />

      {/* Main Content */}
      <div className="space-y-8">
        {/* Offer Tiers */}
        <OfferTiersSection />

        {/* Divider */}
        <div className="h-px bg-gradient-to-r from-transparent via-gray-300 to-transparent" />

        {/* Email Templates */}
        <EmailTemplatesSection />

        {/* Divider */}
        <div className="h-px bg-gradient-to-r from-transparent via-gray-300 to-transparent" />

        {/* Escalation Rules */}
        <EscalationRulesSection />

        {/* Customer Input */}
        <CustomerInputSection />

        {/* Restrictions */}
        <RestrictionsSection />
      </div>

      {/* Save Button */}
      <div style={{ position: 'fixed', bottom: 24, right: 24, zIndex: 40 }}>
        <button
          type="button"
          onClick={handleSave}
          disabled={isSaving || !hasChanges}
          style={{
            display: 'inline-flex', alignItems: 'center', gap: 6,
            height: 32, padding: '0 12px',
            fontSize: 12, fontWeight: 500,
            color: (isSaving || !hasChanges) ? '#94A3B8' : '#FFFFFF',
            background: (isSaving || !hasChanges) ? '#F1F5F9' : '#6366F1',
            border: 'none', borderRadius: 6,
            cursor: (isSaving || !hasChanges) ? 'not-allowed' : 'pointer',
            boxShadow: (isSaving || !hasChanges) ? 'none' : '0 4px 14px rgba(99,102,241,0.35)',
            transition: 'background 120ms ease, color 120ms ease',
            flexShrink: 0,
          }}
          onMouseEnter={(e) => { if (!isSaving && hasChanges) e.currentTarget.style.background = '#4F46E5'; }}
          onMouseLeave={(e) => { if (!isSaving && hasChanges) e.currentTarget.style.background = '#6366F1'; }}
        >
          {isSaving ? (
            <><Loader2 size={14} strokeWidth={1.8} className="animate-spin" /> Speichert …</>
          ) : (
            <><Save size={14} strokeWidth={1.8} /> Speichern</>
          )}
        </button>
      </div>
    </div>
  );
}