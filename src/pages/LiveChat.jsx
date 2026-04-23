import React, { useState, useEffect, useCallback } from 'react';
import {
  Palette, Sparkles, ClipboardList, Eye, Globe, Moon, ToggleLeft, Clock,
  Type, Share2, BookOpen, Package, Link2, BarChart3,
  Layers, MessageSquare, Sun,
} from 'lucide-react';
import WidgetPreview from '../components/live-chat/WidgetPreview';
import AppearanceTab from '../components/live-chat/tabs/AppearanceTab';
import StartersTab from '../components/live-chat/tabs/StartersTab';
import PrechatTab from '../components/live-chat/tabs/PrechatTab';
import VisibilityTab from '../components/live-chat/tabs/VisibilityTab';
import { LanguagesTab, OfflineTab, ModulesTab, HoursTab } from '../components/live-chat/tabs/MiscTabs';
import TypographyTab from '../components/live-chat/tabs/TypographyTab';
import BrandExtrasTab from '../components/live-chat/tabs/BrandExtrasTab';
import KnowledgeBaseTab from '../components/live-chat/tabs/KnowledgeBaseTab';
import OrderTopicsTab from '../components/live-chat/tabs/OrderTopicsTab';
import HelpcenterDomainTab from '../components/live-chat/tabs/HelpcenterDomainTab';
import AnalyticsPlaceholderTab from '../components/live-chat/tabs/AnalyticsPlaceholderTab';
import ConversationTab from '../components/live-chat/tabs/ConversationTab';
import SpacesTab from '../components/live-chat/tabs/SpacesTab';
import {
  loadAppearance, loadStarters, loadPrechat, loadVisibility, loadModules,
  loadConversation, loadSpaces, loadTypography,
} from '../components/live-chat/widgetStore';
// Gleiche Design-Tokens wie in ReturnsSettings, damit Typografie und Farben 1:1 matchen.
import { T } from '../components/returns-settings/SettingsPageShell';

const NAV_ITEMS = [
  { key: 'appearance',   label: 'Erscheinungsbild',        Icon: Palette,        group: 'design'    },
  { key: 'typography',   label: 'Typografie',               Icon: Type,           group: 'design'    },
  { key: 'spaces',       label: 'Spaces',                   Icon: Layers,         group: 'design'    },
  { key: 'conversation', label: 'Conversation',              Icon: MessageSquare,  group: 'design'    },
  { key: 'brandExtras',  label: 'Social & Launcher',        Icon: Share2,         group: 'design'    },
  { key: 'starters',     label: 'Conversation Starter',      Icon: Sparkles,       group: 'design'    },
  { key: 'prechat',      label: 'Pre-Chat-Formular',         Icon: ClipboardList,  group: 'design'    },

  { key: 'visibility',   label: 'Sichtbarkeit & Position',   Icon: Eye,            group: 'rules'     },
  { key: 'languages',    label: 'Sprachen',                   Icon: Globe,          group: 'rules'     },

  { key: 'modules',      label: 'Widget-Module',              Icon: ToggleLeft,     group: 'behaviour' },
  { key: 'hours',        label: 'Geschäftszeiten',            Icon: Clock,          group: 'behaviour' },
  { key: 'offline',      label: 'Offline-Verhalten',          Icon: Moon,           group: 'behaviour' },

  { key: 'kb',           label: 'Artikel',                    Icon: BookOpen,       group: 'knowledge' },
  { key: 'orderTopics',  label: 'Bestell-Topics',             Icon: Package,        group: 'knowledge' },
  { key: 'domain',       label: 'Domain & Sync',              Icon: Link2,          group: 'knowledge' },

  { key: 'analytics',    label: 'Analytics',                   Icon: BarChart3,      group: 'analytics', soon: true },
];

const GROUP_LABELS = {
  design:     'Widget-Design',
  rules:      'Anzeige-Regeln',
  behaviour:  'Verhalten',
  knowledge:  'Wissensdatenbank',
  analytics:  'Analytics',
};

const PREVIEW_MODES = [
  { key: 'home',        label: 'Home' },
  { key: 'chat',        label: 'Chat' },
  { key: 'prechat',     label: 'Pre-chat' },
  { key: 'minimalized', label: 'Launcher' },
];

