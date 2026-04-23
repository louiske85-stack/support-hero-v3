import React, { useState, useEffect, useRef } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import api from '@/api/apiClient';
import { useWorkspace } from '@/hooks/useWorkspace';
import { toast } from 'sonner';
import {
  Plus,
  Trash2,
  TrendingDown,
  ChevronDown,
  Filter,
  Check,
  Zap,
  Layers,
  Monitor,
  Smartphone,
  Globe,
  ExternalLink,
} from 'lucide-react';
import SettingsPageShell, {
  SettingsSection,
  SettingsIsland,
  FieldLabel,
  TextInput,
  TextArea,
  T,
} from '@/components/returns-settings/SettingsPageShell';
import {
  FlagLanguageTabs,
  ToggleCheck,
  RulePill,
} from '@/components/returns-settings/shared';
import PortalLivePreview from '@/components/returns-settings/PortalLivePreview';

/* ============================================================
   Storage
   ============================================================ */
const LOCAL_KEY = 'returns_portal_last_chance';
const loadLocal = () => {
  try { const raw = localStorage.getItem(LOCAL_KEY); return raw ? JSON.parse(raw) : null; }
  catch { return null; }
};
const saveLocalObj = (v) => {
  try { localStorage.setItem(LOCAL_KEY, JSON.stringify(v)); return true; }
  catch { return false; }
};

/* ============================================================
   Standard-Levels + Standard-Akzeptanzraten (Mock, realistisch
   abfallend). Dient als Grundlage für die Funnel-Visualisierung.
   ============================================================ */
const DEFAULT_LEVELS = [
  { id: 'l1', prozent: 30, aktiv: true, acceptanceMock: 0.38 },
  { id: 'l2', prozent: 50, aktiv: true, acceptanceMock: 0.28 },
  { id: 'l3', prozent: 70, aktiv: true, acceptanceMock: 0.20 },
  { id: 'l4', prozent: 90, aktiv: false, acceptanceMock: 0.12 },
];

const levelTextDefaults = (prozent) => ({
  titel: `${prozent} % sparen & behalten`,
  untertitel: `Behalte den Artikel — wir erstatten dir ${prozent} % sofort zurück.`,
  annehmen: `${prozent} % annehmen`,
  ablehnen: 'Trotzdem zurücksenden',
  vorteile: 'Kein Rückversand nötig\nSofortige Teilerstattung\nWeniger Aufwand für dich',
});

const buildDefaults = () => ({
  active: true,
  showAsFinalChance: true,
  levels: DEFAULT_LEVELS.map((l) => ({
    ...l,
    texte: { de: levelTextDefaults(l.prozent) },
  })),
});

/* ============================================================
   FunnelPreview — zeigt den Kaskaden-Effekt der Levels mit Mock-
   Raten. Differenzierung gegenüber Resolvia: visuelle Impact-
   Vorschau statt stumpfer Konfig.
   ============================================================ */
