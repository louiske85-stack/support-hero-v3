import React from 'react';
import { T } from '@/components/returns-settings/SettingsPageShell';

export default function SectionShell({ title, hint, children, maxWidth = 860 }) {
  return (
    <div style={{ padding: 28, maxWidth }}>
      <header style={{ marginBottom: 24 }}>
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