const PAGE_META = {
  appearance:   { title: 'Erscheinungsbild',        hint: 'Theme, Farben, Logo, Texte — wie das Widget für Besucher aussieht.' },
  typography:   { title: 'Typografie',               hint: 'Schriftarten, Größen, Zeilenhöhe — gültig im gesamten Widget.' },
  spaces:       { title: 'Spaces',                   hint: 'Welche Haupt-Tabs im Widget sichtbar sind: Messages, Home, Help Center.' },
  conversation: { title: 'Conversation',              hint: 'Button-Text, Antwort-Erwartungen, Team-Intro, Hinweis-Banner, Assistent.' },
  brandExtras:  { title: 'Social & Custom Launcher', hint: 'Social-Media-Links im Footer + Widget per CSS-Selector öffnen.' },
  starters:     { title: 'Conversation Starter',      hint: 'Vorgefertigte Fragen-Chips, damit Besucher sofort einsteigen.' },
  prechat:      { title: 'Pre-Chat-Formular',         hint: 'Welche Daten ihr vor dem Chat sammelt — online + offline getrennt.' },
  visibility:   { title: 'Sichtbarkeit & Position',   hint: 'Wo, wann und für wen das Widget sichtbar ist.' },
  languages:    { title: 'Sprachen',                  hint: 'Multi-Language mit Browser-Auto-Detect.' },
  modules:      { title: 'Widget-Module',              hint: 'Einzelne Features ein- und ausschalten.' },
  hours:        { title: 'Geschäftszeiten',            hint: 'Schedule für Online/Offline-Switch.' },
  offline:      { title: 'Offline-Verhalten',          hint: 'Was passiert wenn niemand online ist.' },
  kb:           { title: 'Artikel',                    hint: 'Knowledge-Base-Artikel für Widget und öffentliches Help-Center.' },
  orderTopics:  { title: 'Bestell-Topics',             hint: 'Kontextuelle Artikel pro Bestellstatus.' },
  domain:       { title: 'Domain & Topic-Sync',         hint: 'Custom Domain und externer Sync aus Notion, GitBook & Co.' },
  analytics:    { title: 'Analytics',                   hint: 'Live-Chat-Metriken auf einen Blick — kommt bald.' },
};

const TABS_WITHOUT_PREVIEW = new Set(['kb', 'orderTopics', 'domain', 'analytics']);

