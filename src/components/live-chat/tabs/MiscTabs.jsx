import React, { useState, useEffect } from 'react';
import { Globe, Moon, ToggleLeft, Clock } from 'lucide-react';
import { Section, Toggle, inputStyle } from './_shared.jsx';
import {
  loadLanguages, saveLanguages, ALL_LANGUAGES,
  loadOffline, saveOffline,
  loadModules, saveModules,
  loadHours, saveHours,
} from '../widgetStore';

// ─── Languages Tab ──────────────────────────────────────────────────────────
function Flag({ iso, size = 18 }) {
  return (
    <span style={{
      display: 'inline-block', flexShrink: 0,
      width: size, height: Math.round(size * 0.75),
      borderRadius: 3, overflow: 'hidden',
      boxShadow: '0 0 0 1px rgba(15,23,42,0.06)',
      background: '#F1F5F9',
      verticalAlign: 'middle',
    }}>
      <img
        src={`https://flagcdn.com/${iso}.svg`}
        alt=""
        width={size}
        height={Math.round(size * 0.75)}
        style={{ display: 'block', width: '100%', height: '100%', objectFit: 'cover' }}
        loading="lazy"
      />
    </span>
  );
}

function LangDropdown({ value, onChange }) {
  const [open, setOpen] = useState(false);
  const current = ALL_LANGUAGES.find(l => l.key === value) || ALL_LANGUAGES[0];
  return (
    <div style={{ position: 'relative', maxWidth: 280 }}>
      <button
        onClick={() => setOpen(o => !o)}
        className="sh-smooth"
        style={{
          display: 'flex', alignItems: 'center', gap: 28,
          width: '100%', height: 36, padding: '0 12px',
          border: '1px solid #E5E7EB', borderRadius: 6,
          background: '#FFFFFF', cursor: 'pointer',
          fontSize: 13, color: '#0F172A', fontFamily: 'inherit',
          textAlign: 'left',
        }}
      >
        <Flag iso={current.iso} size={20} />
        <span style={{ flex: 1 }}>{current.label}</span>
        <svg width="10" height="10" viewBox="0 0 10 10" style={{ color: '#94A3B8', transform: open ? 'rotate(180deg)' : 'none', transition: 'transform 120ms ease' }}>
          <path d="M2 4 L5 7 L8 4" stroke="currentColor" strokeWidth="1.8" fill="none" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </button>
      {open && (
        <>
          <div onClick={() => setOpen(false)} style={{ position: 'fixed', inset: 0, zIndex: 49 }} />
          <div className="sh-modal-rise" style={{
            position: 'absolute', top: 'calc(100% + 4px)', left: 0,
            width: '100%', background: '#FFFFFF', borderRadius: 8,
            border: '1px solid #E5E7EB', boxShadow: '0 8px 24px rgba(15,23,42,0.12)',
            padding: 4, zIndex: 50, maxHeight: 300, overflowY: 'auto',
          }}>
            {ALL_LANGUAGES.map(l => {
              const active = l.key === value;
              return (
                <button
                  key={l.key}
                  onClick={() => { onChange(l.key); setOpen(false); }}
                  style={{
                    display: 'flex', alignItems: 'center', gap: 28,
                    width: '100%', padding: '8px 10px', borderRadius: 5,
                    background: active ? '#F8F7FC' : 'transparent', border: 'none',
                    fontSize: 13, fontWeight: active ? 600 : 500,
                    color: active ? '#645CFF' : '#334155', fontFamily: 'inherit',
                    cursor: 'pointer', textAlign: 'left',
                  }}
                  onMouseEnter={(e) => { if (!active) e.currentTarget.style.background = '#F8FAFC'; }}
                  onMouseLeave={(e) => { if (!active) e.currentTarget.style.background = 'transparent'; }}
                >
                  <Flag iso={l.iso} size={18} />
                  <span style={{ flex: 1 }}>{l.label}</span>
                </button>
              );
            })}
          </div>
        </>
      )}
    </div>
  );
}

