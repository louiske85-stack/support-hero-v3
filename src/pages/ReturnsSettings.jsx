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
  ArrowDown,
  RefreshCw,
  Check,
  ArrowLeftRight,
  Info,
} from 'lucide-react';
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

const STRATEGY_OPTIONS = [
  {
    id: 'klassisch',
    label: 'Klassisch',
    hint: 'Empfohlen für Brands & Retail',
    tagline: 'Selbstbedienung im Retourenportal',
    intro:
      'Kunden wickeln die Retoure eigenständig im Portal ab. Teilrückerstattung lässt sich optional als Alternative aktivieren.',
    bullets: [
      'Direkter Selfservice im Retourenportal',
      'Teilrückerstattung optional als Portal-Option schaltbar',
      'Rücksendelabel automatisch per E-Mail',
      'Transparent, kundenfreundlich, hohe Wiederkaufsrate',
    ],
    steps: [
      ['Retoure wird angemeldet', 'direkt über das Retourenportal'],
      [
        'Kunde wählt Option',
        'Rücksendung — oder optional Teilrückerstattung (falls aktiviert)',
      ],
      ['Rücksendelabel wird erzeugt', 'Kunde erhält es automatisch per E-Mail'],
      ['Wareneingang & Prüfung', 'Retoure wird freigegeben, Erstattung ausgelöst'],
    ],
  },
  {
    id: 'partial',
    label: 'Teilrückerstattung',
    hint: 'Empfohlen für Dropshipping',
    tagline: 'Mehrstufige Verhandlung per E-Mail',
    intro:
      'Nach der Retourenanmeldung startet automatisch eine E-Mail-Verhandlung. Der Kunde erhält schrittweise höhere Rabattangebote — die Rücksendung wird bewusst erschwert.',
    bullets: [
      'Keine sofortige Rücksendeoption im Portal',
      'Mehrstufige Angebote per E-Mail (10 % → 30 % → 50 %)',
      'Kunde wird gezielt von der Rückgabe abgebracht',
      'Deutlich niedrigere Versand- und Lagerkosten',
    ],
    steps: [
      ['Retoure wird angemeldet', 'über das Retourenportal'],
      ['Erstes Angebot per E-Mail', '„Behalte die Ware, erhalte 20 % zurück"'],
      ['Bei Ablehnung', 'nächstes, höheres Angebot (30 %, 50 % …)'],
      ['Akzeptiert', 'Kunde behält die Ware, Teilbetrag wird erstattet'],
      ['Alle Angebote abgelehnt', 'Fallback auf klassische Rücksendung', true],
    ],
  },
];

