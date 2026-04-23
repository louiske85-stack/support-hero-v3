import React, { useState, useEffect, useMemo, useRef } from 'react';
import {
  MessageCircle, Send, ChevronLeft, ChevronRight, Clock, ArrowRight, Home, BookOpen,
  Search, Sparkles, HelpCircle, Package, Check,
  Truck, RotateCcw, MapPin, CreditCard, MoreHorizontal, Paperclip, Smile,
  ShoppingBag, Info, Shield, Headphones, Gift, Tag, User, Settings,
  Instagram, Facebook, Youtube, Globe, Hash, Link2,
} from 'lucide-react';
import {
  FONT_FAMILIES, loadHelpCollections, loadHelpLayout, DEFAULT_HELP_CONTACT,
  loadKBArticles, loadBrandExtras,
} from './widgetStore';

// Social-Icon-Map — löst socialLinks[i].type zur Icon-Komponente auf.
const SOCIAL_ICON_MAP = {
  instagram: Instagram,
  facebook:  Facebook,
  tiktok:    Hash,
  youtube:   Youtube,
  website:   Globe,
  custom:    Link2,
};
import ChatMessageInput from './ChatMessageInput';
import { AppleText } from './appleEmoji';

// Help-Center Icon-Map — zentrale Quelle, damit iconKey-Strings aus dem Store
// in lucide-Components aufgelöst werden. Muss mit HELP_ICON_KEYS übereinstimmen.
const HELP_ICON_MAP = {
  Truck, RotateCcw, CreditCard, Package, ShoppingBag, Sparkles,
  HelpCircle, BookOpen, Info, Shield, Headphones, Gift,
  MessageCircle, Tag, User, Settings,
};
import { getWidgetTeam, getInitials, subscribeTeam } from '../team/teamStore';

// ──────────────────────────────────────────────────────────────────────────────
// Team-Hook: liest Support-Team aus dem teamStore und reagiert auf Updates
// ──────────────────────────────────────────────────────────────────────────────
function useWidgetTeam() {
  const [team, setTeam] = useState(() => getWidgetTeam());
  useEffect(() => {
    const unsub = subscribeTeam(() => setTeam(getWidgetTeam()));
    return unsub;
  }, []);
  return team;
}

// ──────────────────────────────────────────────────────────────────────────────
// Mock-Data
// ──────────────────────────────────────────────────────────────────────────────
const MOCK_USER = {
  firstName: 'Lisa',
  fullName: 'Lisa Müller',
  email: 'lisa.mueller@example.de',
  lastOrder: { id: '4821', status: 'Versendet', statusNote: 'Unterwegs mit DHL', total: '89,90 €', eta: 'Morgen' },
  lastMessage: { agent: 'Louis', preview: 'Dein Paket ist unterwegs, Tracking…', when: 'vor 2 Tagen' },
};

const MOCK_CONVOS = [
  { id: 'c1', agent: 'Louis', preview: 'Dein Paket ist unterwegs, Tracking ist DE2024107…', when: 'vor 2 T', unread: 1 },
  { id: 'c2', agent: 'Sara',  preview: 'Gern, ich habe den Rabatt nachträglich eingebucht.', when: 'vor 8 T', unread: 0 },
  { id: 'c3', agent: 'Tom',   preview: 'KI · Hier ist die Rückgabebedingungen-Seite…',  when: 'vor 21 T', unread: 0, isAI: true },
];

const MOCK_ARTICLES = [
  { id: 'a1', title: 'Wo ist mein Paket?',           category: 'Versand',   readTime: '2 Min' },
  { id: 'a2', title: 'Retoure in 3 Schritten',        category: 'Retouren',   readTime: '3 Min' },
  { id: 'a3', title: 'Zahlungsarten & Sicherheit',    category: 'Zahlung',    readTime: '2 Min' },
  { id: 'a4', title: 'Adresse nachträglich ändern',   category: 'Bestellung', readTime: '1 Min' },
];