export function LanguagesTab({ onChange }) {
  const [lang, setLang] = useState(loadLanguages());
  useEffect(() => { saveLanguages(lang); onChange?.(lang); }, [lang, onChange]);

  const toggleLang = (key) => {
    if (lang.supported.includes(key)) {
      if (key === lang.defaultLang) return; // Default kann nicht entfernt werden
      setLang(prev => ({ ...prev, supported: prev.supported.filter(k => k !== key) }));
    } else {
      setLang(prev => ({ ...prev, supported: [...prev.supported, key] }));
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
      <div style={{ padding: '14px 16px', background: '#F8F7FC', border: '1px solid rgba(100,92,255,0.15)', borderRadius: 10, display: 'flex', gap: 28 }}>
        <Globe size={14} color="#645CFF" strokeWidth={2} style={{ marginTop: 1, flexShrink: 0 }} />
        <div style={{ fontSize: 12.5, color: '#334155', lineHeight: 1.55 }}>
          Das Widget erkennt automatisch die Browser-Sprache des Besuchers. Wenn keine passende Übersetzung verfügbar ist, wird auf die Standard-Sprache zurückgefallen.
        </div>
      </div>

      <Section title="Standard-Sprache">
        <LangDropdown
          value={lang.defaultLang}
          onChange={(v) => setLang(prev => ({ ...prev, defaultLang: v }))}
        />
      </Section>

      <Section title="Unterstützte Sprachen">
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 8 }}>
          {ALL_LANGUAGES.map(l => {
            const active = lang.supported.includes(l.key);
            const isDefault = lang.defaultLang === l.key;
            return (
              <button
                key={l.key}
                onClick={() => toggleLang(l.key)}
                disabled={isDefault}
                className="sh-smooth"
                style={{
                  padding: '10px 12px', borderRadius: 8,
                  border: `1px solid ${active ? '#645CFF' : '#E5E7EB'}`,
                  background: active ? '#F8F7FC' : '#FFFFFF',
                  cursor: isDefault ? 'not-allowed' : 'pointer', fontFamily: 'inherit',
                  display: 'flex', alignItems: 'center', gap: 28,
                  opacity: isDefault ? 0.75 : 1,
                }}
              >
                <Flag iso={l.iso} size={20} />
                <span style={{ fontSize: 12.5, fontWeight: active ? 600 : 500, color: active ? '#645CFF' : '#334155', flex: 1, textAlign: 'left' }}>{l.label}</span>
                {isDefault && <span style={{ fontSize: 9.5, fontWeight: 600, color: '#94A3B8', textTransform: 'uppercase', letterSpacing: '.04em' }}>Default</span>}
              </button>
            );
          })}
        </div>
      </Section>

      <Section title="Auto-Detect">
        <Toggle
          label="Browser-Sprache automatisch erkennen"
          hint="Wenn aus, wird immer die Standard-Sprache benutzt."
          value={lang.autoDetect}
          onChange={(v) => setLang(prev => ({ ...prev, autoDetect: v }))}
        />
      </Section>
    </div>
  );
}

