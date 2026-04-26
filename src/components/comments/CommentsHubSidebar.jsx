import React, { useMemo, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Settings } from 'lucide-react';
import PlatformIcon from './PlatformIcon';
import { useComments, countOpenByPlatform } from './commentsStore';

// Sub-Navigation für den Kommentar-Hub.
// Design-Template: src/components/supplier/SupplierSidebar.jsx (gleiches Spacing,
// gleiche Transitions, gleicher Header-Bereich).
//
// Flache Liste mit 5 Einträgen:
//   Instagram · Facebook · TikTok · YouTube · Einstellungen
//
// Klick auf Plattform → Inbox mit platform-URL-Param.
// Klick auf Einstellungen → Auto-Hide-Page (dort gibt es eine Sub-Tab-Row
// für alle Settings-Bereiche).
const ITEMS = [
  { key: 'instagram', label: 'Instagram',    href: '/Comments?platform=instagram', platform: 'instagram' },
  { key: 'facebook',  label: 'Facebook',     href: '/Comments?platform=facebook',  platform: 'facebook'  },
  { key: 'tiktok',    label: 'TikTok',       href: '/Comments?platform=tiktok',    platform: 'tiktok'    },
  { key: 'youtube',   label: 'YouTube',      href: '/Comments?platform=youtube',   platform: 'youtube'   },
  { key: 'settings',  label: 'Einstellungen',href: '/CommentsAutoHide',            Icon: Settings        },
];

// Entscheidet welches Item aktiv ist:
//   /Comments + ?platform=instagram → instagram
//   /Comments ohne platform         → instagram (default, damit IMMER ein Item hervorgehoben ist)
//   /CommentsAutoHide, /CommentsAutoReply, … → settings
function resolveActiveKey(pathname, searchParams) {
  if (pathname.startsWith('/Comments') && pathname !== '/Comments') {
    return 'settings';
  }
  if (pathname === '/Comments') {
    const pf = searchParams.get('platform');
    const hit = ITEMS.find(i => i.platform === pf);
    if (hit) return hit.key;
    return 'instagram'; // Default — nie „nichts aktiv".
  }
  return null;
}

function NavItem({ item, active, count }) {
  const [hov, setHov] = useState(false);
  const { label, href, platform, Icon } = item;
  const iconColor = active ? '#0F172A' : '#64748B';
  const showCount = count != null;

  return (
    <Link
      to={href}
      onMouseEnter={() => setHov(true)}
      onMouseLeave={() => setHov(false)}
      style={{
        display: 'flex', alignItems: 'center', gap: 12,
        padding: '9px 12px',
        borderRadius: 8, width: '100%', marginBottom: 2,
        fontSize: 14, fontWeight: active ? 600 : 500,
        color: active ? '#0F172A' : '#475569',
        background: active ? '#F1F5F9' : (hov ? '#F8FAFC' : 'transparent'),
        textDecoration: 'none',
        transition: 'background 150ms ease, color 150ms ease',
      }}
    >
      {Icon ? (
        <Icon size={17} strokeWidth={1.7} style={{ color: iconColor, flexShrink: 0 }} />
      ) : (
        <PlatformIcon platform={platform} size={17} mono={true} color={iconColor} />
      )}
      <span style={{ flex: 1, textAlign: 'left' }}>{label}</span>
      {showCount && (
        <span
          aria-label={`${count} offene Kommentare`}
          style={{
            display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
            minWidth: 20, height: 18, padding: '0 6px',
            fontSize: 10.5, fontWeight: 600,
            fontVariantNumeric: 'tabular-nums',
            color: count > 0 ? (active ? '#1E293B' : '#475569') : '#94A3B8',
            background: count > 0
              ? (active ? '#FFFFFF' : '#EEF2FF')
              : 'transparent',
            border: count > 0 && !active ? '1px solid #E0E7FF' : 'none',
            borderRadius: 999,
            flexShrink: 0,
          }}
        >
          {count}
        </span>
      )}
    </Link>
  );
}

export default function CommentsHubSidebar() {
  const location = useLocation();
  const searchParams = new URLSearchParams(location.search);
  const activeKey = resolveActiveKey(location.pathname, searchParams);

  const comments = useComments();
  const counts = useMemo(() => countOpenByPlatform(comments), [comments]);

  return (
    <div style={{
      width: 240, flexShrink: 0, background: '#FFFFFF',
      borderRight: '1px solid #E2E8F0',
      display: 'flex', flexDirection: 'column',
      minHeight: '100vh',
    }}>
      <div style={{
        display: 'flex', alignItems: 'center',
        padding: '18px 18px 14px',
        borderBottom: '1px solid #F1F5F9',
      }}>
        <span style={{ fontSize: 15, fontWeight: 600, color: '#0F172A', letterSpacing: '-0.01em' }}>
          Kommentare
        </span>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', padding: '12px 10px' }}>
        {ITEMS.map(item => (
          <NavItem
            key={item.key}
            item={item}
            active={activeKey === item.key}
            count={item.platform ? counts[item.platform] : undefined}
          />
        ))}
      </div>
    </div>
  );
}
