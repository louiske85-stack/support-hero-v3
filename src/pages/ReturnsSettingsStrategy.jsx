import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import ReturnsSubTabs from '@/components/returns/ReturnsSubTabs';
import { 
  Package, DollarSign, Check, RefreshCw, ArrowLeft,
  Settings, FileText, Ban, Zap, Gift, Mail, 
  BookOpen, Globe, Truck, Sparkles, MessageSquare,
  ChevronRight, AlertTriangle
} from 'lucide-react';
import { Button } from '@/components/ui/button';

// ============ STRATEGY SELECTION ============

function StrategySelection({ selected, onSelect, onSave, onCancel, isChanging }) {
  return (
    <div className="max-w-4xl mx-auto">
      
      {/* Header */}
      <div className="text-center mb-8">
        <h1 className="text-2xl font-bold text-gray-900 mb-2">
          {isChanging ? 'Retouren-Strategie ändern' : 'Wähle deine Retouren-Strategie'}
        </h1>
        <p className="text-gray-500">
          Entscheide, wie Retouren in deinem Shop abgewickelt werden sollen.
        </p>
      </div>
      
      {/* Auswahl Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
        
        {/* KLASSISCH */}
        <div 
          onClick={() => onSelect('klassisch')}
          className={`relative bg-white border-2 rounded-2xl p-6 cursor-pointer transition-all ${
            selected === 'klassisch'
              ? 'border-violet-500 shadow-lg shadow-violet-100'
              : 'border-gray-200 hover:border-gray-300'
          }`}
        >
          {/* Radio Button */}
          <div className="absolute top-4 right-4">
            <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center ${
              selected === 'klassisch'
                ? 'border-violet-500 bg-violet-500'
                : 'border-gray-300'
            }`}>
              {selected === 'klassisch' && (
                <div className="w-2 h-2 rounded-full bg-white" />
              )}
            </div>
          </div>
          
          {/* Icon */}
          <div className="w-14 h-14 rounded-xl bg-blue-500 flex items-center justify-center mb-4">
            <Package className="w-7 h-7 text-white" />
          </div>
          
          {/* Title & Subtitle */}
          <h3 className="text-xl font-bold text-gray-900 mb-1">Klassisch</h3>
          <p className="text-gray-500 mb-4">Label & Rücksendung</p>
          
          {/* Best for Badge */}
          <div className="inline-block px-3 py-1 bg-gray-100 rounded-full text-sm text-gray-600 mb-4">
            Beste für: Starke Marken, Premium-Shops
          </div>
          
          {/* Features */}
          <div className="space-y-2">
            <div className="flex items-center gap-2 text-sm text-gray-600">
              <Check className="w-4 h-4 text-gray-400" />
              <span>Einfach & bewährt</span>
            </div>
            <div className="flex items-center gap-2 text-sm text-gray-600">
              <Check className="w-4 h-4 text-gray-400" />
              <span>Kunden kennen den Ablauf</span>
            </div>
            <div className="flex items-center gap-2 text-sm text-gray-600">
              <Check className="w-4 h-4 text-gray-400" />
              <span>Ware kommt zurück</span>
            </div>
          </div>
        </div>
        
        {/* PARTIAL REFUND */}
        <div 
          onClick={() => onSelect('partial')}
          className={`relative bg-white border-2 rounded-2xl p-6 cursor-pointer transition-all ${
            selected === 'partial'
              ? 'border-violet-500 shadow-lg shadow-violet-100'
              : 'border-gray-200 hover:border-gray-300'
          }`}
        >
          {/* Badge */}
          <div className="absolute -top-3 right-4">
            <span className="px-3 py-1 bg-green-500 text-white text-xs font-medium rounded-full">
              Kosten sparen
            </span>
          </div>
          
          {/* Radio Button */}
          <div className="absolute top-4 right-4 mt-4">
            <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center ${
              selected === 'partial'
                ? 'border-violet-500 bg-violet-500'
                : 'border-gray-300'
            }`}>
              {selected === 'partial' && (
                <div className="w-2 h-2 rounded-full bg-white" />
              )}
            </div>
          </div>
          
          {/* Icon */}
          <div className="w-14 h-14 rounded-xl bg-green-500 flex items-center justify-center mb-4">
            <DollarSign className="w-7 h-7 text-white" />
          </div>
          
          {/* Title & Subtitle */}
          <h3 className="text-xl font-bold text-gray-900 mb-1">Partial Refund</h3>
          <p className="text-gray-500 mb-4">Angebote per E-Mail</p>
          
          {/* Best for Badge */}
          <div className="inline-block px-3 py-1 bg-gray-100 rounded-full text-sm text-gray-600 mb-4">
            Beste für: Dropshipper, Niedrigpreis-Produkte
          </div>
          
          {/* Features */}
          <div className="space-y-2">
            <div className="flex items-center gap-2 text-sm text-gray-600">
              <Check className="w-4 h-4 text-green-500" />
              <span>Spart Rücksendekosten</span>
            </div>
            <div className="flex items-center gap-2 text-sm text-gray-600">
              <Check className="w-4 h-4 text-green-500" />
              <span>Flexible Angebote</span>
            </div>
            <div className="flex items-center gap-2 text-sm text-gray-600">
              <Check className="w-4 h-4 text-green-500" />
              <span>Kunde behält Ware</span>
            </div>
          </div>
        </div>
        
      </div>
      
      {/* Vergleichs-Info */}
      <div className="bg-gray-50 rounded-xl p-6 mb-8">
        <h4 className="font-medium text-gray-900 mb-4">Was ist der Unterschied?</h4>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          <div>
            <p className="text-sm text-gray-600">
              <strong>Klassisch:</strong> Kunde meldet Retoure an → erhält Retourenlabel → 
              sendet Ware zurück → erhält Erstattung nach Wareneingang.
            </p>
          </div>
          <div>
            <p className="text-sm text-gray-600">
              <strong>Partial Refund:</strong> Kunde meldet Retoure an → erhält automatisch 
              Angebot (z.B. 30% Erstattung + Ware behalten) → spart Versandkosten für beide Seiten.
            </p>
          </div>
        </div>
      </div>
      
      {/* Buttons */}
      <div className="flex items-center justify-center gap-4">
        {isChanging && (
          <Button
            onClick={onCancel}
            variant="ghost"
            className="px-6 py-3"
          >
            Abbrechen
          </Button>
        )}
        <Button
          onClick={onSave}
          disabled={!selected}
          className="px-8 py-3 bg-violet-600 hover:bg-violet-700 disabled:bg-gray-300"
        >
          <Check className="w-5 h-5 mr-2" />
          {isChanging ? 'Strategie ändern' : 'Strategie speichern'}
        </Button>
      </div>
      
      {/* Warning wenn ändern */}
      {isChanging && (
        <div className="flex items-center justify-center gap-2 text-sm text-amber-600 mt-4">
          <AlertTriangle className="w-4 h-4" />
          Das Ändern der Strategie kann aktive Retouren-Prozesse beeinflussen.
        </div>
      )}
      
    </div>
  );
}

