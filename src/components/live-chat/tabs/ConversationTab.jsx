import React, { useState, useEffect } from 'react';
import { MessageSquare, Clock, Users, AlertTriangle, Sparkles, Bot } from 'lucide-react';
import { loadConversation, saveConversation, START_CONVERSATION_OPTIONS } from '../widgetStore';
import { Section, Field, Toggle, InfoBanner, inputStyle } from './_shared.jsx';

export default function ConversationTab({ onChange, onPreviewHint }) {
  const [c, setC] = useState(loadConversation());
  useEffect(() => { saveConversation(c); onChange?.(c); }, [c, onChange]);

  // Wrapper: setzt State + sagt der Preview rechts, welche View zu zeigen ist
  const hint = (mode) => { onPreviewHint?.(mode); };
  const set       = (k, v, mode = 'home') => { hint(mode); setC(prev => ({ ...prev, [k]: v })); };
  const setReply  = (k, v)                => { hint('chat'); setC(prev => ({ ...prev, replyExpectations: { ...prev.replyExpectations, [k]: v } })); };
  const setNotice = (k, v)                => { hint('home'); setC(prev => ({ ...prev, specialNotice: { ...prev.specialNotice, [k]: v } })); };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 28 }}>
      <Section title="Start-Konversations-Button">
        <Field label="Button-Text" hint="Der Call-to-Action, den Besucher sehen bevor sie eine Nachricht schreiben.">
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 6 }}>
            {START_CONVERSATION_OPTIONS.map(o => {
              const active = c.startButtonText === o.key && !c.startButtonCustom;
              return (
                <button
                  key={o.key}
                  onClick={() => { set('startButtonText', o.key); set('startButtonCustom', ''); }}
                  style={{
                    padding: '10px 14px', borderRadius: 8,
                    border: `1px solid ${active ? '#645CFF' : '#E5E7EB'}`,
                    background: active ? '#F8F7FC' : '#FFFFFF',
                    fontSize: 13, fontWeight: active ? 600 : 500,
                    color: active ? '#645CFF' : '#475569',
                    cursor: 'pointer', fontFamily: 'inherit', textAlign: 'left',
                    transition: 'all 120ms ease',
                  }}
                >
                  {o.label}
                </button>
              );
            })}
          </div>
        </Field>
        <Field label="Oder eigenen Text verwenden">
          <input
            value={c.startButtonCustom}
            onChange={(e) => set('startButtonCustom', e.target.value)}
            placeholder={'z.B. „Unser Team antwortet schnell"…'}
            style={inputStyle}
          />
        </Field>
      </Section>

      <Section title="Antwort-Erwartungen">
        <Toggle
          label="Antwortzeiten anzeigen"
          hint={'Zeigt im Widget-Header die erwartete Response-Time (z.B. „Innerhalb weniger Minuten").'}
          value={c.replyExpectations.enabled}
          onChange={(v) => setReply('enabled', v)}
        />
        {c.replyExpectations.enabled && (
          <>
            <Toggle
              label="Nur während Öffnungszeiten anzeigen"
              hint="Außerhalb der Business-Hours wird stattdessen eine Offline-Nachricht angezeigt."
              value={c.replyExpectations.showDuringHours}
              onChange={(v) => setReply('showDuringHours', v)}
            />
            <Toggle
              label="Offline-Nachricht außerhalb Öffnungszeiten"
              hint="Zeigt eine klare Info, wann wieder geantwortet wird."
              value={c.replyExpectations.showOutsideHoursMessage}
              onChange={(v) => setReply('showOutsideHoursMessage', v)}
            />
            {c.replyExpectations.showOutsideHoursMessage && (
              <Field label="Offline-Nachricht">
                <textarea
                  value={c.replyExpectations.outsideHoursMessage}
                  onChange={(e) => setReply('outsideHoursMessage', e.target.value)}
                  rows={2}
                  style={{ ...inputStyle, height: 'auto', padding: '8px 10px', resize: 'vertical', lineHeight: 1.5 }}
                />
              </Field>
            )}
          </>
        )}
      </Section>

      <Section title="Besonderer Hinweis">
        <Toggle
          label="Hinweis-Banner anzeigen"
          hint="Temporäre Nachricht für Feiertage, hohe Volumen oder wichtige Updates."
          value={c.specialNotice.enabled}
          onChange={(v) => setNotice('enabled', v)}
        />
        {c.specialNotice.enabled && (
          <>
            <Field label="Nachricht">
              <textarea
                value={c.specialNotice.body}
                onChange={(e) => setNotice('body', e.target.value)}
                rows={2}
                style={{ ...inputStyle, height: 'auto', padding: '8px 10px', resize: 'vertical', lineHeight: 1.5 }}
              />
            </Field>
            <Field label="Stil">
              <div style={{ display: 'flex', gap: 6 }}>
                {[
                  { key: 'info',    label: 'Info',       hint: 'Dezent, weiß' },
                  { key: 'warning', label: 'Wichtig',    hint: 'Gelb, Attention' },
                ].map(s => {
                  const active = c.specialNotice.severity === s.key;
                  return (
                    <button
                      key={s.key}
                      onClick={() => setNotice('severity', s.key)}
                      style={{
                        flex: 1, padding: '10px 12px', borderRadius: 8,
                        border: `1px solid ${active ? '#645CFF' : '#E5E7EB'}`,
                        background: active ? '#F8F7FC' : '#FFFFFF',
                        fontSize: 13, fontWeight: active ? 600 : 500,
                        color: active ? '#645CFF' : '#475569',
                        cursor: 'pointer', fontFamily: 'inherit', textAlign: 'left',
                      }}
                    >
                      <div style={{ fontWeight: 600 }}>{s.label}</div>
                      <div style={{ fontSize: 11, color: '#94A3B8', marginTop: 2 }}>{s.hint}</div>
                    </button>
                  );
                })}
              </div>
            </Field>
          </>
        )}
      </Section>

      <Section title="Wer antwortet zuerst?" hint="Jede neue Konversation startet — entweder sofort mit der KI oder direkt mit einem Mitarbeiter.">
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
          {[
            { key: 'fin',       label: 'KI antwortet sofort',       Icon: Bot,   hint: 'Löst Standard-Fragen direkt. Eskaliert bei Bedarf an das Team.' },
            { key: 'teammates', label: 'Mitarbeiter antwortet sofort', Icon: Users, hint: 'Jede Nachricht landet direkt im Team-Posteingang.' },
          ].map(a => {
            const Icon = a.Icon;
            const active = c.assistant === a.key;
            return (
              <button
                key={a.key}
                onClick={() => set('assistant', a.key)}
                style={{
                  padding: '14px 16px', borderRadius: 10,
                  border: `1px solid ${active ? '#645CFF' : '#E5E7EB'}`,
                  background: active ? '#F8F7FC' : '#FFFFFF',
                  cursor: 'pointer', fontFamily: 'inherit', textAlign: 'left',
                  display: 'flex', alignItems: 'flex-start', gap: 12,
                  transition: 'all 150ms ease',
                }}
              >
                <Icon size={16} strokeWidth={1.9} color={active ? '#645CFF' : '#64748B'} style={{ marginTop: 1, flexShrink: 0 }} />
                <div style={{ minWidth: 0 }}>
                  <div style={{ fontSize: 13, fontWeight: active ? 600 : 500, color: active ? '#645CFF' : '#334155' }}>{a.label}</div>
                  <div style={{ fontSize: 11.5, color: '#94A3B8', marginTop: 2, lineHeight: 1.4 }}>{a.hint}</div>
                </div>
              </button>
            );
          })}
        </div>

        {c.assistant === 'fin' && (
          <Field label="Begrüßung durch die KI" hint="Erster Satz der KI, bevor der Gast schreibt.">
            <textarea
              value={c.finGreeting}
              onChange={(e) => set('finGreeting', e.target.value)}
              rows={2}
              style={{ ...inputStyle, height: 'auto', padding: '8px 10px', resize: 'vertical', lineHeight: 1.5 }}
            />
          </Field>
        )}
      </Section>
    </div>
  );
}