// ──────────────────────────────────────────────────────────────────────────────
// Haupt-Component
// ──────────────────────────────────────────────────────────────────────────────
export default function WidgetPreview({
  view = 'home',
  appearance,
  starters,
  prechat,
  offline = false,
  modules,
  badge = 'chat',
  position = 'right',
  theme = 'light',
  spaces,
  conversation,
  audience = 'visitors',
  typography,
  device = 'desktop',
  buttonType = 'corner',
}) {
  const palette = getPalette(theme, appearance);
  const accentColor = appearance?.accentColor || '#645CFF';
  const sendColor = appearance?.sendButtonColor || accentColor;

  // Typography — voll durchgeschleift
  const fontDef = FONT_FAMILIES.find(f => f.key === (typography?.fontFamily || 'inter')) || FONT_FAMILIES[0];
  const typo = {
    fontStack:      fontDef.stack,
    baseSize:       typography?.baseSize ?? 14,
    headerSize:     typography?.headerSize ?? 26,
    lineHeight:     typography?.lineHeight ?? 1.5,
    headingWeight:  typography?.headingWeight ?? 600,
    bodyWeight:     typography?.bodyWeight ?? 400,
  };

  // Welche Spaces/Tabs sind aktiv? (Home ist immer dabei; Messages ist locked-on)
  const activeSpaces = useMemo(() => {
    const list = Array.isArray(spaces) ? spaces : [];
    const map = Object.fromEntries(list.map(s => [s.id, s]));
    // Fallback-Default: home + messages
    const keys = ['home', 'messages', 'help'];
    return keys.filter(k => map[k]?.enabled ?? (k === 'home' || k === 'messages'));
  }, [spaces]);

  // Internal tab-state (nur für home-shell): welche Tab-Content-View
  const [activeTab, setActiveTab] = useState('home');
  useEffect(() => { if (view === 'home') setActiveTab('home'); }, [view]);

  const isMobile = device === 'mobile';
  // Preview-Dimensionen: größer als echte Geräte, damit das Widget die Preview-Pane
  // gut ausfüllt und die Builder-Einstellungen gut lesbar sind.
  const widgetW = isMobile ? 360 : 420;
  const widgetH = isMobile ? 580 : 660;

  // Interaktiver View-Override: der User kann im Preview selbst navigieren
  // (Home→Chat via „Konversation starten", Chat→Home via Back, Prechat→Chat
  // via Submit). Wechselt der User oben im Builder den Preview-Modus,
  // wird der Override zurückgesetzt, damit der Builder wieder die Kontrolle hat.
  const [viewOverride, setViewOverride] = useState(null);
  useEffect(() => { setViewOverride(null); setActiveTab('home'); }, [view]);
  const effectiveView = viewOverride || view;
  const goTo = (v) => setViewOverride(v);

  // Launcher
  if (effectiveView === 'minimalized') {
    return <LauncherBubble palette={palette} badge={badge} appearance={appearance}
      buttonType={buttonType} audience={audience} accentColor={accentColor} team={getWidgetTeam()} />;
  }

  // Shell
  return (
    <div style={{
      width: widgetW, height: widgetH,
      background: palette.surface,
      borderRadius: isMobile ? 26 : 20,
      boxShadow: palette.isDark
        ? '0 42px 80px -16px rgba(0,0,0,0.55), 0 10px 22px -8px rgba(0,0,0,0.4)'
        : '0 42px 80px -16px rgba(15,23,42,0.22), 0 14px 28px -10px rgba(15,23,42,0.12)',
      overflow: 'hidden',
      display: 'flex', flexDirection: 'column',
      color: palette.text,
      border: `1px solid ${palette.border}`,
      fontFamily: typo.fontStack,
      fontSize: typo.baseSize,
      lineHeight: typo.lineHeight,
      fontWeight: typo.bodyWeight,
      position: 'relative',
    }}>
      {effectiveView === 'prechat' ? (
        <PrechatView palette={palette} sendColor={sendColor} accentColor={accentColor}
          prechat={prechat} offline={offline} typo={typo} appearance={appearance} audience={audience}
          onBack={() => goTo('home')}
          onSubmit={() => goTo('chat')} />
      ) : effectiveView === 'chat' ? (
        <ChatView palette={palette} sendColor={sendColor} accentColor={accentColor}
          conversation={conversation} offline={offline} appearance={appearance}
          audience={audience} typo={typo}
          onBack={() => goTo('home')} />
      ) : (
        <>
          {/* Tab-Content (home-shell) */}
          <div style={{ flex: 1, minHeight: 0, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
            {activeTab === 'home' && (
              <HomeView
                palette={palette} accentColor={accentColor} sendColor={sendColor}
                appearance={appearance} starters={starters} conversation={conversation}
                offline={offline} modules={modules} typo={typo} audience={audience}
                onStartChat={() => goTo('chat')}
                onOpenHelp={() => setActiveTab('help')}
                onOpenMessages={() => setActiveTab('messages')}
              />
            )}
            {activeTab === 'messages' && (
              <MessagesView palette={palette} accentColor={accentColor} sendColor={sendColor}
                typo={typo} audience={audience}
                onStartChat={() => goTo('chat')}
                onOpenConvo={() => goTo('chat')} />
            )}
            {activeTab === 'help' && (
              <HelpView palette={palette} accentColor={accentColor} typo={typo}
                onStartChat={() => goTo('chat')} />
            )}
          </div>

          {/* Bottom-Tab-Nav — zeigt nur die aktivierten Spaces */}
          <BottomTabNav
            palette={palette} accentColor={accentColor} typo={typo}
            activeSpaces={activeSpaces} activeTab={activeTab} onChange={setActiveTab}
            unreadCount={audience === 'users' ? 1 : 0}
          />
        </>
      )}
    </div>
  );
}

// ──────────────────────────────────────────────────────────────────────────────
// HOME-VIEW — Intercom-Hero-Header + CTA-Stack + Self-Service + Starters
// ──────────────────────────────────────────────────────────────────────────────
function HomeView({
  palette, accentColor, sendColor, appearance, starters, conversation,
  offline, modules, typo, audience, onStartChat, onOpenHelp, onOpenMessages,
}) {
  const team = useWidgetTeam();
  const isUser = audience === 'users';
  const greeting = appearance?.headerText || 'Hi there';
  const welcomeMsg = appearance?.welcomeMessage || 'How can we help?';
  const startBtnLabel = resolveStartButtonText(conversation) || 'Ask a question';
  const subLabel = 'AI Agent and team can help';

  // Name vom User einblenden, wenn Audience = users
  const effectiveGreeting = isUser
    ? `${greeting.replace(/[!.,\s]+$/, '')} ${MOCK_USER.firstName}`
    : greeting;
  const effectiveWelcome = isUser
    ? 'Schön, dich wiederzusehen. Wobei können wir helfen?'
    : welcomeMsg;

  // Erster aktiver Starter als Empfehlungs-Row (Reference: "Organic Traffic Set Up")
  const firstStarter = (starters || []).find(s => s.enabled);

  // Rosé-Tint-Hintergrund (konfigurierbar via appearance.headerGradientColor).
  // 3-Stop mit mid-color als echten Hex (gemischt mit Weiß) — gibt den weichen,
  // langanhaltenden Tint-Look aus der Referenz, nicht den abrupten Alpha-Fade.
  const gradientStart = appearance?.headerGradientColor || '#FCE3DC';
  const midColor = mixHex(gradientStart, '#FFFFFF', 0.45);
  const heroBg = palette.isDark
    ? `linear-gradient(180deg, ${hexA(accentColor, 0.12)} 0%, ${hexA(accentColor, 0.04)} 55%, ${palette.surface} 100%)`
    : `linear-gradient(180deg, ${gradientStart} 0%, ${midColor} 55%, ${palette.surface} 100%)`;

  return (
    <>
      {/* Home-Container (kein Scroll — Widget-Höhe passt sich an den Inhalt an) */}
      <div style={{
        flex: 1, overflow: 'hidden',
        display: 'flex', flexDirection: 'column',
        background: palette.surface,
      }}>
        {/* Hero-Zone: Header + Greeting auf rosé Gradient */}
        <div style={{ background: heroBg, paddingBottom: 8 }}>
          <HeroHeader
            palette={palette} accentColor={accentColor} typo={typo}
            appearance={appearance} team={team} offline={offline}
          />

          {/* Greeting — Header-Größe aus Typography-Settings */}
          <div style={{
            padding: '40px 22px 20px',
          }}>
            <div style={{
              display: 'flex', alignItems: 'center', gap: 12,
              fontSize: typo.headerSize, fontWeight: typo.headingWeight,
              color: palette.text,
              letterSpacing: '-0.02em', lineHeight: 1.1,
            }}>
              <span>{effectiveGreeting}</span>
              <span style={{ fontSize: Math.round(typo.headerSize * 0.8), lineHeight: 1 }}>
                <em-emoji native="👋" set="apple" size="1em" style={{ verticalAlign: '-0.1em' }} />
              </span>
            </div>
            <div style={{
              fontSize: typo.headerSize, fontWeight: typo.headingWeight,
              color: palette.text,
              letterSpacing: '-0.02em', lineHeight: 1.15, marginTop: 6,
            }}>
              {effectiveWelcome}
            </div>
          </div>
        </div>

        {/* Card-Stack — auf weißer Fläche unterhalb der Hero-Zone.
            flex:1 damit der Social-Footer sich ans Ende des Scroll-Containers drücken kann,
            egal ob dazwischen viel oder wenig Content steht. */}
        <div style={{
          padding: '4px 18px 20px',
          display: 'flex', flexDirection: 'column', gap: 10,
          background: palette.surface,
          flex: 1,
        }}>
          {modules?.liveChat !== false && (
            <PrimaryCta
              palette={palette} sendColor={sendColor} typo={typo}
              label={startBtnLabel} sub={subLabel}
              team={team}
              onClick={onStartChat}
            />
          )}

          {modules?.knowledgeBase && (
            <HelpSearchCard palette={palette} typo={typo} onClick={onOpenHelp} />
          )}

          {firstStarter && (
            <RecentArticleRow palette={palette} typo={typo}
              label={firstStarter.label} onClick={onStartChat} />
          )}

          {/* Social-Links Footer — margin-top:auto schiebt ihn ganz nach unten */}
          <div style={{ marginTop: 'auto' }}>
            <SocialLinksFooter palette={palette} accentColor={accentColor} />
          </div>
        </div>
      </div>
    </>
  );
}

// ──────────────────────────────────────────────────────────────────────────────
// SOCIAL-LINKS-FOOTER — kleine Icon-Reihe unten im Home-Tab
// Liest aus brandExtras, reagiert live auf Änderungen im Tab „Social & Launcher".
// ──────────────────────────────────────────────────────────────────────────────
// Demo-Set, wenn der Shop noch keine Links gesetzt hat — damit man im Preview
// sieht, wie der Footer aussehen würde. Wird mit „Beispiel"-Label markiert,
// damit klar ist, dass das keine echten Links sind.
const SOCIAL_DEMO_LINKS = [
  { id: 'demo-ig', type: 'instagram', url: '#', enabled: true },
  { id: 'demo-fb', type: 'facebook',  url: '#', enabled: true },
  { id: 'demo-tt', type: 'tiktok',    url: '#', enabled: true },
  { id: 'demo-yt', type: 'youtube',   url: '#', enabled: true },
  { id: 'demo-ws', type: 'website',   url: '#', enabled: true },
];


function SocialLinksFooter({ palette, accentColor }) {
  const [brandExtras, setBrandExtras] = useState(() => loadBrandExtras());
  useEffect(() => {
    const onUpdate = () => setBrandExtras(loadBrandExtras());
    window.addEventListener('storage', onUpdate);
    window.addEventListener('sh:brand-extras:updated', onUpdate);
    return () => {
      window.removeEventListener('storage', onUpdate);
      window.removeEventListener('sh:brand-extras:updated', onUpdate);
    };
  }, []);
  const realLinks = (brandExtras?.socialLinks || [])
    .filter(l => l.enabled !== false && String(l.url || '').trim().length > 0);

  // Wenn noch nichts eingestellt ist: Demo anzeigen, damit der Shop-Betreiber
  // das Layout beurteilen kann, ohne erst URLs eintippen zu müssen.
  const isDemo = realLinks.length === 0;
  const links = isDemo ? SOCIAL_DEMO_LINKS : realLinks;

  return (
    <div style={{
      marginTop: 8, paddingTop: 14,
      borderTop: `1px solid ${palette.border}`,
      display: 'flex', alignItems: 'center', gap: 10,
      opacity: isDemo ? 0.78 : 1,
    }}>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
        <span style={{
          fontSize: 11, fontWeight: 600,
          color: palette.muted,
          textTransform: 'uppercase', letterSpacing: '.06em',
        }}>
          Folge uns
        </span>
        {isDemo && (
          <span style={{
            fontSize: 9.5, fontWeight: 600,
            color: palette.textFaint || palette.muted,
            letterSpacing: '.04em', textTransform: 'uppercase',
            opacity: 0.7,
          }}>
            · Beispiel
          </span>
        )}
      </div>
      <div style={{ display: 'flex', alignItems: 'center', gap: 4, marginLeft: 'auto' }}>
        {links.map(link => {
          const Icon = SOCIAL_ICON_MAP[link.type] || Link2;
          return (
            <SocialIcon key={link.id} Icon={Icon} href={link.url} demo={isDemo}
              palette={palette} accentColor={accentColor} />
          );
        })}
      </div>
    </div>
  );
}

function SocialIcon({ Icon, href, palette, accentColor, demo = false }) {
  const [hov, setHov] = useState(false);
  const common = {
    width: 30, height: 30, borderRadius: 8,
    display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
    background: hov ? hexA(accentColor, palette.isDark ? 0.22 : 0.1) : 'transparent',
    color: hov ? accentColor : palette.muted,
    textDecoration: 'none',
    transition: 'all 150ms ease',
  };
  // Im Demo-Modus kein echter Link (führt sonst nirgendwohin)
  if (demo) {
    return (
      <span
        title={'Beispiel — trage im Tab „Social & Launcher" echte URLs ein'}
        onMouseEnter={() => setHov(true)}
        onMouseLeave={() => setHov(false)}
        style={{ ...common, cursor: 'help' }}
      >
        <Icon size={14} strokeWidth={1.9} />
      </span>
    );
  }
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      title={href}
      onMouseEnter={() => setHov(true)}
      onMouseLeave={() => setHov(false)}
      style={common}
    >
      <Icon size={14} strokeWidth={1.9} />
    </a>
  );
}

// ──────────────────────────────────────────────────────────────────────────────
// HERO-HEADER — echte Team-Fotos groß, Greeting 28–32px, subtiler Accent-Tint
// ──────────────────────────────────────────────────────────────────────────────
function HeroHeader({ palette, accentColor, typo, appearance, team, offline }) {
  const brand = appearance?.brandName || 'Support';
  const logoUrl = appearance?.headerLogoUrl || appearance?.logoUrl;
  const top = team.slice(0, 3);

  return (
    <div style={{
      position: 'relative', padding: '16px 18px', flexShrink: 0,
      background: 'transparent',
      display: 'flex', alignItems: 'center', justifyContent: 'space-between',
    }}>
      {logoUrl ? (
        <img src={logoUrl} alt="" style={{ height: 20, objectFit: 'contain' }} />
      ) : (
        <div style={{ display: 'inline-flex', alignItems: 'center', gap: 7 }}>
          <span style={{
            width: 20, height: 20, borderRadius: 5,
            background: accentColor, color: '#fff',
            display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
            fontSize: 10.5, fontWeight: 700,
          }}>{brand[0].toUpperCase()}</span>
          <span style={{
            fontSize: 12, fontWeight: 700, color: palette.text,
            letterSpacing: '.06em', textTransform: 'uppercase',
          }}>{brand}</span>
        </div>
      )}
      {top.length > 0 && (
        <div style={{ display: 'flex', alignItems: 'center' }}>
          {top.map((m, i) => (
            <div key={m.id} title={m.name} style={{
              width: 30, height: 30, borderRadius: '50%',
              background: m.photoUrl ? 'transparent' : palette.avatarBgs[i % palette.avatarBgs.length],
              color: '#FFFFFF', fontSize: 10.5, fontWeight: 700,
              display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
              border: `2px solid ${palette.surface}`,
              marginLeft: i > 0 ? -10 : 0,
              position: 'relative', zIndex: top.length - i,
              overflow: 'hidden',
              boxShadow: palette.isDark ? 'none' : '0 1px 3px rgba(15,23,42,0.12)',
            }}>
              {m.photoUrl
                ? <img src={m.photoUrl} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                : getInitials(m.name)}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

// Einzelne Recent-Article-Row (flach, ohne Card-Background)
function RecentArticleRow({ palette, typo, label, onClick }) {
  const [hov, setHov] = useState(false);
  return (
    <button
      onClick={onClick}
      onMouseEnter={() => setHov(true)}
      onMouseLeave={() => setHov(false)}
      style={{
        display: 'flex', alignItems: 'center', gap: 10,
        padding: '14px 4px', border: 'none', background: 'transparent',
        cursor: 'pointer', fontFamily: 'inherit', textAlign: 'left',
        borderBottom: `1px solid ${palette.borderSoft}`,
        borderTop: `1px solid ${palette.borderSoft}`,
        marginTop: 4,
        transition: 'opacity 120ms ease',
        opacity: hov ? 0.7 : 1,
      }}
    >
      <div style={{ flex: 1, minWidth: 0, fontSize: 13.5, color: palette.text, fontWeight: 500 }}>
        {label}
      </div>
      <ChevronRight size={14} color={palette.muted} strokeWidth={2} />
    </button>
  );
}

function TeamRowLarge({ team, palette, offline }) {
  const top = team.slice(0, 3);
  const size = 46;
  return (
    <div style={{ display: 'flex', alignItems: 'center' }}>
      {top.map((m, i) => (
        <div key={m.id} title={m.name} style={{
          width: size, height: size, borderRadius: '50%',
          background: m.photoUrl ? 'transparent' : palette.avatarBgs[i % palette.avatarBgs.length],
          color: '#FFFFFF',
          fontSize: 14, fontWeight: 700,
          display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
          border: `3px solid ${palette.surface}`,
          marginLeft: i > 0 ? -14 : 0,
          position: 'relative', zIndex: top.length - i,
          overflow: 'hidden',
          boxShadow: palette.isDark ? 'none' : '0 2px 4px rgba(15,23,42,0.08)',
        }}>
          {m.photoUrl
            ? <img src={m.photoUrl} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
            : getInitials(m.name)}
          {/* Online-Dot (nur letztes Avatar) */}
          {!offline && i === top.length - 1 && (
            <span className="sh-pulse-live" style={{
              position: 'absolute', bottom: 1, right: 1,
              width: 12, height: 12, borderRadius: '50%',
              background: '#22C55E',
              border: `2.5px solid ${palette.surface}`,
            }} />
          )}
        </div>
      ))}
    </div>
  );
}

// ──────────────────────────────────────────────────────────────────────────────
// CONTINUE-CONVERSATION-CARD (Users)
// ──────────────────────────────────────────────────────────────────────────────
function ContinueCard({ palette, typo, accentColor, onClick, team }) {
  const [hov, setHov] = useState(false);
  const agent = team[0];
  return (
    <button
      onMouseEnter={() => setHov(true)}
      onMouseLeave={() => setHov(false)}
      onClick={onClick}
      style={{
        display: 'flex', alignItems: 'center', gap: 12,
        padding: '12px 14px', borderRadius: 14,
        background: palette.surface,
        border: `1px solid ${hov ? palette.borderHover : palette.border}`,
        boxShadow: hov ? '0 6px 16px -6px rgba(15,23,42,0.1)' : palette.cardShadow,
        transform: hov ? 'translateY(-1px)' : 'none',
        transition: 'all 180ms cubic-bezier(.2,.8,.2,1)',
        cursor: 'pointer', fontFamily: 'inherit', textAlign: 'left',
      }}
    >
      <span style={{
        width: 36, height: 36, borderRadius: '50%', flexShrink: 0,
        background: agent?.photoUrl ? 'transparent' : palette.avatarBgs[0],
        color: '#FFFFFF',
        display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
        fontSize: 12, fontWeight: 700, overflow: 'hidden',
        boxShadow: '0 2px 6px rgba(15,23,42,0.12)',
      }}>
        {agent?.photoUrl
          ? <img src={agent.photoUrl} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
          : (agent ? getInitials(agent.name) : 'L')}
      </span>
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ fontSize: 13, fontWeight: 600, color: palette.text, marginBottom: 2 }}>
          {agent?.name || MOCK_USER.lastMessage.agent} · {MOCK_USER.lastMessage.when}
        </div>
        <div style={{
          fontSize: 12.5, color: palette.muted, lineHeight: 1.35,
          overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap',
        }}>{MOCK_USER.lastMessage.preview}</div>
      </div>
      <ChevronRight size={16} color={palette.muted} strokeWidth={2} style={{ flexShrink: 0 }} />
    </button>
  );
}

// ──────────────────────────────────────────────────────────────────────────────
// ORDER-STATUS-CARD (Users) — Richpanel-Pattern
// ──────────────────────────────────────────────────────────────────────────────
function OrderStatusCard({ palette, typo, accentColor }) {
  const [hov, setHov] = useState(false);
  return (
    <div
      onMouseEnter={() => setHov(true)}
      onMouseLeave={() => setHov(false)}
      style={{
        padding: '12px 14px', borderRadius: 14,
        background: palette.surface,
        border: `1px solid ${hov ? palette.borderHover : palette.border}`,
        boxShadow: palette.cardShadow,
        transition: 'all 150ms ease',
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 10 }}>
        <span style={{
          width: 32, height: 32, borderRadius: 10, flexShrink: 0,
          background: palette.isDark ? 'rgba(34,197,94,0.18)' : '#F0FDF4',
          color: palette.isDark ? '#4ADE80' : '#166534',
          display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
        }}>
          <Truck size={15} strokeWidth={2} />
        </span>
        <div style={{ flex: 1 }}>
          <div style={{ fontSize: 12.5, fontWeight: 600, color: palette.text }}>
            Bestellung #{MOCK_USER.lastOrder.id}
          </div>
          <div style={{ fontSize: 11.5, color: palette.muted, marginTop: 1 }}>
            {MOCK_USER.lastOrder.statusNote}
          </div>
        </div>
        <span style={{
          fontSize: 10.5, padding: '3px 9px', borderRadius: 999,
          background: palette.isDark ? 'rgba(34,197,94,0.18)' : '#DCFCE7',
          color: palette.isDark ? '#86EFAC' : '#166534',
          fontWeight: 600, letterSpacing: '.02em', textTransform: 'uppercase',
        }}>{MOCK_USER.lastOrder.status}</span>
      </div>

      {/* Progress-Dots */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 3, marginBottom: 10 }}>
        {[0,1,2,3].map(i => (
          <span key={i} style={{
            flex: 1, height: 3, borderRadius: 2,
            background: i <= 2 ? accentColor : palette.border,
          }} />
        ))}
      </div>

      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <div>
          <div style={{ fontSize: 11, color: palette.muted, textTransform: 'uppercase', letterSpacing: '.03em' }}>Ankunft</div>
          <div style={{ fontSize: 13.5, fontWeight: 600, color: palette.text, marginTop: 1 }}>
            {MOCK_USER.lastOrder.eta}
          </div>
        </div>
        <button style={{
          padding: '7px 12px', borderRadius: 999, border: `1px solid ${palette.border}`,
          background: 'transparent', color: palette.text,
          fontSize: 12, fontWeight: 600, cursor: 'pointer', fontFamily: 'inherit',
          display: 'inline-flex', alignItems: 'center', gap: 5,
          transition: 'all 150ms ease',
        }}>
          Tracking <ArrowRight size={11} strokeWidth={2} />
        </button>
      </div>
    </div>
  );
}

// ──────────────────────────────────────────────────────────────────────────────
// PRIMARY-CTA — "Nachricht schreiben" mit Team-Preview
// ──────────────────────────────────────────────────────────────────────────────
function PrimaryCta({ palette, sendColor, typo, label, sub, team, onClick }) {
  const [hov, setHov] = useState(false);
  const top = team.slice(0, 3);
  return (
    <button
      onClick={onClick}
      onMouseEnter={() => setHov(true)}
      onMouseLeave={() => setHov(false)}
      style={{
        display: 'flex', alignItems: 'center', gap: 12,
        padding: '16px 18px', borderRadius: 14,
        background: palette.surface,
        border: `1px solid ${palette.border}`,
        cursor: 'pointer', fontFamily: 'inherit', textAlign: 'left',
        boxShadow: hov
          ? '0 6px 18px -6px rgba(15,23,42,0.10), 0 2px 6px -2px rgba(15,23,42,0.05)'
          : '0 1px 2px rgba(15,23,42,0.04)',
        transform: hov ? 'translateY(-1px)' : 'none',
        transition: 'all 180ms cubic-bezier(.2,.8,.2,1)',
      }}
    >
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{
          fontSize: typo.baseSize + 1, fontWeight: typo.headingWeight, color: palette.text,
          letterSpacing: '-0.01em', lineHeight: 1.25,
          marginBottom: sub ? 2 : 0,
        }}>{label}</div>
        {sub && (
          <div style={{
            fontSize: Math.max(11, typo.baseSize - 1.5), color: palette.muted,
            lineHeight: typo.lineHeight, fontWeight: typo.bodyWeight,
          }}>{sub}</div>
        )}
      </div>

      {top.length > 0 && (
        <div style={{ display: 'flex', flexShrink: 0 }}>
          {top.map((m, i) => (
            <div key={m.id} style={{
              width: 26, height: 26, borderRadius: '50%',
              background: m.photoUrl ? 'transparent' : palette.avatarBgs[i % palette.avatarBgs.length],
              color: '#FFFFFF', fontSize: 9.5, fontWeight: 700,
              display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
              border: `2px solid ${palette.surface}`,
              marginLeft: i > 0 ? -8 : 0,
              overflow: 'hidden', position: 'relative', zIndex: top.length - i,
              boxShadow: '0 1px 2px rgba(15,23,42,0.10)',
            }}>
              {m.photoUrl
                ? <img src={m.photoUrl} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                : getInitials(m.name)}
            </div>
          ))}
        </div>
      )}
    </button>
  );
}

// ──────────────────────────────────────────────────────────────────────────────
// SELF-SERVICE-MENU (Users) — Richpanel-Pattern
// ──────────────────────────────────────────────────────────────────────────────
function SelfServiceMenu({ palette, typo, accentColor }) {
  const items = [
    { Icon: Truck,     label: 'Paket verfolgen',       color: '#0EA5E9' },
    { Icon: RotateCcw, label: 'Retoure starten',         color: '#F97316' },
    { Icon: MapPin,    label: 'Adresse ändern',          color: '#8B5CF6' },
    { Icon: CreditCard,label: 'Rechnung/Zahlung',         color: '#10B981' },
  ];
  return (
    <div style={{
      padding: '4px', borderRadius: 14,
      background: palette.surface, border: `1px solid ${palette.border}`,
      boxShadow: palette.cardShadow,
      display: 'flex', flexDirection: 'column',
    }}>
      {items.map(({ Icon, label, color }, i) => (
        <SelfServiceRow key={label} Icon={Icon} label={label} color={color}
          palette={palette} isLast={i === items.length - 1} />
      ))}
    </div>
  );
}

function SelfServiceRow({ Icon, label, color, palette, isLast }) {
  const [hov, setHov] = useState(false);
  return (
    <button
      onMouseEnter={() => setHov(true)}
      onMouseLeave={() => setHov(false)}
      style={{
        display: 'flex', alignItems: 'center', gap: 10,
        padding: '9px 11px', borderRadius: 10,
        background: hov ? palette.subtleBg : 'transparent',
        border: 'none', cursor: 'pointer', fontFamily: 'inherit', textAlign: 'left',
        transition: 'background 120ms ease',
      }}
    >
      <span style={{
        width: 30, height: 30, borderRadius: 9, flexShrink: 0,
        background: hexA(color, palette.isDark ? 0.22 : 0.12),
        color: color,
        display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
      }}>
        <Icon size={15} strokeWidth={2} />
      </span>
      <span style={{ flex: 1, fontSize: 13, fontWeight: 500, color: palette.text }}>{label}</span>
      <ChevronRight size={14} color={palette.muted} strokeWidth={2} />
    </button>
  );
}

// ──────────────────────────────────────────────────────────────────────────────
// FIN-AI-CARD
// ──────────────────────────────────────────────────────────────────────────────
function FinAICard({ palette, accentColor, typo, greetingText }) {
  const [hov, setHov] = useState(false);
  return (
    <button
      onMouseEnter={() => setHov(true)}
      onMouseLeave={() => setHov(false)}
      style={{
        display: 'flex', alignItems: 'flex-start', gap: 11,
        padding: '13px 14px', borderRadius: 14,
        background: palette.surface,
        border: `1px solid ${hov ? hexA(accentColor, 0.38) : palette.border}`,
        boxShadow: hov ? `0 8px 20px -8px ${hexA(accentColor, 0.28)}` : palette.cardShadow,
        cursor: 'pointer', fontFamily: 'inherit', textAlign: 'left',
        transform: hov ? 'translateY(-1px)' : 'none',
        transition: 'all 180ms cubic-bezier(.2,.8,.2,1)',
      }}
    >
      <span style={{
        width: 32, height: 32, borderRadius: 10, flexShrink: 0,
        background: `linear-gradient(135deg, ${accentColor} 0%, ${shade(accentColor, -15)} 100%)`,
        color: '#FFFFFF',
        display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
        boxShadow: `0 4px 12px -3px ${hexA(accentColor, 0.5)}`,
      }}>
        <Sparkles size={15} strokeWidth={2} />
      </span>
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{
          display: 'flex', alignItems: 'center', gap: 6, marginBottom: 2,
        }}>
          <span style={{ fontSize: 13, fontWeight: 600, color: palette.text }}>KI-Assistent</span>
          <span style={{
            fontSize: 9.5, padding: '1px 6px', borderRadius: 4,
            background: hexA(accentColor, 0.12), color: accentColor,
            fontWeight: 700, letterSpacing: '.04em',
          }}>KI</span>
        </div>
        <div style={{
          fontSize: 12, color: palette.muted, lineHeight: 1.4,
          fontWeight: typo.bodyWeight,
        }}>
          {greetingText || 'Ich antworte dir sofort und hole das Team dazu, falls nötig.'}
        </div>
      </div>
    </button>
  );
}

// ──────────────────────────────────────────────────────────────────────────────
// TEAM-INTRO-CARD
// ──────────────────────────────────────────────────────────────────────────────
function TeamIntroCard({ palette, typo, team, heading, body, showAvatars }) {
  return (
    <div style={{
      padding: '13px 14px', borderRadius: 14,
      background: palette.subtleBg,
      border: `1px solid ${palette.border}`,
    }}>
      {showAvatars && team.length > 0 && (
        <div style={{ marginBottom: 8 }}>
          <MiniTeamRow team={team} palette={palette} />
        </div>
      )}
      <div style={{ fontSize: 13, fontWeight: 600, color: palette.text, marginBottom: 2 }}>
        {heading}
      </div>
      <div style={{ fontSize: 12, color: palette.muted, lineHeight: 1.45, fontWeight: typo.bodyWeight }}>
        {body}
      </div>
    </div>
  );
}

function MiniTeamRow({ team, palette }) {
  const top = team.slice(0, 3);
  return (
    <div style={{ display: 'flex', alignItems: 'center' }}>
      {top.map((m, i) => (
        <div key={m.id} style={{
          width: 26, height: 26, borderRadius: '50%',
          background: m.photoUrl ? 'transparent' : palette.avatarBgs[i % palette.avatarBgs.length],
          color: '#FFFFFF', fontSize: 10, fontWeight: 700,
          display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
          border: `2px solid ${palette.subtleBg}`,
          marginLeft: i > 0 ? -8 : 0, overflow: 'hidden',
        }}>
          {m.photoUrl
            ? <img src={m.photoUrl} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
            : getInitials(m.name)}
        </div>
      ))}
    </div>
  );
}

// ──────────────────────────────────────────────────────────────────────────────
// NOTICE-BAR
// ──────────────────────────────────────────────────────────────────────────────
function NoticeBar({ palette, typo, accentColor, body, severity }) {
  const warn = severity === 'warning';
  return (
    <div style={{
      padding: '10px 13px', borderRadius: 12,
      background: warn
        ? (palette.isDark ? 'rgba(217,119,6,0.12)' : '#FFFBEB')
        : palette.noticeBg,
      border: `1px solid ${warn
        ? (palette.isDark ? 'rgba(217,119,6,0.24)' : 'rgba(217,119,6,0.22)')
        : palette.noticeBorder}`,
      fontSize: 12, color: palette.text, lineHeight: 1.45,
      fontWeight: typo.bodyWeight,
    }}>{body}</div>
  );
}

// ──────────────────────────────────────────────────────────────────────────────
// STARTER-CHIP
// ──────────────────────────────────────────────────────────────────────────────
function StarterChip({ palette, typo, accentColor, label, delay, onClick }) {
  const [hov, setHov] = useState(false);
  return (
    <button
      onClick={onClick}
      onMouseEnter={() => setHov(true)}
      onMouseLeave={() => setHov(false)}
      className="sh-reveal"
      style={{
        padding: '10px 14px', borderRadius: 11,
        background: hov ? hexA(accentColor, palette.isDark ? 0.14 : 0.07) : palette.surface,
        border: `1px solid ${hov ? hexA(accentColor, 0.3) : palette.border}`,
        fontSize: 12.5, fontWeight: 500, color: palette.text,
        textAlign: 'left', cursor: 'pointer', fontFamily: 'inherit',
        display: 'flex', alignItems: 'center', gap: 8,
        transition: 'all 150ms ease',
        animationDelay: `${delay}ms`,
        boxShadow: hov ? 'none' : palette.cardShadow,
      }}
    >
      <span style={{ flex: 1 }}>{label}</span>
      <ArrowRight size={12} color={hov ? accentColor : palette.muted} strokeWidth={2}
        style={{ transform: hov ? 'translateX(2px)' : 'none', transition: 'transform 150ms ease' }} />
    </button>
  );
}

// ──────────────────────────────────────────────────────────────────────────────
// HELP-SEARCH-CARD (Home → Help jump)
// ──────────────────────────────────────────────────────────────────────────────
function HelpSearchCard({ palette, typo, onClick }) {
  const [hov, setHov] = useState(false);
  return (
    <button
      onClick={onClick}
      onMouseEnter={() => setHov(true)}
      onMouseLeave={() => setHov(false)}
      style={{
        display: 'flex', alignItems: 'center', gap: 10,
        padding: '14px 16px', borderRadius: 12,
        background: hov ? palette.border : palette.subtleBg,
        border: 'none',
        cursor: 'pointer', fontFamily: 'inherit', textAlign: 'left',
        transition: 'background 150ms ease',
      }}
    >
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{
          fontSize: typo.baseSize, fontWeight: typo.bodyWeight + 100, color: palette.text,
          letterSpacing: '-0.005em', lineHeight: typo.lineHeight,
        }}>Search for help</div>
      </div>
      <Search size={15} color={palette.muted} strokeWidth={2} style={{ flexShrink: 0 }} />
    </button>
  );
}

// ──────────────────────────────────────────────────────────────────────────────
// MESSAGES-VIEW — Liste vergangener Konversationen
// ──────────────────────────────────────────────────────────────────────────────
function MessagesView({ palette, accentColor, sendColor, typo, audience, onStartChat, onOpenConvo }) {
  const team = useWidgetTeam();
  const isUser = audience === 'users';
  const convos = isUser ? MOCK_CONVOS : [];

  return (
    <>
      {/* View-Header */}
      <div style={{
        padding: '18px 20px 12px', flexShrink: 0,
        borderBottom: `1px solid ${palette.borderSoft}`,
      }}>
        <div style={{
          fontSize: 22, fontWeight: 700, color: palette.text,
          letterSpacing: '-0.02em', marginBottom: 2,
        }}>Messages</div>
        <div style={{ fontSize: 12.5, color: palette.muted }}>
          {isUser ? 'Deine letzten Konversationen' : 'Noch keine Konversationen'}
        </div>
      </div>

      {/* Body */}
      <div style={{ flex: 1, overflowY: 'auto', padding: '6px 10px 12px' }}>
        {/* Start-New-Button (always) */}
        <div style={{ padding: '8px 6px 10px' }}>
          <PrimaryCta
            palette={palette} sendColor={sendColor} typo={typo}
            offline={false} statusOn={'Wir antworten meist in unter 5 Minuten'}
            statusOff={'Wir sind gerade offline'}
            label="Neue Konversation starten" team={team}
            onClick={onStartChat}
          />
        </div>

        {convos.length > 0 ? (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
            {convos.map(c => (
              <MessageRow key={c.id} convo={c} palette={palette} accentColor={accentColor}
                team={team} onClick={onOpenConvo} />
            ))}
          </div>
        ) : (
          <div style={{
            margin: '24px 10px', padding: '28px 14px', textAlign: 'center',
            background: palette.subtleBg, border: `1px solid ${palette.border}`,
            borderRadius: 14,
          }}>
            <span style={{
              display: 'inline-flex', width: 44, height: 44, borderRadius: 14,
              background: palette.surface, border: `1px solid ${palette.border}`,
              alignItems: 'center', justifyContent: 'center', color: palette.muted,
              marginBottom: 10,
            }}>
              <MessageCircle size={18} strokeWidth={1.8} />
            </span>
            <div style={{ fontSize: 13.5, fontWeight: 600, color: palette.text, marginBottom: 3 }}>
              Noch keine Konversation
            </div>
            <div style={{ fontSize: 12, color: palette.muted, lineHeight: 1.45, maxWidth: 240, margin: '0 auto' }}>
              Starte oben eine neue Konversation — wir sind da.
            </div>
          </div>
        )}
      </div>
    </>
  );
}

function MessageRow({ convo, palette, accentColor, team, onClick }) {
  const [hov, setHov] = useState(false);
  const agent = team.find(t => t.name.startsWith(convo.agent)) || team[0];
  return (
    <button
      onClick={onClick}
      onMouseEnter={() => setHov(true)}
      onMouseLeave={() => setHov(false)}
      style={{
        display: 'flex', alignItems: 'center', gap: 11,
        padding: '11px 12px', borderRadius: 12,
        background: hov ? palette.subtleBg : 'transparent',
        border: 'none', cursor: 'pointer', fontFamily: 'inherit', textAlign: 'left',
        transition: 'background 120ms ease',
      }}
    >
      <span style={{
        width: 38, height: 38, borderRadius: '50%', flexShrink: 0,
        background: convo.isAI
          ? `linear-gradient(135deg, ${accentColor} 0%, ${shade(accentColor, -15)} 100%)`
          : (agent?.photoUrl ? 'transparent' : palette.avatarBgs[0]),
        color: '#FFFFFF',
        display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
        fontSize: 12, fontWeight: 700, overflow: 'hidden',
      }}>
        {convo.isAI
          ? <Sparkles size={15} strokeWidth={2} />
          : (agent?.photoUrl
              ? <img src={agent.photoUrl} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
              : (agent ? getInitials(agent.name) : convo.agent.slice(0, 1)))
        }
      </span>
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8, marginBottom: 2 }}>
          <span style={{ fontSize: 13.5, fontWeight: 600, color: palette.text }}>
            {convo.isAI ? 'KI-Assistent' : convo.agent}
          </span>
          <span style={{ fontSize: 11, color: palette.muted, flexShrink: 0 }}>{convo.when}</span>
        </div>
        <div style={{
          fontSize: 12, color: palette.muted, lineHeight: 1.35,
          overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap',
        }}>{convo.preview}</div>
      </div>
      {convo.unread > 0 && (
        <span style={{
          minWidth: 18, height: 18, padding: '0 6px', borderRadius: 9, flexShrink: 0,
          background: accentColor, color: '#FFFFFF',
          fontSize: 10.5, fontWeight: 700,
          display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
        }}>{convo.unread}</span>
      )}
    </button>
  );
}