// ============ COMPACT DISPLAY ============

function CompactStrategyDisplay({ strategy, onChangeClick }) {
  const isKlassisch = strategy === 'klassisch';
  
  return (
    <div className={`rounded-xl p-4 mb-6 flex items-center justify-between ${
      isKlassisch 
        ? 'bg-blue-50 border border-blue-200' 
        : 'bg-green-50 border border-green-200'
    }`}>
      <div className="flex items-center gap-4">
        <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${
          isKlassisch ? 'bg-blue-500' : 'bg-green-500'
        }`}>
          {isKlassisch ? (
            <Package className="w-5 h-5 text-white" />
          ) : (
            <DollarSign className="w-5 h-5 text-white" />
          )}
        </div>
        <div>
          <div className="flex items-center gap-2">
            <span className="font-medium text-gray-900">
              {isKlassisch ? 'Klassisch' : 'Partial Refund'}
            </span>
            <span className={`px-2 py-0.5 rounded text-xs font-medium ${
              isKlassisch 
                ? 'bg-blue-100 text-blue-700' 
                : 'bg-green-100 text-green-700'
            }`}>
              Aktiv
            </span>
          </div>
          <p className="text-sm text-gray-500">
            {isKlassisch 
              ? 'Label & Rücksendung für Premium-Brands' 
              : 'Angebote per E-Mail für Dropshipper'
            }
          </p>
        </div>
      </div>
      
      <Button
        onClick={onChangeClick}
        variant="ghost"
        className="text-gray-600 hover:bg-white"
      >
        <RefreshCw className="w-4 h-4 mr-2" />
        Strategie ändern
      </Button>
    </div>
  );
}

// ============ SETTINGS CARD ============

function SettingsCard({ 
  icon: Icon, 
  title, 
  description, 
  tags, 
  status, 
  statusColor,
  highlighted,
  onClick 
}) {
  return (
    <button
      onClick={onClick}
      className={`bg-white border rounded-xl p-5 cursor-pointer hover:shadow-md transition-all text-left w-full ${
        highlighted 
          ? 'border-violet-300 ring-2 ring-violet-100' 
          : 'border-gray-200 hover:border-gray-300'
      }`}
    >
      <div className="flex items-start justify-between mb-3">
        <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${
          highlighted ? 'bg-violet-100' : 'bg-gray-100'
        }`}>
          <Icon className={`w-5 h-5 ${highlighted ? 'text-violet-600' : 'text-gray-600'}`} />
        </div>
        <span className={`text-xs font-medium flex items-center gap-1 ${
          statusColor === 'green' ? 'text-green-600' : 'text-gray-400'
        }`}>
          {statusColor === 'green' && <span className="w-1.5 h-1.5 rounded-full bg-green-500" />}
          {status}
        </span>
      </div>
      
      <h4 className="font-medium text-gray-900 mb-1">{title}</h4>
      <p className="text-sm text-gray-500 mb-3">{description}</p>
      
      <div className="flex flex-wrap gap-2">
        {tags.map(tag => (
          <span key={tag} className="px-2 py-0.5 bg-gray-100 rounded text-xs text-gray-600">
            {tag}
          </span>
        ))}
      </div>
      
      <div className="flex justify-end mt-3">
        <ChevronRight className="w-4 h-4 text-gray-400" />
      </div>
    </button>
  );
}