export default function LiveChat() {
  const [active, setActive] = useState('appearance');
  const [previewMode, setPreviewMode] = useState('home');
  const [previewOffline, setPreviewOffline] = useState(false);
  const [previewTheme, setPreviewTheme] = useState('light');    // 'light' | 'dark'
  const [previewAudience, setPreviewAudience] = useState('visitors'); // 'visitors' | 'users'
  const [previewDevice, setPreviewDevice] = useState('desktop');      // 'desktop' | 'mobile'

  const [cfgTick, setCfgTick] = useState(0);
  const bumpCfg = useCallback(() => setCfgTick(t => t + 1), []);
  const appearance = loadAppearance();
  const starters = loadStarters();
  const prechat = loadPrechat();
  const visibility = loadVisibility();
  const modules = loadModules();
  const conversation = loadConversation();
  const spaces = loadSpaces();
  const typography = loadTypography();

  useEffect(() => {
    // Preview-Mode je nach Tab-Kontext wählen, damit die Vorschau die relevante Oberfläche zeigt.
    const modeMap = {
      appearance:   'home',
      typography:   'home',
      spaces:       'home',
      conversation: 'chat',       // Tab „Conversation" → Chat-Ansicht
      brandExtras:  'minimalized', // Launcher-Änderungen sichtbar
      starters:     'home',
      prechat:      'prechat',
      visibility:   'minimalized',
      languages:    'home',
      modules:      'home',
      hours:        'home',
      offline:      'home',
    };
    const next = modeMap[active];
    if (next) setPreviewMode(next);
    // Offline-Tab zusätzlich Offline-State aktivieren
    if (active === 'offline') setPreviewOffline(true);
  }, [active]);

  // Theme bei appearance-tab respektieren
  useEffect(() => {
    if (appearance?.theme === 'dark') setPreviewTheme('dark');
    if (appearance?.theme === 'light') setPreviewTheme('light');
  }, [cfgTick, appearance?.theme]);

  const pageMeta = PAGE_META[active] || PAGE_META.appearance;
  const showPreview = !TABS_WITHOUT_PREVIEW.has(active);

  const groups = ['design', 'rules', 'behaviour', 'knowledge', 'live', 'analytics'];

  return (
    <div style={{
      display: 'flex', height: '100vh', maxHeight: '100vh',
      background: '#FFFFFF', fontFamily: 'inherit',
      overflow: 'hidden',
    }}>
      {/* ─── Sidebar (Farben + Typo 1:1 ReturnsHubSidebar) ───────── */}
      <aside style={{
        width: 240, flexShrink: 0, background: T.surface,
        borderRight: `1px solid ${T.lineStrong}`,
        display: 'flex', flexDirection: 'column',
        height: '100%',
      }}>
        <div style={{
          display: 'flex', alignItems: 'center', justifyContent: 'space-between',
          padding: '18px 18px 14px',
          borderBottom: `1px solid ${T.lineFaint}`,
          flexShrink: 0,
        }}>
          <span style={{ fontSize: 15, fontWeight: 600, color: T.text, letterSpacing: '-0.01em' }}>
            Live-Chat
          </span>
        </div>

        <div style={{ flex: 1, minHeight: 0, overflowY: 'auto', padding: '12px 10px' }}>
          {groups.map((gk, gIdx) => {
            const items = NAV_ITEMS.filter(n => n.group === gk);
            if (items.length === 0) return null;
            return (
              <div key={gk} style={{ marginTop: gIdx === 0 ? 0 : 14 }}>
                <div style={{
                  fontSize: 10, fontWeight: 600, color: T.textFaint,
                  textTransform: 'uppercase', letterSpacing: '.06em',
                  padding: '4px 12px 8px',
                }}>{GROUP_LABELS[gk]}</div>
                {items.map(item => (
                  <NavItem
                    key={item.key}
                    item={item}
                    active={active === item.key}
                    onClick={() => setActive(item.key)}
                  />
                ))}
              </div>
            );
          })}
        </div>
      </aside>

      {/* ─── Main Content ──────────────────────────────────────────── */}
      <main style={{ flex: 1, display: 'flex', overflow: 'hidden', minWidth: 0, minHeight: 0 }}>
        <>
            {/* Config Area */}
            <div style={{ flex: 1, display: 'flex', flexDirection: 'column', minWidth: 0, minHeight: 0, overflow: 'hidden' }}>
              <div style={{ flex: 1, minHeight: 0, overflowY: 'auto' }}>
                <div style={{ padding: '28px 40px 48px', maxWidth: showPreview ? 720 : 980 }}>
                  {/* Header — 1:1 Tokens aus returns-settings/SettingsPageShell */}
                  <header style={{
                    padding: '4px 0 22px',
                    borderBottom: `1px solid ${T.lineFaint}`,
                    marginBottom: 28,
                  }}>
                    <div style={{
                      display: 'flex', alignItems: 'center', gap: 6,
                      marginBottom: 12,
                      fontSize: 12.5, fontWeight: 500, color: T.textMuted,
                      letterSpacing: '-0.005em',
                    }}>
                      <span>Live-Chat</span>
                      <span style={{ color: T.textSoft }}>·</span>
                      <span>{GROUP_LABELS[NAV_ITEMS.find(n => n.key === active)?.group] || 'Widget-Design'}</span>
                    </div>
                    <h1 style={{
                      fontSize: 26, fontWeight: 600, color: T.text,
                      letterSpacing: '-0.02em', lineHeight: 1.15, margin: 0,
                    }}>
                      {pageMeta.title}
                    </h1>
                    {pageMeta.hint && (
                      <p style={{
                        fontSize: 13.5, color: T.textMuted,
                        marginTop: 6, marginBottom: 0, lineHeight: 1.55, maxWidth: 680,
                      }}>
                        {pageMeta.hint}
                      </p>
                    )}
                  </header>
                <div className="sh-fade-in" key={active}>
                  {active === 'appearance'   && <AppearanceTab   onChange={bumpCfg} onPreviewHint={setPreviewMode} />}
                  {active === 'typography'   && <TypographyTab   onChange={bumpCfg} />}
                  {active === 'spaces'       && <SpacesTab       onChange={bumpCfg} />}
                  {active === 'conversation' && <ConversationTab onChange={bumpCfg} onPreviewHint={setPreviewMode} />}
                  {active === 'brandExtras'  && <BrandExtrasTab  onChange={bumpCfg} />}
                  {active === 'starters'     && <StartersTab     onChange={bumpCfg} />}
                  {active === 'prechat'      && <PrechatTab      onChange={bumpCfg} />}
                  {active === 'visibility'   && <VisibilityTab   onChange={bumpCfg} device={previewDevice} onDeviceChange={setPreviewDevice} />}
                  {active === 'languages'    && <LanguagesTab    onChange={bumpCfg} />}
                  {active === 'modules'      && <ModulesTab      onChange={bumpCfg} />}
                  {active === 'hours'        && <HoursTab        onChange={bumpCfg} />}
                  {active === 'offline'      && <OfflineTab      onChange={bumpCfg} />}
                  {active === 'kb'           && <KnowledgeBaseTab onChange={bumpCfg} />}
                  {active === 'orderTopics'  && <OrderTopicsTab  onChange={bumpCfg} />}
                  {active === 'domain'       && <HelpcenterDomainTab onChange={bumpCfg} />}
                  {active === 'analytics'    && <AnalyticsPlaceholderTab />}
                </div>
                </div>
              </div>
            </div>

            {/* Preview Panel — Intercom-Style (cremeweißer Hintergrund) */}
            {showPreview && (
              <aside style={{
                width: 460, flexShrink: 0,
                borderLeft: '1px solid #E2E8F0',
                background: '#FAFAF7',   // Intercom-Creme
                display: 'flex', flexDirection: 'column',
                position: 'relative', overflow: 'hidden',
              }}>
                {/* Top-Bar: Audience + Device + Theme */}
                <div style={{
                  padding: '14px 20px',
                  borderBottom: '1px solid rgba(15,23,42,0.06)',
                  background: '#FAFAF7',
                  display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                  gap: 10,
                }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                    <SegmentedToggle
                      options={[
                        { key: 'visitors', label: 'Visitors' },
                        { key: 'users',    label: 'Users' },
                      ]}
                      value={previewAudience}
                      onChange={setPreviewAudience}
                    />
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                    <IconToggle
                      options={[
                        { key: 'light', Icon: Sun },
                        { key: 'dark',  Icon: Moon },
                      ]}
                      value={previewTheme}
                      onChange={setPreviewTheme}
                    />
                  </div>
                </div>

                {/* Mode-Tabs */}
                <div style={{
                  padding: '10px 20px', borderBottom: '1px solid rgba(15,23,42,0.06)',
                  background: '#FAFAF7',
                  display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 10,
                }}>
                  <div style={{
                    display: 'inline-flex', padding: 3, borderRadius: 999,
                    background: '#F1F5F9', border: '1px solid rgba(15,23,42,0.06)',
                  }}>
                    {PREVIEW_MODES.map(m => {
                      const act = previewMode === m.key;
                      return (
                        <button
                          key={m.key}
                          onClick={() => setPreviewMode(m.key)}
                          style={{
                            padding: '5px 12px', borderRadius: 999,
                            background: act ? '#FFFFFF' : 'transparent',
                            color: act ? '#645CFF' : '#64748B',
                            border: act ? '1px solid rgba(100,92,255,0.35)' : '1px solid transparent',
                            fontSize: 11.5, fontWeight: act ? 600 : 500,
                            cursor: 'pointer', fontFamily: 'inherit',
                            boxShadow: act ? '0 1px 2px rgba(15,23,42,0.06)' : 'none',
                            transition: 'all 150ms ease',
                          }}
                        >
                          {m.label}
                        </button>
                      );
                    })}
                  </div>
                  <button
                    onClick={() => setPreviewOffline(!previewOffline)}
                    style={{
                      display: 'inline-flex', alignItems: 'center', gap: 6,
                      padding: '4px 11px', borderRadius: 999,
                      border: '1px solid rgba(15,23,42,0.08)', cursor: 'pointer',
                      background: '#FFFFFF',
                      color: '#475569',
                      fontSize: 11, fontWeight: 500,
                      fontFamily: 'inherit',
                      transition: 'all 150ms ease',
                    }}
                  >
                    <span
                      className={previewOffline ? '' : 'sh-pulse-live'}
                      style={{
                        width: 6, height: 6, borderRadius: '50%',
                        background: previewOffline ? '#94A3B8' : '#16A34A',
                      }}
                    />
                    {previewOffline ? 'Offline' : 'Online'}
                  </button>
                </div>

                {/* Preview Stage — Viewport-Frame mit verankertem Widget (Spacing live) */}
                <PreviewStage
                  previewMode={previewMode}
                  previewDevice={previewDevice}
                  previewOffline={previewOffline}
                  previewTheme={previewTheme}
                  previewAudience={previewAudience}
                  cfgTick={cfgTick}
                  appearance={appearance}
                  starters={starters}
                  prechat={prechat}
                  modules={modules}
                  visibility={visibility}
                  spaces={spaces}
                  conversation={conversation}
                  typography={typography}
                />
              </aside>
            )}
          </>
      </main>
    </div>
  );
}

function NavItem({ item, active, onClick }) {
  const [hov, setHov] = useState(false);
  const { Icon, label, live, soon } = item;
  return (
    <button
      onClick={onClick}
      onMouseEnter={() => setHov(true)}
      onMouseLeave={() => setHov(false)}
      style={{
        display: 'flex', alignItems: 'center', gap: 12,
        padding: '9px 12px', border: 'none', cursor: 'pointer',
        borderRadius: 8, width: '100%', marginBottom: 2,
        fontSize: 14, fontWeight: active ? 600 : 500,
        color: active ? T.text : T.textBody,
        background: active ? T.softer : (hov ? T.soft : 'transparent'),
        transition: 'background 80ms',
        textAlign: 'left',
        fontFamily: 'inherit',
      }}
    >
      <Icon size={17} strokeWidth={1.7} style={{ color: active ? T.text : T.textMuted, flexShrink: 0 }} />
      <span style={{ flex: 1, minWidth: 0, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{label}</span>
      {live && (
        <span className="sh-pulse-live" style={{
          width: 6, height: 6, borderRadius: '50%',
          background: T.accent,
        }} />
      )}
      {soon && (
        <span style={{
          padding: '1px 6px', borderRadius: 999,
          background: T.softer, color: T.textFaint,
          fontSize: 9, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '.05em',
        }}>bald</span>
      )}
    </button>
  );
}

function SegmentedToggle({ options, value, onChange }) {
  return (
    <div style={{
      display: 'inline-flex', background: '#F1F5F9',
      border: '1px solid rgba(15,23,42,0.06)', borderRadius: 999,
      padding: 3,
    }}>
      {options.map(o => {
        const act = value === o.key;
        return (
          <button
            key={o.key}
            onClick={() => onChange(o.key)}
            style={{
              padding: '4px 12px', borderRadius: 999, border: 'none',
              background: act ? '#FFFFFF' : 'transparent',
              color: act ? '#0F172A' : '#64748B',
              fontSize: 11.5, fontWeight: act ? 600 : 500,
              cursor: 'pointer', fontFamily: 'inherit',
              boxShadow: act ? '0 1px 2px rgba(15,23,42,0.08)' : 'none',
              transition: 'all 150ms ease',
            }}
          >
            {o.label}
          </button>
        );
      })}
    </div>
  );
}

function IconToggle({ options, value, onChange }) {
  return (
    <div style={{
      display: 'inline-flex', background: '#F1F5F9',
      border: '1px solid rgba(15,23,42,0.06)', borderRadius: 999,
      padding: 3,
    }}>
      {options.map(o => {
        const Icon = o.Icon;
        const act = value === o.key;
        return (
          <button
            key={o.key}
            onClick={() => onChange(o.key)}
            style={{
              width: 28, height: 24, border: 'none', borderRadius: 999,
              background: act ? '#FFFFFF' : 'transparent',
              color: act ? '#0F172A' : '#64748B',
              cursor: 'pointer',
              display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
              boxShadow: act ? '0 1px 2px rgba(15,23,42,0.08)' : 'none',
              transition: 'all 150ms ease',
            }}
          >
            <Icon size={13} strokeWidth={1.9} />
          </button>
        );
      })}
    </div>
  );
}

function PreviewStage({
  previewMode, previewDevice, previewOffline, previewTheme, previewAudience,
  cfgTick, appearance, starters, prechat, modules, visibility, spaces, conversation, typography,
}) {
  const devCfg = visibility?.[previewDevice] || visibility?.desktop || {};
  const position   = devCfg.position || 'right';
  const spacing    = typeof devCfg.spacing === 'number' ? devCfg.spacing : 20;
  const buttonType = devCfg.buttonType || 'corner';
  const isLeft = position === 'left';
  const isMobile = previewDevice === 'mobile';
  const isSidebar = previewMode === 'minimalized' && buttonType === 'sidebar';

  // Widget-Dimensionen aus WidgetPreview müssen hier gespiegelt werden.
  const widgetW = isMobile ? 360 : 420;
  const widgetH = isMobile ? 580 : 660;

  return (
    <div style={{
      flex: 1, position: 'relative', minHeight: 0,
      overflow: 'hidden',
      // Subtile Dot-Grid direkt auf Panel — kein separates Mock-Window mehr.
      backgroundImage: 'radial-gradient(circle, rgba(15,23,42,0.06) 1px, transparent 1px)',
      backgroundSize: '14px 14px',
    }}>
      <div
        className="sh-modal-rise"
        key={`${previewMode}-${previewOffline}-${previewTheme}-${previewAudience}-${previewDevice}-${buttonType}-${cfgTick}`}
        style={{
          position: 'absolute',
          width: widgetW,
          height: widgetH,
          ...(isSidebar
            ? { top: '50%', transform: 'translateY(-50%)', [isLeft ? 'left' : 'right']: 0 }
            : previewMode === 'minimalized'
              // Launcher bleibt in der Ecke (echtes Verhalten)
              ? { bottom: spacing, [isLeft ? 'left' : 'right']: spacing }
              // Für Home/Chat/Pre-chat: Widget nach oben ziehen, keine Blank-Space oben
              : { top: spacing, [isLeft ? 'left' : 'right']: spacing }),
          transition: 'top 160ms ease, bottom 160ms ease, left 160ms ease, right 160ms ease',
        }}
      >
        <WidgetPreview
          view={previewMode}
          appearance={appearance}
          starters={starters}
          prechat={prechat}
          offline={previewOffline}
          modules={modules}
          badge={visibility.badge}
          position={position}
          theme={previewTheme}
          spaces={spaces}
          conversation={conversation}
          audience={previewAudience}
          typography={typography}
          device={previewDevice}
          spacing={spacing}
          buttonType={buttonType}
        />
      </div>
    </div>
  );
}

function shade(hex, percent) {
  const h = (hex || '#645CFF').replace('#', '');
  const num = parseInt(h, 16);
  let r = (num >> 16) + Math.round((percent / 100) * 255);
  let g = ((num >> 8) & 0x00FF) + Math.round((percent / 100) * 255);
  let b = (num & 0x0000FF) + Math.round((percent / 100) * 255);
  r = Math.max(0, Math.min(255, r));
  g = Math.max(0, Math.min(255, g));
  b = Math.max(0, Math.min(255, b));
  return '#' + ((1 << 24) + (r << 16) + (g << 8) + b).toString(16).slice(1);
}

function hexAlpha(hex, alpha) {
  const h = (hex || '#645CFF').replace('#', '');
  const r = parseInt(h.substring(0, 2), 16);
  const g = parseInt(h.substring(2, 4), 16);
  const b = parseInt(h.substring(4, 6), 16);
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}