// ──────────────────────────────────────────────────────────────────────────────
// HELP-VIEW — Widget-Builder-Layout (1–3 konfigurierbare Blöcke)
// ──────────────────────────────────────────────────────────────────────────────
function HelpView({ palette, accentColor, typo, onStartChat }) {
  const [layout, setLayout]           = useState(() => loadHelpLayout());
  const [collections, setCollections] = useState(() => loadHelpCollections());
  const [articles, setArticles]       = useState(() => loadKBArticles());
  const [query, setQuery]             = useState('');

  useEffect(() => {
    const onUpdate = () => {
      setLayout(loadHelpLayout());
      setCollections(loadHelpCollections());
      setArticles(loadKBArticles());
    };
    window.addEventListener('storage', onUpdate);
    window.addEventListener('sh:help-collections:updated', onUpdate);
    window.addEventListener('sh:help-layout:updated', onUpdate);
    window.addEventListener('sh:kb-articles:updated', onUpdate);
    return () => {
      window.removeEventListener('storage', onUpdate);
      window.removeEventListener('sh:help-collections:updated', onUpdate);
      window.removeEventListener('sh:help-layout:updated', onUpdate);
      window.removeEventListener('sh:kb-articles:updated', onUpdate);
    };
  }, []);

  const q = query.trim().toLowerCase();
  const searching = q.length > 0;
  const searchResults = searching
    ? articles.filter(a =>
        a.status !== 'draft' &&
        ((a.title || '').toLowerCase().includes(q)
          || (a.category || '').toLowerCase().includes(q)
          || (a.body || '').toLowerCase().includes(q))
      )
    : [];

  return (
    <>
      <div style={{
        padding: '18px 20px 14px', flexShrink: 0,
        borderBottom: `1px solid ${palette.borderSoft}`,
      }}>
        <div style={{
          fontSize: 22, fontWeight: 700, color: palette.text,
          letterSpacing: '-0.02em', marginBottom: 10,
        }}>Hilfe</div>
        <div style={{
          display: 'flex', alignItems: 'center', gap: 8,
          padding: '10px 12px', borderRadius: 11,
          background: palette.subtleBg, border: `1px solid ${palette.border}`,
        }}>
          <Search size={14} color={palette.muted} strokeWidth={2} />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Wonach suchst du?"
            style={{
              flex: 1, border: 'none', background: 'transparent',
              fontSize: 13, color: palette.text, outline: 'none',
              fontFamily: 'inherit',
            }}
          />
          {query && (
            <button
              onClick={() => setQuery('')}
              aria-label="Suche leeren"
              style={{
                width: 18, height: 18, borderRadius: 9,
                border: 'none', background: palette.border,
                color: palette.text,
                display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
                cursor: 'pointer', fontSize: 11, fontWeight: 700, lineHeight: 1,
                fontFamily: 'inherit',
              }}
            >×</button>
          )}
        </div>
      </div>

      <div style={{ flex: 1, overflowY: 'auto', padding: '14px 16px 18px', display: 'flex', flexDirection: 'column', gap: 16 }}>
        {searching ? (
          <SearchResults
            results={searchResults}
            query={query}
            palette={palette}
            accentColor={accentColor}
            onStartChat={onStartChat}
          />
        ) : layout.length === 0 ? (
          <div style={{
            padding: '30px 16px', textAlign: 'center',
            border: `1px dashed ${palette.border}`, borderRadius: 12,
            background: palette.subtleBg,
          }}>
            <div style={{ fontSize: 12.5, color: palette.muted, lineHeight: 1.5 }}>
              Keine Widgets aktiv — im Editor konfigurieren.
            </div>
          </div>
        ) : layout.map((block) => (
          <HelpBlock
            key={block.id}
            block={block}
            palette={palette}
            accentColor={accentColor}
            collections={collections}
            articles={articles}
            onStartChat={onStartChat}
          />
        ))}
      </div>
    </>
  );
}

