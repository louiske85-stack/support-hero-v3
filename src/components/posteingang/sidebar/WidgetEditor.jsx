import React from 'react';
import { ChevronUp, ChevronDown, Eye, EyeOff, Lock, Plus, Check } from 'lucide-react';
import { WIDGET_REGISTRY, getWidgetByKey } from './widgetRegistry';

// Edit-Modus für die Sidebar-Widgets. Zeigt sichtbare + versteckte Widgets
// getrennt, erlaubt Reorder via ↑/↓, Show/Hide und zeigt gelockte Widgets.
export default function WidgetEditor({ visible, hidden, onChange, onClose }) {
  const move = (key, dir) => {
    const idx = visible.indexOf(key);
    if (idx < 0) return;
    const widget = getWidgetByKey(key);
    if (widget?.locked) return;
    const next = [...visible];
    const newIdx = dir === 'up' ? idx - 1 : idx + 1;
    // Nicht über gelockte Widgets drüber
    const target = getWidgetByKey(next[newIdx]);
    if (!target || target.locked) return;
    if (newIdx < 0 || newIdx >= next.length) return;
    [next[idx], next[newIdx]] = [next[newIdx], next[idx]];
    onChange({ visible: next, hidden });
  };

  const hide = (key) => {
    const widget = getWidgetByKey(key);
    if (widget?.locked) return;
    onChange({
      visible: visible.filter(k => k !== key),
      hidden: [...hidden, key],
    });
  };

  const show = (key) => {
    onChange({
      visible: [...visible, key],
      hidden: hidden.filter(k => k !== key),
    });
  };

  return (
    <div style={{
      position: 'absolute', inset: 0, zIndex: 10,
      background: '#FFFFFF',
      display: 'flex', flexDirection: 'column',
    }}>
      {/* Header */}
      <div style={{
        height: 52, flexShrink: 0, padding: '0 16px',
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        borderBottom: '1px solid #E2E8F0',
      }}>
        <span style={{ fontSize: 14, fontWeight: 600, color: '#1E293B' }}>Widgets bearbeiten</span>
        <button
          onClick={onClose}
          style={{
            height: 30, padding: '0 14px', border: 'none', borderRadius: 8,
            background: '#645CFF', color: '#FFFFFF',
            fontSize: 12.5, fontWeight: 500, cursor: 'pointer', fontFamily: 'inherit',
            display: 'inline-flex', alignItems: 'center', gap: 5,
          }}>
          <Check size={12} strokeWidth={2} />
          Fertig
        </button>
      </div>

      {/* Content */}
      <div style={{ flex: 1, overflowY: 'auto', padding: '12px 12px 24px' }}>
        {/* Sichtbare Widgets */}
        <div style={{
          fontSize: 10.5, fontWeight: 600, color: '#94A3B8',
          textTransform: 'uppercase', letterSpacing: '.06em',
          padding: '6px 4px 8px',
        }}>Sichtbar</div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
          {visible.map((key, i) => {
            const widget = getWidgetByKey(key);
            if (!widget) return null;
            const canUp = i > 0 && !getWidgetByKey(visible[i - 1])?.locked && !widget.locked;
            const canDown = i < visible.length - 1 && !widget.locked;
            return (
              <div key={key} style={{
                display: 'flex', alignItems: 'center', gap: 6,
                padding: '8px 10px', borderRadius: 8,
                background: '#FFFFFF', border: '1px solid #E2E8F0',
              }}>
                <span style={{ fontSize: 13, color: '#0F172A', fontWeight: 500, flex: 1 }}>
                  {widget.title}
                </span>
                {widget.locked ? (
                  <span title="Dieses Widget lässt sich nicht entfernen" style={{ color: '#CBD5E1', padding: '2px 6px', display: 'flex' }}>
                    <Lock size={11} strokeWidth={1.8} />
                  </span>
                ) : (
                  <>
                    <IconMiniBtn Icon={ChevronUp}   disabled={!canUp}   onClick={() => move(key, 'up')} />
                    <IconMiniBtn Icon={ChevronDown} disabled={!canDown} onClick={() => move(key, 'down')} />
                    <IconMiniBtn Icon={EyeOff}      onClick={() => hide(key)} title="Ausblenden" />
                  </>
                )}
              </div>
            );
          })}
        </div>

        {/* Versteckte Widgets */}
        {hidden.length > 0 && (
          <>
            <div style={{
              fontSize: 10.5, fontWeight: 600, color: '#94A3B8',
              textTransform: 'uppercase', letterSpacing: '.06em',
              padding: '22px 4px 8px',
            }}>Versteckt</div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
              {hidden.map(key => {
                const widget = getWidgetByKey(key);
                if (!widget) return null;
                return (
                  <div key={key} style={{
                    display: 'flex', alignItems: 'center', gap: 6,
                    padding: '8px 10px', borderRadius: 8,
                    background: '#FAFBFC', border: '1px dashed #E2E8F0',
                  }}>
                    <span style={{ fontSize: 13, color: '#64748B', fontWeight: 500, flex: 1 }}>
                      {widget.title}
                    </span>
                    <IconMiniBtn Icon={Plus} onClick={() => show(key)} title="Einblenden" accent />
                  </div>
                );
              })}
            </div>
          </>
        )}

        {/* Catalog — alle registrierten Widgets die weder sichtbar noch versteckt sind */}
        {(() => {
          const placedKeys = new Set([...visible, ...hidden]);
          const missing = WIDGET_REGISTRY.filter(w => !placedKeys.has(w.key));
          if (missing.length === 0) return null;
          return (
            <>
              <div style={{
                fontSize: 10.5, fontWeight: 600, color: '#94A3B8',
                textTransform: 'uppercase', letterSpacing: '.06em',
                padding: '22px 4px 8px',
              }}>Verfügbar</div>
              {missing.map(w => (
                <div key={w.key} style={{
                  display: 'flex', alignItems: 'center', gap: 6,
                  padding: '8px 10px', borderRadius: 8,
                  background: '#FAFBFC', border: '1px dashed #E2E8F0', marginBottom: 4,
                }}>
                  <span style={{ fontSize: 13, color: '#64748B', flex: 1 }}>{w.title}</span>
                  <IconMiniBtn Icon={Plus} onClick={() => show(w.key)} title="Hinzufügen" accent />
                </div>
              ))}
            </>
          );
        })()}
      </div>
    </div>
  );
}

function IconMiniBtn({ Icon, onClick, disabled, title, accent }) {
  return (
    <button
      onClick={disabled ? undefined : onClick}
      title={title}
      disabled={disabled}
      style={{
        width: 24, height: 24, borderRadius: 5,
        background: accent ? 'rgba(100,92,255,0.10)' : 'transparent',
        border: 'none', cursor: disabled ? 'not-allowed' : 'pointer',
        color: accent ? '#645CFF' : disabled ? '#CBD5E1' : '#64748B',
        display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
        flexShrink: 0,
      }}
      onMouseEnter={(e) => { if (!disabled && !accent) e.currentTarget.style.background = '#F1F5F9'; }}
      onMouseLeave={(e) => { if (!accent) e.currentTarget.style.background = 'transparent'; }}
    >
      <Icon size={13} strokeWidth={1.9} />
    </button>
  );
}
