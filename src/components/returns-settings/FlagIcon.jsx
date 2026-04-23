import React from 'react';

/**
 * FlagIcon — SVG-Flaggen für alle vom Retourenportal unterstützten Sprachen.
 * Zentrale Definition — wird sowohl in der Kundenangaben-Verwaltung als
 * auch im Live-Portal verwendet, damit nichts mit Emoji-Flags/ZWJ-Fallbacks
 * auf Windows oder Chrome kaputt gerendert wird.
 */
export const LANGUAGES = [
  { code: 'DE', label: 'Deutsch' },
  { code: 'EN', label: 'English' },
  { code: 'FR', label: 'Français' },
  { code: 'ES', label: 'Español' },
  { code: 'IT', label: 'Italiano' },
  { code: 'NL', label: 'Nederlands' },
];

export default function FlagIcon({ code, size = 14 }) {
  const key = String(code || '').toUpperCase();
  const w = size;
  const h = Math.round(size * 0.72);
  const r = 2;
  const common = {
    width: w,
    height: h,
    style: {
      display: 'inline-block',
      flexShrink: 0,
      borderRadius: r,
      boxShadow: 'inset 0 0 0 1px rgba(15,23,42,0.08)',
    },
    viewBox: '0 0 30 20',
    preserveAspectRatio: 'none',
  };
  switch (key) {
    case 'DE':
      return (
        <svg {...common}>
          <rect width="30" height="20" fill="#000000" />
          <rect y="6.67" width="30" height="6.67" fill="#DD0000" />
          <rect y="13.33" width="30" height="6.67" fill="#FFCE00" />
        </svg>
      );
    case 'EN':
    case 'GB':
      return (
        <svg {...common}>
          <rect width="30" height="20" fill="#012169" />
          <path d="M0,0 L30,20 M30,0 L0,20" stroke="#FFFFFF" strokeWidth="4" />
          <path d="M0,0 L30,20 M30,0 L0,20" stroke="#C8102E" strokeWidth="2" />
          <path d="M15,0 V20 M0,10 H30" stroke="#FFFFFF" strokeWidth="6" />
          <path d="M15,0 V20 M0,10 H30" stroke="#C8102E" strokeWidth="3.5" />
        </svg>
      );
    case 'FR':
      return (
        <svg {...common}>
          <rect width="10" height="20" fill="#0055A4" />
          <rect x="10" width="10" height="20" fill="#FFFFFF" />
          <rect x="20" width="10" height="20" fill="#EF4135" />
        </svg>
      );
    case 'ES':
      return (
        <svg {...common}>
          <rect width="30" height="20" fill="#AA151B" />
          <rect y="5" width="30" height="10" fill="#F1BF00" />
        </svg>
      );
    case 'IT':
      return (
        <svg {...common}>
          <rect width="10" height="20" fill="#008C45" />
          <rect x="10" width="10" height="20" fill="#FFFFFF" />
          <rect x="20" width="10" height="20" fill="#CD212A" />
        </svg>
      );
    case 'NL':
      return (
        <svg {...common}>
          <rect width="30" height="20" fill="#AE1C28" />
          <rect y="6.67" width="30" height="6.67" fill="#FFFFFF" />
          <rect y="13.33" width="30" height="6.67" fill="#21468B" />
        </svg>
      );
    default:
      return null;
  }
}