function SearchResults({ results, query, palette, accentColor, onStartChat }) {
  if (results.length === 0) {
    return (
      <div style={{
        padding: '30px 18px', textAlign: 'center',
        border: `1px dashed ${palette.border}`, borderRadius: 12,
        background: palette.subtleBg,
      }}>
        <div style={{
          display: 'inline-flex', width: 40, height: 40, borderRadius: 12,
          background: palette.surface, border: `1px solid ${palette.border}`,
          alignItems: 'center', justifyContent: 'center', color: palette.muted,
          marginBottom: 10,
        }}>
          <Search size={16} strokeWidth={1.8} />
        </div>
        <div style={{ fontSize: 13, fontWeight: 600, color: palette.text, marginBottom: 4 }}>
          Keine Treffer für „{query}"
        </div>
        <div style={{ fontSize: 12, color: palette.muted, lineHeight: 1.5, maxWidth: 260, margin: '0 auto 12px' }}>
          Frag uns direkt — wir helfen sofort weiter.
        </div>
        {onStartChat && (
          <button
            onClick={onStartChat}
            style={{
              padding: '8px 14px', borderRadius: 8, border: 'none',
              background: accentColor, color: '#FFFFFF',
              fontSize: 12.5, fontWeight: 600, cursor: 'pointer', fontFamily: 'inherit',
              boxShadow: `0 2px 6px -1px ${hexA(accentColor, 0.4)}`,
            }}
          >Konversation starten</button>
        )}
      </div>
    );
  }
  return (
    <div>
      <BlockHeading label={`${results.length} Treffer für „${query}"`} palette={palette} />
      <div style={{
        background: palette.surface, border: `1px solid ${palette.border}`,
        borderRadius: 14, boxShadow: palette.cardShadow, overflow: 'hidden',
      }}>
        {results.map((a, i) => (
          <ArticleRow
            key={a.id}
            article={{ ...a, readTime: a.readTime || estimateReadTime(a.body) }}
            palette={palette}
            isLast={i === results.length - 1}
          />
        ))}
      </div>
    </div>
  );
}

