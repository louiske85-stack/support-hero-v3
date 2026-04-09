import React from "react";
import { LayoutGrid, Database, Sparkles, FlaskConical, Settings } from "lucide-react";

export default function AgentTabs({ activeTab, onChange }) {
  const tabs = [
    { key: "uebersicht", label: "Übersicht", Icon: LayoutGrid },
    { key: "datenbank", label: "Datenbank", Icon: Database },
    { key: "optimierung", label: "Optimierung", Icon: Sparkles },
    { key: "test", label: "Test", Icon: FlaskConical },
    { key: "regeln", label: "Einstellungen", Icon: Settings },
  ];

  return (
    <div style={{ display: 'flex', gap: 32, borderBottom: '1px solid #E3E3E0' }} role="tablist">
      {tabs.map(({ key, label, Icon }) => {
        const active = activeTab === key;
        return (
          <button
            key={key}
            type="button"
            role="tab"
            aria-selected={active}
            onClick={() => onChange?.(key)}
            style={{
              display: 'flex', alignItems: 'center', gap: 6,
              padding: '12px 0', border: 'none', background: 'none', cursor: 'pointer',
              fontSize: 14, fontWeight: active ? 600 : 500,
              color: active ? '#0A2540' : '#697386',
              borderBottom: active ? '2px solid #635BFF' : '2px solid transparent',
              marginBottom: -1, transition: 'color 0.1s',
            }}
            onMouseEnter={e => { if (!active) e.currentTarget.style.color = '#0A2540'; }}
            onMouseLeave={e => { if (!active) e.currentTarget.style.color = active ? '#0A2540' : '#697386'; }}
          >
            <Icon size={16} strokeWidth={1.5} />
            {label}
          </button>
        );
      })}
    </div>
  );
}