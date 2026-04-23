import React, { useState, useEffect } from 'react';
import { loadHelpdeskSettings } from '../../HelpdeskSettingsPanel';
import SettingsShell, { SectionGroup, ToggleRow, inputStyle, Label } from '../SettingsShell';

const STORAGE_KEY = 'sh_posteingang_helpdesk_v1';
function save(settings) {
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(settings)); } catch (_) {}
}

export default function GeneralTab() {
  const [settings, setSettings] = useState(() => loadHelpdeskSettings());

  useEffect(() => { save(settings); }, [settings]);

  const set = (key, value) => setSettings(prev => ({ ...prev, [key]: value }));

  return (
    <SettingsShell
      title="Allgemeine Einstellungen"
      description="Grundlegendes Verhalten vom Posteingang — Antwort-Format, Compliance und Workflow."
    >
      <SectionGroup title="Antwort-Verhalten">
        <ToggleRow
          label="Verlauf bei Antwort anhängen"
          hint="Ganzen Thread mitsenden, wenn du dem Kunden antwortest."
          value={settings.appendHistory}
          onChange={v => set('appendHistory', v)}
        />
        <ToggleRow
          label="Link-Vorschau anzeigen"
          hint="URLs im Thread als Card mit Titel + Beschreibung rendern."
          value={settings.linkPreview}
          onChange={v => set('linkPreview', v)}
        />
        <div style={{ padding: '10px 0', borderTop: '1px solid #F1F5F9' }}>
          <Label>Standard-Absender</Label>
          <input
            value={settings.defaultFromEmail}
            onChange={(e) => set('defaultFromEmail', e.target.value)}
            placeholder="support@shop.de"
            style={inputStyle}
          />
        </div>
      </SectionGroup>

      <SectionGroup title="Compliance & Archivierung">
        <ToggleRow
          label="Auto-BCC aktivieren"
          hint="Alle Agent-Antworten automatisch als BCC an Archiv-Adresse senden."
          value={settings.autoBccEnabled}
          onChange={v => set('autoBccEnabled', v)}
        />
        {settings.autoBccEnabled && (
          <input
            value={settings.autoBccEmail}
            onChange={(e) => set('autoBccEmail', e.target.value)}
            placeholder="archiv@shop.de"
            style={{ ...inputStyle, marginTop: 4, marginBottom: 6 }}
          />
        )}
        <ToggleRow
          label="Kreditkarten-Nummern maskieren"
          hint="16-stellige Zahlen in Nachrichten automatisch mit ••••-Muster (PCI)."
          value={settings.maskCreditCards}
          onChange={v => set('maskCreditCards', v)}
        />
        <ToggleRow
          label="Nachrichten-Löschen deaktivieren"
          hint="Agents können keine Nachrichten mehr entfernen — wichtig für Audit-Trail."
          value={settings.disableMessageDeletion}
          onChange={v => set('disableMessageDeletion', v)}
        />
      </SectionGroup>

      <SectionGroup title="Workflow">
        <ToggleRow
          label="Thema vor Close-Pflicht"
          hint="Agents müssen ein Thema zuweisen, bevor Conv geschlossen werden kann."
          value={settings.requireTopicOnClose}
          onChange={v => set('requireTopicOnClose', v)}
        />
        <ToggleRow
          label="Agent-Formulare nach Eingabe sperren"
          hint="Einmal gesetzte Form-Felder können nur Admins ändern."
          value={settings.lockFormFields}
          onChange={v => set('lockFormFields', v)}
        />
        <ToggleRow
          label="Live-Chat-Transcripts per Mail"
          hint="Kunde bekommt bei ungelesenen Chat-Nachrichten automatisch Transcript-Mail."
          value={settings.liveChatTranscriptEmails}
          onChange={v => set('liveChatTranscriptEmails', v)}
        />
      </SectionGroup>

      <SectionGroup title="Snooze & Follow-up">
        <ToggleRow
          label={'Follow-up bei Snooze „Bis Kunde antwortet"'}
          hint="Wenn Kunde nicht antwortet, geht nach X Tagen automatisch ein Reminder raus."
          value={settings.followUpOnSnooze}
          onChange={v => set('followUpOnSnooze', v)}
        />
        {settings.followUpOnSnooze && (
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '4px 0 10px 38px' }}>
            <span style={{ fontSize: 12.5, color: '#64748B' }}>Reminder nach</span>
            <input
              type="number" min="1" max="30"
              value={settings.followUpAfterDays}
              onChange={(e) => set('followUpAfterDays', Math.max(1, Math.min(30, Number(e.target.value) || 3)))}
              style={{ ...inputStyle, width: 64, textAlign: 'center' }}
            />
            <span style={{ fontSize: 12.5, color: '#64748B' }}>Tag(en)</span>
          </div>
        )}
      </SectionGroup>
    </SettingsShell>
  );
}
