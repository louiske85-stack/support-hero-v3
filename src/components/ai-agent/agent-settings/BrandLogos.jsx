import React from 'react';

// Brand logos — bevorzugt PNGs aus /public/logos/, Fallback: inline SVG.
// Einfach die Dateien dort ablegen:
//   /public/logos/dhl.png
//   /public/logos/hermes.png
//   /public/logos/dpd.png

const UID = () => Math.random().toString(36).slice(2, 9);

function ImgOrSvg({ src, size, fallback }) {
  const [ok, setOk] = React.useState(true);
  if (!ok) return fallback;
  return (
    <img src={src} alt="" onError={() => setOk(false)}
      style={{ width: size, height: size, borderRadius: size * 0.22, objectFit: 'cover', display: 'block' }} />
  );
}

/* ── Shopify ─────────────────────────────────── */
export function ShopifyLogo({ size = 34 }) {
  const [broken, setBroken] = React.useState(false);
  return (
    <div style={{
      width: size, height: size, borderRadius: size * 0.22,
      background: '#FFFFFF', border: '1px solid #E2E8F0',
      display: 'flex', alignItems: 'center', justifyContent: 'center',
    }}>
      {broken ? (
        <div style={{
          width: size * 0.78, height: size * 0.78, borderRadius: size * 0.16,
          background: '#95BF47', color: '#FFF',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          fontWeight: 700, fontSize: size * 0.38,
        }}>S</div>
      ) : (
        <img src="https://cdn.worldvectorlogo.com/logos/shopify.svg" alt="Shopify"
          onError={() => setBroken(true)}
          style={{ width: size * 0.78, height: size * 0.78, objectFit: 'contain' }} />
      )}
    </div>
  );
}

