import React from 'react';

const pages = {
  knowledge: { title: 'Wissen', subtitle: 'Verwalte die Wissensquellen deines Agenten', body: 'Wissen-Inhalte werden hier angezeigt' },
  settings: { title: 'Einstellungen', subtitle: 'Konfiguriere das Verhalten deines Agenten', body: 'Einstellungen werden hier angezeigt' },
  test: { title: 'Test', subtitle: 'Teste deinen Agenten in Echtzeit', body: 'Test-Chat wird hier angezeigt' },
};

export default function HubPlaceholderContent({ tabKey }) {
  const info = pages[tabKey] || { title: tabKey, subtitle: '', body: '' };

  return (
    <div>
      <div style={{ marginBottom: 20 }}>
        <h1 style={{ fontSize: 18, fontWeight: 600, color: '#1E293B', margin: 0 }}>{info.title}</h1>
        <p style={{ fontSize: 14, color: '#64748B', margin: '4px 0 0' }}>{info.subtitle}</p>
      </div>
      <div style={{
        background: '#FFFFFF', border: '1px solid #E2E8F0', borderRadius: 12,
        boxShadow: '0 1px 3px rgba(0,0,0,0.04)', padding: 32,
      }}>
        <p style={{ fontSize: 14, color: '#64748B', margin: 0 }}>{info.body}</p>
      </div>
    </div>
  );
}