import React from 'react';

// Plattform-Icons in Brand-Form, aber bewusst dezent eingesetzt.
// Im Avatar-Overlay (size=12) zeigen wir den Plattform-Logo-Glyph in voller Form,
// das ist das einzige Bunt im Comments-Tab — sonst Monochrom (siehe STYLE.md).

function InstagramSvg({ size, color, mono }) {
  if (mono) {
    return (
      <svg width={size} height={size} viewBox="0 0 24 24" fill="none">
        <rect x="3" y="3" width="18" height="18" rx="5" stroke={color} strokeWidth="1.8" />
        <circle cx="12" cy="12" r="4" stroke={color} strokeWidth="1.8" />
        <circle cx="17.5" cy="6.5" r="1" fill={color} />
      </svg>
    );
  }
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <defs>
        <linearGradient id="ig-grad" x1="0" y1="24" x2="24" y2="0">
          <stop offset="0%" stopColor="#FFD600" />
          <stop offset="40%" stopColor="#FF7A00" />
          <stop offset="70%" stopColor="#E1306C" />
          <stop offset="100%" stopColor="#7232BD" />
        </linearGradient>
      </defs>
      <rect x="2" y="2" width="20" height="20" rx="5" fill="url(#ig-grad)" />
      <rect x="5" y="5" width="14" height="14" rx="3.5" stroke="#FFFFFF" strokeWidth="1.6" />
      <circle cx="12" cy="12" r="3.4" stroke="#FFFFFF" strokeWidth="1.6" />
      <circle cx="17" cy="7" r="0.9" fill="#FFFFFF" />
    </svg>
  );
}

function FacebookSvg({ size, color, mono }) {
  if (mono) {
    return (
      <svg width={size} height={size} viewBox="0 0 24 24" fill="none">
        <path d="M14 7h2V4h-2c-1.7 0-3 1.3-3 3v2H9v3h2v8h3v-8h2.5l.5-3H14V7z" stroke={color} strokeWidth="1.6" strokeLinejoin="round" />
      </svg>
    );
  }
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <rect width="24" height="24" rx="5" fill="#1877F2" />
      <path d="M14.5 8h2V5h-2.4c-2 0-3.6 1.6-3.6 3.6V11H8v3h2.5v8H14v-8h2.5l.5-3H14V8.7c0-.4.3-.7.5-.7z" fill="#FFFFFF" />
    </svg>
  );
}

function TikTokSvg({ size, color, mono }) {
  if (mono) {
    return (
      <svg width={size} height={size} viewBox="0 0 24 24" fill="none">
        <path d="M14 4v9.5a2.5 2.5 0 1 1-2.5-2.5" stroke={color} strokeWidth="1.7" strokeLinecap="round" />
        <path d="M14 4c.5 1.6 1.9 2.8 3.5 3" stroke={color} strokeWidth="1.7" strokeLinecap="round" />
      </svg>
    );
  }
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <rect width="24" height="24" rx="5" fill="#000000" />
      <path d="M14.5 6v8.2a2.4 2.4 0 1 1-2.4-2.4v-2.6a4.9 4.9 0 1 0 4.9 4.9V10c.9.6 2 .9 3.1.9V8.4a3.4 3.4 0 0 1-2.6-1.4 3.4 3.4 0 0 1-.6-1z" fill="#FFFFFF" />
      <path d="M16.5 7.5c.4.7 1 1.2 1.7 1.5" stroke="#25F4EE" strokeWidth="1" />
      <path d="M14.5 9.5v4.7" stroke="#FE2C55" strokeWidth="0.6" />
    </svg>
  );
}

function YouTubeSvg({ size, color, mono }) {
  if (mono) {
    return (
      <svg width={size} height={size} viewBox="0 0 24 24" fill="none">
        <rect x="3" y="6" width="18" height="12" rx="3" stroke={color} strokeWidth="1.7" />
        <path d="M11 10l4 2-4 2v-4z" fill={color} />
      </svg>
    );
  }
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <rect x="2" y="6" width="20" height="12" rx="3.4" fill="#FF0000" />
      <path d="M10.5 9.5l4.5 2.5-4.5 2.5v-5z" fill="#FFFFFF" />
    </svg>
  );
}

const MAP = {
  instagram: InstagramSvg,
  facebook:  FacebookSvg,
  tiktok:    TikTokSvg,
  youtube:   YouTubeSvg,
};

const PLATFORM_LABELS = {
  instagram: 'Instagram',
  facebook:  'Facebook',
  tiktok:    'TikTok',
  youtube:   'YouTube',
};

export const PLATFORM_TINT = {
  instagram: '#E1306C',
  facebook:  '#1877F2',
  tiktok:    '#000000',
  youtube:   '#FF0000',
};

export function getPlatformLabel(p) {
  return PLATFORM_LABELS[p] || p;
}

// PlatformIcon
//   platform — 'instagram' | 'facebook' | 'tiktok' | 'youtube'
//   size     — Pixel (default 16)
//   mono     — true = monochromer Outline-Stil (für Sidebar/Listen)
//              false = Brand-Bunt (für Avatar-Overlay & Source-Post-Card)
//   color    — Stroke-Farbe nur im mono-Modus (default #94A3B8)
export default function PlatformIcon({ platform, size = 16, mono = true, color = '#94A3B8', title }) {
  const Comp = MAP[platform];
  if (!Comp) return null;
  return (
    <span
      role={title ? 'img' : 'presentation'}
      aria-label={title || PLATFORM_LABELS[platform]}
      title={title || PLATFORM_LABELS[platform]}
      style={{ display: 'inline-flex', flexShrink: 0, lineHeight: 0 }}
    >
      <Comp size={size} color={color} mono={mono} />
    </span>
  );
}

// PlatformAvatarBadge — runder Avatar mit Plattform-Logo unten rechts overlayed.
// Wird in CommentCard, im Detail-Header und in der Customer-Sidebar genutzt.
export function PlatformAvatarBadge({ avatarUrl, name, platform, size = 32, badgeSize = 14 }) {
  const initials = (name || '?')
    .split(' ').filter(Boolean)
    .map(p => p[0]).join('').slice(0, 2).toUpperCase();

  return (
    <span style={{ position: 'relative', display: 'inline-block', flexShrink: 0, width: size, height: size }}>
      {avatarUrl ? (
        <img
          src={avatarUrl}
          alt={name || ''}
          style={{
            width: size, height: size, borderRadius: '50%',
            objectFit: 'cover', display: 'block',
            background: '#F1F5F9',
          }}
          onError={(e) => { e.currentTarget.style.visibility = 'hidden'; }}
        />
      ) : (
        <span style={{
          width: size, height: size, borderRadius: '50%',
          background: '#F1F5F9', color: '#64748B',
          display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
          fontSize: Math.round(size * 0.36), fontWeight: 600, userSelect: 'none',
        }}>
          {initials}
        </span>
      )}
      {platform && (
        <span style={{
          position: 'absolute',
          right: -2, bottom: -2,
          width: badgeSize, height: badgeSize,
          borderRadius: '50%',
          background: '#FFFFFF',
          border: '1.5px solid #FFFFFF',
          boxShadow: '0 1px 2px rgba(15,23,42,0.12)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          overflow: 'hidden',
        }}>
          <PlatformIcon platform={platform} size={badgeSize} mono={false} />
        </span>
      )}
    </span>
  );
}
