import React from 'react';

const tabs = [
  { key: 'sources', label: 'Datenquellen' },
  { key: 'suggestions', label: 'Vorschläge', badge: 3 },
  { key: 'products', label: 'Produkte' },
];

export default function WissenTabs({ active, onChange }) {
  return (
    <div style={{ display: 'flex', gap: 24, borderBottom: '1px solid #E2E8F0', marginBottom: 24 }}>
      {tabs.map(t => {
        const isActive = active === t.key;
        return (
          <button
            key={t.key}
            onClick={() => onChange(t.key)}
            style={{
              background: 'none', border: 'none', cursor: 'pointer',
              paddingBottom: 12, fontSize: 14, fontWeight: isActive ? 600 : 500,
              color: isActive ? '#1E293B' : '#64748B',
              borderBottom: isActive ? '2px solid #645CFF' : '2px solid transparent',
              marginBottom: -1, display: 'inline-flex', alignItems: 'center', gap: 6,
              transition: 'color 120ms',
            }}
          >
            {t.label}
            {t.badge && (
              <span style={{
                width: 18, height: 18, borderRadius: '50%', background: '#645CFF',
                color: '#FFF', fontSize: 10, fontWeight: 600,
                display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
              }}>{t.badge}</span>
            )}
          </button>
        );
      })}
    </div>
  );
}