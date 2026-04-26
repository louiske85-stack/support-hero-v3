import React from 'react';
import CommentsSettingsTabs from '../CommentsSettingsTabs';

// Konsistenter „Coming Soon"-Stil für die Sub-Sidebar-Settings, die noch nicht
// gebaut sind. Hält Layout-Box-Maße identisch zu RulesListPage damit der Wechsel
// nicht ruckelt.
export default function ComingSoonHubPage({ title, subtitle, plannedFeatures = [] }) {
  return (
    <div style={{
      display: 'flex', flexDirection: 'column', gap: 18,
      padding: '24px 28px', maxWidth: 1080, margin: '0 auto',
    }}>
      <CommentsSettingsTabs />

      <div>
        <h1 style={{ fontSize: 24, fontWeight: 600, color: '#1E293B', margin: 0, letterSpacing: '-0.01em' }}>
          {title}
        </h1>
        <p style={{ fontSize: 13.5, color: '#64748B', margin: '6px 0 0', maxWidth: 640, lineHeight: 1.5 }}>
          {subtitle}
        </p>
      </div>

      <div style={{
        background: '#FFFFFF',
        border: '1px solid rgba(226,232,240,0.8)',
        borderRadius: 12,
        boxShadow: '0 1px 2px rgba(15,23,42,0.02)',
        padding: '32px 28px',
      }}>
        <div style={{
          display: 'inline-flex', alignItems: 'center', gap: 6,
          fontSize: 10.5, fontWeight: 600, color: '#6366F1',
          background: '#EEF2FF', padding: '3px 10px', borderRadius: 999,
          letterSpacing: '0.05em', textTransform: 'uppercase',
          marginBottom: 16,
        }}>
          Phase 2
        </div>

        <h2 style={{ fontSize: 16, fontWeight: 600, color: '#1E293B', margin: 0 }}>
          Wird gerade konzipiert
        </h2>
        <p style={{ fontSize: 13, color: '#475569', margin: '6px 0 16px', lineHeight: 1.55, maxWidth: 580 }}>
          Dieser Bereich ist im Konzept (siehe <code style={{ fontSize: 12, background: '#F1F5F9', padding: '1px 5px', borderRadius: 3 }}>docs/references/kommentare-und-dms-konzept.md</code>),
          steht aber im Build-Plan nach den Auto-Regeln. Geplant ist:
        </p>
        <ul style={{
          display: 'flex', flexDirection: 'column', gap: 8,
          padding: 0, margin: 0, listStyle: 'none',
        }}>
          {plannedFeatures.map((f, i) => (
            <li key={i} style={{
              display: 'flex', alignItems: 'flex-start', gap: 10,
              fontSize: 13, color: '#334155', lineHeight: 1.5,
            }}>
              <span style={{
                flexShrink: 0, marginTop: 6,
                width: 5, height: 5, borderRadius: '50%', background: '#94A3B8',
              }} />
              {f}
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
