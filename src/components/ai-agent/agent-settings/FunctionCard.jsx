import React, { useState } from 'react';
import { BRAND_LOGOS } from './BrandLogos';

const RISK_META = {
  read:   { label: 'Lesend',            dot: '#10B981' },
  low:    { label: 'Niedriges Risiko',  dot: '#3B82F6' },
  medium: { label: 'Mittleres Risiko',  dot: '#F59E0B' },
  high:   { label: 'Hohes Risiko',      dot: '#EF4444' },
};

function Toggle({ checked, onChange }) {
  return (
    <button onClick={() => onChange(!checked)} style={{
      width: 34, height: 20, borderRadius: 11, border: 'none', cursor: 'pointer',
      background: checked ? '#6366F1' : '#CBD5E1', transition: 'background 150ms',
      position: 'relative', flexShrink: 0,
    }}>
      <div style={{
        width: 14, height: 14, borderRadius: '50%', background: '#FFF',
        position: 'absolute', top: 3, left: checked ? 17 : 3, transition: 'left 150ms',
        boxShadow: '0 1px 3px rgba(0,0,0,0.15)',
      }} />
    </button>
  );
}

export default function FunctionCard({
  name, source, description, trigger,
  risk = 'read', requiresConfirmation = false, group = 'info',
  enabled, onToggle,
}) {
  const [hov, setHov] = useState(false);
  const riskMeta = RISK_META[risk] || RISK_META.read;
  const LogoComponent = BRAND_LOGOS[source];
  const isAction = group === 'action';
  const footerLabel = isAction
    ? (enabled ? 'Führt automatisch aus' : 'Bereitet nur als Vorschlag vor')
    : (enabled ? 'Aktiviert' : 'Deaktiviert');

  return (
    <div
      onMouseEnter={() => setHov(true)}
      onMouseLeave={() => setHov(false)}
      style={{
        background: '#FFF', border: '1px solid #E2E8F0', borderRadius: 10,
        padding: 16, display: 'flex', flexDirection: 'column', gap: 12,
        position: 'relative', opacity: enabled ? 1 : 0.7,
        transition: 'opacity 150ms, border-color 150ms, box-shadow 150ms',
        borderColor: hov ? '#CBD5E1' : '#E2E8F0',
        boxShadow: hov ? '0 1px 3px rgba(15,23,42,0.04)' : 'none',
      }}
    >
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'flex-start', gap: 12 }}>
        {LogoComponent
          ? <LogoComponent size={34} />
          : source
            ? <div style={{ width: 34, height: 34, borderRadius: 8, background: '#F8FAFC', border: '1px solid #F1F5F9', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 11, fontWeight: 600, color: '#94A3B8', flexShrink: 0 }}>{source.slice(0, 2).toUpperCase()}</div>
            : null
        }
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ fontSize: 14, fontWeight: 600, color: '#0F172A', lineHeight: 1.35 }}>{name}</div>
          {source && <div style={{ fontSize: 12, color: '#94A3B8', marginTop: 2 }}>{source}</div>}
        </div>
      </div>

      {/* Description */}
      <p style={{ fontSize: 12.5, color: '#475569', lineHeight: 1.55, margin: 0 }}>{description}</p>

      {/* Trigger hint */}
      {trigger && (
        <div style={{ fontSize: 12, color: '#64748B', lineHeight: 1.5 }}>
          <span style={{ fontWeight: 600, color: '#334155', marginRight: 6 }}>Aktiv bei:</span>
          {trigger}
        </div>
      )}

      {/* Meta row — single risk dot + optional confirmation badge */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6, fontSize: 12, color: '#475569' }}>
          <span style={{ width: 7, height: 7, borderRadius: '50%', background: riskMeta.dot, flexShrink: 0 }} />
          {riskMeta.label}
        </span>
        {isAction && (
          <span
            title={enabled
              ? 'Der Agent führt diese Aktion automatisch aus, sobald die Bedingungen passen.'
              : 'Der Agent bereitet die Aktion nur als Vorschlag vor — du musst sie manuell freigeben.'}
            style={{ fontSize: 11, color: enabled ? '#B45309' : '#64748B', borderLeft: '1px solid #E2E8F0', paddingLeft: 12, cursor: 'help' }}>
            {enabled ? 'Automatische Ausführung' : 'Nur Vorschlag'}
          </span>
        )}
      </div>

{/* Footer */}
      <div style={{
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        paddingTop: 10, borderTop: '1px solid #F1F5F9', marginTop: 'auto',
      }}>
        <span style={{ fontSize: 12, color: enabled ? '#475569' : '#94A3B8', fontWeight: 500 }}>
          {footerLabel}
        </span>
        <Toggle checked={enabled} onChange={onToggle} />
      </div>
    </div>
  );
}