// ============ KLASSISCH SETTINGS ============

function KlassischSettings({ navigate }) {
  return (
    <div className="space-y-8">
      
      {/* KUNDENPORTAL */}
      <div>
        <p className="text-xs font-medium text-violet-600 uppercase tracking-wider mb-2">KUNDENPORTAL</p>
        <p className="text-sm text-gray-500 mb-4">Einstellungen für das Kunden-Retourenportal</p>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          <SettingsCard 
            icon={Settings}
            title="Kundenoptionen"
            description="Artikel-Entscheidungen und Erstattungsoptionen für Kunden festlegen."
            tags={['Umtausch', 'Gutschrift', 'Behalten']}
            status="3 aktiv"
            statusColor="green"
            onClick={() => navigate(createPageUrl('ReturnsSettingsOptions'))}
          />
          <SettingsCard 
            icon={FileText}
            title="Kundenangaben"
            description="Retourengründe, Artikelzustand und erforderliche Nachweise konfigurieren."
            tags={['Gründe', 'Zustand', 'Fotos']}
            status="5 Gründe"
            statusColor="green"
            onClick={() => navigate(createPageUrl('ReturnsSettingsCustomerFields'))}
          />
          <SettingsCard 
            icon={Ban}
            title="Einschränkungen"
            description="Gesperrte Artikel, Bestellungen oder Kunden verwalten."
            tags={['Blocklisten', 'Sperrungen']}
            status="Nicht eingerichtet"
            statusColor="gray"
            onClick={() => navigate(createPageUrl('ReturnsSettingsRestrictions'))}
          />
        </div>
      </div>
      
      {/* AUTOMATISIERUNG */}
      <div>
        <p className="text-xs font-medium text-violet-600 uppercase tracking-wider mb-2">AUTOMATISIERUNG</p>
        <p className="text-sm text-gray-500 mb-4">Regeln und intelligente Workflows</p>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          <SettingsCard 
            icon={Zap}
            title="Regeln"
            description="Automatische Wenn-Dann-Regeln für Retourenprozesse definieren."
            tags={['Automatisierung', 'Bedingungen']}
            status="0 Regeln"
            statusColor="gray"
            highlighted
            onClick={() => navigate(createPageUrl('ReturnsRules'))}
          />
          <SettingsCard 
            icon={Gift}
            title="Last-Chance-Angebote"
            description="Angebote für Kunden erstellen, bevor eine Retoure abgeschlossen wird."
            tags={['Rabatte', 'Behalten']}
            status="Aktiv"
            statusColor="green"
            onClick={() => navigate(createPageUrl('ReturnsLastChance'))}
          />
        </div>
      </div>
      
      {/* KOMMUNIKATION */}
      <div>
        <p className="text-xs font-medium text-violet-600 uppercase tracking-wider mb-2">KOMMUNIKATION</p>
        <p className="text-sm text-gray-500 mb-4">E-Mails, Texte und Übersetzungen</p>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          <SettingsCard 
            icon={Mail}
            title="E-Mail-Vorlagen"
            description="E-Mails für Retourenanmeldungen und Statusmeldungen anpassen."
            tags={['Benachrichtigungen']}
            status="3 Vorlagen"
            statusColor="green"
            onClick={() => navigate(createPageUrl('ReturnsEmailTemplates'))}
          />
          <SettingsCard 
            icon={BookOpen}
            title="Anleitungen"
            description="Hinweise und Erklärungen für Kunden während der Retoure definieren."
            tags={['Nächste Schritte', 'Kundeninfo']}
            status="Nicht eingerichtet"
            statusColor="gray"
          />
          <SettingsCard 
            icon={Globe}
            title="Sprache"
            description="Texte und Übersetzungen für das Retourenportal verwalten."
            tags={['Übersetzungen', 'i18n']}
            status="2 Sprachen"
            statusColor="green"
          />
        </div>
      </div>
      
      {/* VERSAND */}
      <div>
        <p className="text-xs font-medium text-violet-600 uppercase tracking-wider mb-2">VERSAND</p>
        <p className="text-sm text-gray-500 mb-4">Rücksendung und Logistik</p>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          <SettingsCard 
            icon={Truck}
            title="Versand"
            description="Versandoptionen, Rücksendeadressen und Retourenlabels festlegen."
            tags={['Versand', 'Labels']}
            status="Eingerichtet"
            statusColor="green"
          />
        </div>
      </div>
      
    </div>
  );
}

