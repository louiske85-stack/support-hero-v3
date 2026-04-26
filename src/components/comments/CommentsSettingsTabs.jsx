import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';

// Sub-Tab-Row oben auf allen Settings-Pages. Macht die 6 Bereiche erreichbar,
// nachdem der User via HubSidebar auf „Einstellungen" geklickt hat.
//
// Stil analog der Tab-Row in `src/pages/Returns.jsx` (Pills, #F1F5F9 aktiv).
const TABS = [
  { key: 'autohide',  label: 'Auto-Hide',        href: '/CommentsAutoHide' },
  { key: 'autoreply', label: 'Auto-Antworten',   href: '/CommentsAutoReply' },
  { key: 'ki',        label: 'KI-Klassifikation',href: '/CommentsKI' },
  { key: 'templates', label: 'Vorlagen',         href: '/CommentsTemplates' },
  { key: 'accounts',  label: 'Verbundene Konten',href: '/CommentsAccounts' },
  { key: 'settings',  label: 'Allgemein',        href: '/CommentsSettings' },
];

function Tab({ item, active }) {
  const [hov, setHov] = useState(false);
  return (
    <Link
      to={item.href}
      onMouseEnter={() => setHov(true)}
      onMouseLeave={() => setHov(false)}
      style={{
        padding: '6px 12px',
        fontSize: 12.5, fontWeight: active ? 600 : 500,
        color: active ? '#0F172A' : (hov ? '#1E293B' : '#64748B'),
        background: active ? '#F1F5F9' : (hov ? '#F8FAFC' : 'transparent'),
        borderRadius: 7,
        textDecoration: 'none',
        transition: 'background 120ms, color 120ms',
        whiteSpace: 'nowrap',
        lineHeight: '18px',
      }}
    >
      {item.label}
    </Link>
  );
}

export default function CommentsSettingsTabs() {
  const location = useLocation();
  return (
    <div style={{
      display: 'flex', alignItems: 'center', gap: 2, flexWrap: 'wrap',
      padding: '4px 4px 16px',
      borderBottom: '1px solid #F1F5F9',
      marginBottom: 18,
    }}>
      {TABS.map(t => (
        <Tab key={t.key} item={t} active={location.pathname === t.href} />
      ))}
    </div>
  );
}
