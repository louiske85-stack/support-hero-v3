import React, { useState, useEffect } from 'react';
import { Upload, CheckCircle2, AlertCircle } from 'lucide-react';
import SettingsShell, { SectionGroup, inputStyle, Label, PrimaryBtn, GhostBtn } from '../SettingsShell';
import { loadImportStatus, saveImportStatus } from '../settingsStore';

const SOURCES = [
  { key: 'zendesk',    label: 'Zendesk',    hint: 'Tickets, Macros, User werden importiert.' },
  { key: 'gorgias',    label: 'Gorgias',    hint: 'Tickets, Rules, Macros werden importiert.' },
  { key: 'intercom',   label: 'Intercom',   hint: 'Conversations, Team-Inboxes, Macros werden importiert.' },
  { key: 'freshdesk',  label: 'Freshdesk',  hint: 'Tickets + Canned Responses werden importiert.' },
  { key: 'helpscout',  label: 'Help Scout', hint: 'Conversations + Workflows werden importiert.' },
  { key: 'csv',        label: 'CSV',        hint: 'Eigene CSV-Datei mit Ticket-Daten hochladen.' },
];

export default function ImportTab() {
  const [source, setSource] = useState(null);
  const [apiKey, setApiKey] = useState('');
  const [domain, setDomain] = useState('');
  const [status, setStatus] = useState(() => loadImportStatus());
  const [running, setRunning] = useState(false);
  const [progress, setProgress] = useState(0);

  useEffect(() => { saveImportStatus(status); }, [status]);

  const runImport = () => {
    setRunning(true);
    setProgress(0);
    // Mock: 4-Schritt-Simulation
    const steps = [25, 50, 75, 100];
    steps.forEach((p, i) => {
      setTimeout(() => {
        setProgress(p);
        if (p === 100) {
          const count = Math.floor(Math.random() * 500) + 100;
          setStatus({
            lastImport: Date.now(),
            source,
            count,
          });
          setRunning(false);
        }
      }, (i + 1) * 700);
    });
  };

  return (
    <SettingsShell
      title="Helpdesk-Import"
      description="Tickets und Macros von deinem bestehenden Helpdesk importieren — einmaliger Migrations-Schritt."
    >
      {status.lastImport && (
        <SectionGroup title="Letzter Import">
          <div style={{
            padding: 14, borderRadius: 10, background: '#F0FDF4', border: '1px solid #BBF7D0',
            display: 'flex', alignItems: 'center', gap: 10,
          }}>
            <CheckCircle2 size={16} color="#16A34A" strokeWidth={2} />
            <div style={{ flex: 1 }}>
              <div style={{ fontSize: 12.5, fontWeight: 500, color: '#166534' }}>
                {status.count} Tickets aus {SOURCES.find(s => s.key === status.source)?.label || status.source}
              </div>
              <div style={{ fontSize: 11, color: '#16A34A', marginTop: 1 }}>
                {new Date(status.lastImport).toLocaleString('de-DE')}
              </div>
            </div>
          </div>
        </SectionGroup>
      )}

      <SectionGroup title="Neue Quelle" hint="Wähle deinen alten Helpdesk und verbinde das Konto, um Tickets zu übernehmen.">
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 8, marginBottom: 16 }}>
          {SOURCES.map(s => {
            const active = source === s.key;
            return (
              <button
                key={s.key}
                onClick={() => setSource(s.key)}
                style={{
                  padding: 12, borderRadius: 8, textAlign: 'left',
                  border: `1px solid ${active ? '#645CFF' : '#E5E7EB'}`,
                  background: active ? '#F8F7FC' : '#FFFFFF',
                  cursor: 'pointer', fontFamily: 'inherit',
                }}>
                <div style={{ fontSize: 13, fontWeight: 600, color: '#0F172A' }}>{s.label}</div>
                <div style={{ fontSize: 11, color: '#94A3B8', marginTop: 2 }}>{s.hint}</div>
              </button>
            );
          })}
        </div>

        {source && source !== 'csv' && (
          <div style={{ padding: 14, borderRadius: 8, background: '#FAFBFC', border: '1px solid #E5E7EB' }}>
            <div style={{ marginBottom: 10 }}>
              <Label>Domain / Subdomain</Label>
              <input value={domain} onChange={(e) => setDomain(e.target.value)}
                placeholder={`${source === 'zendesk' ? 'company.zendesk.com' : source === 'gorgias' ? 'company.gorgias.com' : 'company.example.com'}`}
                style={inputStyle} />
            </div>
            <div style={{ marginBottom: 14 }}>
              <Label>API-Key</Label>
              <input type="password" value={apiKey} onChange={(e) => setApiKey(e.target.value)}
                placeholder="••••••••••••" style={inputStyle} />
              <div style={{ fontSize: 11, color: '#94A3B8', marginTop: 4 }}>
                API-Key wird nur für den Import benutzt und verschlüsselt gespeichert.
              </div>
            </div>
            <div style={{ display: 'flex', gap: 8 }}>
              <GhostBtn size="sm" onClick={() => setSource(null)}>Abbrechen</GhostBtn>
              <PrimaryBtn size="sm" onClick={runImport} disabled={running || !domain || !apiKey}>
                <Upload size={11} strokeWidth={2} />
                {running ? `Importiert… ${progress}%` : 'Import starten'}
              </PrimaryBtn>
            </div>
            {running && (
              <div style={{ marginTop: 12, height: 4, background: '#E5E7EB', borderRadius: 2, overflow: 'hidden' }}>
                <div style={{ height: '100%', width: `${progress}%`, background: '#645CFF', transition: 'width 400ms' }} />
              </div>
            )}
          </div>
        )}

        {source === 'csv' && (
          <div style={{ padding: 14, borderRadius: 8, background: '#FAFBFC', border: '1px solid #E5E7EB' }}>
            <Label>CSV-Datei</Label>
            <input type="file" accept=".csv" style={{ fontSize: 12, marginBottom: 10 }} />
            <div style={{ fontSize: 11, color: '#94A3B8', marginBottom: 10 }}>
              Erwartete Spalten: customer_name, customer_email, subject, body, created_at, status, tags
            </div>
            <div style={{ display: 'flex', gap: 8 }}>
              <GhostBtn size="sm" onClick={() => setSource(null)}>Abbrechen</GhostBtn>
              <PrimaryBtn size="sm" onClick={runImport}>
                <Upload size={11} strokeWidth={2} />
                Import starten
              </PrimaryBtn>
            </div>
          </div>
        )}
      </SectionGroup>
    </SettingsShell>
  );
}