// ============ PARTIAL REFUND SETTINGS ============

function PartialRefundSettings({ navigate }) {
  return (
    <div className="space-y-8">
      
      {/* KUNDENPORTAL - Weniger Optionen */}
      <div>
        <p className="text-xs font-medium text-violet-600 uppercase tracking-wider mb-2">KUNDENPORTAL</p>
        <p className="text-sm text-gray-500 mb-4">Einstellungen für das Kunden-Retourenportal</p>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          <SettingsCard 
            icon={FileText}
            title="Kundenangaben"
            description="Retourengründe und Artikelzustand konfigurieren."
            tags={['Gründe', 'Zustand']}
            status="5 Gründe"
            statusColor="green"
            onClick={() => navigate(createPageUrl('ReturnsSettingsCustomerFields'))}
          />
          <SettingsCard 
            icon={Ban}
            title="Einschränkungen"
            description="Gesperrte Artikel, Bestellungen oder Kunden verwalten."
            tags={['Blocklisten']}
            status="Nicht eingerichtet"
            statusColor="gray"
            onClick={() => navigate(createPageUrl('ReturnsSettingsRestrictions'))}
          />
        </div>
      </div>
      
      {/* ANGEBOTE - Neu für Partial Refund */}
      <div>
        <p className="text-xs font-medium text-green-600 uppercase tracking-wider mb-2">ANGEBOTE</p>
        <p className="text-sm text-gray-500 mb-4">Partial Refund Angebote konfigurieren</p>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          <SettingsCard 
            icon={DollarSign}
            title="Erstattungs-Stufen"
            description="Definiere Partial Refund Prozentsätze basierend auf Produktwert und Grund."
            tags={['10%', '20%', '30%', '50%']}
            status="4 Stufen"
            statusColor="green"
            highlighted
          />
          <SettingsCard 
            icon={Sparkles}
            title="Automatische Angebote"
            description="Regeln für automatische Partial Refund Angebote erstellen."
            tags={['Automatisch', 'Regeln']}
            status="2 aktiv"
            statusColor="green"
          />
          <SettingsCard 
            icon={MessageSquare}
            title="Angebots-Texte"
            description="Texte und Formulierungen für Partial Refund Angebote anpassen."
            tags={['E-Mail', 'Portal']}
            status="Eingerichtet"
            statusColor="green"
          />
        </div>
      </div>
      
      {/* KOMMUNIKATION */}
      <div>
        <p className="text-xs font-medium text-violet-600 uppercase tracking-wider mb-2">KOMMUNIKATION</p>
        <p className="text-sm text-gray-500 mb-4">E-Mails und Benachrichtigungen</p>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          <SettingsCard 
            icon={Mail}
            title="E-Mail-Vorlagen"
            description="E-Mails für Angebote und Bestätigungen anpassen."
            tags={['Angebot', 'Bestätigung']}
            status="3 Vorlagen"
            statusColor="green"
            onClick={() => navigate(createPageUrl('ReturnsEmailTemplates'))}
          />
          <SettingsCard 
            icon={Globe}
            title="Sprache"
            description="Texte und Übersetzungen verwalten."
            tags={['Übersetzungen']}
            status="2 Sprachen"
            statusColor="green"
          />
        </div>
      </div>
      
    </div>
  );
}

