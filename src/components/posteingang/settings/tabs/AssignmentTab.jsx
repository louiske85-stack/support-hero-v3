import React, { useState, useEffect } from 'react';
import SettingsShell, { SectionGroup, ToggleRow, inputStyle, Label } from '../SettingsShell';
import { loadAssignment, saveAssignment } from '../settingsStore';

const METHODS = [
  { key: 'manual',       label: 'Manuell',      hint: 'Agents picken Tickets selbst. Gut für kleine Teams (2–3 Agents).' },
  { key: 'balanced',     label: 'Balanced',     hint: 'Ticket geht an den Agent mit den wenigsten offenen Tickets.' },
  { key: 'round_robin',  label: 'Round-Robin',  hint: 'Tickets werden reihum verteilt, unabhängig von der Workload.' },
];

export default function AssignmentTab() {
  const [a, setA] = useState(() => loadAssignment());
  useEffect(() => { saveAssignment(a); }, [a]);
  const set = (k, v) => setA(prev => ({ ...prev, [k]: v }));

  return (
    <SettingsShell
      title="Zuweisungs-Engine"
      description="Wie Conversations auf dein Team verteilt werden — Auto-Assignment, Kapazitätsgrenzen und Timeouts."
    >
      <SectionGroup title="Methode" hint="Wie werden neue Conversations einem Agent zugewiesen?">
        {METHODS.map(m => {
          const active = a.method === m.key;
          return (
            <button
              key={m.key}
              onClick={() => set('method', m.key)}
              style={{
                display: 'block', width: '100%', textAlign: 'left',
                padding: '12px 14px', marginBottom: 6,
                borderRadius: 8,
                border: `1px solid ${active ? '#645CFF' : '#E5E7EB'}`,
                background: active ? '#F8F7FC' : '#FFFFFF',
                cursor: 'pointer', fontFamily: 'inherit',
              }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 2 }}>
                <span style={{
                  width: 14, height: 14, borderRadius: '50%',
                  border: `2px solid ${active ? '#645CFF' : '#CBD5E1'}`,
                  background: active ? '#645CFF' : '#FFFFFF',
                  boxShadow: active ? 'inset 0 0 0 2.5px #FFFFFF' : 'none',
                  flexShrink: 0,
                }} />
                <span style={{ fontSize: 13, fontWeight: 600, color: '#0F172A' }}>{m.label}</span>
                {m.key === 'round_robin' && (
                  <span style={{
                    fontSize: 9.5, fontWeight: 600, color: '#645CFF',
                    padding: '1px 6px', borderRadius: 999,
                    background: 'rgba(100,92,255,0.10)',
                    textTransform: 'uppercase', letterSpacing: '.04em',
                  }}>Empfohlen</span>
                )}
              </div>
              <div style={{ fontSize: 11.5, color: '#94A3B8', marginLeft: 24 }}>{m.hint}</div>
            </button>
          );
        })}
      </SectionGroup>

      <SectionGroup title="Auto-Verhalten">
        <ToggleRow
          label="Auf erste Nachricht zuweisen"
          hint="Wer als Erster antwortet, bekommt die Conversation zugewiesen."
          value={a.assignOnFirstMessage}
          onChange={v => set('assignOnFirstMessage', v)}
        />
        <ToggleRow
          label="Re-Assign wenn Agent offline"
          hint="Wenn Kunde antwortet aber zugewiesener Agent offline ist → neu zuweisen."
          value={a.reassignOnReplyIfOffline}
          onChange={v => set('reassignOnReplyIfOffline', v)}
        />
        <ToggleRow
          label="Alle Agents benachrichtigen"
          hint="Bei neuer Nachricht Notification an alle aktiven Agents senden."
          value={a.notifyAllAgents}
          onChange={v => set('notifyAllAgents', v)}
        />
      </SectionGroup>

      <SectionGroup title="Kapazitätsgrenzen">
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
          <div>
            <Label>Max. Chat-Conversations / Agent</Label>
            <input
              type="number" min="1" max="50"
              value={a.chatCapacity}
              onChange={(e) => set('chatCapacity', Math.max(1, Number(e.target.value) || 4))}
              style={inputStyle}
            />
            <div style={{ fontSize: 11, color: '#94A3B8', marginTop: 4 }}>
              Live Chat, WhatsApp, FB Messenger, Instagram DM
            </div>
          </div>
          <div>
            <Label>Max. Ticket-Conversations / Agent</Label>
            <input
              type="number" min="1" max="200"
              value={a.ticketCapacity}
              onChange={(e) => set('ticketCapacity', Math.max(1, Number(e.target.value) || 10))}
              style={inputStyle}
            />
            <div style={{ fontSize: 11, color: '#94A3B8', marginTop: 4 }}>
              Email, SMS, Contact Form, FB Comments
            </div>
          </div>
        </div>
      </SectionGroup>

      <SectionGroup title="Inactivity-Timeouts" hint="Wenn Agent nicht rechtzeitig reagiert → automatisch neu zuweisen.">
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
          <div>
            <Label>Chat — First Response</Label>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <input
                type="number" min="1" max="120"
                value={a.chatFirstResponseMin}
                onChange={(e) => set('chatFirstResponseMin', Math.max(1, Number(e.target.value) || 5))}
                style={{ ...inputStyle, width: 80 }}
              />
              <span style={{ fontSize: 12.5, color: '#64748B' }}>Minuten</span>
            </div>
          </div>
          <div>
            <Label>Ticket — First Response</Label>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <input
                type="number" min="1" max="30"
                value={a.ticketFirstResponseDays}
                onChange={(e) => set('ticketFirstResponseDays', Math.max(1, Number(e.target.value) || 1))}
                style={{ ...inputStyle, width: 80 }}
              />
              <span style={{ fontSize: 12.5, color: '#64748B' }}>Werktage</span>
            </div>
          </div>
        </div>
      </SectionGroup>
    </SettingsShell>
  );
}
