import React, { useState, useEffect } from 'react';
import { Plus, Trash2, Webhook, Zap } from 'lucide-react';
import SettingsShell, { inputStyle, Label, PrimaryBtn } from '../SettingsShell';
import { loadWebhooks, saveWebhooks } from '../settingsStore';

const EVENTS = [
  { key: 'conversation_created',  label: 'Conversation erstellt' },
  { key: 'conversation_closed',   label: 'Conversation geschlossen' },
  { key: 'tag_added',             label: 'Tag hinzugefügt' },
  { key: 'customer_replied',      label: 'Kunde antwortet' },
  { key: 'csat_submitted',        label: 'CSAT-Bewertung eingegangen' },
  { key: 'rule_triggered',        label: 'Regel ausgelöst' },
];

export default function WebhooksTab() {
  const [webhooks, setWebhooks] = useState(() => loadWebhooks());

  useEffect(() => { saveWebhooks(webhooks); }, [webhooks]);

  const addWebhook = () => setWebhooks([...webhooks, {
    id: `w-${Date.now().toString(36)}`,
    name: 'Neuer Webhook',
    url: '',
    events: ['conversation_created'],
    authHeader: '',
    enabled: true,
  }]);
  const updateWebhook = (id, patch) => setWebhooks(webhooks.map(w => w.id === id ? { ...w, ...patch } : w));
  const deleteWebhook = (id) => setWebhooks(webhooks.filter(w => w.id !== id));

  return (
    <SettingsShell
      title="Webhooks"
      description="Sende Events an externe Systeme (Zapier, Make, n8n, eigene APIs) bei bestimmten Ereignissen im Posteingang."
      headerExtra={<PrimaryBtn size="sm" onClick={addWebhook}><Plus size={11} strokeWidth={2} />Webhook</PrimaryBtn>}
    >
      {webhooks.length === 0 && (
        <div style={{
          padding: 40, textAlign: 'center', color: '#94A3B8', fontSize: 13,
          border: '1px dashed #E5E7EB', borderRadius: 10, background: '#FAFBFC',
        }}>
          <Webhook size={22} color="#CBD5E1" strokeWidth={1.6} style={{ display: 'block', margin: '0 auto 8px' }} />
          Noch kein Webhook konfiguriert.
          <div style={{ fontSize: 11, marginTop: 4 }}>Klick oben auf „Webhook" um einen anzulegen.</div>
        </div>
      )}

      <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
        {webhooks.map(w => (
          <div key={w.id} style={{
            padding: 16, borderRadius: 10,
            border: '1px solid #E5E7EB', background: '#FFFFFF',
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 12 }}>
              <Webhook size={14} color="#645CFF" strokeWidth={1.8} />
              <input
                value={w.name}
                onChange={(e) => updateWebhook(w.id, { name: e.target.value })}
                style={{ ...inputStyle, flex: 1, border: 'none', background: 'transparent', fontSize: 13, fontWeight: 500, padding: 0 }}
              />
              <button
                onClick={() => updateWebhook(w.id, { enabled: !w.enabled })}
                style={{
                  width: 32, height: 18, borderRadius: 999,
                  background: w.enabled ? '#645CFF' : '#CBD5E1',
                  position: 'relative', border: 'none', cursor: 'pointer',
                  transition: 'background 150ms',
                }}>
                <span style={{
                  position: 'absolute', top: 2, left: w.enabled ? 16 : 2,
                  width: 14, height: 14, borderRadius: '50%', background: '#FFFFFF',
                  transition: 'left 150ms', boxShadow: '0 1px 2px rgba(15,23,42,0.15)',
                }} />
              </button>
              <button
                onClick={() => { if (confirm(`Webhook „${w.name}" löschen?`)) deleteWebhook(w.id); }}
                style={{ width: 26, height: 26, borderRadius: 5, border: 'none', background: 'transparent', color: '#CBD5E1', cursor: 'pointer' }}
                onMouseEnter={(e) => { e.currentTarget.style.color = '#EF4444'; e.currentTarget.style.background = '#FEF2F2'; }}
                onMouseLeave={(e) => { e.currentTarget.style.color = '#CBD5E1'; e.currentTarget.style.background = 'transparent'; }}
              ><Trash2 size={12} strokeWidth={1.8} /></button>
            </div>

            <div style={{ marginBottom: 10 }}>
              <Label>Ziel-URL</Label>
              <input
                value={w.url}
                onChange={(e) => updateWebhook(w.id, { url: e.target.value })}
                placeholder="https://hooks.example.com/..."
                style={inputStyle}
              />
            </div>

            <div style={{ marginBottom: 10 }}>
              <Label>Authorization-Header (optional)</Label>
              <input
                value={w.authHeader}
                onChange={(e) => updateWebhook(w.id, { authHeader: e.target.value })}
                placeholder="Bearer ey..."
                style={inputStyle}
              />
            </div>

            <div>
              <Label>Events</Label>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                {EVENTS.map(e => {
                  const active = w.events.includes(e.key);
                  return (
                    <button
                      key={e.key}
                      onClick={() => updateWebhook(w.id, {
                        events: active ? w.events.filter(x => x !== e.key) : [...w.events, e.key],
                      })}
                      style={{
                        padding: '4px 10px', borderRadius: 999,
                        border: `1px solid ${active ? '#645CFF' : '#E5E7EB'}`,
                        background: active ? 'rgba(100,92,255,0.10)' : '#FFFFFF',
                        color: active ? '#645CFF' : '#64748B',
                        fontSize: 11.5, fontWeight: active ? 500 : 400,
                        cursor: 'pointer', fontFamily: 'inherit',
                        display: 'inline-flex', alignItems: 'center', gap: 4,
                      }}>
                      {active && <Zap size={10} strokeWidth={2} />}
                      {e.label}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        ))}
      </div>
    </SettingsShell>
  );
}
