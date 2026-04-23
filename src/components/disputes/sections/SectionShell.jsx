import React from 'react';
import { T } from '@/components/returns-settings/SettingsPageShell';
import { GROUP_LABELS, NAV_ITEMS } from '@/components/disputes/DisputesHubSidebar';

export default function SectionShell({ activeKey, title, hint, children, maxWidth = 860 }) {
  const item = NAV_ITEMS.find(n => n.key === activeKey);
  const groupLabel = item ? GROUP_LABELS[item.group] : '';

  return (
    <div style={{ padding: 28, maxWidth }}>
      <header style={{ marginBottom: 24 }}>
        {groupLabel && (
          <div
            style={{
              fontSize: 11, fontWeight: 600,
              color: T.textFaint, textTransform: 'uppercase', letterSpacing: '.06em',
              marginBottom: 6,
            }}
          >
            {groupLabel}
          </div>
        )}
        <h1
          style={{
            fontSize: 22, fontWeight: 600, color: T.text,
            letterSpacing: '-0.01em', lineHeight: 1.3, margin: 0,
          }}
        >
          {title}
        </h1>
        {hint && (
          <p
            style={{
              fontSize: 14, color: T.textMuted,
              marginTop: 4, marginBottom: 0, lineHeight: 1.5, maxWidth: 680,
            }}
          >
            {hint}
          </p>
        )}
      </header>
      <div className="sh-fade-in">{children}</div>
    </div>
  );
}