function HelpBlock({ block, palette, accentColor, collections, articles, onStartChat }) {
  if (block.type === 'collections') {
    const active = collections.filter(c => c.enabled !== false);
    const heading = block.config?.heading;
    if (active.length === 0) return null;
    const layout = block.config?.layout === 'grid' ? 'grid' : 'list';
    return (
      <div>
        {heading && <BlockHeading label={heading} palette={palette} />}
        {layout === 'grid' ? (
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
            {active.map((c) => (
              <CollectionTile key={c.id} collection={c} palette={palette} accentColor={accentColor} />
            ))}
          </div>
        ) : (
          <div style={{
            background: palette.surface,
            border: `1px solid ${palette.border}`,
            borderRadius: 14, overflow: 'hidden',
            boxShadow: palette.cardShadow,
          }}>
            {active.map((c, i) => (
              <CollectionRow
                key={c.id} collection={c} palette={palette} accentColor={accentColor}
                isLast={i === active.length - 1}
              />
            ))}
          </div>
        )}
      </div>
    );
  }

  if (block.type === 'articles') {
    const ids = block.config?.articleIds || [];
    const chosen = ids
      .map(id => articles.find(a => a.id === id))
      .filter(Boolean)
      .filter(a => a.status !== 'draft');
    const heading = block.config?.heading;
    const list = chosen.length > 0 ? chosen : MOCK_ARTICLES;
    return (
      <div>
        {heading && <BlockHeading label={heading} palette={palette} />}
        <div style={{
          background: palette.surface,
          border: `1px solid ${palette.border}`,
          borderRadius: 14, overflow: 'hidden',
          boxShadow: palette.cardShadow,
        }}>
          {list.map((a, i) => (
            <ArticleRow
              key={a.id}
              article={{
                ...a,
                readTime: a.readTime || estimateReadTime(a.body),
              }}
              palette={palette}
              isLast={i === list.length - 1}
            />
          ))}
        </div>
      </div>
    );
  }

  if (block.type === 'contact') {
    const cfg = { ...DEFAULT_HELP_CONTACT, ...(block.config || {}) };
    return <ContactBlock cfg={cfg} palette={palette} accentColor={accentColor} onStartChat={onStartChat} />;
  }

  return null;
}

function BlockHeading({ label, palette }) {
  return (
    <div style={{
      fontSize: 11, fontWeight: 600, color: palette.muted,
      textTransform: 'uppercase', letterSpacing: '.06em',
      marginBottom: 8,
    }}>{label}</div>
  );
}

function CollectionTile({ collection, palette, accentColor }) {
  const [hov, setHov] = useState(false);
  const Icon = HELP_ICON_MAP[collection.iconKey] || HelpCircle;
  return (
    <button
      onMouseEnter={() => setHov(true)}
      onMouseLeave={() => setHov(false)}
      style={{
        padding: '14px 12px', borderRadius: 12,
        background: palette.surface,
        border: `1px solid ${hov ? palette.borderHover : palette.border}`,
        boxShadow: hov ? '0 6px 14px -6px rgba(15,23,42,0.1)' : palette.cardShadow,
        transform: hov ? 'translateY(-1px)' : 'none',
        transition: 'all 180ms cubic-bezier(.2,.8,.2,1)',
        cursor: 'pointer', fontFamily: 'inherit', textAlign: 'left',
        display: 'flex', flexDirection: 'column', gap: 8,
      }}
    >
      <span style={{
        width: 32, height: 32, borderRadius: 9, flexShrink: 0,
        background: hov ? hexA(accentColor, 0.12) : palette.subtleBg,
        color: hov ? accentColor : palette.text,
        display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
        transition: 'background 150ms ease, color 150ms ease',
      }}>
        <Icon size={15} strokeWidth={1.9} />
      </span>
      <div>
        <div style={{ fontSize: 12.5, fontWeight: 600, color: palette.text, lineHeight: 1.25, letterSpacing: '-0.005em' }}>
          {collection.title}
        </div>
        <div style={{ fontSize: 11, color: palette.muted, marginTop: 3 }}>
          {collection.count} Artikel
        </div>
      </div>
    </button>
  );
}

function ContactBlock({ cfg, palette, accentColor, onStartChat }) {
  const team = useWidgetTeam().slice(0, 3);
  const [hov, setHov] = useState(false);
  return (
    <div style={{
      background: palette.surface,
      border: `1px solid ${palette.border}`,
      borderRadius: 14, padding: '14px 14px 12px',
      boxShadow: palette.cardShadow,
      display: 'flex', flexDirection: 'column', gap: 10,
    }}>
      {team.length > 0 && (
        <div style={{ display: 'flex', alignItems: 'center' }}>
          {team.map((m, i) => (
            <div key={m.id} title={m.name} style={{
              width: 34, height: 34, borderRadius: '50%',
              background: m.photoUrl ? 'transparent' : palette.avatarBgs[i % palette.avatarBgs.length],
              color: '#FFFFFF', fontSize: 11, fontWeight: 700,
              display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
              border: `2px solid ${palette.surface}`,
              marginLeft: i > 0 ? -10 : 0, overflow: 'hidden',
              boxShadow: '0 1px 2px rgba(15,23,42,0.1)',
            }}>
              {m.photoUrl
                ? <img src={m.photoUrl} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                : getInitials(m.name)}
            </div>
          ))}
        </div>
      )}
      <div>
        <div style={{ fontSize: 14, fontWeight: 600, color: palette.text, letterSpacing: '-0.01em' }}>
          {cfg.heading}
        </div>
        {cfg.subtitle && (
          <div style={{ fontSize: 12, color: palette.muted, marginTop: 3, lineHeight: 1.5 }}>
            {cfg.subtitle}
          </div>
        )}
      </div>
      <button
        onClick={onStartChat}
        onMouseEnter={() => setHov(true)}
        onMouseLeave={() => setHov(false)}
        style={{
          marginTop: 2, height: 36,
          padding: '0 14px', borderRadius: 8, border: 'none',
          background: `linear-gradient(135deg, ${accentColor} 0%, ${shade(accentColor, -12)} 100%)`,
          color: '#FFFFFF', fontSize: 13, fontWeight: 600, fontFamily: 'inherit',
          cursor: 'pointer',
          boxShadow: `0 4px 12px -3px ${hexA(accentColor, hov ? 0.5 : 0.35)}`,
          transform: hov ? 'translateY(-1px)' : 'none',
          transition: 'all 180ms cubic-bezier(.2,.8,.2,1)',
          display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: 7,
        }}
      >
        <MessageCircle size={13} strokeWidth={2} />
        {cfg.ctaLabel}
      </button>
    </div>
  );
}