function StrategyModal({ currentStrategy, onSelect, onClose, isFirstTime }) {
  const [selected, setSelected] = useState(currentStrategy || 'klassisch');

  const handleBackdropClick = () => {
    if (isFirstTime) return;
    onClose();
  };

  return (
    <>
      <div
        onClick={handleBackdropClick}
        style={{
          position: 'fixed',
          inset: 0,
          background: 'rgba(15,23,42,0.35)',
          zIndex: 80,
        }}
      />
      <div
        role="dialog"
        aria-modal="true"
        style={{
          position: 'fixed',
          top: '50%',
          left: '50%',
          transform: 'translate(-50%,-50%)',
          width: 'min(760px, 92vw)',
          maxHeight: '90vh',
          background: '#FFF',
          border: '1px solid #E2E8F0',
          borderRadius: 14,
          boxShadow: '0 20px 40px rgba(15,23,42,0.18)',
          zIndex: 81,
          overflow: 'hidden',
          display: 'flex',
          flexDirection: 'column',
        }}
      >
        {/* Body */}
        <div style={{ padding: 20, overflowY: 'auto', flex: 1 }}>
          {/* Header: icon + title + description */}
          <div style={{ display: 'flex', gap: 14, alignItems: 'flex-start' }}>
            <div
              style={{
                width: 36,
                height: 36,
                borderRadius: 10,
                flexShrink: 0,
                background: '#EEF2FF',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <ArrowLeftRight size={18} color="#6366F1" strokeWidth={2} />
            </div>
            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={{ fontSize: 15, fontWeight: 600, color: '#0F172A' }}>
                {isFirstTime ? 'Retouren-Strategie wählen' : 'Retouren-Strategie ändern'}
              </div>
              <div
                style={{
                  fontSize: 13,
                  color: '#64748B',
                  lineHeight: 1.55,
                  marginTop: 6,
                }}
              >
                Entscheide, wie Kunden ihre Rückgabe abwickeln — per Selfservice im
                Portal oder per geführter E-Mail-Verhandlung.
              </div>
            </div>
          </div>

          {/* Options — nebeneinander */}
          <div
            style={{
              marginTop: 18,
              display: 'grid',
              gridTemplateColumns: '1fr 1fr',
              gap: 10,
            }}
          >
            {STRATEGY_OPTIONS.map((opt) => {
              const isSelected = selected === opt.id;
              return (
                <button
                  type="button"
                  key={opt.id}
                  onClick={() => setSelected(opt.id)}
                  style={{
                    textAlign: 'left',
                    padding: 14,
                    background: '#FFF',
                    border: `1px solid ${isSelected ? '#6366F1' : '#E2E8F0'}`,
                    boxShadow: isSelected ? '0 0 0 1px #6366F1' : 'none',
                    borderRadius: 10,
                    cursor: 'pointer',
                    transition: 'border-color 0.15s ease, box-shadow 0.15s ease',
                    display: 'flex',
                    flexDirection: 'column',
                  }}
                >
                  {/* Header row: radio + label */}
                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'flex-start',
                      gap: 10,
                    }}
                  >
                    <span
                      style={{
                        width: 16,
                        height: 16,
                        borderRadius: '50%',
                        border: `1.5px solid ${isSelected ? '#6366F1' : '#CBD5E1'}`,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        flexShrink: 0,
                        marginTop: 2,
                        background: '#FFF',
                      }}
                    >
                      {isSelected && (
                        <span
                          style={{
                            width: 7,
                            height: 7,
                            borderRadius: '50%',
                            background: '#6366F1',
                          }}
                        />
                      )}
                    </span>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div
                        style={{ fontSize: 13.5, fontWeight: 600, color: '#0F172A' }}
                      >
                        {opt.label}
                      </div>
                      <div
                        style={{
                          fontSize: 12,
                          color: '#64748B',
                          marginTop: 2,
                          lineHeight: 1.5,
                        }}
                      >
                        {opt.tagline}
                      </div>
                      {opt.hint && (
                        <div
                          style={{
                            fontSize: 10,
                            fontWeight: 600,
                            color: '#64748B',
                            marginTop: 6,
                            letterSpacing: '0.06em',
                            textTransform: 'uppercase',
                          }}
                        >
                          {opt.hint}
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Body: intro + bullets (always shown, both columns equal) */}
                  <div
                    style={{
                      marginTop: 12,
                      paddingTop: 12,
                      borderTop: '1px solid #F1F5F9',
                    }}
                  >
                    <div
                      style={{
                        fontSize: 12.5,
                        color: '#475569',
                        lineHeight: 1.55,
                      }}
                    >
                      {opt.intro}
                    </div>
                    <div
                      style={{
                        marginTop: 10,
                        display: 'flex',
                        flexDirection: 'column',
                        gap: 5,
                      }}
                    >
                      {opt.bullets.map((b) => (
                        <div
                          key={b}
                          style={{
                            display: 'flex',
                            alignItems: 'flex-start',
                            gap: 6,
                            fontSize: 12,
                            color: '#475569',
                            lineHeight: 1.5,
                          }}
                        >
                          <Check
                            size={11}
                            color="#94A3B8"
                            strokeWidth={2.5}
                            style={{ marginTop: 3, flexShrink: 0 }}
                          />
                          <span>{b}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Info callout */}
          <div
            style={{
              marginTop: 14,
              padding: '10px 12px',
              background: '#F8FAFC',
              border: '1px solid #E2E8F0',
              borderRadius: 8,
              fontSize: 12,
              color: '#475569',
              lineHeight: 1.5,
              display: 'flex',
              gap: 8,
              alignItems: 'flex-start',
            }}
          >
            <Info
              size={13}
              color="#94A3B8"
              strokeWidth={2}
              style={{ marginTop: 2, flexShrink: 0 }}
            />
            <span>
              Beide Strategien unterstützen Teilrückerstattungen. Klassisch bietet sie
              optional im Portal an — bei der E-Mail-Verhandlung wird sie zum Kernprozess.
            </span>
          </div>
        </div>

        {/* Footer */}
        <div
          style={{
            display: 'flex',
            justifyContent: 'flex-end',
            gap: 8,
            padding: '14px 20px',
            borderTop: '1px solid #F1F5F9',
            background: '#FFF',
          }}
        >
          {!isFirstTime && (
            <button
              onClick={onClose}
              style={{
                padding: '8px 16px',
                fontSize: 13,
                fontWeight: 500,
                color: '#334155',
                background: '#FFF',
                border: '1px solid #E2E8F0',
                borderRadius: 8,
                cursor: 'pointer',
              }}
            >
              Abbrechen
            </button>
          )}
          <button
            onClick={() => onSelect(selected)}
            style={{
              padding: '8px 16px',
              fontSize: 13,
              fontWeight: 500,
              color: '#FFF',
              background: '#6366F1',
              border: 'none',
              borderRadius: 8,
              cursor: 'pointer',
            }}
          >
            {isFirstTime ? 'Strategie aktivieren' : 'Strategie übernehmen'}
          </button>
        </div>
      </div>
    </>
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