function FunnelPreview({ levels }) {
  const activeLevels = levels.filter((l) => l.aktiv);
  let remaining = 100;
  const steps = activeLevels.map((l) => {
    const accepts = Math.round(remaining * l.acceptanceMock);
    const passes = remaining - accepts;
    const step = { level: l, inflow: remaining, accepts, outflow: passes };
    remaining = passes;
    return step;
  });
  const totalReturned = remaining;
  const totalKept = 100 - totalReturned;

  const rowH = 30;
  const gap = 2;
  const allRows = [
    ...steps.map((s, i) => ({
      kind: 'level',
      idx: i,
      label: `${s.level.prozent} % aus`,
      inflow: s.inflow,
      accepts: s.accepts,
      outflow: s.outflow,
      rate: Math.round((s.accepts / Math.max(s.inflow, 1)) * 100),
    })),
    ...(totalReturned > 0 ? [{
      kind: 'returned',
      inflow: totalReturned,
      accepts: 0,
      outflow: totalReturned,
    }] : []),
  ];

  return (
    <SettingsIsland padding={22}>
      {/* Ein einziger, leiser Headline-Satz — keine doppelten Stat-Karten. */}
      <div style={{ marginBottom: 18, maxWidth: 620 }}>
        <div style={{
          color: T.text,
          letterSpacing: '-0.015em',
          lineHeight: 1.3,
          fontVariantNumeric: 'tabular-nums',
          display: 'flex', alignItems: 'baseline', gap: 6, flexWrap: 'wrap',
        }}>
          <span style={{ fontSize: 22, fontWeight: 600 }}>{totalKept}</span>
          <span style={{
            fontSize: 14, fontWeight: 500,
            color: T.textMuted,
            letterSpacing: '-0.005em',
          }}>
            von 100 Kunden behalten den Artikel
          </span>
        </div>
        <div style={{
          display: 'flex', alignItems: 'center', gap: 6,
          fontSize: 12, color: T.textMuted,
          marginTop: 8,
        }}>
          <span style={{
            width: 8, height: 8, borderRadius: '50%',
            background: '#059669',
          }} />
          {totalReturned} schicken trotzdem zurück · Schätzwerte auf Basis typischer Akzeptanzraten
        </div>
      </div>

      {/* Feine Trennlinie — kein dickes Border. */}
      <div style={{
        height: 1, background: T.lineFaint,
        margin: '0 0 18px',
      }} />

      {/* Staircase — Breite jeder Zeile = Kunden-Anzahl, die ins Level eintritt.
          Dadurch entsteht eine visuelle Treppe, die den Kaskaden-Effekt zeigt. */}
      <div style={{
        position: 'relative',
        display: 'flex', flexDirection: 'column', gap,
      }}>
        {/* dezente Raster-Linien bei 25/50/75/100 */}
        <div aria-hidden style={{
          position: 'absolute', inset: 0,
          pointerEvents: 'none',
          backgroundImage: `repeating-linear-gradient(to right,
            transparent 0,
            transparent calc(25% - 1px),
            ${T.lineFaint} calc(25% - 1px),
            ${T.lineFaint} 25%)`,
          marginLeft: 92,
          marginRight: 56,
          opacity: 0.6,
        }} />

        {allRows.map((r, i) => {
          const isReturned = r.kind === 'returned';
          const rowWidth = r.inflow;
          const acceptWithin = isReturned ? 0 : (r.accepts / Math.max(r.inflow, 1)) * 100;
          return (
            <div key={i} style={{
              display: 'grid',
              gridTemplateColumns: '80px 1fr 48px',
              alignItems: 'center',
              gap: 12,
              height: rowH,
              position: 'relative',
            }}>
              {/* Label links */}
              <div style={{
                fontSize: 11.5, fontWeight: 600,
                color: isReturned ? T.textFaint : T.textMuted,
                fontVariantNumeric: 'tabular-nums',
                letterSpacing: '-0.005em',
              }}>
                {isReturned ? 'Retour' : r.label}
              </div>

              {/* Treppen-Segment */}
              <div style={{ position: 'relative', height: rowH - 6 }}>
                <div style={{
                  width: `${rowWidth}%`,
                  height: '100%',
                  display: 'flex',
                  borderRadius: 3,
                  overflow: 'hidden',
                  background: isReturned ? '#CBD5E1' : '#EEF2F7',
                  transition: 'width 220ms ease',
                }}>
                  {!isReturned && r.accepts > 0 && (
                    <div style={{
                      width: `${acceptWithin}%`,
                      height: '100%',
                      background: '#059669',
                      display: 'flex', alignItems: 'center',
                      padding: '0 8px',
                      color: '#FFFFFF',
                      fontSize: 11, fontWeight: 700,
                      fontVariantNumeric: 'tabular-nums',
                      letterSpacing: '-0.005em',
                      whiteSpace: 'nowrap',
                      transition: 'width 220ms ease',
                    }}>
                      {r.accepts >= 4 ? r.accepts : ''}
                    </div>
                  )}
                  <div style={{
                    flex: 1, minWidth: 0,
                    display: 'flex', alignItems: 'center',
                    padding: '0 8px',
                    fontSize: 10.5, fontWeight: 500,
                    color: isReturned ? '#334155' : T.textFaint,
                    fontVariantNumeric: 'tabular-nums',
                    whiteSpace: 'nowrap',
                  }}>
                    {isReturned
                      ? `${r.outflow} schicken zurück`
                      : r.outflow > 0 ? `${r.outflow} weiter` : ''}
                  </div>
                </div>
              </div>

              {/* Rate oder Menge rechts — eine einzige Zahl pro Zeile */}
              <div style={{
                fontSize: 11.5, fontWeight: 700,
                color: isReturned ? T.textFaint : '#047857',
                textAlign: 'right',
                fontVariantNumeric: 'tabular-nums',
                letterSpacing: '-0.005em',
              }}>
                {isReturned ? `−${r.outflow}` : `${r.rate} %`}
              </div>
            </div>
          );
        })}
      </div>

      {/* Achsen-Beschriftung, minimal */}
      <div style={{
        display: 'flex', justifyContent: 'space-between',
        fontSize: 10, color: T.textFaint,
        marginTop: 8,
        paddingLeft: 92, paddingRight: 56,
        fontVariantNumeric: 'tabular-nums',
      }}>
        <span>0</span>
        <span>25</span>
        <span>50</span>
        <span>75</span>
        <span>100</span>
      </div>
    </SettingsIsland>
  );
}

/* ============================================================
   Geld-Formatierung — 29,99 € wie im Rest-Portal.
   ============================================================ */