/* ── DHL ─────────────────────────────────── */
function DHLSvg({ size }) {
  const id = UID();
  return (
    <svg width={size} height={size} viewBox="0 0 100 100">
      <defs>
        <linearGradient id={`dhl-bg-${id}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#FFE555"/>
          <stop offset="55%" stopColor="#FFCC00"/>
          <stop offset="100%" stopColor="#E8A900"/>
        </linearGradient>
      </defs>
      <rect width="100" height="100" rx="22" fill={`url(#dhl-bg-${id})`}/>
      <g fill="#D40511">
        <path d="M10 38 h14 l-4 5 h-14 z"/><path d="M26 38 h18 l-4 5 h-18 z"/>
        <path d="M46 38 h24 l-4 5 h-24 z"/><path d="M72 38 h18 l-4 5 h-18 z"/>
      </g>
      <text x="50" y="62" textAnchor="middle" fontFamily="Helvetica Neue, Arial Black, Arial, sans-serif"
        fontSize="24" fontWeight="900" fill="#D40511" fontStyle="italic" letterSpacing="-1">DHL</text>
      <g fill="#D40511">
        <path d="M10 67 h14 l-4 5 h-14 z"/><path d="M26 67 h18 l-4 5 h-18 z"/>
        <path d="M46 67 h24 l-4 5 h-24 z"/><path d="M72 67 h18 l-4 5 h-18 z"/>
      </g>
    </svg>
  );
}
export function DHLLogo({ size = 34 }) {
  return <ImgOrSvg src="/logos/dhl.png" size={size} fallback={<DHLSvg size={size} />} />;
}

/* ── DPD ─────────────────────────────────── */
function DPDSvg({ size }) {
  return (
    <svg width={size} height={size} viewBox="0 0 100 100">
      <rect width="100" height="100" rx="22" fill="#FFFFFF" stroke="#E2E8F0"/>
      <g transform="translate(16 30)">
        <polygon points="14,0 28,7 14,14 0,7" fill="#F44"/>
        <polygon points="0,7 14,14 14,40 0,33" fill="#D00022"/>
        <polygon points="14,14 28,7 28,33 14,40" fill="#A80017"/>
        <g stroke="#FFFFFF" strokeWidth="2" fill="none" strokeLinecap="round">
          <line x1="14" y1="14" x2="14" y2="30"/>
          <line x1="14" y1="14" x2="7" y2="10"/>
          <line x1="14" y1="14" x2="21" y2="10"/>
        </g>
      </g>
      <text x="50" y="60" fontFamily="Helvetica, Arial, sans-serif" fontSize="22"
        fontWeight="700" fill="#2E2E2E" letterSpacing="-1">dpd</text>
    </svg>
  );
}
export function DPDLogo({ size = 34 }) {
  return <ImgOrSvg src="/logos/dpd.png" size={size} fallback={<DPDSvg size={size} />} />;
}

/* ── Hermes ─────────────────────────────────── */
function HermesSvg({ size }) {
  const id = UID();
  return (
    <svg width={size} height={size} viewBox="0 0 100 100">
      <defs>
        <linearGradient id={`hermes-bg-${id}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#5BC7EE"/>
          <stop offset="55%" stopColor="#0089CC"/>
          <stop offset="100%" stopColor="#004D7A"/>
        </linearGradient>
      </defs>
      <rect width="100" height="100" rx="22" fill={`url(#hermes-bg-${id})`}/>
      <g fill="#FFFFFF">
        <path d="M18 47 l8 0 l4 4 l-8 0 z"/>
        <path d="M16 54 l11 0 l4 4 l-11 0 z"/>
        <path d="M14 61 l14 0 l4 4 l-14 0 z"/>
      </g>
      <text x="38" y="63" fontFamily="Helvetica, Arial, sans-serif" fontSize="18"
        fontWeight="700" fill="#FFFFFF" fontStyle="italic" letterSpacing="-0.4">Hermes</text>
    </svg>
  );
}
export function HermesLogo({ size = 34 }) {
  return <ImgOrSvg src="/logos/hermes.png" size={size} fallback={<HermesSvg size={size} />} />;
}

/* ── 17Track ─────────────────────────────────── */
export function Track17Logo({ size = 34 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 100 100">
      <rect width="100" height="100" rx="22" fill="#004C97"/>
      <text x="50" y="66" textAnchor="middle" fontFamily="Arial Black, Arial, sans-serif"
        fontSize="44" fontWeight="900" fill="#FFFFFF">17</text>
      <path d="M66 36 l8 -8 l0 8 z" fill="#FF7F00"/>
    </svg>
  );
}

/* ── Bildanalyse (Kamera + Sparkle) ──────────── */
export function PhotoAILogo({ size = 34 }) {
  return (
    <div style={{
      width: size, height: size, borderRadius: size * 0.22,
      background: 'linear-gradient(135deg, #8B5CF6 0%, #6366F1 55%, #06B6D4 100%)',
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.25)',
      flexShrink: 0,
    }}>
      <svg width={size * 0.6} height={size * 0.6} viewBox="0 0 24 24" fill="none">
        {/* camera body */}
        <path d="M4 8 h3 l1.5 -2 h7 l1.5 2 h3 a1 1 0 0 1 1 1 v9 a1 1 0 0 1 -1 1 h-16 a1 1 0 0 1 -1 -1 v-9 a1 1 0 0 1 1 -1 z"
          stroke="#FFFFFF" strokeWidth="1.6" fill="none" strokeLinejoin="round"/>
        {/* lens */}
        <circle cx="12" cy="14" r="3.2" stroke="#FFFFFF" strokeWidth="1.6" fill="none"/>
        {/* sparkle */}
        <path d="M19 5 l0.6 1.6 L21 7 l-1.4 0.4 L19 9 l-0.5 -1.6 L17 7 l1.5 -0.4 z" fill="#FFFFFF"/>
      </svg>
    </div>
  );
}

/* ── Interne KI-Skills: gleiches Gradient-Framing wie PhotoAILogo,
      mit eigenem Glyph in der Mitte ── */
function AILogoShell({ size, children }) {
  return (
    <div style={{
      width: size, height: size, borderRadius: size * 0.22,
      background: 'linear-gradient(135deg, #8B5CF6 0%, #6366F1 55%, #06B6D4 100%)',
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.25)',
      flexShrink: 0,
    }}>
      <svg width={size * 0.6} height={size * 0.6} viewBox="0 0 24 24" fill="none">
        {children}
        {/* dieselbe Sparkle wie bei PhotoAILogo — signalisiert „KI" */}
        <path d="M19 5 l0.6 1.6 L21 7 l-1.4 0.4 L19 9 l-0.5 -1.6 L17 7 l1.5 -0.4 z" fill="#FFFFFF"/>
      </svg>
    </div>
  );
}

export function PriorityLogo({ size = 34 }) {
  return (
    <AILogoShell size={size}>
      {/* Flagge — Priorität */}
      <path d="M6 4 V21" stroke="#FFFFFF" strokeWidth="1.6" strokeLinecap="round"/>
      <path d="M6 5 H15 L13.5 8.5 L15 12 H6 Z"
        stroke="#FFFFFF" strokeWidth="1.6" fill="none" strokeLinejoin="round" strokeLinecap="round"/>
    </AILogoShell>
  );
}

export function CategoryLogo({ size = 34 }) {
  return (
    <AILogoShell size={size}>
      {/* Tag-Form — Kategorisierung */}
      <path d="M12 4 H18 A1 1 0 0 1 19 5 V11 L10 20 L3 13 Z"
        stroke="#FFFFFF" strokeWidth="1.6" fill="none" strokeLinejoin="round" strokeLinecap="round"/>
      <circle cx="15" cy="8" r="1.1" fill="#FFFFFF"/>
    </AILogoShell>
  );
}

export function DuplicateLogo({ size = 34 }) {
  return (
    <AILogoShell size={size}>
      {/* Zwei versetzte Rechtecke — Duplikat/Kopie */}
      <rect x="8" y="3" width="11" height="11" rx="2"
        stroke="#FFFFFF" strokeWidth="1.6" fill="none"/>
      <rect x="4" y="8" width="11" height="11" rx="2"
        stroke="#FFFFFF" strokeWidth="1.6" fill="url(#dupFill)"/>
      <defs>
        <linearGradient id="dupFill" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#6366F1"/>
          <stop offset="1" stopColor="#06B6D4"/>
        </linearGradient>
      </defs>
    </AILogoShell>
  );
}

export const BRAND_LOGOS = {
  'Shopify': ShopifyLogo,
  'DHL': DHLLogo,
  'Hermes': HermesLogo,
  'DPD': DPDLogo,
  '17Track': Track17Logo,
  'Bildanalyse': PhotoAILogo,
  'Priorisierung': PriorityLogo,
  'Kategorisierung': CategoryLogo,
  'Duplikat-Prüfung': DuplicateLogo,
};
