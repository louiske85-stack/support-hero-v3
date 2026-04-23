import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  LayoutGrid, Columns, FileText, Shield, Radar,
  Sparkles,
  BarChart3,
  Code2,
  Building2, Blocks, Bell, ArrowUpRight,
} from 'lucide-react';
import { T } from '@/components/returns-settings/SettingsPageShell';

/* ────────────────────────────────────────────────────────────
   14 → 7 echte Sections + 3 Verweise
   ──────────────────────────────────────────────────────────── */

export const NAV_ITEMS = [
  // TAGESGESCHÄFT — was aktuell zu tun ist
  { key: 'overview',   label: 'Übersicht',       Icon: LayoutGrid, group: 'ops' },
  { key: 'pipeline',   label: 'Pipeline',        Icon: Columns,    group: 'ops' },
  { key: 'list',       label: 'Alle Disputes',   Icon: FileText,   group: 'ops' },
  { key: 'alerts',     label: 'Pre-Chargeback',  Icon: Shield,     group: 'ops' },
  { key: 'prevent',    label: 'Prevent',         Icon: Radar,      group: 'ops',   badge: 'Beta' },

  // SETUP — einmal richtig einrichten, dann zahlt's sich bei jedem Case aus
  { key: 'automation', label: 'Automation-Optimierung', Icon: Sparkles, group: 'setup' },

  // ANALYSE
  { key: 'analytics',  label: 'Analytics',       Icon: BarChart3, group: 'insights' },

  // ENTWICKLER
  { key: 'api',        label: 'Webhooks & API',  Icon: Code2,     group: 'dev' },
];

export const GROUP_LABELS = {
  ops:      'Tagesgeschäft',
  setup:    'Setup',
  insights: 'Analyse',
  dev:      'Entwickler',
};

const GROUP_ORDER = ['ops', 'setup', 'insights', 'dev'];

/* Verweise auf zentrale App-Pages */
const CROSS_REFS = [
  { label: 'Business-Daten',   href: '/Settings',     Icon: Building2, hint: 'in Einstellungen' },
  { label: 'Integrationen',    href: '/Integrations', Icon: Blocks,    hint: 'Payment, Shop, Comms' },
  { label: 'Benachrichtigungen', href: '/Notifications', Icon: Bell,    hint: 'alle Kanäle' },
];

function NavItem({ item, active, onClick }) {
  const [hov, setHov] = useState(false);
  const { Icon, label, badge } = item;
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
      }}
    >
      <Icon size={17} strokeWidth={1.7} style={{ color: active ? T.text : T.textMuted, flexShrink: 0 }} />
      <span style={{ flex: 1 }}>{label}</span>
      {badge && (
        <span
          style={{
            fontSize: 9, fontWeight: 700, letterSpacing: '.06em', textTransform: 'uppercase',
            color: T.accentDark, background: T.accentSoft,
            padding: '2px 6px', borderRadius: 4,
            border: `1px solid ${T.accentLine}`,
          }}
        >
          {badge}
        </span>
      )}
    </button>
  );
}

function CrossRefItem({ item }) {
  const [hov, setHov] = useState(false);
  const { Icon, label, href, hint } = item;
  return (
    <Link
      to={href}
      onMouseEnter={() => setHov(true)}
      onMouseLeave={() => setHov(false)}
      style={{
        display: 'flex', alignItems: 'center', gap: 10,
        padding: '8px 12px',
        borderRadius: 8, marginBottom: 2,
        fontSize: 13, fontWeight: 500,
        color: hov ? T.text : T.textMuted,
        background: hov ? T.soft : 'transparent',
        textDecoration: 'none',
        transition: 'all 80ms',
      }}
      title={hint}
    >
      <Icon size={15} strokeWidth={1.7} style={{ color: hov ? T.textBody : T.textFaint, flexShrink: 0 }} />
      <span style={{ flex: 1 }}>{label}</span>
      <ArrowUpRight size={12} strokeWidth={1.8} style={{ color: T.textFaint, opacity: hov ? 1 : 0.5, transition: 'opacity 80ms' }} />
    </Link>
  );
}

export default function DisputesHubSidebar({ active, onChange }) {
  return (
    <aside
      style={{
        width: 240, flexShrink: 0, background: T.surface,
        borderRight: `1px solid ${T.lineStrong}`,
        display: 'flex', flexDirection: 'column',
        height: '100%',
      }}
    >
      <div
        style={{
          display: 'flex', alignItems: 'center',
          padding: '18px 18px 14px',
          borderBottom: `1px solid ${T.lineFaint}`,
          flexShrink: 0,
        }}
      >
        <span style={{ fontSize: 15, fontWeight: 600, color: T.text, letterSpacing: '-0.01em' }}>
          Disputes
        </span>
      </div>

      <div style={{ flex: 1, minHeight: 0, overflowY: 'auto', padding: '12px 10px' }}>
        {GROUP_ORDER.map((gk, gIdx) => {
          const items = NAV_ITEMS.filter(n => n.group === gk);
          if (items.length === 0) return null;
          return (
            <div key={gk} style={{ marginTop: gIdx === 0 ? 0 : 14 }}>
              <div
                style={{
                  fontSize: 10, fontWeight: 600, color: T.textFaint,
                  textTransform: 'uppercase', letterSpacing: '.06em',
                  padding: '4px 12px 8px',
                }}
              >
                {GROUP_LABELS[gk]}
              </div>
              {items.map(item => (
                <NavItem
                  key={item.key}
                  item={item}
                  active={active === item.key}
                  onClick={() => onChange(item.key)}
                />
              ))}
            </div>
          );
        })}
      </div>

      {/* ── Footer: Verweise zu zentralen App-Pages ─────────── */}
      <div
        style={{
          flexShrink: 0,
          borderTop: `1px solid ${T.lineFaint}`,
          padding: '10px 10px 14px',
        }}
      >
        <div
          style={{
            fontSize: 10, fontWeight: 600, color: T.textFaint,
            textTransform: 'uppercase', letterSpacing: '.06em',
            padding: '4px 12px 6px',
          }}
        >
          Verweise
        </div>
        {CROSS_REFS.map(item => (
          <CrossRefItem key={item.href} item={item} />
        ))}
      </div>
    </aside>
  );
}