const fmtMoney = (n) =>
  (Number(n) || 0).toLocaleString('de-DE', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + ' €';

/* ============================================================
   Demo-Artikel für die Live-Vorschau (matcht KundenoptionenPreview)
   ============================================================ */
const DEMO_ARTICLE = {
  brand: 'Dein Shop',
  brandInitial: 'D',
  primaryColor: '#6366F1',
  item: {
    name: 'Basic T-Shirt',
    variant: 'Größe M · Schwarz',
    price: 29.99,
  },
};

/* ============================================================
   LastChanceLevelItem — Accordion-Zeile.
   Kopf: Nummer, Rabatt-%, Titel, Toggle, Expand, Löschen.
   Body (expandiert): Slider, Texte pro Sprache, Regeln-Hinweis.
   Folgt dem Pattern der „Retourengründe"-Liste in Kundenangaben.
   ============================================================ */
function LastChanceLevelItem({
  level, index, totalLevels, expanded, onToggleExpand,
  onUpdate, onDelete,
  activeLang, setActiveLang,
  onFocus,
}) {
  const texte = level.texte?.[activeLang] || {};
  const deTexte = level.texte?.de || {};
  const updateText = (patch) => {
    onUpdate({
      ...level,
      texte: {
        ...(level.texte || {}),
        [activeLang]: { ...(level.texte?.[activeLang] || {}), ...patch },
      },
    });
  };

  const headerTitle = level.texte?.de?.titel || `${level.prozent} % sparen & behalten`;
  const refund = fmtMoney(DEMO_ARTICLE.item.price * (level.prozent / 100));

  return (
    <div
      style={{
        background: '#FFFFFF',
        border: `1px solid ${expanded ? 'rgba(99,102,241,0.35)' : T.line}`,
        borderRadius: 10,
        overflow: 'hidden',
        transition: 'border-color 140ms ease, box-shadow 140ms ease',
        boxShadow: expanded ? '0 0 0 3px rgba(99,102,241,0.08)' : 'none',
      }}
    >
      {/* Header — immer sichtbar */}
      <div
        style={{
          display: 'flex', alignItems: 'center', gap: 12,
          padding: '12px 14px',
          cursor: 'pointer',
          opacity: level.aktiv ? 1 : 0.6,
        }}
        onClick={() => { onToggleExpand(); onFocus?.(); }}
      >
        {/* Index-Nummer */}
        <span
          style={{
            display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
            width: 26, height: 26, borderRadius: 6,
            background: T.soft,
            color: T.textMuted,
            fontSize: 11.5, fontWeight: 700,
            fontVariantNumeric: 'tabular-nums',
            flexShrink: 0,
          }}
        >
          {index + 1}
        </span>

        {/* Rabatt-Chip */}
        <span
          style={{
            display: 'inline-flex', alignItems: 'baseline', gap: 2,
            padding: '3px 8px',
            background: '#EEF2FF',
            border: '1px solid rgba(99,102,241,0.22)',
            borderRadius: 6,
            color: '#4338CA',
            fontSize: 12, fontWeight: 700,
            fontVariantNumeric: 'tabular-nums',
            letterSpacing: '-0.005em',
            flexShrink: 0,
          }}
        >
          {level.prozent}
          <span style={{ fontSize: 10, fontWeight: 600 }}>%</span>
        </span>

        {/* Titel */}
        <div style={{ flex: 1, minWidth: 0 }}>
          <div
            style={{
              fontSize: 13, fontWeight: 600, color: T.text,
              letterSpacing: '-0.005em',
              overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap',
            }}
          >
            {headerTitle}
          </div>
          <div
            style={{
              fontSize: 11, color: T.textMuted, marginTop: 2,
              fontVariantNumeric: 'tabular-nums',
            }}
          >
            Kunde erhält {refund} zurück · Artikel behält er
          </div>
        </div>

        {/* Aktiv-Toggle */}
        <div onClick={(e) => e.stopPropagation()}>
          <ToggleCheck
            checked={!!level.aktiv}
            onChange={(v) => onUpdate({ ...level, aktiv: v })}
          />
        </div>

        {/* Löschen */}
        <button
          type="button"
          onClick={(e) => { e.stopPropagation(); onDelete(); }}
          title="Level entfernen"
          disabled={totalLevels <= 1}
          style={{
            width: 28, height: 28,
            display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
            background: 'transparent', border: 'none', borderRadius: 6,
            color: T.textFaint, cursor: totalLevels <= 1 ? 'not-allowed' : 'pointer',
            opacity: totalLevels <= 1 ? 0.35 : 1,
          }}
          onMouseEnter={(e) => { if (totalLevels > 1) e.currentTarget.style.color = '#DC2626'; }}
          onMouseLeave={(e) => { e.currentTarget.style.color = T.textFaint; }}
        >
          <Trash2 size={13} strokeWidth={2} />
        </button>

        {/* Chevron */}
        <ChevronDown
          size={14} strokeWidth={2}
          color={T.textMuted}
          style={{
            transform: expanded ? 'rotate(180deg)' : 'none',
            transition: 'transform 150ms ease',
            flexShrink: 0,
          }}
        />
      </div>

      {/* Body — Editor */}
      {expanded && (
        <div
          style={{
            borderTop: `1px solid ${T.lineFaint}`,
            padding: '16px 14px 18px',
            display: 'flex', flexDirection: 'column', gap: 16,
            background: '#FCFCFD',
          }}
        >
          {/* Rabatt-Slider + Refund-Readout */}
          <div>
            <div
              style={{
                display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                marginBottom: 8,
              }}
            >
              <FieldLabel>Rabatt</FieldLabel>
              <div
                style={{
                  display: 'inline-flex', alignItems: 'baseline', gap: 8,
                  fontVariantNumeric: 'tabular-nums',
                }}
              >
                <span
                  style={{
                    fontSize: 20, fontWeight: 700, color: T.accent,
                    letterSpacing: '-0.015em',
                  }}
                >
                  {level.prozent} %
                </span>
                <span style={{ fontSize: 11.5, color: T.textMuted }}>
                  ≈ {refund} Erstattung bei {fmtMoney(DEMO_ARTICLE.item.price)}
                </span>
              </div>
            </div>
            <input
              type="range"
              min={5} max={95} step={5}
              value={level.prozent}
              onChange={(e) => onUpdate({ ...level, prozent: parseInt(e.target.value, 10) })}
              style={{
                width: '100%',
                accentColor: T.accent,
              }}
            />
          </div>

          {/* Texte */}
          <div>
            <div
              style={{
                display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                marginBottom: 10,
              }}
            >
              <FieldLabel>Texte im Portal</FieldLabel>
              <FlagLanguageTabs
                value={activeLang}
                onChange={setActiveLang}
                translations={level.texte}
                size="sm"
              />
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              <div>
                <FieldLabel hint={activeLang !== 'de' && !texte.titel ? `DE: ${deTexte.titel || ''}` : undefined}>
                  Titel
                </FieldLabel>
                <TextInput
                  value={texte.titel || ''}
                  onChange={(v) => updateText({ titel: v })}
                  placeholder={activeLang === 'de' ? `${level.prozent} % sparen & behalten` : (deTexte.titel || '')}
                />
              </div>
              <div>
                <FieldLabel hint={activeLang !== 'de' && !texte.untertitel ? `DE: ${deTexte.untertitel || ''}` : undefined}>
                  Untertitel
                </FieldLabel>
                <TextInput
                  value={texte.untertitel || ''}
                  onChange={(v) => updateText({ untertitel: v })}
                  placeholder={activeLang === 'de'
                    ? `Behalte den Artikel — wir erstatten dir ${level.prozent} % sofort zurück.`
                    : (deTexte.untertitel || '')}
                />
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
                <div>
                  <FieldLabel hint={activeLang !== 'de' && !texte.annehmen ? `DE: ${deTexte.annehmen || ''}` : undefined}>
                    Annehmen-Button
                  </FieldLabel>
                  <TextInput
                    value={texte.annehmen || ''}
                    onChange={(v) => updateText({ annehmen: v })}
                    placeholder={activeLang === 'de' ? `${level.prozent} % annehmen` : (deTexte.annehmen || '')}
                  />
                </div>
                <div>
                  <FieldLabel hint={activeLang !== 'de' && !texte.ablehnen ? `DE: ${deTexte.ablehnen || ''}` : undefined}>
                    Ablehnen-Button
                  </FieldLabel>
                  <TextInput
                    value={texte.ablehnen || ''}
                    onChange={(v) => updateText({ ablehnen: v })}
                    placeholder={activeLang === 'de' ? 'Trotzdem zurücksenden' : (deTexte.ablehnen || '')}
                  />
                </div>
              </div>
              <div>
                <FieldLabel hint="Ein Vorteil pro Zeile — erscheint als Häkchen-Liste im Portal">
                  Vorteile für den Kunden
                </FieldLabel>
                <TextArea
                  value={texte.vorteile || ''}
                  onChange={(v) => updateText({ vorteile: v })}
                  placeholder={activeLang === 'de'
                    ? 'Kein Rückversand nötig\nSofortige Teilerstattung\nWeniger Aufwand für dich'
                    : (deTexte.vorteile || '')}
                  rows={3}
                />
              </div>
            </div>
          </div>

          {/* Zielgruppen-Hinweis */}
          <div
            style={{
              display: 'flex', alignItems: 'flex-start', gap: 8,
              padding: '10px 12px',
              background: T.soft,
              border: `1px solid ${T.lineFaint}`,
              borderRadius: 7,
            }}
          >
            <Filter size={12} color={T.textMuted} strokeWidth={2} style={{ marginTop: 2, flexShrink: 0 }} />
            <div style={{ fontSize: 11.5, color: T.textMuted, lineHeight: 1.55 }}>
              <span style={{ color: T.textBody, fontWeight: 600 }}>Wer dieses Level sieht</span> —
              steuerst du in den{' '}
              <a href="/ReturnsRules" style={{ color: T.accent, fontWeight: 600, textDecoration: 'none' }}>
                Regeln
              </a>
              {' '}über die Aktion „Last-Chance-Level erzwingen" (z.&nbsp;B. nur VIP-Kunden oder ab Bestellwert&nbsp;X&nbsp;€).
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

/* ============================================================
   LastChanceLivePreview — Portal-Chrome + Offer-Card, matcht
   visuell die Kundenoptionen-Vorschau. Geld-Erstattung prominent.
   ============================================================ */
function LastChanceLivePreview({ level, activeLang, levelIndex, totalLevels, activeCount }) {
  const [device, setDevice] = useState('desktop');
  const isMobile = device === 'mobile';

  if (!level) {
    return (
      <PreviewShell device={device} setDevice={setDevice} isMobile={isMobile}>
        <div style={{
          padding: '60px 24px',
          textAlign: 'center',
          fontSize: 12.5, color: '#94A3B8',
          lineHeight: 1.6,
        }}>
          Wähle oder erstelle ein Level,<br />um die Vorschau zu sehen.
        </div>
      </PreviewShell>
    );
  }

  const t = level.texte?.[activeLang] || level.texte?.de || {};
  const de = level.texte?.de || {};
  const fallback = (k, def) => t[k] || de[k] || def;

  const titel      = fallback('titel',      `${level.prozent} % sparen & behalten`);
  const untertitel = fallback('untertitel', `Behalte den Artikel — wir erstatten dir ${level.prozent} % sofort zurück.`);
  const annehmen   = fallback('annehmen',   `${level.prozent} % annehmen`);
  const ablehnen   = fallback('ablehnen',   'Trotzdem zurücksenden');
  const vorteile   = (fallback('vorteile', 'Kein Rückversand nötig\nSofortige Teilerstattung\nWeniger Aufwand für dich') || '')
    .split('\n').map((x) => x.trim()).filter(Boolean);

  const price = DEMO_ARTICLE.item.price;
  const refundAmount = price * (level.prozent / 100);

  return (
    <PreviewShell device={device} setDevice={setDevice} isMobile={isMobile}>
      {/* Portal-Header */}
      <div style={{
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        padding: isMobile ? '12px 16px' : '14px 22px',
        borderBottom: '1px solid #F1F5F9',
        flexShrink: 0,
      }}>
        <div style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>
          <div style={{
            width: 22, height: 22, borderRadius: 6,
            background: DEMO_ARTICLE.primaryColor,
            display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
            color: '#FFFFFF', fontSize: 11, fontWeight: 700,
          }}>
            {DEMO_ARTICLE.brandInitial}
          </div>
          <span style={{
            fontSize: 13, fontWeight: 600, color: '#0F172A',
            letterSpacing: '-0.005em',
          }}>
            {DEMO_ARTICLE.brand}
          </span>
        </div>
        <div style={{
          display: 'inline-flex', alignItems: 'center', gap: 4,
          fontSize: 11, color: '#94A3B8',
        }}>
          <Globe size={11} strokeWidth={1.8} />
          {String(activeLang || 'de').toUpperCase()}
        </div>
      </div>

      {/* Schritt-Zähler — schlicht, typografisch */}
      <div style={{
        textAlign: 'center',
        padding: isMobile ? '14px 16px 0' : '16px 22px 0',
        fontSize: 11.5,
        color: '#94A3B8',
        fontWeight: 500,
        letterSpacing: '-0.002em',
      }}>
        Schritt 3 von 6
      </div>

      {/* Body — nur die Offer-Card, zentral gesetzt */}
      <div style={{
        padding: isMobile ? '14px 16px 20px' : '16px 22px 22px',
      }}>
        {/* OFFER-Card — Aufbau exakt nach Ref-Screenshot */}
        <div style={{
          background: '#FFFFFF',
          border: '1px solid #E2E8F0',
          borderRadius: 14,
          padding: isMobile ? '22px 18px 20px' : '24px 24px 22px',
          boxShadow: '0 1px 2px rgba(15,23,42,0.04), 0 10px 28px rgba(15,23,42,0.08)',
        }}>
          {/* Eyebrow — kleine grüne Small-Caps */}
          <div style={{
            fontSize: 10.5, fontWeight: 700,
            color: '#059669',
            letterSpacing: '0.09em',
            textTransform: 'uppercase',
            marginBottom: 6,
          }}>
            Exklusives Angebot
          </div>

          {/* Heading — fett, dunkel */}
          <div style={{
            fontSize: isMobile ? 17 : 19, fontWeight: 700,
            color: '#0F172A',
            letterSpacing: '-0.014em',
            lineHeight: 1.22,
            marginBottom: 18,
          }}>
            {titel}
          </div>

          {/* Prozent-Kreis */}
          <div style={{
            display: 'flex', justifyContent: 'center',
            marginBottom: 14,
          }}>
            <div style={{
              width: 108, height: 108,
              borderRadius: '50%',
              background: '#F0FDF4',
              border: '2px solid #10B981',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              color: '#059669',
              fontSize: 28, fontWeight: 700,
              letterSpacing: '-0.025em',
              fontVariantNumeric: 'tabular-nums',
            }}>
              {level.prozent}%
            </div>
          </div>

          {/* Geld-Aussage */}
          <div style={{ textAlign: 'center', marginBottom: 16 }}>
            <div style={{
              fontSize: 12.5, color: '#64748B',
              lineHeight: 1.5,
              marginBottom: 3,
            }}>
              Behalte deinen Artikel und erhalte
            </div>
            <div style={{
              fontSize: isMobile ? 24 : 26, fontWeight: 700,
              color: '#0F172A',
              letterSpacing: '-0.02em',
              lineHeight: 1.1,
              fontVariantNumeric: 'tabular-nums',
            }}>
              {fmtMoney(refundAmount)} zurück
            </div>
          </div>

          {/* Preis-Aufschlüsselung */}
          <div style={{
            padding: '10px 14px',
            border: '1px solid #E2E8F0',
            borderRadius: 10,
            marginBottom: 16,
            display: 'flex', flexDirection: 'column', gap: 6,
          }}>
            <PriceRow label="Artikelpreis" value={fmtMoney(price)} />
            <PriceRow label="Deine Rückerstattung" value={`−${fmtMoney(refundAmount)}`} accent />
            <div style={{ height: 1, background: '#E2E8F0', margin: '2px 0' }} />
            <PriceRow label="Du zahlst effektiv" value={fmtMoney(price - refundAmount)} bold />
          </div>

          {/* Vorteile — flach, nur Checks, keine Hintergrund-Kreise */}
          {vorteile.length > 0 && (
            <ul style={{
              display: 'flex', flexDirection: 'column', gap: 8,
              padding: 0, margin: '0 0 18px 0',
              listStyle: 'none',
            }}>
              {vorteile.slice(0, 4).map((v, i) => (
                <li key={i} style={{
                  display: 'flex', alignItems: 'flex-start', gap: 10,
                  fontSize: 13, color: '#334155', lineHeight: 1.45,
                }}>
                  <Check
                    size={16} color="#10B981" strokeWidth={2.8}
                    style={{ flexShrink: 0, marginTop: 1 }}
                  />
                  <span>{v}</span>
                </li>
              ))}
            </ul>
          )}

          {/* Annehmen — groß, grün, solid */}
          <button
            type="button" disabled
            style={{
              width: '100%',
              height: 48,
              background: '#10B981',
              border: 'none', borderRadius: 10,
              color: '#FFFFFF',
              fontSize: 14, fontWeight: 700,
              fontFamily: 'inherit',
              letterSpacing: '-0.005em',
              cursor: 'default',
              boxShadow: '0 1px 2px rgba(16,185,129,0.2)',
            }}
          >
            {annehmen}
          </button>

          {/* Ablehnen — kleiner, kein Unterstrich, enger */}
          <div style={{
            textAlign: 'center',
            marginTop: 4,
          }}>
            <button
              type="button" disabled
              style={{
                background: 'transparent', border: 'none',
                padding: '6px 10px',
                color: '#94A3B8',
                fontSize: 11.5, fontWeight: 500,
                fontFamily: 'inherit',
                letterSpacing: '-0.003em',
                cursor: 'default',
              }}
            >
              {ablehnen}
            </button>
          </div>
        </div>

        {/* Level-Indikator — klein, zentriert */}
        {totalLevels > 1 && (
          <div style={{
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            gap: 5,
            marginTop: 14,
          }}>
            {Array.from({ length: totalLevels }).map((_, i) => (
              <span key={i} style={{
                width: i === levelIndex ? 16 : 5,
                height: 5, borderRadius: 3,
                background: i === levelIndex ? '#10B981' : '#E2E8F0',
                transition: 'width 160ms ease',
              }} />
            ))}
            <span style={{
              marginLeft: 6, fontSize: 10.5, color: '#94A3B8',
              fontVariantNumeric: 'tabular-nums',
            }}>
              Level {levelIndex + 1} / {totalLevels}
            </span>
          </div>
        )}
      </div>
    </PreviewShell>
  );
}

/* ============================================================
   PriceRow — eine Zeile in der Preis-Aufschlüsselung.
   ============================================================ */
function PriceRow({ label, value, accent, bold }) {
  return (
    <div style={{
      display: 'flex', justifyContent: 'space-between', alignItems: 'baseline',
      fontSize: 12.5,
      color: bold ? '#0F172A' : '#475569',
      fontWeight: bold ? 700 : 500,
      letterSpacing: '-0.003em',
    }}>
      <span>{label}</span>
      <span style={{
        color: accent ? '#059669' : bold ? '#0F172A' : '#0F172A',
        fontWeight: accent || bold ? 700 : 600,
        fontVariantNumeric: 'tabular-nums',
      }}>
        {value}
      </span>
    </div>
  );
}

/* ============================================================
   PreviewShell — gemeinsamer Chrome für die Live-Vorschau.
   (Toolbar mit Live-Dot + Device-Toggle + Open-In-Tab + Frame)
   ============================================================ */
function PreviewShell({ device, setDevice, isMobile, children }) {
  return (
    <div
      style={{
        display: 'flex', flexDirection: 'column',
        minHeight: 640,
        position: 'sticky', top: 16,
      }}
    >
      {/* Toolbar */}
      <div
        style={{
          display: 'flex', alignItems: 'center', justifyContent: 'space-between',
          gap: 10,
          padding: '8px 10px',
          background: '#FFFFFF',
          border: '1px solid rgba(226,232,240,0.8)',
          borderRadius: 10,
          marginBottom: 10,
          flexShrink: 0,
        }}
      >
        <div
          style={{
            display: 'inline-flex', alignItems: 'center', gap: 6,
            fontSize: 11, fontWeight: 500, color: '#64748B',
          }}
        >
          <span style={{
            width: 6, height: 6, borderRadius: '50%',
            background: '#10B981',
          }} />
          Live-Vorschau
          <span style={{ color: '#CBD5E1', marginLeft: 4 }}>· Retouren-Portal</span>
        </div>

        <div style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
          {/* Device toggle */}
          <div
            style={{
              display: 'inline-flex', padding: 2,
              background: '#F1F5F9', borderRadius: 6, gap: 1,
            }}
          >
            <button
              type="button"
              onClick={() => setDevice('desktop')}
              title="Desktop"
              style={{
                width: 24, height: 22, border: 'none', cursor: 'pointer',
                borderRadius: 5,
                display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
                background: device === 'desktop' ? '#FFFFFF' : 'transparent',
                boxShadow: device === 'desktop' ? '0 1px 2px rgba(15,23,42,0.05)' : 'none',
              }}
            >
              <Monitor size={12} color="#475569" strokeWidth={1.8} />
            </button>
            <button
              type="button"
              onClick={() => setDevice('mobile')}
              title="Mobile"
              style={{
                width: 24, height: 22, border: 'none', cursor: 'pointer',
                borderRadius: 5,
                display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
                background: device === 'mobile' ? '#FFFFFF' : 'transparent',
                boxShadow: device === 'mobile' ? '0 1px 2px rgba(15,23,42,0.05)' : 'none',
              }}
            >
              <Smartphone size={12} color="#475569" strokeWidth={1.8} />
            </button>
          </div>

          <button
            type="button" title="Portal in neuem Tab öffnen"
            style={{
              display: 'inline-flex', alignItems: 'center', gap: 4,
              height: 24, padding: '0 8px',
              fontSize: 11, fontWeight: 500, color: '#64748B',
              background: 'transparent',
              border: '1px solid #E2E8F0', borderRadius: 6, cursor: 'pointer',
              fontFamily: 'inherit',
            }}
          >
            <ExternalLink size={11} strokeWidth={1.8} />
            Als Kunde öffnen
          </button>
        </div>
      </div>

      {/* Portal-Frame */}
      <div
        style={{
          flex: 1, minHeight: 0,
          display: 'flex', justifyContent: 'center', alignItems: 'flex-start',
          background: '#F8FAFC',
          border: '1px solid #F1F5F9',
          borderRadius: 12,
          padding: isMobile ? '18px 12px' : '20px',
          overflow: 'hidden',
        }}
      >
        <div style={{
          width: isMobile ? 320 : 480,
          maxWidth: '100%',
          background: '#FFFFFF',
          border: '1px solid rgba(226,232,240,0.8)',
          borderRadius: 14,
          boxShadow: '0 1px 2px rgba(15,23,42,0.04), 0 10px 24px rgba(15,23,42,0.06)',
          display: 'flex', flexDirection: 'column',
          overflow: 'hidden',
        }}>
          {children}
        </div>
      </div>
    </div>
  );
}

/* ============================================================
   MAIN PAGE
   ============================================================ */
export default function ReturnsLastChance() {
  const qc = useQueryClient();
  const ws = useWorkspace();

  const data = useQuery({
    queryKey: ['rps', ws.data?.id],
    enabled: !!ws.data?.id,
    queryFn: async () => (await api.entities.ReturnsPortalSettings.filter({ workspace_id: ws.data.id }))[0],
  });

  const [state, setState] = useState(buildDefaults);
  const [activeLevelId, setActiveLevelId] = useState(state.levels[0]?.id);
  const [activeLang, setActiveLang] = useState('de');

  useEffect(() => {
    const local = loadLocal();
    if (local) {
      setState(local);
      if (local.levels?.[0]) setActiveLevelId(local.levels[0].id);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (data.data?.lastChance) setState((s) => ({ ...s, ...data.data.lastChance }));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [data.data?.id]);

  const updateLevel = (id, next) => {
    setState((s) => ({
      ...s,
      levels: s.levels.map((l) => l.id === id ? next : l),
    }));
  };
  const addLevel = () => {
    const last = state.levels[state.levels.length - 1];
    const nextPct = Math.min((last?.prozent || 20) + 20, 100);
    const id = `l_${Date.now()}`;
    setState((s) => ({
      ...s,
      levels: [...s.levels, {
        id, prozent: nextPct, aktiv: true, acceptanceMock: 0.15,
        texte: { de: levelTextDefaults(nextPct) },
      }],
    }));
    setActiveLevelId(id);
  };
  const removeLevel = (id) => {
    setState((s) => {
      const next = s.levels.filter((l) => l.id !== id);
      return { ...s, levels: next };
    });
    if (activeLevelId === id) {
      const rest = state.levels.filter((l) => l.id !== id);
      setActiveLevelId(rest[0]?.id);
    }
  };

  const save = useMutation({
    mutationFn: async () => {
      saveLocalObj(state);
      try {
        window.dispatchEvent(new CustomEvent('returns-portal:settings-updated', {
          detail: { lastChance: state },
        }));
      } catch {}
      let wid = ws.data?.id;
      if (!wid) return { local: true };
      try {
        const payload = { lastChance: state };
        if (data.data) await api.entities.ReturnsPortalSettings.update(data.data.id, payload);
        else await api.entities.ReturnsPortalSettings.create({ ...payload, workspace_id: wid });
        return { local: true, remote: true };
      } catch {
        return { local: true, remote: false };
      }
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['rps', ws.data?.id] });
      baselineRef.current = JSON.stringify(state);
      toast.success('Einstellungen gespeichert');
    },
    onError: (err) => toast.error(err?.message || 'Speichern fehlgeschlagen'),
  });

  const baselineRef = useRef(null);
  if (baselineRef.current === null) baselineRef.current = JSON.stringify(state);
  const hasChanges = JSON.stringify(state) !== baselineRef.current;

  const activeLevel = state.levels.find((l) => l.id === activeLevelId);
  const activeCount = state.levels.filter((l) => l.aktiv).length;
  // Preview fällt immer auf das erste aktive Level zurück, damit sie nie leer bleibt.
  const previewLevel = activeLevel || state.levels.find((l) => l.aktiv) || state.levels[0];
  const previewIndex = previewLevel
    ? state.levels.findIndex((l) => l.id === previewLevel.id)
    : 0;

  return (
    <SettingsPageShell
      eyebrow="Einstellungen · Automatisierung"
      title="Last-Chance-Angebote"
      description="Biete Kunden einen Rabatt statt einer Rücksendung — in mehreren Stufen, bis eine angenommen wird."
      onSave={() => save.mutate()}
      isSaving={save.isPending}
      hasChanges={hasChanges}
    >
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'minmax(0, 1fr) minmax(0, 640px)',
          gap: 22,
          alignItems: 'flex-start',
        }}
      >
        {/* LEFT — Controls */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 22, minWidth: 0 }}>

          {/* Aktivierung */}
          <SettingsSection
            compact
            icon={Zap}
            title="Wann Kunden das Angebot sehen"
            description="Zwei Momente im Retouren-Flow — beim Anmelden der Retoure und kurz vor dem Label."
          >
            <SettingsIsland padding={18}>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                <RulePill
                  title="Angebot beim Retoure-Antrag"
                  description={`Sobald der Kunde im Portal auf „Zurücksenden" klickt, erscheint der erste Rabatt.`}
                  checked={!!state.active}
                  onChange={(v) => setState({ ...state, active: v })}
                />
                {state.active && (
                  <div
                    style={{
                      marginLeft: 12,
                      paddingLeft: 14,
                      borderLeft: `1px solid ${T.lineFaint}`,
                    }}
                  >
                    <RulePill
                      title="Letzter Versuch vor dem Label"
                      description="Direkt vor der Label-Ausgabe nochmal ein Angebot — fängt unentschlossene Kunden ab."
                      checked={!!state.showAsFinalChance}
                      onChange={(v) => setState({ ...state, showAsFinalChance: v })}
                    />
                  </div>
                )}
              </div>
            </SettingsIsland>
          </SettingsSection>

          {/* Angebots-Levels */}
          <SettingsSection
            compact
            icon={Layers}
            title="Angebots-Levels"
            description={'Rabatt-Stufen — jede Stufe schlägt einen höheren Rabatt vor, wenn die vorige abgelehnt wird.'}
            action={
              <span
                style={{
                  display: 'inline-flex', alignItems: 'center', gap: 5,
                  fontSize: 11, fontWeight: 500, color: T.textMuted,
                }}
              >
                <span style={{
                  width: 5, height: 5, borderRadius: '50%',
                  background: T.accent,
                }} />
                {activeCount} aktiv
              </span>
            }
          >
            <SettingsIsland padding={14}>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                {state.levels.map((l, i) => (
                  <LastChanceLevelItem
                    key={l.id}
                    level={l}
                    index={i}
                    totalLevels={state.levels.length}
                    expanded={l.id === activeLevelId}
                    onToggleExpand={() => setActiveLevelId(l.id === activeLevelId ? null : l.id)}
                    onFocus={() => setActiveLevelId(l.id)}
                    onUpdate={(next) => updateLevel(l.id, next)}
                    onDelete={() => removeLevel(l.id)}
                    activeLang={activeLang}
                    setActiveLang={setActiveLang}
                  />
                ))}

                <button
                  type="button"
                  onClick={addLevel}
                  style={{
                    display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: 6,
                    height: 36,
                    background: '#FFFFFF',
                    border: `1px dashed ${T.line}`,
                    borderRadius: 8,
                    fontSize: 12.5, fontWeight: 500,
                    color: T.textMuted,
                    cursor: 'pointer',
                    fontFamily: 'inherit',
                    transition: 'background 120ms ease, border-color 120ms ease, color 120ms ease',
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.background = T.soft;
                    e.currentTarget.style.borderColor = T.textFaint;
                    e.currentTarget.style.color = T.text;
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.background = '#FFFFFF';
                    e.currentTarget.style.borderColor = T.line;
                    e.currentTarget.style.color = T.textMuted;
                  }}
                >
                  <Plus size={13} strokeWidth={2} />
                  Neues Level hinzufügen
                </button>
              </div>
            </SettingsIsland>
          </SettingsSection>

          {/* Kaskaden-Wirkung */}
          <SettingsSection
            compact
            icon={TrendingDown}
            title="Kaskaden-Wirkung"
            description="Modellrechnung: so wirkt dein Level-System auf 100 Kunden, die retournieren wollen."
          >
            <FunnelPreview levels={state.levels} />
          </SettingsSection>
        </div>

        {/* RIGHT — Live-Vorschau: gleiche Shell wie Kundenangaben/Kundenoptionen.
            Rendert das echte Portal, forciert die „Entscheidung"-Stufe (Step 4)
            und öffnet das Last-Chance-Modal automatisch (previewAutoOffer).
            Die Level-Kaskade ist im PartialRefundOffer-Component verdrahtet:
            „Trotzdem zurücksenden" → nächstes Level. */}
        {/* Wiring:
            • state.active === false → keine Levels ins Portal → Last-Chance komplett deaktiviert
            • state.showAsFinalChance === false → nur das erste aktive Level → einmaliges Angebot,
              keine „Letzter Versuch"-Kaskade vor dem Label. */}
        <PortalLivePreview
          options={{
            partial_refund_enabled: !!state.active,
            partial_refund_percent: state.levels[0]?.prozent || 30,
            lastChance: {
              levels: state.active
                ? (state.showAsFinalChance
                    ? state.levels
                    : state.levels.filter((l) => l.aktiv).slice(0, 1))
                : [],
            },
            previewAutoOffer: !!state.active,
          }}
          creditOptions={{}}
          branding={{
            brandName: 'Dein Shop',
            primaryColor: '#10B981',
            shopDomain: 'dein-shop.de',
            portalPath: 'retourenportal',
          }}
          stepNames={['Login', 'Artikel', 'Grund', 'Angebot', 'Erstattung', 'Fertig']}
          previewStep={4}
          onPreviewStepChange={() => { /* locked auf Step 4, Fokus bleibt auf Offer */ }}
          lastUpdatedAt={Date.now()}
        />
      </div>
    </SettingsPageShell>
  );
}
