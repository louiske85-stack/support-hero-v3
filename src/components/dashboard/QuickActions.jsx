import React, { useState } from 'react';
import { Inbox, Bot, RotateCcw, BarChart3 } from 'lucide-react';
import { Link } from 'react-router-dom';

const actions = [
  { icon: Inbox, label: 'Posteingang', desc: 'E-Mails verwalten', href: '/Inbox' },
  { icon: Bot, label: 'KI-Autopilot', desc: 'Automatisierung konfigurieren', href: '/AIAgentPage' },
  { icon: RotateCcw, label: 'Retouren', desc: 'Retouren verwalten', href: '/ReturnsPortalDashboard' },
  { icon: BarChart3, label: 'Analytics', desc: 'Auswertungen ansehen', href: '/Analytics' },
];

function ActionCard({ icon: Icon, label, desc, href }) {
  const [hov, setHov] = useState(false);
  return (
    <Link
      to={href}
      onMouseEnter={() => setHov(true)}
      onMouseLeave={() => setHov(false)}
      style={{
        flex: 1, minWidth: 0, textDecoration: 'none',
        background: hov ? '#F9FAFB' : '#FFFFFF',
        border: '1px solid #E5E7EB', borderRadius: 10,
        padding: 16, cursor: 'pointer',
        transition: 'background 0.12s',
        display: 'flex', flexDirection: 'column', gap: 6,
      }}
    >
      <Icon size={20} color={hov ? '#6366F1' : '#6B7280'} strokeWidth={1.8} style={{ transition: 'color 0.12s' }} />
      <span style={{ fontSize: 14, fontWeight: 500, color: '#1A1F36' }}>{label}</span>
      <span style={{ fontSize: 13, fontWeight: 400, color: '#6B7280' }}>{desc}</span>
    </Link>
  );
}

export default function QuickActions() {
  return (
    <div>
      <div style={{ marginBottom: 12 }}>
        <div style={{ fontSize: 16, fontWeight: 600, color: '#1A1F36' }}>Schnellaktionen</div>
        <div style={{ fontSize: 13, fontWeight: 400, color: '#6B7280', marginTop: 2 }}>Häufig genutzte Bereiche</div>
      </div>
      <div style={{ display: 'flex', gap: 12 }}>
        {actions.map(a => <ActionCard key={a.label} {...a} />)}
      </div>
    </div>
  );
}