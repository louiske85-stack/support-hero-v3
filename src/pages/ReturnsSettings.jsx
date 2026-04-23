import React, { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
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
        icon: Globe,
        title: 'Portal-Texte',
        description: 'Alle Texte, die der Kunde im Portal sieht — UI-Labels, Erklär-Texte und Nächste Schritte, in sechs Sprachen.',
        tags: ['Übersetzungen', 'Anleitungen'],
        status: 'configured',
        statusText: '6 Sprachen',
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
    <section style={{ marginBottom: 28 }}>
      {/* Category Header — links, klein, ruhig */}
      <div style={{ marginBottom: 12, paddingLeft: 2 }}>
        <div
          style={{
            fontSize: 10.5,
            fontWeight: 600,
            color: '#64748B',
            letterSpacing: '0.08em',
            textTransform: 'uppercase',
          }}
        >
          {title}
        </div>
        {description && (
          <div
            style={{
              fontSize: 12.5,
              color: '#94A3B8',
              marginTop: 3,
              lineHeight: 1.5,
            }}
          >
            {description}
          </div>
        )}
      </div>

      {/* Cards Grid */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
          gap: 10,
        }}
      >
        {children}
      </div>
    </section>
  );
}

const STATUS_STYLES = {
  configured: { dot: '#10B981', text: '#047857' },
  partial:    { dot: '#F59E0B', text: '#B45309' },
  empty:      { dot: '#CBD5E1', text: '#94A3B8' },
};

function SettingsCard({
  icon: Icon,
  title,
  description,
  tags,
  status,
  statusText,
  onClick,
}) {
  const statusColor = STATUS_STYLES[status] || STATUS_STYLES.empty;
  return (
    <button
      type="button"
      onClick={onClick}
      style={{
        textAlign: 'left',
        background: '#FFFFFF',
        border: '1px solid rgba(226,232,240,0.8)',
        borderRadius: 10,
        padding: '14px 14px 13px',
        cursor: 'pointer',
        transition: 'background 120ms ease, border-color 120ms ease, box-shadow 120ms ease',
        boxShadow: '0 1px 2px rgba(15,23,42,0.02)',
        display: 'flex',
        flexDirection: 'column',
        gap: 10,
      }}
      onMouseEnter={(e) => {
        e.currentTarget.style.background = '#FAFBFC';
        e.currentTarget.style.borderColor = '#CBD5E1';
        e.currentTarget.style.boxShadow = '0 2px 6px rgba(15,23,42,0.04)';
      }}
      onMouseLeave={(e) => {
        e.currentTarget.style.background = '#FFFFFF';
        e.currentTarget.style.borderColor = 'rgba(226,232,240,0.8)';
        e.currentTarget.style.boxShadow = '0 1px 2px rgba(15,23,42,0.02)';
      }}
    >
      {/* Top row: icon + status */}
      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 10 }}>
        <div
          style={{
            width: 32,
            height: 32,
            borderRadius: 8,
            background: '#F8FAFC',
            border: '1px solid #F1F5F9',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            flexShrink: 0,
          }}
        >
          <Icon size={15} color="#64748B" strokeWidth={1.8} />
        </div>
        {status && (
          <div
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 5,
              fontSize: 11,
              fontWeight: 500,
              color: statusColor.text,
              whiteSpace: 'nowrap',
            }}
          >
            <span
              style={{
                width: 6,
                height: 6,
                borderRadius: '50%',
                background: statusColor.dot,
                flexShrink: 0,
              }}
            />
            {statusText}
          </div>
        )}
      </div>

      {/* Title + description */}
      <div>
        <div
          style={{
            fontSize: 13,
            fontWeight: 600,
            color: '#1E293B',
            letterSpacing: '-0.005em',
            lineHeight: 1.35,
          }}
        >
          {title}
        </div>
        <div
          style={{
            fontSize: 12.5,
            color: '#64748B',
            lineHeight: 1.5,
            marginTop: 3,
            display: '-webkit-box',
            WebkitLineClamp: 2,
            WebkitBoxOrient: 'vertical',
            overflow: 'hidden',
          }}
        >
          {description}
        </div>
      </div>

      {/* Tags + chevron */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 8,
          marginTop: 'auto',
          paddingTop: 4,
        }}
      >
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 4 }}>
          {tags.map((tag) => (
            <span
              key={tag}
              style={{
                fontSize: 10.5,
                fontWeight: 500,
                color: '#64748B',
                background: '#F1F5F9',
                padding: '2px 7px',
                borderRadius: 4,
                lineHeight: 1.5,
              }}
            >
              {tag}
            </span>
          ))}
        </div>
        <ChevronRight
          size={14}
          color="#94A3B8"
          strokeWidth={1.8}
          style={{ flexShrink: 0 }}
        />
      </div>
    </button>
  );
}


