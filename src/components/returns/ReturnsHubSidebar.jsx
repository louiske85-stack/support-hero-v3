import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Globe, BarChart3, Settings, Package, Tag } from 'lucide-react';

const navItems = [
  { key: 'overview', label: 'Retouren', Icon: Package, href: '/Returns' },
  { key: 'labels', label: 'Versandlabels', Icon: Tag, href: '/ReturnsLabels' },
  { key: 'portal', label: 'Portal', Icon: Globe, href: '/ReturnsPortalDashboard' },
  { key: 'settings', label: 'Einstellungen', Icon: Settings, href: '/ReturnsSettings' },
  { key: 'analytics', label: 'Analytics', Icon: BarChart3, href: '/ReturnsAnalytics' },
];

function NavItem({ item, active }) {
  const [hov, setHov] = useState(false);
  const { Icon, label, href } = item;
  return (
    <Link
      to={href}
      onMouseEnter={() => setHov(true)}
      onMouseLeave={() => setHov(false)}
      style={{
        display: 'flex', alignItems: 'center', gap: 12,
        padding: '9px 12px',
        borderRadius: 8, marginBottom: 2,
        fontSize: 14, fontWeight: active ? 600 : 500,
        color: active ? '#0F172A' : '#475569',
        background: active ? '#F1F5F9' : (hov ? '#F8FAFC' : 'transparent'),
        textDecoration: 'none',
        transition: 'background 80ms',
      }}
    >
      <Icon size={17} strokeWidth={1.7} style={{ color: active ? '#0F172A' : '#64748B', flexShrink: 0 }} />
      <span style={{ flex: 1, textAlign: 'left' }}>{label}</span>
    </Link>
  );
}

function resolveActiveKey(pathname) {
  // Exact match first
  const exact = navItems.find(n => n.href === pathname);
  if (exact) return exact.key;
  // Prefix match, longest first (avoids /Returns matching /ReturnsPortalDashboard)
  const sorted = [...navItems].sort((a, b) => b.href.length - a.href.length);
  return sorted.find(n => pathname.startsWith(n.href))?.key;
}

export default function ReturnsHubSidebar({ activeKey }) {
  const location = useLocation();
  const currentKey = activeKey || resolveActiveKey(location.pathname);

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
          Retouren
        </span>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', padding: '12px 10px' }}>
        {navItems.map(item => (
          <NavItem key={item.key} item={item} active={currentKey === item.key} />
        ))}
      </div>
    </div>
  );
}
