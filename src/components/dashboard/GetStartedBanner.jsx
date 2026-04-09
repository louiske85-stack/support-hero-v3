import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import ShopIllustration from './ShopIllustration';
import BrainIllustration from './BrainIllustration';
import SetupChecklist from './SetupChecklist';

function SetupToggle({ onClick }) {
  return (
    <button
      onClick={onClick}
      style={{
        display: 'inline-flex', alignItems: 'center', gap: 4,
        fontSize: 12, fontWeight: 500, color: '#6366F1',
        background: 'none', border: 'none', cursor: 'pointer',
        padding: 0,
      }}
    >
      Setup ›
    </button>
  );
}

function ShortcutCard({ title, href, children }) {
  const [hov, setHov] = useState(false);
  return (
    <Link
      to={href}
      onMouseEnter={() => setHov(true)}
      onMouseLeave={() => setHov(false)}
      style={{ flex: 1, minWidth: 0, textDecoration: 'none', display: 'flex', flexDirection: 'column', gap: 6 }}
    >
      <span style={{ fontSize: 14, fontWeight: 500, color: '#1A1F36' }}>{title}</span>
      <span style={{ fontSize: 13, fontWeight: 400, color: '#6366F1' }}>Öffnen →</span>
      <div style={{
        height: 100, borderRadius: 12, overflow: 'hidden',
        border: hov ? '1px solid #C7D2FE' : '1px solid transparent',
        transition: 'border-color 0.15s',
      }}>
        {children}
      </div>
    </Link>
  );
}

export default function GetStartedBanner() {
  const [showSetup, setShowSetup] = useState(true);

  return (
    <div style={{
      background: 'linear-gradient(135deg, #FAFBFF 0%, #F5F3FF 100%)',
      border: '1px solid #E5E7EB', borderRadius: 12,
      padding: 20,
      boxShadow: '0 1px 2px rgba(0,0,0,0.05)',
    }}>
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 14 }}>
        <span style={{ fontSize: 16, fontWeight: 600, color: '#1A1F36' }}>Erste Schritte</span>
        {!showSetup && <SetupToggle onClick={() => setShowSetup(true)} />}
      </div>

      {/* Content */}
      <div style={{ display: 'flex', gap: 0, transition: 'all 0.3s ease' }}>
        {/* Shortcuts - always visible */}
        <div style={{
          flex: showSetup ? '0 0 65%' : '1 1 100%',
          display: 'flex', gap: 18,
          paddingRight: showSetup ? 24 : 0,
          transition: 'flex 0.3s ease, padding-right 0.3s ease',
        }}>
          <ShortcutCard title="Shop verbinden" href="/Integrations">
            <ShopIllustration />
          </ShortcutCard>
          <ShortcutCard title="KI trainieren" href="/AIAgentPage?tab=datenbank">
            <BrainIllustration />
          </ShortcutCard>
        </div>

        {/* Setup - dismissible */}
        <div style={{
          flex: showSetup ? '0 0 35%' : '0 0 0%',
          overflow: 'hidden',
          opacity: showSetup ? 1 : 0,
          paddingLeft: showSetup ? 24 : 0,
          transition: 'flex 0.3s ease, opacity 0.25s ease, padding-left 0.3s ease',
        }}>
          <div style={{ position: 'relative', minWidth: 180 }}>
            {/* Close button */}
            <button
              onClick={() => setShowSetup(false)}
              style={{
                position: 'absolute', top: -2, right: -2,
                width: 20, height: 20, borderRadius: '50%',
                border: '1px solid #E5E7EB', background: '#FFFFFF',
                cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center',
                transition: 'background 0.1s',
              }}
              onMouseEnter={e => e.currentTarget.style.background = '#F3F4F6'}
              onMouseLeave={e => e.currentTarget.style.background = '#FFFFFF'}
            >
              <svg width="7" height="7" viewBox="0 0 7 7" fill="none">
                <path d="M1 1l5 5M6 1l-5 5" stroke="#9CA3AF" strokeWidth="1.3" strokeLinecap="round" />
              </svg>
            </button>
            <SetupChecklist />
          </div>
        </div>
      </div>
    </div>
  );
}