// ============ MAIN PAGE ============

const STRATEGY_STORAGE_KEY = 'returns_strategy';

export default function ReturnsSettingsStrategy() {
  const navigate = useNavigate();
  const [selectedStrategy, setSelectedStrategy] = useState(null);
  const [savedStrategy, setSavedStrategy] = useState(null);
  const [isChangingStrategy, setIsChangingStrategy] = useState(false);

  // Load saved strategy on mount
  useEffect(() => {
    const saved = localStorage.getItem(STRATEGY_STORAGE_KEY);
    if (saved) {
      setSavedStrategy(saved);
      setSelectedStrategy(saved);
    }
  }, []);

  const handleTabChange = (key) => {
    const map = {
      overview: 'Returns',
      sheet: 'ReturnsPortalDashboard',
      analytics: 'ReturnsAnalytics',
      settings: 'ReturnsSettings',
    };
    navigate(createPageUrl(map[key]));
  };

  const handleSaveStrategy = () => {
    setSavedStrategy(selectedStrategy);
    setIsChangingStrategy(false);
    localStorage.setItem(STRATEGY_STORAGE_KEY, selectedStrategy);
  };

  const showBigSelection = !savedStrategy || isChangingStrategy;

  return (
    <div className="space-y-6 pb-12">
      {/* Header */}
      <div className="flex items-center gap-4">
        <Button
          variant="ghost"
          size="icon"
          onClick={() => navigate(createPageUrl('ReturnsSettings'))}
          className="rounded-lg"
        >
          <ArrowLeft className="w-5 h-5" />
        </Button>
        <div>
          <h1 className="text-2xl font-semibold text-gray-900">Retouren-Strategie</h1>
          <p className="text-sm text-gray-500 mt-1">Wähle und konfiguriere deine Retouren-Strategie</p>
        </div>
      </div>

      {/* Tabs */}
      <ReturnsSubTabs activeKey="settings" onChange={handleTabChange} />

      {showBigSelection ? (
        /* ========== GROSSE AUSWAHL ========== */
        <StrategySelection 
          selected={selectedStrategy}
          onSelect={setSelectedStrategy}
          onSave={handleSaveStrategy}
          onCancel={() => {
            setIsChangingStrategy(false);
            setSelectedStrategy(savedStrategy);
          }}
          isChanging={isChangingStrategy}
        />
      ) : (
        /* ========== KOMPAKTE ANZEIGE + EINSTELLUNGEN ========== */
        <>
          <CompactStrategyDisplay 
            strategy={savedStrategy}
            onChangeClick={() => setIsChangingStrategy(true)}
          />
          
          {savedStrategy === 'klassisch' ? (
            <KlassischSettings navigate={navigate} />
          ) : (
            <PartialRefundSettings navigate={navigate} />
          )}
        </>
      )}
    </div>
  );
}