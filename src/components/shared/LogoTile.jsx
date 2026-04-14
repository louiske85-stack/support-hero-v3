import React from 'react';

const PRESETS = {
  xs: { size: 18, radius: 5, fontSize: 9 },
  sm: { size: 22, radius: 6, fontSize: 10 },
  md: { size: 28, radius: 8, fontSize: 12 },
  lg: { size: 36, radius: 10, fontSize: 14 },
};

export default function LogoTile({ src, fallback, alt = '', size = 'sm', bordered = true }) {
  const p = PRESETS[size] || PRESETS.sm;
  return (
    <span style={{
      width: p.size, height: p.size, borderRadius: p.radius,
      background: '#FFFFFF',
      border: bordered ? '1px solid #E2E8F0' : 'none',
      display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
      flexShrink: 0, overflow: 'hidden',
    }}>
      {src ? (
        <img src={src} alt={alt} width={p.size - 8} height={p.size - 8} style={{ display: 'block', objectFit: 'contain' }} />
      ) : (
        <span style={{
          width: p.size - 6, height: p.size - 6, borderRadius: p.radius - 2,
          background: '#0F172A', color: '#FFFFFF',
          display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
          fontSize: p.fontSize, fontWeight: 700, fontFamily: 'Inter, system-ui',
        }}>{fallback}</span>
      )}
    </span>
  );
}

export const LOGOS = {
  shopify:  { src: '/logos/integrations/shopify.png',  fallback: 'S',  alt: 'Shopify' },
  base44:   { src: '/logos/integrations/base44.svg',   fallback: 'B',  alt: 'Base44' },
  whatsapp: { src: '/logos/channels/whatsapp.webp',    fallback: 'W',  alt: 'WhatsApp' },
  gmail:    { src: '/logos/channels/gmail.webp',       fallback: 'G',  alt: 'Gmail' },
  outlook:  { src: '/logos/channels/outlook.svg',      fallback: 'O',  alt: 'Outlook' },
  slack:    { src: '/logos/channels/slack.svg',        fallback: '#',  alt: 'Slack' },
  dhl:      { src: '/logos/carriers/dhl.webp',         fallback: 'D',  alt: 'DHL' },
  dpd:      { src: '/logos/carriers/dpd.svg',          fallback: 'P',  alt: 'DPD' },
  ups:      { src: '/logos/carriers/ups.svg',          fallback: 'U',  alt: 'UPS' },
  hermes:   { src: '/logos/carriers/hermes.svg',       fallback: 'H',  alt: 'Hermes' },
};