// ─── Offline Handling Tab ───────────────────────────────────────────────────
export function OfflineTab({ onChange }) {
  const [off, setOff] = useState(loadOffline());
  useEffect(() => { saveOffline(off); onChange?.(off); }, [off, onChange]);
  const set = (k, v) => setOff(prev => ({ ...prev, [k]: v }));

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 22 }}>
      <div style={{ padding: '14px 16px', background: '#F8F7FC', border: '1px solid rgba(100,92,255,0.15)', borderRadius: 10, display: 'flex', gap: 28 }}>
        <Moon size={14} color="#645CFF" strokeWidth={2} style={{ marginTop: 1, flexShrink: 0 }} />
        <div style={{ fontSize: 12.5, color: '#334155', lineHeight: 1.55 }}>
          Wenn alle Agents offline sind, kann die KI übernehmen, der Besucher ein Ticket öffnen, oder eine E-Mail hinterlassen.
        </div>
      </div>

      <Section title="Offline-Verhalten">
        <Toggle
          label="Widget auch offline anzeigen"
          hint="Aus = Widget verschwindet komplett wenn niemand online ist."
          value={off.displayOffline}
          onChange={(v) => set('displayOffline', v)}
        />
        <Toggle
          label="KI übernimmt, wenn Agents offline sind"
          hint="Die KI antwortet im Widget mit dem Wissen aus der Knowledge-Base. Eskaliert bei Bedarf via Ticket."
          value={off.letAI}
          onChange={(v) => set('letAI', v)}
        />
        <Toggle
          label="Besucher darf Ticket erstellen"
          hint="Zeigt E-Mail-Feld im Widget an, Nachricht wird als Ticket angelegt."
          value={off.createTicket}
          onChange={(v) => set('createTicket', v)}
        />
      </Section>

      <Section title="Offline-Nachricht">
        <textarea
          value={off.message}
          onChange={(e) => set('message', e.target.value)}
          rows={3}
          style={{ ...inputStyle, height: 'auto', padding: '10px 12px', resize: 'vertical', lineHeight: 1.55 }}
        />
      </Section>
    </div>
  );
}

// ─── Modules Tab ────────────────────────────────────────────────────────────
export function ModulesTab({ onChange }) {
  const [mod, setMod] = useState(loadModules());
  useEffect(() => { saveModules(mod); onChange?.(mod); }, [mod, onChange]);
  const set = (k, v) => setMod(prev => ({ ...prev, [k]: v }));

  const contentModules = [
    { key: 'liveChat',        label: 'Live Chat',              hint: 'Chat-Option im Widget anzeigen.' },
    { key: 'knowledgeBase',   label: 'Hilfe-Center',            hint: 'FAQ + Knowledge-Base-Artikel im Widget.' },
    { key: 'orderTopics',     label: 'Bestellbezogene Artikel', hint: 'Kontextuelle Artikel wenn Besucher auf Order-Seite ist.' },
    { key: 'search',          label: 'Artikel-Suche',           hint: 'Suchfeld im Widget für alle Artikel.' },
  ];
  const displayModules = [
    { key: 'agentAvatars',    label: 'Agent-Avatare anzeigen',  hint: 'Team-Fotos im Header statt Logo.' },
    { key: 'agentFavorites',  label: 'Agent-Favoriten',         hint: 'Agenten-gepinnte Top-Artikel prominent zeigen.' },
  ];
  const complianceModules = [
    { key: 'customerConsent', label: 'Consent-Checkbox',        hint: 'DSGVO-Zustimmung vor Chat-Start.' },
  ];

  return (
    <>
      <Section
        title="Inhalte"
        hint="Welche Content-Module Besucher im Widget sehen."
        icon={ToggleLeft}
      >
        {contentModules.map(m => (
          <Toggle key={m.key} label={m.label} hint={m.hint}
            value={mod[m.key]} onChange={(v) => set(m.key, v)} />
        ))}
      </Section>

      <Section
        title="Darstellung"
        hint="Wie das Team im Widget auftritt."
      >
        {displayModules.map(m => (
          <Toggle key={m.key} label={m.label} hint={m.hint}
            value={mod[m.key]} onChange={(v) => set(m.key, v)} />
        ))}
      </Section>

      <Section
        title="Compliance"
        hint="Pflicht-Einstellungen für DSGVO & Tracking."
      >
        {complianceModules.map(m => (
          <Toggle key={m.key} label={m.label} hint={m.hint}
            value={mod[m.key]} onChange={(v) => set(m.key, v)} />
        ))}
      </Section>
    </>
  );
}

