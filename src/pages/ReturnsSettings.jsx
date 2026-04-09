import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import ReturnsSubTabs from '@/components/returns/ReturnsSubTabs';
import {
  Settings,
  ClipboardList,
  Ban,
  GitBranch,
  Gift,
  Mail,
  BookOpen,
  Globe,
  Truck,
  ChevronRight,
  Package,
  DollarSign,
  Check,
  X,
  ArrowDown,
  RefreshCw,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import PartialRefundFlowsOverview from '@/components/returns/PartialRefundFlowsOverview';
import PartialRefundFlowBuilder from '@/components/returns/PartialRefundFlowBuilder';

// ============ SETTINGS DATA ============
const settingsCategories = [
  {
    id: 'portal',
    title: 'Kundenportal',
    description: 'Einstellungen für das Kunden-Retourenportal',
    items: [
      {
        icon: Settings,
        title: 'Kundenoptionen',
        description: 'Artikel-Entscheidungen und Erstattungsoptionen für Kunden festlegen.',
        tags: ['Umtausch', 'Gutschrift', 'Behalten'],
        status: 'configured',
        statusText: '3 aktiv',
        page: 'ReturnsSettingsOptions',
      },
      {
        icon: ClipboardList,
        title: 'Kundenangaben',
        description: 'Retourengründe, Artikelzustand und erforderliche Nachweise konfigurieren.',
        tags: ['Gründe', 'Zustand', 'Fotos'],
        status: 'partial',
        statusText: '5 Gründe',
        page: 'ReturnsSettingsCustomerFields',
      },
      {
        icon: Ban,
        title: 'Einschränkungen',
        description: 'Gesperrte Artikel, Bestellungen oder Kunden verwalten.',
        tags: ['Blocklisten', 'Sperrungen'],
        status: 'empty',
        statusText: 'Nicht eingerichtet',
        page: 'ReturnsSettingsRestrictions',
      },
    ],
  },
  {
    id: 'automation',
    title: 'Automatisierung',
    description: 'Regeln und intelligente Workflows',
    items: [
      {
        icon: GitBranch,
        title: 'Regeln',
        description: 'Automatische Wenn-Dann-Regeln für Retourenprozesse definieren.',
        tags: ['Automatisierung', 'Bedingungen'],
        status: 'empty',
        statusText: '0 Regeln',
        page: 'ReturnsRules',
      },
      {
        icon: Gift,
        title: 'Last-Chance-Angebote',
        description: 'Angebote für Kunden erstellen, bevor eine Retoure abgeschlossen wird.',
        tags: ['Rabatte', 'Behalten'],
        status: 'configured',
        statusText: 'Aktiv',
        page: 'ReturnsLastChance',
      },
    ],
  },
  {
    id: 'communication',
    title: 'Kommunikation',
    description: 'E-Mails, Texte und Übersetzungen',
    items: [
      {
        icon: Mail,
        title: 'E-Mail-Vorlagen',
        description: 'E-Mails für Retourenanmeldungen und Statusmeldungen anpassen.',
        tags: ['Benachrichtigungen'],
        status: 'partial',
        statusText: '3 Vorlagen',
        page: 'ReturnsEmailTemplates',
      },
      {
        icon: BookOpen,
        title: 'Anleitungen',
        description: 'Hinweise und Erklärungen für Kunden während der Retoure definieren.',
        tags: ['Nächste Schritte', 'Kundeninfo'],
        status: 'empty',
        statusText: 'Nicht eingerichtet',
        page: 'ReturnsSettingsInstructions',
      },
      {
        icon: Globe,
        title: 'Sprache',
        description: 'Texte und Übersetzungen für das Retourenportal verwalten.',
        tags: ['Übersetzungen', 'i18n'],
        status: 'configured',
        statusText: '2 Sprachen',
        page: 'ReturnsSettingsLanguage',
      },
    ],
  },
  {
    id: 'shipping',
    title: 'Versand',
    description: 'Rücksendung und Logistik',
    items: [
      {
        icon: Truck,
        title: 'Versand',
        description: 'Versandoptionen, Rücksendeadressen und Retourenlabels festlegen.',
        tags: ['Versand', 'Labels'],
        status: 'configured',
        statusText: 'Eingerichtet',
        page: 'ReturnsShipping',
      },
    ],
  },
];

const STRATEGY_STORAGE_KEY = 'returns_strategy';

// ============ COMPONENTS ============

function SettingsCategory({ title, description, children }) {
  return (
    <div className="mb-10">
      {/* Category Header */}
      <div className="flex items-center gap-4 mb-4">
        <div className="h-px flex-1 bg-gradient-to-r from-violet-200 to-transparent" />
        <h2 className="text-xs font-semibold text-violet-600 uppercase tracking-wider">
          {title}
        </h2>
        <div className="h-px flex-1 bg-gradient-to-l from-violet-200 to-transparent" />
      </div>
      {description && (
        <p className="text-sm text-gray-500 mb-5 text-center">{description}</p>
      )}
      
      {/* Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {children}
      </div>
    </div>
  );
}

function SettingsCard({ 
  icon: Icon, 
  title, 
  description, 
  tags, 
  status,
  statusText,
  onClick 
}) {
  return (
    <button
      onClick={onClick}
      className="group bg-white rounded-xl border border-gray-200 p-5 text-left transition-all hover:border-violet-300 hover:shadow-md"
    >
      {/* Header */}
      <div className="flex items-start justify-between mb-3">
        <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-violet-100 to-violet-50 flex items-center justify-center">
          <Icon className="w-5 h-5 text-violet-600" />
        </div>
        
        {/* Status Indicator */}
        {status && (
          <div className={`flex items-center gap-1.5 text-xs font-medium ${
            status === 'configured' ? 'text-green-600' :
            status === 'partial' ? 'text-amber-600' :
            'text-gray-400'
          }`}>
            <div className={`w-1.5 h-1.5 rounded-full ${
              status === 'configured' ? 'bg-green-500' :
              status === 'partial' ? 'bg-amber-500' :
              'bg-gray-300'
            }`} />
            {statusText}
          </div>
        )}
      </div>
      
      {/* Title */}
      <h3 className="font-semibold text-gray-900 mb-1 group-hover:text-violet-700 transition-colors">
        {title}
      </h3>
      
      {/* Description */}
      <p className="text-sm text-gray-500 mb-4 line-clamp-2">
        {description}
      </p>
      
      {/* Tags + Arrow */}
      <div className="flex items-center justify-between">
        <div className="flex flex-wrap gap-1.5">
          {tags.map((tag, i) => (
            <span 
              key={i}
              className="px-2 py-0.5 rounded-md bg-gray-100 text-xs text-gray-600"
            >
              {tag}
            </span>
          ))}
        </div>
        <ChevronRight className="w-4 h-4 text-gray-400 group-hover:text-violet-500 group-hover:translate-x-0.5 transition-all" />
      </div>
    </button>
  );
}

// ============ STRATEGY BANNER (wie Lisa) ============

function StrategyBanner({ strategy, onSettingsClick }) {
  const isKlassisch = strategy === 'klassisch';
  
  return (
    <div className={`rounded-2xl p-6 mb-6 ${
      isKlassisch 
        ? 'bg-gradient-to-r from-blue-600 to-blue-500' 
        : 'bg-emerald-500'
    }`}>
      <div className="flex items-center justify-between">
        
        {/* Links: Icon + Info */}
        <div className="flex items-center gap-4">
          {/* Icon mit Status-Dot */}
          <div className="relative">
            <div className="w-12 h-12 rounded-xl bg-white/20 flex items-center justify-center">
              {isKlassisch ? (
                <Package className="w-6 h-6 text-white" />
              ) : (
                <DollarSign className="w-6 h-6 text-white" />
              )}
            </div>
            <span className="absolute -bottom-0.5 -left-0.5 flex h-3 w-3">
              <span className="animate-ping absolute h-full w-full rounded-full bg-green-400 opacity-75"></span>
              <span className="relative rounded-full h-3 w-3 bg-green-500 border-2 border-white"></span>
            </span>
          </div>
          
          {/* Text */}
          <div>
            <div className="flex items-center gap-3 mb-0.5">
              <h2 className="text-xl font-bold text-white">
                {isKlassisch ? 'Klassisch' : 'Partial Refund'}
              </h2>
              <span className="px-2.5 py-1 bg-white/20 rounded-md text-xs font-semibold text-white">
                Aktiv
              </span>
            </div>
            <p className="text-sm text-white/80 mt-0.5">
              {isKlassisch 
                ? 'Label & Rücksendung. Ware kommt zurück.' 
                : 'Angebote per E-Mail. Kunde behält Ware.'
              }
            </p>
          </div>
        </div>
        
        {/* Mitte: Stats */}
        <div className="text-right mr-6">
          <p className="text-white/70 text-xs uppercase tracking-wider font-medium">
            {isKlassisch ? 'RETOUREN DIESEN MONAT' : 'EINGESPART DIESEN MONAT'}
          </p>
          <p className="text-3xl font-bold text-white">
            {isKlassisch ? '47' : '€892'}
          </p>
        </div>
        
        {/* Rechts: Einstellungen Button */}
        <button
          onClick={onSettingsClick}
          className="flex items-center gap-2 px-5 py-2.5 bg-white text-emerald-600 rounded-xl font-medium hover:bg-white/90 transition-colors"
        >
          <RefreshCw className="w-4 h-4" />
          Strategie wechseln
        </button>
        
      </div>
    </div>
  );
}

// ============ STRATEGY MODAL ============

function StrategyModal({ currentStrategy, onSelect, onClose, isFirstTime }) {
  const [selected, setSelected] = useState(currentStrategy || 'klassisch');

  return (
    <div 
      className="fixed inset-0 bg-black/50 flex items-center justify-center p-4"
      style={{ zIndex: 9999, pointerEvents: 'auto' }}
      onClick={(e) => {
        // Close when clicking backdrop (only if not first time)
        if (e.target === e.currentTarget && !isFirstTime) {
          onClose();
        }
      }}
    >
      <div 
        className="bg-white rounded-2xl w-full max-w-4xl max-h-[90vh] overflow-hidden flex flex-col"
        style={{ pointerEvents: 'auto' }}
        onClick={(e) => e.stopPropagation()}
      >
        
        {/* Header */}
        <div className="p-6 border-b border-gray-200 flex-shrink-0">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-2xl font-bold text-gray-900">
                {isFirstTime ? 'Wähle deine Retouren-Strategie' : 'Retouren-Strategie ändern'}
              </h2>
              <p className="text-gray-500 mt-1">
                Entscheide, wie Retouren in deinem Shop abgewickelt werden sollen.
              </p>
            </div>
            {!isFirstTime && (
              <button onClick={onClose} className="p-2 hover:bg-gray-100 rounded-lg">
                <X className="w-5 h-5 text-gray-500" />
              </button>
            )}
          </div>
        </div>
        
        {/* Content */}
        <div className="p-6 overflow-y-auto flex-1" style={{ pointerEvents: 'auto' }}>
          
          {/* Die 2 Optionen nebeneinander */}
          <div className="grid grid-cols-2 gap-6 mb-8 items-start">
            
            {/* ========== KLASSISCH ========== */}
            <button 
              type="button"
              onClick={() => setSelected('klassisch')}
              className={`relative bg-white border-2 rounded-2xl p-6 cursor-pointer transition-all text-left ${
                selected === 'klassisch'
                  ? 'border-blue-500 shadow-lg shadow-blue-100'
                  : 'border-gray-200 hover:border-gray-300'
              }`}
            >
              {/* Radio */}
              <div className="absolute top-4 right-4">
                <div className={`w-6 h-6 rounded-full border-2 flex items-center justify-center ${
                  selected === 'klassisch' ? 'border-blue-500' : 'border-gray-300'
                }`}>
                  {selected === 'klassisch' && (
                    <div className="w-3 h-3 rounded-full bg-blue-500" />
                  )}
                </div>
              </div>
              
              {/* Icon */}
              <div className="w-14 h-14 rounded-xl bg-blue-500 flex items-center justify-center mb-4">
                <Package className="w-7 h-7 text-white" />
              </div>
              
              {/* Title */}
              <h3 className="text-xl font-bold text-gray-900 mb-1">Klassisch</h3>
              <p className="text-gray-500 mb-3">Label & Rücksendung</p>
              
              {/* Best for */}
              <div className="inline-block px-3 py-1.5 bg-blue-50 text-blue-700 rounded-lg text-sm mb-4">
                Ideal für Shops mit Fokus auf Transparenz, Markenvertrauen und langfristige Kundenzufriedenheit
              </div>
              
              {/* Features */}
              <div className="space-y-2 mb-6">
                <div className="flex items-center gap-2 text-sm text-gray-600">
                  <Check className="w-4 h-4 text-blue-500" />
                  <span>Klarer, etablierter Rückgabeprozess</span>
                </div>
                <div className="flex items-center gap-2 text-sm text-gray-600">
                  <Check className="w-4 h-4 text-blue-500" />
                  <span>Kunden erhalten automatisch alle Rücksendeinformationen</span>
                </div>
                <div className="flex items-center gap-2 text-sm text-gray-600">
                  <Check className="w-4 h-4 text-blue-500" />
                  <span>Ware wird physisch zurückgeführt und geprüft</span>
                </div>
                <div className="flex items-center gap-2 text-sm text-gray-600">
                  <Check className="w-4 h-4 text-blue-500" />
                  <span>Stärkt Vertrauen und Wiederkaufsrate</span>
                </div>
              </div>

              {/* Detaillierte Erklärung */}
              <div className="bg-blue-50 rounded-xl p-4">
                <p className="text-xs font-medium text-blue-600 uppercase mb-3">SO FUNKTIONIERT'S:</p>
                <ol className="text-sm text-gray-700 space-y-3">
                  <li className="flex items-start gap-3">
                    <span className="w-6 h-6 rounded-full bg-blue-100 text-blue-600 text-xs font-bold flex items-center justify-center flex-shrink-0">1</span>
                    <span><strong>Kunde meldet Retoure an</strong> – über das Retourenportal in deinem Shop</span>
                  </li>
                  <li className="flex items-start gap-3">
                    <span className="w-6 h-6 rounded-full bg-blue-100 text-blue-600 text-xs font-bold flex items-center justify-center flex-shrink-0">2</span>
                    <span><strong>Retourenlabel wird generiert</strong> – Kunde erhält Label automatisch per E-Mail</span>
                  </li>
                  <li className="flex items-start gap-3">
                    <span className="w-6 h-6 rounded-full bg-blue-100 text-blue-600 text-xs font-bold flex items-center justify-center flex-shrink-0">3</span>
                    <span><strong>Kunde sendet Ware zurück</strong> – mit dem Label zur Rücksendeadresse</span>
                  </li>
                  <li className="flex items-start gap-3">
                    <span className="w-6 h-6 rounded-full bg-blue-100 text-blue-600 text-xs font-bold flex items-center justify-center flex-shrink-0">4</span>
                    <span><strong>Wareneingang & Prüfung</strong> – Ware wird geprüft und Erstattung bearbeitet</span>
                  </li>
                </ol>
              </div>

              </button>
            
            {/* ========== PARTIAL REFUND ========== */}
            <button 
              type="button"
              onClick={() => setSelected('partial')}
              className={`relative bg-white border-2 rounded-2xl p-6 cursor-pointer transition-all text-left ${
                selected === 'partial'
                  ? 'border-green-500 shadow-lg shadow-green-100'
                  : 'border-gray-200 hover:border-gray-300'
              }`}
            >
              {/* Badge */}
              <div className="absolute -top-3 right-4">
                <span className="px-3 py-1 bg-green-500 text-white text-xs font-medium rounded-full shadow">
                  Kosten sparen
                </span>
              </div>
              
              {/* Radio */}
              <div className="absolute top-4 right-4 mt-4">
                <div className={`w-6 h-6 rounded-full border-2 flex items-center justify-center ${
                  selected === 'partial' ? 'border-green-500' : 'border-gray-300'
                }`}>
                  {selected === 'partial' && (
                    <div className="w-3 h-3 rounded-full bg-green-500" />
                  )}
                </div>
              </div>
              
              {/* Icon */}
              <div className="w-14 h-14 rounded-xl bg-green-500 flex items-center justify-center mb-4">
                <DollarSign className="w-7 h-7 text-white" />
              </div>
              
              {/* Title */}
              <h3 className="text-xl font-bold text-gray-900 mb-1">Teilrückerstattung</h3>
              <p className="text-gray-500 mb-3">Angebote & Klärung per E-Mail</p>
              
              {/* Best for */}
              <div className="inline-block px-3 py-1.5 bg-green-50 text-green-700 rounded-lg text-sm mb-4">
                Geeignet für Shops, die Retouren bewusst reduzieren und Kosten sparen möchten
              </div>
              
              {/* Transparenz-Hinweis */}
              <div className="px-3 py-2.5 bg-amber-50 border border-amber-200 rounded-lg text-xs text-amber-800 mb-4">
                <strong>💡 Wichtig:</strong> Kunden erhalten kein sofortiges Rücksende-Label, sondern zuerst Angebote per E-Mail. Das macht Rücksenden aufwändiger – viele akzeptieren deshalb ein Angebot und behalten die Ware.
              </div>
              
              {/* Vorteile für dich */}
              <div className="mb-4">
                <p className="text-xs font-semibold text-green-600 uppercase tracking-wide mb-2">Vorteile für dich</p>
                <div className="space-y-2">
                  <div className="flex items-center gap-2 text-sm text-gray-600">
                    <Check className="w-4 h-4 text-green-500 flex-shrink-0" />
                    <span>Deutlich weniger Rücksendungen</span>
                  </div>
                  <div className="flex items-center gap-2 text-sm text-gray-600">
                    <Check className="w-4 h-4 text-green-500 flex-shrink-0" />
                    <span>Niedrigere Versand- und Bearbeitungskosten</span>
                  </div>
                  <div className="flex items-center gap-2 text-sm text-gray-600">
                    <Check className="w-4 h-4 text-green-500 flex-shrink-0" />
                    <span>Mehrstufige Angebote (z.B. 10% → 30% → 50%)</span>
                  </div>
                  <div className="flex items-center gap-2 text-sm text-gray-600">
                    <Check className="w-4 h-4 text-green-500 flex-shrink-0" />
                    <span>Kein manueller Aufwand nötig</span>
                  </div>
                </div>
              </div>

              {/* Detaillierte Erklärung */}
              <div className="bg-green-50 rounded-xl p-4">
                <p className="text-xs font-medium text-green-600 uppercase mb-3">SO FUNKTIONIERT'S:</p>
                <ol className="text-sm text-gray-700 space-y-3">
                  <li className="flex items-start gap-3">
                    <span className="w-6 h-6 rounded-full bg-green-100 text-green-600 text-xs font-bold flex items-center justify-center flex-shrink-0">1</span>
                    <span><strong>Kunde meldet Retoure an</strong> – über das Retourenportal in deinem Shop</span>
                  </li>
                  <li className="flex items-start gap-3">
                    <span className="w-6 h-6 rounded-full bg-green-100 text-green-600 text-xs font-bold flex items-center justify-center flex-shrink-0">2</span>
                    <span><strong>Angebot per E-Mail</strong> – z.B. "Behalte die Ware, erhalte 20% zurück"</span>
                  </li>
                  <li className="flex items-start gap-3">
                    <span className="w-6 h-6 rounded-full bg-green-100 text-green-600 text-xs font-bold flex items-center justify-center flex-shrink-0">3</span>
                    <span><strong>Ablehnung? Nächstes Angebot</strong> – automatisch höher (30%, 50%...)</span>
                  </li>
                  <li className="flex items-start gap-3">
                    <span className="w-6 h-6 rounded-full bg-green-100 text-green-600 text-xs font-bold flex items-center justify-center flex-shrink-0">4</span>
                    <span><strong>Akzeptiert → Teilerstattung</strong> – Kunde behält Ware, du sparst Versand</span>
                  </li>
                  <li className="flex items-start gap-3">
                    <span className="w-6 h-6 rounded-full bg-gray-200 text-gray-500 text-xs font-bold flex items-center justify-center flex-shrink-0">5</span>
                    <span className="text-gray-500"><strong>Alle Angebote abgelehnt?</strong> → Automatischer Wechsel zum klassischen Retourenprozess</span>
                  </li>
                </ol>
              </div>

              </button>
            
          </div>
          
          {/* Vergleichstabelle */}
          <div className="bg-gray-50 rounded-xl p-6">
            <h4 className="font-semibold text-gray-900 mb-4">Vergleich auf einen Blick</h4>
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-gray-200">
                  <th className="text-left py-2 font-medium text-gray-500"></th>
                  <th className="text-center py-2 font-medium text-blue-600">🔵 Klassisch</th>
                  <th className="text-center py-2 font-medium text-green-600">🟢 Teilrückerstattung</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                <tr>
                  <td className="py-3 text-gray-600">Rücksendekosten</td>
                  <td className="py-3 text-center">Händler oder Kunde</td>
                  <td className="py-3 text-center text-green-600 font-medium">Keine ✓</td>
                </tr>
                <tr>
                  <td className="py-3 text-gray-600">Ware kommt zurück</td>
                  <td className="py-3 text-center text-blue-600 font-medium">Ja ✓</td>
                  <td className="py-3 text-center">Optional (oft nicht)</td>
                </tr>
                <tr>
                  <td className="py-3 text-gray-600">Bearbeitungszeit</td>
                  <td className="py-3 text-center">1–5 Werktage</td>
                  <td className="py-3 text-center">Abhängig vom Kunden</td>
                </tr>
                <tr>
                  <td className="py-3 text-gray-600">Prozess</td>
                  <td className="py-3 text-center">Fester Ablauf mit Lager</td>
                  <td className="py-3 text-center">Mehrstufige E-Mail-Logik</td>
                </tr>
                <tr>
                  <td className="py-3 text-gray-600">Kundenerlebnis</td>
                  <td className="py-3 text-center text-blue-600 font-medium">Einfach & vertraut ✓</td>
                  <td className="py-3 text-center">Aufwendiger</td>
                </tr>
                <tr>
                  <td className="py-3 text-gray-600">Kundenbindung</td>
                  <td className="py-3 text-center text-blue-600 font-medium">Sehr hoch ✓</td>
                  <td className="py-3 text-center">Mittel</td>
                </tr>
                <tr>
                  <td className="py-3 text-gray-600">Kosteneffizienz</td>
                  <td className="py-3 text-center">Gering</td>
                  <td className="py-3 text-center text-green-600 font-medium">Sehr hoch ✓</td>
                </tr>
                <tr>
                  <td className="py-3 text-gray-600">Ideal für</td>
                  <td className="py-3 text-center">Transparenz & Markenvertrauen</td>
                  <td className="py-3 text-center">Kostenkontrolle & Effizienz</td>
                </tr>
              </tbody>
            </table>
            
            {/* Hinweis-Box */}
            <div className="mt-5 p-4 bg-amber-50 border border-amber-200 rounded-lg">
              <p className="text-sm text-amber-800">
                <strong>💡 Hinweis:</strong> Bei der Teilrückerstattung wird der Rückgabeprozess bewusst komplexer gestaltet. 
                Kunden erhalten mehrere Alternativangebote statt einer direkten Retoure. 
                Dadurch brechen viele Rückgaben ab – Versand- und Lagerkosten werden reduziert.
              </p>
            </div>
          </div>
          
        </div>
        
        {/* Footer */}
        <div className="p-6 border-t border-gray-200 bg-gray-50 flex-shrink-0">
          <div className="flex items-center justify-between">
            <p className="text-sm text-gray-500">
              {isFirstTime 
                ? 'Du kannst die Strategie später jederzeit ändern.'
                : '⚠️ Das Ändern kann aktive Retouren-Prozesse beeinflussen.'
              }
            </p>
            <div className="flex items-center gap-3">
              {!isFirstTime && (
                <Button
                  onClick={onClose}
                  variant="ghost"
                  className="px-5 py-2.5"
                >
                  Abbrechen
                </Button>
              )}
              <Button
                onClick={() => onSelect(selected)}
                className={`px-6 py-2.5 text-white flex items-center gap-2 ${
                  selected === 'klassisch'
                    ? 'bg-blue-600 hover:bg-blue-700'
                    : 'bg-green-600 hover:bg-green-700'
                }`}
              >
                <Check className="w-5 h-5" />
                {isFirstTime ? 'Strategie aktivieren' : 'Strategie ändern'}
              </Button>
            </div>
          </div>
        </div>
        
      </div>
    </div>
  );
}

// ============ MAIN PAGE ============

export default function ReturnsSettings() {
  const navigate = useNavigate();
  const [strategy, setStrategy] = useState(null);
  const [showStrategyModal, setShowStrategyModal] = useState(false);
  const [selectedFlow, setSelectedFlow] = useState(null); // For flow editor view

  // Load saved strategy or show modal on first visit
  useEffect(() => {
    const saved = localStorage.getItem(STRATEGY_STORAGE_KEY);
    if (saved) {
      setStrategy(saved);
    } else {
      // First time → show modal
      setShowStrategyModal(true);
    }
  }, []);

  const handleSelectStrategy = (selected) => {
    setStrategy(selected);
    localStorage.setItem(STRATEGY_STORAGE_KEY, selected);
    setShowStrategyModal(false);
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

  const handleCardClick = (page) => {
    navigate(createPageUrl(page));
  };

  // If flow is selected, show builder in full content area (sidebar stays visible)
  if (strategy === 'partial' && selectedFlow) {
    return (
      <div className="h-[calc(100vh-64px)] -m-4 md:-m-8">
        <PartialRefundFlowBuilder 
          flow={selectedFlow} 
          onBack={() => setSelectedFlow(null)} 
        />
      </div>
    );
  }

  return (
    <div className="space-y-6 pb-12">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Einstellungen</h1>
        <p className="text-sm text-slate-500">Konfiguriere dein Retourenportal</p>
      </div>

      {/* Tabs */}
      <ReturnsSubTabs activeKey="settings" onChange={handleTabChange} />

      {/* Strategy Banner - nur wenn Strategie gewählt */}
      {strategy && (
        <StrategyBanner 
          strategy={strategy}
          onSettingsClick={() => setShowStrategyModal(true)}
        />
      )}

      {/* Content basierend auf Strategie - Partial Refund */}
      {strategy === 'partial' && !selectedFlow && (
        <PartialRefundFlowsOverview onSelectFlow={setSelectedFlow} />
      )}

      {/* Categories - nur wenn Klassisch gewählt */}
      {strategy === 'klassisch' && settingsCategories.map((category) => (
        <SettingsCategory
          key={category.id}
          title={category.title}
          description={category.description}
        >
          {category.items.map((item) => (
            <SettingsCard
              key={item.title}
              icon={item.icon}
              title={item.title}
              description={item.description}
              tags={item.tags}
              status={item.status}
              statusText={item.statusText}
              onClick={() => handleCardClick(item.page)}
            />
          ))}
        </SettingsCategory>
      ))}

      {/* Strategy Modal */}
      {showStrategyModal && (
        <StrategyModal 
          currentStrategy={strategy}
          onSelect={handleSelectStrategy}
          onClose={() => strategy && setShowStrategyModal(false)}
          isFirstTime={!strategy}
        />
      )}
    </div>
  );
}