function estimateReadTime(body) {
  const words = String(body || '').trim().split(/\s+/).length;
  const mins = Math.max(1, Math.round(words / 220));
  return `${mins} Min`;
}

function CollectionRow({ collection, palette, accentColor, isLast }) {
  const [hov, setHov] = useState(false);
  const Icon = HELP_ICON_MAP[collection.iconKey] || HelpCircle;
  return (
    <button
      onMouseEnter={() => setHov(true)}
      onMouseLeave={() => setHov(false)}
      style={{
        width: '100%',
        display: 'flex', alignItems: 'center', gap: 12,
        padding: '13px 14px',
        background: hov ? palette.subtleBg : 'transparent',
        border: 'none',
        borderBottom: isLast ? 'none' : `1px solid ${palette.border}`,
        cursor: 'pointer', fontFamily: 'inherit', textAlign: 'left',
        transition: 'background 120ms ease',
      }}
    >
      <span style={{
        width: 34, height: 34, borderRadius: 10, flexShrink: 0,
        background: hov ? hexA(accentColor, 0.12) : palette.subtleBg,
        color: hov ? accentColor : palette.text,
        display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
        transition: 'background 150ms ease, color 150ms ease',
      }}>
        <Icon size={16} strokeWidth={1.9} />
      </span>
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ fontSize: 13, fontWeight: 600, color: palette.text, lineHeight: 1.3, letterSpacing: '-0.005em' }}>
          {collection.title}
        </div>
        <div style={{ fontSize: 11.5, color: palette.muted, marginTop: 2 }}>
          {collection.count} {collection.count === 1 ? 'Artikel' : 'Artikel'}
        </div>
      </div>
      <ChevronRight size={14} color={palette.muted} strokeWidth={2} style={{ flexShrink: 0 }} />
    </button>
  );
}

function ArticleRow({ article, palette, isLast }) {
  const [hov, setHov] = useState(false);
  return (
    <button
      onMouseEnter={() => setHov(true)}
      onMouseLeave={() => setHov(false)}
      style={{
        display: 'flex', alignItems: 'center', gap: 10,
        padding: '11px 13px', width: '100%',
        borderBottom: isLast ? 'none' : `1px solid ${palette.border}`,
        background: hov ? palette.subtleBg : 'transparent',
        border: 'none', cursor: 'pointer', fontFamily: 'inherit', textAlign: 'left',
        borderBottomColor: isLast ? 'transparent' : palette.border,
        transition: 'background 120ms ease',
      }}
    >
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ fontSize: 13, fontWeight: 500, color: palette.text, marginBottom: 2 }}>
          {article.title}
        </div>
        <div style={{ fontSize: 11, color: palette.muted }}>
          {article.category} · {article.readTime}
        </div>
      </div>
      <ChevronRight size={13} color={palette.muted} strokeWidth={2} />
    </button>
  );
}

// ──────────────────────────────────────────────────────────────────────────────
// CHAT-VIEW — Intercom-Style mit Quick-Replies und Product-Card
// ──────────────────────────────────────────────────────────────────────────────
function ChatView({ palette, sendColor, accentColor, conversation, offline, appearance, audience, typo, onBack }) {
  const team = useWidgetTeam();
  const primary = team[0];
  const agentName = primary?.name || 'Support';
  const agentInitials = primary ? getInitials(primary.name) : 'SU';
  const agentPhoto = primary?.photoUrl || '';
  const isUser = audience === 'users';
  const onlineStatus = appearance?.onlineStatus || 'Wir antworten in wenigen Minuten';
  const offlineStatus = appearance?.offlineStatus || 'Wir sind offline.';

  // Nutzer-Nachrichten (Text/Bild/GIF), werden an den Fake-Verlauf angehängt.
  const [userMessages, setUserMessages] = useState([]);
  const messagesEndRef = useRef(null);
  const handleSendMessage = (content) => {
    setUserMessages(prev => [...prev, { ...content, id: Date.now() + Math.random() }]);
  };
  // Auto-Scroll ans Ende bei neuer Nachricht
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
  }, [userMessages.length]);

  return (
    <>
      {/* Header */}
      <div style={{
        padding: '14px 16px',
        display: 'flex', alignItems: 'center', gap: 12,
        borderBottom: `1px solid ${palette.borderSoft}`,
        background: palette.surface,
      }}>
        <button onClick={onBack} style={iconBtn(palette)} aria-label="Zurück">
          <ChevronLeft size={15} strokeWidth={2} />
        </button>
        <div style={{
          width: 36, height: 36, flexShrink: 0,
          position: 'relative',
        }}>
          <div style={{
            width: '100%', height: '100%', borderRadius: '50%',
            background: agentPhoto ? 'transparent' : `linear-gradient(135deg, ${palette.avatarBgs[0]} 0%, ${shade(palette.avatarBgs[0], -15)} 100%)`,
            color: '#FFFFFF',
            display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
            fontSize: 11, fontWeight: 700, overflow: 'hidden',
            boxShadow: '0 2px 6px rgba(15,23,42,0.12)',
          }}>
            {agentPhoto
              ? <img src={agentPhoto} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
              : agentInitials}
          </div>
          {!offline && (
            <span className="sh-pulse-live" style={{
              position: 'absolute', bottom: 0, right: 0,
              width: 11, height: 11, borderRadius: '50%',
              background: '#22C55E', border: `2px solid ${palette.surface}`,
            }} />
          )}
        </div>
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ fontSize: 14, fontWeight: 600, color: palette.text, lineHeight: 1.2 }}>
            {agentName}
          </div>
          {(() => {
            const reply = conversation?.replyExpectations;
            if (reply && reply.enabled === false) return null;
            let statusText;
            if (!offline) {
              statusText = onlineStatus;
            } else if (reply?.showOutsideHoursMessage && reply.outsideHoursMessage) {
              statusText = reply.outsideHoursMessage;
            } else if (reply?.showDuringHours) {
              return null;
            } else {
              statusText = offlineStatus.split('—')[0].trim();
            }
            return (
              <div style={{
                fontSize: 11.5, color: palette.muted,
                display: 'flex', alignItems: 'center', gap: 5, marginTop: 1,
                fontWeight: typo.bodyWeight,
              }}>
                <span style={{
                  width: 6, height: 6, borderRadius: '50%',
                  background: offline ? '#CBD5E1' : '#22C55E',
                }} />
                {statusText}
              </div>
            );
          })()}
        </div>
        <button style={iconBtn(palette)}>
          <MoreHorizontal size={15} strokeWidth={2} />
        </button>
      </div>

      {/* Context-Pill (Users) */}
      {isUser && (
        <div style={{
          padding: '8px 14px',
          borderBottom: `1px solid ${palette.borderSoft}`,
          background: palette.subtleBg,
          display: 'flex', alignItems: 'center', gap: 8,
          fontSize: 11.5, color: palette.muted,
        }}>
          <Package size={11} strokeWidth={2} />
          <span>Thema: <strong style={{ color: palette.text }}>Versand · Bestellung #{MOCK_USER.lastOrder.id}</strong></span>
        </div>
      )}

      {/* Messages */}
      <div style={{
        flex: 1, overflowY: 'auto',
        padding: '18px 16px',
        display: 'flex', flexDirection: 'column', gap: 12,
        background: palette.chatBg,
      }}>
        <DayDivider label="Heute" palette={palette} />
        <Bubble palette={palette} sendColor={sendColor} typo={typo}
          who="agent" avatarInitials={agentInitials} avatarPhoto={agentPhoto}>
          {isUser && primary
            ? `Hi ${MOCK_USER.firstName}! Ich bin ${primary.name.split(' ')[0]} — ich sehe deine Bestellung #${MOCK_USER.lastOrder.id}. Wobei kann ich helfen?`
            : (primary ? `Hallo, ich bin ${primary.name.split(' ')[0]}. Wie kann ich dir helfen?` : 'Hallo! Wie können wir helfen?')
          }
        </Bubble>
        <Bubble palette={palette} sendColor={sendColor} typo={typo} who="user">
          {isUser ? 'Ist mein Paket schon unterwegs?' : 'Wo ist mein Paket?'}
        </Bubble>
        <Bubble palette={palette} sendColor={sendColor} typo={typo}
          who="agent" avatarInitials={agentInitials} avatarPhoto={agentPhoto}>
          <strong>Bestellung #{isUser ? MOCK_USER.lastOrder.id : '4821'}</strong> ist unterwegs mit DHL.<br />
          Tracking: <span style={{ color: sendColor, borderBottom: `1px solid ${hexA(sendColor, 0.4)}` }}>DE202410789012</span>
        </Bubble>

        {/* Product/Order-Card inside chat */}
        <ChatOrderCard palette={palette} typo={typo} accentColor={accentColor} sendColor={sendColor} />

        {/* Quick-Reply-Chips */}
        <QuickReplyRow palette={palette} accentColor={accentColor} />

        <Bubble palette={palette} sendColor={sendColor} typo={typo}
          who="agent" typing avatarInitials={agentInitials} avatarPhoto={agentPhoto} />

        {/* Nutzer-Nachrichten (live über den Input gesendet) */}
        {userMessages.map(msg => {
          const isMedia = msg.type === 'image' || msg.type === 'gif';
          return (
            <Bubble key={msg.id} palette={palette} sendColor={sendColor} typo={typo} who="user" media={isMedia}>
              {isMedia ? (
                <img src={msg.value} alt=""
                  style={{
                    display: 'block', maxWidth: 220, maxHeight: 220,
                    borderRadius: 14, objectFit: 'cover',
                  }}
                />
              ) : <AppleText>{msg.value}</AppleText>}
            </Bubble>
          );
        })}
        <div ref={messagesEndRef} />
      </div>

      {/* Input */}
      <ChatMessageInput
        palette={palette}
        sendColor={sendColor}
        typo={typo}
        onSend={handleSendMessage}
      />
    </>
  );
}

function DayDivider({ label, palette }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 10, margin: '2px 0 4px' }}>
      <span style={{ flex: 1, height: 1, background: palette.border }} />
      <span style={{ fontSize: 10.5, color: palette.muted, fontWeight: 600, letterSpacing: '.04em', textTransform: 'uppercase' }}>
        {label}
      </span>
      <span style={{ flex: 1, height: 1, background: palette.border }} />
    </div>
  );
}