// ─── Operating Hours Tab ────────────────────────────────────────────────────
export function HoursTab({ onChange }) {
  const [h, setH] = useState(loadHours());
  useEffect(() => { saveHours(h); onChange?.(h); }, [h, onChange]);
  const setDay = (key, patch) => setH(prev => ({ ...prev, days: { ...prev.days, [key]: { ...prev.days[key], ...patch } } }));

  const days = [
    { key: 'mo', label: 'Montag' },
    { key: 'di', label: 'Dienstag' },
    { key: 'mi', label: 'Mittwoch' },
    { key: 'do', label: 'Donnerstag' },
    { key: 'fr', label: 'Freitag' },
    { key: 'sa', label: 'Samstag' },
    { key: 'so', label: 'Sonntag' },
  ];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 22 }}>
      <div style={{ padding: '14px 16px', background: '#F8F7FC', border: '1px solid rgba(100,92,255,0.15)', borderRadius: 10, display: 'flex', gap: 28 }}>
        <Clock size={14} color="#645CFF" strokeWidth={2} style={{ marginTop: 1, flexShrink: 0 }} />
        <div style={{ fontSize: 12.5, color: '#334155', lineHeight: 1.55 }}>
          Steuert, wann das Widget „Online"-Status zeigt und wann die Offline-Variante des Pre-Chat-Formulars greift.
        </div>
      </div>

      <Toggle
        label="Geschäftszeiten aktivieren"
        hint="Wenn aus, gilt immer Online-Status (sofern mindestens 1 Agent available)."
        value={h.enabled}
        onChange={(v) => setH(prev => ({ ...prev, enabled: v }))}
      />

      {h.enabled && (
        <>
          <Section title="Zeitzone">
            <select
              value={h.timezone}
              onChange={(e) => setH(prev => ({ ...prev, timezone: e.target.value }))}
              style={{ ...inputStyle, cursor: 'pointer', maxWidth: 280 }}
            >
              {['Europe/Berlin', 'Europe/Vienna', 'Europe/Zurich', 'Europe/London', 'UTC'].map(tz => (
                <option key={tz}>{tz}</option>
              ))}
            </select>
          </Section>

          <Section title="Wochen-Schedule">
            <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
              {days.map(d => (
                <div key={d.key} className="sh-smooth" style={{
                  display: 'flex', alignItems: 'center', gap: 12,
                  padding: '10px 14px', borderRadius: 8,
                  border: '1px solid #E5E7EB', background: '#FFFFFF',
                }}>
                  <button
                    onClick={() => setDay(d.key, { enabled: !h.days[d.key].enabled })}
                    className="sh-smooth"
                    style={{
                      width: 32, height: 18, borderRadius: 999, flexShrink: 0,
                      background: h.days[d.key].enabled ? '#645CFF' : '#CBD5E1',
                      position: 'relative', border: 'none', cursor: 'pointer',
                    }}
                  >
                    <span style={{
                      position: 'absolute', top: 2, left: h.days[d.key].enabled ? 16 : 2,
                      width: 14, height: 14, borderRadius: '50%', background: '#FFFFFF',
                      transition: 'left 150ms ease', boxShadow: '0 1px 2px rgba(15,23,42,0.15)',
                    }} />
                  </button>
                  <span style={{ fontSize: 13, fontWeight: 500, color: '#0F172A', width: 110 }}>{d.label}</span>
                  {h.days[d.key].enabled ? (
                    <>
                      <input type="time" value={h.days[d.key].from} onChange={(e) => setDay(d.key, { from: e.target.value })}
                        style={{ ...inputStyle, width: 100, textAlign: 'center' }} />
                      <span style={{ color: '#94A3B8' }}>–</span>
                      <input type="time" value={h.days[d.key].to} onChange={(e) => setDay(d.key, { to: e.target.value })}
                        style={{ ...inputStyle, width: 100, textAlign: 'center' }} />
                    </>
                  ) : (
                    <span style={{ fontSize: 12, color: '#94A3B8', fontStyle: 'italic' }}>Geschlossen</span>
                  )}
                </div>
              ))}
            </div>
          </Section>
        </>
      )}
    </div>
  );
}

// Section/Toggle/inputStyle jetzt aus _shared.jsx importiert (AgentHub-Style)
