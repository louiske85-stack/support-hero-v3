import React, { useState, useEffect } from 'react';
import { MessageCircle, Home, BookOpen, Newspaper, CheckSquare, Layers, GripVertical, Lock } from 'lucide-react';
import { loadSpaces, saveSpaces, loadLaunch, saveLaunch } from '../widgetStore';
import { Section, Toggle, InfoBanner } from './_shared.jsx';

const ICON_MAP = { MessageCircle, Home, BookOpen, Newspaper, CheckSquare };

export default function SpacesTab({ onChange }) {
  const [spaces, setSpaces] = useState(loadSpaces());
  const [launch, setLaunch] = useState(loadLaunch());
  const [audience, setAudience] = useState('visitors');

  useEffect(() => { saveSpaces(spaces); onChange?.(spaces); }, [spaces, onChange]);
  useEffect(() => { saveLaunch(launch); }, [launch]);

  const toggleSpace = (id) => setSpaces(prev => prev.map(s => s.id === id ? { ...s, enabled: !s.enabled } : s));
  const move = (id, direction) => {
    const idx = spaces.findIndex(s => s.id === id);
    if (idx < 0) return;
    const newIdx = direction === 'up' ? idx - 1 : idx + 1;
    if (newIdx < 0 || newIdx >= spaces.length) return;
    const next = [...spaces];
    [next[idx], next[newIdx]] = [next[newIdx], next[idx]];
    setSpaces(next);
  };

  const setLaunchKey = (k, v) => setLaunch(prev => ({ ...prev, [k]: v }));

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 28 }}>
      <InfoBanner icon={Layers}>
        <strong>Spaces</strong> sind die Haupt-Tabs im Widget — z.B. <em>Messages</em>, <em>Help Center</em> oder <em>Home</em>. Aktiviere nur was Besucher wirklich nutzen sollen.
      </InfoBanner>

      <Section title="Aktive Spaces">
        <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
          {spaces.map((s, i) => {
            const Icon = ICON_MAP[s.Icon] || MessageCircle;
            const first = i === 0;
            const last = i === spaces.length - 1;
            return (
              <div key={s.id} style={{
                display: 'flex', alignItems: 'center', gap: 12,
                padding: '14px 16px', borderRadius: 10,
                border: '1px solid #E5E7EB', background: '#FFFFFF',
                opacity: s.enabled ? 1 : 0.55,
                transition: 'opacity 150ms ease',
              }}>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 2, flexShrink: 0 }}>
                  <button
                    onClick={() => move(s.id, 'up')}
                    disabled={first}
                    style={{ background: 'transparent', border: 'none', cursor: first ? 'default' : 'pointer', padding: 0, color: first ? '#CBD5E1' : '#64748B', fontSize: 10 }}
                  >▲</button>
                  <button
                    onClick={() => move(s.id, 'down')}
                    disabled={last}
                    style={{ background: 'transparent', border: 'none', cursor: last ? 'default' : 'pointer', padding: 0, color: last ? '#CBD5E1' : '#64748B', fontSize: 10 }}
                  >▼</button>
                </div>
                <span style={{
                  width: 36, height: 36, borderRadius: 8, flexShrink: 0,
                  background: '#F1F5F9', color: '#475569',
                  display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
                }}>
                  <Icon size={17} strokeWidth={1.9} />
                </span>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ fontSize: 14, fontWeight: 600, color: '#0F172A' }}>{s.label}</div>
                  <div style={{ fontSize: 12, color: '#64748B', marginTop: 2, lineHeight: 1.4 }}>{s.description}</div>
                </div>
                {s.locked ? (
                  <span style={{
                    display: 'inline-flex', alignItems: 'center', gap: 4,
                    padding: '4px 9px', borderRadius: 999, flexShrink: 0,
                    background: '#F8F7FC', color: '#645CFF',
                    fontSize: 10, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '.05em',
                    border: '1px solid rgba(100,92,255,0.2)',
                  }}>
                    <Lock size={9} strokeWidth={2.5} /> Immer an
                  </span>
                ) : (
                  <button
                    onClick={() => toggleSpace(s.id)}
                    className="sh-smooth"
                    style={{
                      width: 34, height: 20, borderRadius: 999, flexShrink: 0,
                      background: s.enabled ? '#645CFF' : '#CBD5E1',
                      position: 'relative', border: 'none',
                      cursor: 'pointer',
                    }}
                  >
                    <span style={{
                      position: 'absolute', top: 2, left: s.enabled ? 16 : 2,
                      width: 16, height: 16, borderRadius: '50%', background: '#FFFFFF',
                      transition: 'left 150ms ease', boxShadow: '0 1px 2px rgba(15,23,42,0.15)',
                    }} />
                  </button>
                )}
              </div>
            );
          })}
        </div>
      </Section>

      <Section title="Launch-Verhalten">
        <Toggle
          label="Direkt in Konversation starten"
          hint="Öffnet das Widget sofort im Chat-Modus, überspringt Home. Gut für Support-fokussierte Sites."
          value={launch.launchDirectlyToConversation}
          onChange={(v) => setLaunchKey('launchDirectlyToConversation', v)}
        />
        <Toggle
          label="Launcher-Button anzeigen"
          hint="Wenn aus, ist das Widget nur über Custom-Launcher erreichbar."
          value={launch.showLauncher}
          onChange={(v) => setLaunchKey('showLauncher', v)}
        />
        <Toggle
          label="Auch auf Mobile öffnen"
          hint="Widget bleibt auf kleinen Screens verfügbar."
          value={launch.openOnMobile}
          onChange={(v) => setLaunchKey('openOnMobile', v)}
        />
        <Toggle
          label="Neue Nachrichten automatisch zeigen"
          hint="Wenn ein Agent antwortet, öffnet das Widget sich von selbst."
          value={launch.autoShowNewMessages}
          onChange={(v) => setLaunchKey('autoShowNewMessages', v)}
        />
      </Section>
    </div>
  );
}