function ChatOrderCard({ palette, typo, accentColor, sendColor }) {
  return (
    <div style={{
      marginLeft: 28,
      padding: '12px 13px', borderRadius: 14,
      background: palette.surface,
      border: `1px solid ${palette.border}`,
      boxShadow: palette.cardShadow,
      maxWidth: '78%', alignSelf: 'flex-start',
    }}>
      <div style={{
        display: 'flex', alignItems: 'center', gap: 10, marginBottom: 9,
        paddingBottom: 9, borderBottom: `1px solid ${palette.border}`,
      }}>
        <span style={{
          width: 32, height: 32, borderRadius: 8, flexShrink: 0,
          background: palette.isDark ? 'rgba(100,92,255,0.2)' : hexA(accentColor, 0.12),
          color: accentColor,
          display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
        }}>
          <Package size={15} strokeWidth={2} />
        </span>
        <div>
          <div style={{ fontSize: 12, fontWeight: 600, color: palette.text }}>
            Bestellung #{MOCK_USER.lastOrder.id}
          </div>
          <div style={{ fontSize: 11, color: palette.muted, marginTop: 1 }}>
            Zustellung {MOCK_USER.lastOrder.eta}
          </div>
        </div>
      </div>
      <div style={{ display: 'flex', gap: 6 }}>
        <button style={chatCardBtn(palette, sendColor, true)}>Tracking öffnen</button>
        <button style={chatCardBtn(palette, sendColor, false)}>Details</button>
      </div>
    </div>
  );
}

function chatCardBtn(palette, sendColor, primary) {
  return {
    flex: 1, padding: '8px 10px', borderRadius: 8,
    border: primary ? 'none' : `1px solid ${palette.border}`,
    background: primary ? sendColor : 'transparent',
    color: primary ? '#FFFFFF' : palette.text,
    fontSize: 11.5, fontWeight: 600, cursor: 'pointer',
    fontFamily: 'inherit',
    transition: 'all 150ms ease',
  };
}

function QuickReplyRow({ palette, accentColor }) {
  const replies = ['Tracking öffnen', 'Adresse prüfen', 'Zurücksenden'];
  return (
    <div style={{ marginLeft: 28, display: 'flex', flexWrap: 'wrap', gap: 6 }}>
      {replies.map(r => (
        <QuickReplyChip key={r} palette={palette} accentColor={accentColor} label={r} />
      ))}
    </div>
  );
}

function QuickReplyChip({ palette, accentColor, label }) {
  const [hov, setHov] = useState(false);
  return (
    <button
      onMouseEnter={() => setHov(true)}
      onMouseLeave={() => setHov(false)}
      style={{
        padding: '7px 12px', borderRadius: 16,
        background: hov ? hexA(accentColor, palette.isDark ? 0.2 : 0.1) : palette.surface,
        border: `1px solid ${hov ? hexA(accentColor, 0.4) : palette.border}`,
        color: hov ? accentColor : palette.text,
        fontSize: 11.5, fontWeight: 500, cursor: 'pointer',
        fontFamily: 'inherit',
        transition: 'all 120ms ease',
      }}
    >{label}</button>
  );
}

function Bubble({ palette, sendColor, typo, who, children, typing, avatarInitials = 'A', avatarPhoto = '', media = false }) {
  const isUser = who === 'user';
  return (
    <div className="sh-reveal" style={{
      display: 'flex', justifyContent: isUser ? 'flex-end' : 'flex-start', gap: 7,
    }}>
      {!isUser && (
        <div style={{
          width: 22, height: 22, borderRadius: '50%', flexShrink: 0,
          background: avatarPhoto ? 'transparent' : palette.avatarBgs[0],
          color: '#FFFFFF',
          display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
          fontSize: 9, fontWeight: 700, marginTop: 'auto', overflow: 'hidden',
          boxShadow: '0 1px 2px rgba(15,23,42,0.12)',
        }}>
          {avatarPhoto
            ? <img src={avatarPhoto} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
            : avatarInitials}
        </div>
      )}
      <div style={{
        maxWidth: '78%',
        padding: media ? 0 : (typing ? '11px 14px' : '9px 13px'),
        borderRadius: isUser ? '18px 18px 4px 18px' : '18px 18px 18px 4px',
        background: media
          ? 'transparent'
          : (isUser
            ? `linear-gradient(135deg, ${sendColor} 0%, ${shade(sendColor, -10)} 100%)`
            : palette.surface),
        color: isUser ? '#FFFFFF' : palette.text,
        fontSize: 13,
        lineHeight: 1.45,
        fontWeight: typo.bodyWeight,
        boxShadow: media
          ? '0 3px 10px -2px rgba(15,23,42,0.15)'
          : (isUser
            ? `0 3px 10px -2px ${hexA(sendColor, 0.35)}`
            : palette.cardShadow),
        border: media ? 'none' : (isUser ? 'none' : `1px solid ${palette.border}`),
        overflow: media ? 'hidden' : 'visible',
      }}>
        {typing ? (
          <span style={{ display: 'inline-flex', gap: 4, alignItems: 'center' }}>
            {[0, 1, 2].map(i => (
              <span key={i} style={{
                width: 6, height: 6, borderRadius: '50%', background: palette.muted,
                animation: 'sh-flow-pulse 1.2s ease-in-out infinite',
                animationDelay: `${i * 0.15}s`,
              }} />
            ))}
          </span>
        ) : children}
      </div>
    </div>
  );
}

// ──────────────────────────────────────────────────────────────────────────────
// PRECHAT-VIEW — Formular vor dem ersten Chat
// ──────────────────────────────────────────────────────────────────────────────
function PrechatView({ palette, sendColor, accentColor, prechat, offline, typo, appearance, audience, onBack, onSubmit }) {
  const fields = offline ? (prechat?.offlineFields || []) : (prechat?.onlineFields || []);
  const message = prechat?.message || 'Bitte fülle kurz aus:';
  const isUser = audience === 'users';
  const brand = appearance?.brandName || 'Support';

  return (
    <>
      {/* Header */}
      <div style={{
        padding: '20px 20px 16px', flexShrink: 0,
        background: palette.isDark
          ? `linear-gradient(180deg, ${hexA(accentColor, 0.18)} 0%, ${palette.surface} 100%)`
          : `linear-gradient(180deg, ${hexA(accentColor, 0.085)} 0%, ${palette.surface} 100%)`,
        borderBottom: `1px solid ${palette.borderSoft}`,
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 14 }}>
          <button onClick={onBack} style={iconBtn(palette)} aria-label="Zurück">
            <ChevronLeft size={15} strokeWidth={2} />
          </button>
          <span style={{
            width: 22, height: 22, borderRadius: 6,
            background: accentColor, color: '#fff',
            display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
            fontSize: 11, fontWeight: 700,
          }}>{brand[0].toUpperCase()}</span>
          <span style={{ fontSize: 12.5, fontWeight: 600, color: palette.text }}>{brand}</span>
        </div>
        <div style={{
          fontSize: 22, fontWeight: 700, color: palette.text,
          letterSpacing: '-0.02em', marginBottom: 4,
        }}>
          {isUser ? `Hi ${MOCK_USER.firstName} 👋` : 'Kurz bevor wir starten'}
        </div>
        <div style={{ fontSize: 12.5, color: palette.muted, lineHeight: 1.45, fontWeight: typo.bodyWeight }}>
          {isUser ? 'Wir haben deine Daten schon. Sag kurz, worum es geht:' : message}
        </div>
      </div>

      {/* Form */}
      <div style={{ flex: 1, overflowY: 'auto', padding: '12px 18px 16px', display: 'flex', flexDirection: 'column', gap: 11 }}>
        {isUser && (
          <div style={{
            padding: '11px 13px', borderRadius: 11,
            background: palette.subtleBg, border: `1px solid ${palette.border}`,
            display: 'flex', alignItems: 'center', gap: 10,
          }}>
            <span style={{
              width: 34, height: 34, borderRadius: '50%', flexShrink: 0,
              background: palette.avatarBgs[2], color: '#FFFFFF',
              display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
              fontSize: 11.5, fontWeight: 700,
            }}>{getInitials(MOCK_USER.fullName)}</span>
            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={{ fontSize: 13, fontWeight: 600, color: palette.text, lineHeight: 1.2 }}>
                {MOCK_USER.fullName}
              </div>
              <div style={{ fontSize: 11.5, color: palette.muted, marginTop: 1 }}>
                {MOCK_USER.email}
              </div>
            </div>
            <Check size={14} strokeWidth={2.2} color={sendColor} />
          </div>
        )}

        {(isUser
          ? fields.filter(f => f.type === 'select' || f.type === 'textarea')
          : fields
        ).map((f) => <PreField key={f.id} field={f} palette={palette} typo={typo} />)}

        {!isUser && prechat?.requireConsent && (
          <label style={{
            display: 'flex', alignItems: 'flex-start', gap: 8,
            fontSize: 11.5, color: palette.muted, lineHeight: 1.45,
            cursor: 'pointer', marginTop: 2,
            fontWeight: typo.bodyWeight,
          }}>
            <input type="checkbox" style={{ marginTop: 1, accentColor: sendColor }} />
            <span>Ich bin mit der Datenverarbeitung gemäß Datenschutzerklärung einverstanden.</span>
          </label>
        )}

        <button onClick={onSubmit} style={{
          marginTop: 6, height: 42, border: 'none', borderRadius: 12,
          background: `linear-gradient(135deg, ${sendColor} 0%, ${shade(sendColor, -12)} 100%)`,
          color: '#FFFFFF',
          fontWeight: 600, fontSize: 13.5,
          cursor: 'pointer', fontFamily: 'inherit',
          boxShadow: `0 6px 16px -4px ${hexA(sendColor, 0.4)}`,
          transition: 'transform 150ms ease',
        }}
          onMouseEnter={(e) => { e.currentTarget.style.transform = 'translateY(-1px)'; }}
          onMouseLeave={(e) => { e.currentTarget.style.transform = 'translateY(0)'; }}
        >
          {offline ? 'Nachricht senden' : (isUser ? 'Direkt chatten' : 'Chat starten')}
        </button>
      </div>
    </>
  );
}

function PreField({ field, palette, typo }) {
  const base = {
    width: '100%', border: `1px solid ${palette.border}`, borderRadius: 10, padding: '10px 12px',
    fontSize: 13, outline: 'none', fontFamily: 'inherit',
    background: palette.surface, color: palette.text, fontWeight: typo.bodyWeight,
    transition: 'border-color 150ms ease',
  };
  return (
    <div>
      <label style={{
        fontSize: 11.5, fontWeight: 500, color: palette.muted,
        marginBottom: 5, display: 'block',
      }}>
        {field.label}{field.required && <span style={{ color: '#EF4444', marginLeft: 3 }}>*</span>}
      </label>
      {field.type === 'textarea' ? (
        <textarea rows={3} placeholder={field.placeholder || ''} style={{ ...base, resize: 'vertical', lineHeight: 1.5 }} />
      ) : field.type === 'select' ? (
        <select style={{ ...base, height: 40, cursor: 'pointer' }}>
          {(field.options || []).map(o => <option key={o}>{o}</option>)}
        </select>
      ) : (
        <input type={field.type === 'email' ? 'email' : 'text'} placeholder={field.placeholder || ''} style={{ ...base, height: 40 }} />
      )}
    </div>
  );
}