// ============ STRATEGY MODAL ============

const STRATEGY_OPTIONS = [
  {
    id: 'klassisch',
    label: 'Klassisch',
    hint: 'Stärkt die Kundenbindung',
    tagline: 'Alles läuft übers Retourenportal',
    intro:
      'Der Kunde meldet die Retoure selbst im Portal an, bekommt ein Label und schickt die Ware zurück. Teilrückerstattung kannst du zusätzlich als Option im Portal anbieten.',
    bullets: [
      'Kunde wickelt alles selbst im Portal ab',
      'Rücksendelabel geht automatisch per E-Mail raus',
      'Teilrückerstattung lässt sich optional dazuschalten',
      'Ein Weg, den Kunden so kennen und mögen',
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
    label: 'E-Mail-Klärung',
    hint: 'Senkt die Retourenkosten',
    tagline: 'Rabatt-Angebot-Verhandlung statt direkter Rücksendung',
    intro:
      'Nach der Anmeldung bekommt der Kunde ein Rabattangebot per E-Mail. Lehnt er ab, kommt das nächste — die echte Rücksendung ist erst der letzte Schritt.',
    bullets: [
      'Kein Label direkt nach der Anmeldung',
      'Angebote steigen Schritt für Schritt (10 % → 30 % → 50 %)',
      'Viele Kunden behalten die Ware einfach',
      'Du sparst Versand- und Lagerkosten',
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

  return createPortal(
    <>
      <div
        onClick={handleBackdropClick}
        style={{
          position: 'fixed',
          inset: 0,
          background: 'rgba(15,23,42,0.35)',
          zIndex: 10000,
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
          width: 'min(740px, 92vw)',
          maxHeight: '90vh',
          background: '#FFFFFF',
          border: '1px solid rgba(226,232,240,0.8)',
          borderRadius: 12,
          boxShadow:
            '0 1px 2px rgba(15,23,42,0.04), 0 12px 32px rgba(15,23,42,0.12)',
          zIndex: 10001,
          overflow: 'hidden',
          display: 'flex',
          flexDirection: 'column',
        }}
      >
        {/* Header */}
        <div
          style={{
            padding: '18px 20px 16px',
            borderBottom: '1px solid #F1F5F9',
            display: 'flex',
            gap: 12,
            alignItems: 'flex-start',
          }}
        >
          <div
            style={{
              width: 32,
              height: 32,
              borderRadius: 8,
              flexShrink: 0,
              background: '#F8FAFC',
              border: '1px solid #F1F5F9',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <ArrowLeftRight size={15} color="#64748B" strokeWidth={1.8} />
          </div>
          <div style={{ flex: 1, minWidth: 0 }}>
            <div
              style={{
                fontSize: 14,
                fontWeight: 600,
                color: '#1E293B',
                letterSpacing: '-0.005em',
              }}
            >
              {isFirstTime ? 'Retouren-Strategie wählen' : 'Retouren-Strategie ändern'}
            </div>
            <div
              style={{
                fontSize: 12.5,
                color: '#64748B',
                lineHeight: 1.55,
                marginTop: 4,
              }}
            >
              Wie sollen Kunden ihre Rücksendung abwickeln — direkt im Portal oder
              erst nach einer Klärung per E-Mail?
            </div>
          </div>
        </div>

        {/* Body */}
        <div
          style={{
            padding: '16px 20px 18px',
            overflowY: 'auto',
            flex: 1,
            background: '#FAFBFC',
          }}
        >
          <div
            style={{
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
                    padding: '14px 14px 14px 14px',
                    background: '#FFFFFF',
                    border: '1px solid',
                    borderColor: isSelected
                      ? 'rgba(148,163,184,0.55)'
                      : 'rgba(226,232,240,0.7)',
                    boxShadow: isSelected
                      ? '0 0 0 1px rgba(148,163,184,0.25), 0 2px 6px rgba(15,23,42,0.04)'
                      : '0 1px 2px rgba(15,23,42,0.02)',
                    borderRadius: 10,
                    cursor: 'pointer',
                    transition:
                      'border-color 150ms ease, box-shadow 150ms ease, background 150ms ease',
                    display: 'flex',
                    flexDirection: 'column',
                  }}
                >
                  {/* Row: radio + title */}
                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'flex-start',
                      gap: 10,
                    }}
                  >
                    <span
                      style={{
                        width: 14,
                        height: 14,
                        borderRadius: '50%',
                        border: `1.5px solid ${
                          isSelected ? '#64748B' : '#CBD5E1'
                        }`,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        flexShrink: 0,
                        marginTop: 3,
                        background: '#FFFFFF',
                        transition: 'border-color 150ms ease',
                      }}
                    >
                      {isSelected && (
                        <span
                          style={{
                            width: 6,
                            height: 6,
                            borderRadius: '50%',
                            background: '#64748B',
                          }}
                        />
                      )}
                    </span>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          gap: 6,
                          flexWrap: 'wrap',
                        }}
                      >
                        <span
                          style={{
                            fontSize: 13,
                            fontWeight: 600,
                            color: '#1E293B',
                            letterSpacing: '-0.005em',
                          }}
                        >
                          {opt.label}
                        </span>
                      </div>
                      <div
                        style={{
                          fontSize: 12,
                          color: '#64748B',
                          marginTop: 2,
                          lineHeight: 1.5,
                          minHeight: 36,
                        }}
                      >
                        {opt.tagline}
                      </div>
                      {opt.hint && (
                        <span
                          style={{
                            display: 'inline-flex',
                            alignItems: 'center',
                            alignSelf: 'flex-start',
                            fontSize: 10,
                            fontWeight: 600,
                            color: '#64748B',
                            background: '#F1F5F9',
                            padding: '2px 7px',
                            borderRadius: 4,
                            letterSpacing: '0.04em',
                            textTransform: 'uppercase',
                            marginTop: 8,
                          }}
                        >
                          {opt.hint}
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Divider */}
                  <div
                    style={{
                      marginTop: 12,
                      height: 1,
                      background: '#F1F5F9',
                    }}
                  />

                  {/* Intro */}
                  <div
                    style={{
                      fontSize: 12.5,
                      color: '#475569',
                      lineHeight: 1.55,
                      marginTop: 12,
                    }}
                  >
                    {opt.intro}
                  </div>

                  {/* Bullets */}
                  <div
                    style={{
                      marginTop: 10,
                      display: 'flex',
                      flexDirection: 'column',
                      gap: 6,
                    }}
                  >
                    {opt.bullets.map((b) => (
                      <div
                        key={b}
                        style={{
                          display: 'flex',
                          alignItems: 'flex-start',
                          gap: 7,
                          fontSize: 12,
                          color: '#475569',
                          lineHeight: 1.5,
                        }}
                      >
                        <Check
                          size={11}
                          color="#CBD5E1"
                          strokeWidth={2.2}
                          style={{ marginTop: 3, flexShrink: 0 }}
                        />
                        <span>{b}</span>
                      </div>
                    ))}
                  </div>
                </button>
              );
            })}
          </div>

          {/* Info line (no callout box — just aligned micro-copy) */}
          <div
            style={{
              marginTop: 14,
              padding: '0 2px',
              fontSize: 11.5,
              color: '#94A3B8',
              lineHeight: 1.55,
              display: 'flex',
              gap: 7,
              alignItems: 'flex-start',
            }}
          >
            <Info
              size={12}
              color="#CBD5E1"
              strokeWidth={1.8}
              style={{ marginTop: 2, flexShrink: 0 }}
            />
            <span>
              Teilrückerstattung funktioniert in beiden Varianten — im klassischen
              Weg als zusätzliche Option im Portal, bei der E-Mail-Klärung als
              Hauptweg.
            </span>
          </div>
        </div>

        {/* Footer */}
        <div
          style={{
            display: 'flex',
            justifyContent: 'flex-end',
            gap: 8,
            padding: '12px 20px',
            borderTop: '1px solid #F1F5F9',
            background: '#FFFFFF',
          }}
        >
          {!isFirstTime && (
            <button
              onClick={onClose}
              style={{
                padding: '7px 14px',
                fontSize: 12.5,
                fontWeight: 500,
                color: '#334155',
                background: '#FFFFFF',
                border: '1px solid #E2E8F0',
                borderRadius: 7,
                cursor: 'pointer',
                transition: 'background 100ms ease',
              }}
              onMouseEnter={(e) => (e.currentTarget.style.background = '#F8FAFC')}
              onMouseLeave={(e) => (e.currentTarget.style.background = '#FFFFFF')}
            >
              Abbrechen
            </button>
          )}
          <button
            onClick={() => onSelect(selected)}
            style={{
              padding: '7px 14px',
              fontSize: 12.5,
              fontWeight: 500,
              color: '#FFFFFF',
              background: '#6366F1',
              border: 'none',
              borderRadius: 7,
              cursor: 'pointer',
              boxShadow: '0 1px 2px rgba(99,102,241,0.2)',
              transition: 'background 100ms ease',
            }}
            onMouseEnter={(e) => (e.currentTarget.style.background = '#4F46E5')}
            onMouseLeave={(e) => (e.currentTarget.style.background = '#6366F1')}
          >
            {isFirstTime ? 'Strategie aktivieren' : 'Strategie übernehmen'}
          </button>
        </div>
      </div>
    </>,
    document.body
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

  const strategyLabel = strategy === 'klassisch' ? 'Klassisch' : 'E-Mail-Klärung';
  const strategyTagline =
    strategy === 'klassisch'
      ? 'Alles läuft übers Retourenportal'
      : 'Rabatt-Angebot-Verhandlung per E-Mail';

  return (
    <div className="pb-12" style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
      {/* Header */}
      <div style={{ minWidth: 0 }}>
        <div
          style={{
            fontSize: 13,
            fontWeight: 500,
            color: '#64748B',
            marginBottom: 4,
            letterSpacing: '-0.005em',
          }}
        >
          Einstellungen
        </div>

        {/* Title row: H1 + pill + switch button (same line) */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 16,
            flexWrap: 'wrap',
          }}
        >
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 10,
              flexWrap: 'wrap',
              minWidth: 0,
            }}
          >
            <h1
              style={{
                fontSize: 24,
                fontWeight: 600,
                color: '#1E293B',
                letterSpacing: '-0.015em',
                lineHeight: 1.15,
                margin: 0,
              }}
            >
              {strategy ? strategyLabel : 'Keine Strategie gewählt'}
            </h1>
            {strategy && (
              <span
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 5,
                  fontSize: 10.5,
                  fontWeight: 600,
                  color: '#047857',
                  background: '#ECFDF5',
                  border: '1px solid #A7F3D0',
                  padding: '3px 8px',
                  borderRadius: 4,
                  letterSpacing: '0.04em',
                  textTransform: 'uppercase',
                }}
              >
                <span
                  style={{
                    width: 5,
                    height: 5,
                    borderRadius: '50%',
                    background: '#10B981',
                    flexShrink: 0,
                  }}
                />
                Aktiv
              </span>
            )}
          </div>

          {strategy && (
            <button
              type="button"
              onClick={() => setShowStrategyModal(true)}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 6,
                height: 32,
                padding: '0 12px',
                fontSize: 12,
                fontWeight: 500,
                color: '#FFFFFF',
                background: '#6366F1',
                border: 'none',
                borderRadius: 6,
                cursor: 'pointer',
                boxShadow: '0 1px 2px rgba(99,102,241,0.25)',
                transition: 'background 120ms ease',
                flexShrink: 0,
              }}
              onMouseEnter={(e) => (e.currentTarget.style.background = '#4F46E5')}
              onMouseLeave={(e) => (e.currentTarget.style.background = '#6366F1')}
            >
              <RefreshCw size={14} color="#FFFFFF" strokeWidth={1.8} />
              Strategie wechseln
            </button>
          )}
        </div>

        <p
          style={{
            fontSize: 13,
            color: '#64748B',
            marginTop: 5,
            lineHeight: 1.5,
          }}
        >
          {strategy
            ? strategyTagline
            : 'Wähle eine Strategie, um die Einstellungen zu konfigurieren.'}
        </p>
      </div>

      {/* Tabs */}
      <ReturnsSubTabs activeKey="settings" onChange={handleTabChange} />

      {/* Content basierend auf Strategie - Partial Refund */}
      {strategy === 'partial' && !selectedFlow && (
        <PartialRefundFlowsOverview onSelectFlow={setSelectedFlow} />
      )}

      {/* Categories - nur wenn Klassisch gewählt */}
      {strategy === 'klassisch' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
          {settingsCategories.map((category) => (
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
        </div>
      )}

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