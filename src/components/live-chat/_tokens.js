// Live-Chat Design-Tokens — 1:1 aus dem Posteingang extrahiert.
// Quelle: src/components/posteingang/**/*.jsx + settings/shared.jsx + settings/tabs/*.jsx

export const C = {
  // Brand
  primary:         '#645CFF',
  primaryHover:    '#4F46E5',
  primarySoft:     '#F8F7FC',
  primarySoftAlt:  'rgba(100,92,255,0.10)',
  primaryBorder:   'rgba(100,92,255,0.15)',

  // Surfaces
  surface:         '#FFFFFF',
  surfaceAlt:      '#FAFBFC',   // Settings-Sidebar bg
  surfaceSoft:     '#F8FAFC',   // Ghost-hover, Soft-Areas
  surfaceMuted:    '#F1F5F9',   // Active-Tab-bg, Hover-bg

  // Text
  textHeader:      '#0F172A',   // Dialog-Title, H1
  textPrimary:     '#1E293B',   // Card-Title, Page-Header-Title
  textSecondary:   '#334155',   // Body, Input-Text
  textTertiary:    '#475569',   // Ghost-Btn-Text
  textMuted:       '#64748B',   // Description, Subtitle
  textDisabled:    '#94A3B8',   // Hint, Disabled, Icon-default
  textLabel:       '#6B7280',   // Section-Label (uppercase)

  // Borders
  border:          '#E5E7EB',   // Default input border
  borderAlt:       '#E2E8F0',   // Outer panel border
  borderSubtle:    'rgba(226,232,240,0.7)',  // Header-border
  borderFaint:     'rgba(226,232,240,0.4)',  // Card rest
  borderInput:     '#CBD5E1',
  borderDivider:   '#F1F5F9',   // Row-divider, Section-divider

  // Overlays & Shadows
  overlay:         'rgba(15,23,42,0.4)',
  modalShadow:     '0 24px 48px -12px rgba(15,23,42,0.25)',
  cardShadow:      '0 0 0 1px rgba(226,232,240,0.4), 0 1px 2px rgba(0,0,0,0.02)',
  cardShadowHov:   '0 0 0 1px rgba(226,232,240,0.6), 0 2px 6px rgba(0,0,0,0.04)',

  // Status
  success:         '#16A34A',
  warning:         '#D97706',
  danger:          '#DC2626',
};

export const TYPO = {
  fontFamily: "'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif",

  // Hierarchie (exakt aus Posteingang)
  title:         { fontSize: 16,   fontWeight: 600, color: C.textHeader,   lineHeight: 1.3 },  // SettingsShell H2
  titleSmall:    { fontSize: 15,   fontWeight: 600, color: C.textHeader,   lineHeight: 1.3 },  // Modal-H1
  pageHeader:    { fontSize: 14,   fontWeight: 600, color: C.textPrimary,  lineHeight: 1.2 },  // 52px-Header-Title
  sectionHeader: { fontSize: 11,   fontWeight: 600, color: C.textLabel,    textTransform: 'uppercase', letterSpacing: '.05em' },
  cardTitle:     { fontSize: 13,   fontWeight: 600, color: C.textHeader,   lineHeight: 1.3 },
  label:         { fontSize: 13,   fontWeight: 500, color: C.textSecondary, lineHeight: 1.3 },
  body:          { fontSize: 12.5, fontWeight: 400, color: C.textSecondary, lineHeight: 1.5 },
  hint:          { fontSize: 11.5, fontWeight: 400, color: C.textDisabled,  lineHeight: 1.45 },
  description:   { fontSize: 12.5, fontWeight: 400, color: C.textMuted,     lineHeight: 1.5 },
  badge:         { fontSize: 9.5,  fontWeight: 600, letterSpacing: '.04em', textTransform: 'uppercase' },
};

export const S = {
  headerH:          52,
  modalHeaderH:     56,
  inputH:           32,
  btnHMd:           32,
  btnHSm:           28,
  iconBtn:          24,
  iconBtnLg:        28,
  radius:           6,
  radiusLg:         8,
  radiusXl:         10,
  radius2xl:        12,
  radiusPill:       9999,
};

// Shared Input-Style (wiederverwendbar)
export const inputStyle = {
  height: S.inputH,
  padding: '0 10px',
  border: `1px solid ${C.border}`,
  borderRadius: S.radius,
  fontSize: 12.5,
  color: C.textSecondary,
  outline: 'none',
  fontFamily: 'inherit',
  boxSizing: 'border-box',
  background: C.surface,
  width: '100%',
  transition: 'border-color 150ms ease',
};

// Header-Container (52px)
export const pageHeaderStyle = {
  height: S.headerH,
  flexShrink: 0,
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'space-between',
  padding: '0 14px',
  boxSizing: 'border-box',
  borderBottom: `1px solid ${C.borderSubtle}`,
  background: C.surface,
};