// ──────────────────────────────────────────────────────────────────────────────
// BOTTOM-TAB-NAV
// ──────────────────────────────────────────────────────────────────────────────
function BottomTabNav({ palette, accentColor, typo, activeSpaces, activeTab, onChange, unreadCount }) {
  const iconMap = { home: Home, messages: MessageCircle, help: BookOpen };
  const labelMap = { home: 'Home', messages: 'Messages', help: 'Hilfe' };

  return (
    <div style={{
      flexShrink: 0,
      display: 'flex', alignItems: 'stretch',
      borderTop: `1px solid ${palette.borderSoft}`,
      background: palette.surface,
      padding: '6px 4px',
      gap: 2,
    }}>
      {activeSpaces.map(key => {
        const Icon = iconMap[key] || Home;
        const active = activeTab === key;
        const showBadge = key === 'messages' && unreadCount > 0;
        return (
          <button
            key={key}
            onClick={() => onChange(key)}
            style={{
              flex: 1, padding: '8px 4px', borderRadius: 10,
              background: 'transparent', border: 'none', cursor: 'pointer',
              display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 3,
              color: active ? accentColor : palette.muted,
              position: 'relative', fontFamily: 'inherit',
              transition: 'color 150ms ease',
            }}
          >
            <span style={{ position: 'relative', display: 'inline-flex' }}>
              <Icon size={18} strokeWidth={active ? 2.3 : 2} />
              {showBadge && (
                <span style={{
                  position: 'absolute', top: -4, right: -6,
                  minWidth: 14, height: 14, padding: '0 4px', borderRadius: 7,
                  background: '#EF4444', color: '#FFFFFF',
                  fontSize: 9.5, fontWeight: 700,
                  display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
                  border: `2px solid ${palette.surface}`,
                }}>{unreadCount}</span>
              )}
            </span>
            <span style={{
              fontSize: 10.5, fontWeight: active ? 600 : 500,
              letterSpacing: '.01em',
            }}>{labelMap[key]}</span>
          </button>
        );
      })}
    </div>
  );
}

// ──────────────────────────────────────────────────────────────────────────────
// LAUNCHER-BUBBLE
// ──────────────────────────────────────────────────────────────────────────────
function LauncherBubble({ palette, badge, appearance, buttonType, audience = 'visitors', accentColor, team }) {
  const launcherLogo = appearance?.launcherLogoUrl || appearance?.logoUrl;
  const IconCmp = badge === 'sparkles' ? Sparkles : badge === 'question' ? HelpCircle : MessageCircle;
  const isUser = audience === 'users';
  const unread = isUser ? 2 : 0;
  const showProactive = !isUser;
  const topAgent = team?.[0];

  if (buttonType === 'sidebar') {
    return (
      <div className="sh-smooth" style={{
        width: 44, height: 180, borderRadius: '12px 0 0 12px',
        background: `linear-gradient(180deg, ${accentColor} 0%, ${shade(accentColor, -10)} 100%)`,
        color: '#FFFFFF',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        cursor: 'pointer',
        boxShadow: `0 14px 36px -10px ${hexA(accentColor, 0.45)}`,
        position: 'relative',
      }}>
        <span style={{
          writingMode: 'vertical-rl', transform: 'rotate(180deg)',
          fontSize: 12, fontWeight: 600, letterSpacing: '.08em',
          textTransform: 'uppercase',
        }}>Hilfe</span>
        {unread > 0 && (
          <span style={{
            position: 'absolute', top: 8, left: -7,
            minWidth: 20, height: 20, padding: '0 5px', borderRadius: 10,
            background: '#EF4444', color: '#FFFFFF',
            fontSize: 10.5, fontWeight: 700,
            display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
            border: '2px solid #FFFFFF',
          }}>{unread}</span>
        )}
      </div>
    );
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 12 }}>
      {/* Proaktives Greeting (Visitors) */}
      {showProactive && topAgent && (
        <div className="sh-reveal" style={{
          maxWidth: 280,
          background: '#FFFFFF',
          borderRadius: 16,
          padding: '11px 14px',
          boxShadow: '0 12px 32px -10px rgba(15,23,42,0.2), 0 3px 8px -3px rgba(15,23,42,0.06)',
          border: '1px solid rgba(15,23,42,0.06)',
          display: 'flex', alignItems: 'flex-start', gap: 10,
        }}>
          <span style={{
            width: 26, height: 26, borderRadius: '50%', flexShrink: 0,
            background: topAgent.photoUrl ? 'transparent' : '#645CFF',
            color: '#FFFFFF',
            display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
            fontSize: 10, fontWeight: 700, overflow: 'hidden',
          }}>
            {topAgent.photoUrl
              ? <img src={topAgent.photoUrl} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
              : getInitials(topAgent.name)}
          </span>
          <div style={{ fontSize: 13, color: '#0F172A', lineHeight: 1.4 }}>
            <strong>Hi, {topAgent.name.split(' ')[0]} hier</strong> 👋 <br />
            <span style={{ color: '#64748B' }}>Hast du Fragen zu deiner Bestellung?</span>
          </div>
        </div>
      )}

      {/* Launcher-Bubble */}
      <div className="sh-smooth" style={{
        width: 64, height: 64, borderRadius: '50%',
        background: `linear-gradient(135deg, ${accentColor} 0%, ${shade(accentColor, -18)} 100%)`,
        color: '#FFFFFF',
        display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
        cursor: 'pointer', position: 'relative',
        boxShadow: `0 18px 40px -12px ${hexA(accentColor, 0.55)}, 0 5px 12px -3px rgba(15,23,42,0.18)`,
      }}>
        {launcherLogo ? (
          <img src={launcherLogo} alt="" style={{ width: 30, height: 30, objectFit: 'contain', borderRadius: 4 }} />
        ) : (
          <IconCmp size={26} strokeWidth={1.85} />
        )}
        {unread > 0 && (
          <span className="sh-pulse-live" style={{
            position: 'absolute', top: -2, right: -2,
            minWidth: 22, height: 22, padding: '0 6px', borderRadius: 11,
            background: '#EF4444', color: '#FFFFFF',
            fontSize: 11, fontWeight: 700,
            display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
            border: '2.5px solid #FFFFFF',
          }}>{unread}</span>
        )}
      </div>
    </div>
  );
}

// ──────────────────────────────────────────────────────────────────────────────
// HELPERS
// ──────────────────────────────────────────────────────────────────────────────
function iconBtn(palette) {
  return {
    width: 28, height: 28, borderRadius: 8,
    background: 'transparent', border: 'none', cursor: 'pointer',
    color: palette.muted,
    display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
    transition: 'all 150ms ease',
  };
}

function resolveStartButtonText(conversation) {
  if (!conversation) return 'Sende uns eine Nachricht';
  if (conversation.startButtonCustom) return conversation.startButtonCustom;
  const map = {
    send_message: 'Sende uns eine Nachricht',
    ask_question: 'Frage stellen',
    chat: 'Mit uns chatten',
    start_chat: 'Gespräch starten',
    contact: 'Kontakt aufnehmen',
    contact_support: 'Support kontaktieren',
  };
  return map[conversation.startButtonText] || 'Sende uns eine Nachricht';
}

function getPalette(theme, appearance) {
  const effective = theme === 'match_system'
    ? (typeof window !== 'undefined' && window.matchMedia?.('(prefers-color-scheme: dark)').matches ? 'dark' : 'light')
    : theme;
  if (effective === 'dark') {
    return {
      isDark: true,
      surface: '#18181B',
      subtleBg: '#232326',
      bodyBg: '#141416',
      chatBg: '#0F0F11',
      border: 'rgba(255,255,255,0.08)',
      borderSoft: 'rgba(255,255,255,0.06)',
      borderHover: 'rgba(255,255,255,0.18)',
      text: '#F5F5F7',
      muted: '#9CA3AF',
      noticeBg: 'rgba(100,92,255,0.1)',
      noticeBorder: 'rgba(100,92,255,0.22)',
      cardShadow: '0 1px 2px rgba(0,0,0,0.3)',
      avatarBgs: ['#645CFF', '#7C3AED', '#4F46E5', '#0EA5E9', '#EC4899'],
    };
  }
  return {
    isDark: false,
    surface: '#FFFFFF',
    subtleBg: '#F6F6F8',
    bodyBg: '#FBFBFC',
    chatBg: '#FAFAF7',
    border: 'rgba(15,23,42,0.08)',
    borderSoft: 'rgba(15,23,42,0.05)',
    borderHover: 'rgba(15,23,42,0.18)',
    text: '#0F172A',
    muted: '#64748B',
    noticeBg: '#F8F7FC',
    noticeBorder: 'rgba(100,92,255,0.2)',
    cardShadow: '0 1px 2px rgba(15,23,42,0.04), 0 1px 3px rgba(15,23,42,0.03)',
    avatarBgs: ['#645CFF', '#7C3AED', '#4F46E5', '#0EA5E9', '#EC4899'],
  };
}

function hexA(hex, alpha) {
  try {
    const clean = hex.replace('#', '');
    const n = parseInt(clean.length === 3 ? clean.split('').map(c => c + c).join('') : clean, 16);
    const r = (n >> 16) & 0xff, g = (n >> 8) & 0xff, b = n & 0xff;
    return `rgba(${r},${g},${b},${alpha})`;
  } catch { return `rgba(100,92,255,${alpha})`; }
}

// Mischt zwei Hex-Farben im angegebenen Verhältnis (ratio = Anteil von hexB, 0–1).
function mixHex(hexA, hexB, ratio) {
  try {
    const parse = h => {
      const c = h.replace('#', '');
      const n = parseInt(c.length === 3 ? c.split('').map(x => x + x).join('') : c, 16);
      return [(n >> 16) & 0xff, (n >> 8) & 0xff, n & 0xff];
    };
    const [r1, g1, b1] = parse(hexA);
    const [r2, g2, b2] = parse(hexB);
    const r = Math.round(r1 * (1 - ratio) + r2 * ratio);
    const g = Math.round(g1 * (1 - ratio) + g2 * ratio);
    const b = Math.round(b1 * (1 - ratio) + b2 * ratio);
    return '#' + [r, g, b].map(x => x.toString(16).padStart(2, '0')).join('');
  } catch { return hexA; }
}

function shade(hex, percent) {
  try {
    const clean = hex.replace('#', '');
    const n = parseInt(clean.length === 3 ? clean.split('').map(c => c + c).join('') : clean, 16);
    let r = (n >> 16) & 0xff, g = (n >> 8) & 0xff, b = n & 0xff;
    const amt = Math.round(2.55 * percent);
    r = Math.max(0, Math.min(255, r + amt));
    g = Math.max(0, Math.min(255, g + amt));
    b = Math.max(0, Math.min(255, b + amt));
    return '#' + ((r << 16) | (g << 8) | b).toString(16).padStart(6, '0');
  } catch { return hex; }
}
