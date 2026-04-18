import React, { useState, useEffect, useRef, useCallback } from 'react';
import { base44 } from '@/api/base44Client';
import { toast } from 'sonner';
import { Check, Loader2 } from 'lucide-react';
import AgentGeneralTab from './AgentGeneralTab';
import AgentFunctionsTab from './AgentFunctionsTab';
import AgentSLATab from './AgentSLATab';
import { diffSettings, buildChangeMessage } from './settingsLabels';

const TABS = [
  { key: 'general', label: 'Allgemein' },
  { key: 'functions', label: 'Funktionen' },
  { key: 'sla', label: 'SLA & Priorität' },
];

export default function AgentSettingsContent() {
  const [activeTab, setActiveTab] = useState('general');
  const [config, setConfig] = useState({});
  const [savedConfig, setSavedConfig] = useState({});
  const [settingsId, setSettingsId] = useState(null);
  const [isSaving, setIsSaving] = useState(false);
  const pendingChangesRef = useRef([]);

  useEffect(() => {
    (async () => {
      try {
        const user = await base44.auth.me();
        if (!user) return;
        const settings = await base44.entities.GlobalSettings.filter({ created_by: user.email });
        if (settings.length > 0) {
          setSettingsId(settings[0].id);
          const loaded = settings[0].autopilot_settings || {};
          setConfig(loaded);
          setSavedConfig(loaded);
        }
      } catch {
        // Auth not ready yet
      }
    })();
  }, []);

  const isDirty = JSON.stringify(config) !== JSON.stringify(savedConfig);

  const handleChange = useCallback((newConfig, explicit) => {
    // Accumulate change descriptors for toast messaging on save
    setConfig(prev => {
      if (explicit) {
        const merged = [...pendingChangesRef.current];
        const idx = merged.findIndex(m => m.key === explicit.key);
        if (idx >= 0) merged[idx] = explicit; else merged.push(explicit);
        pendingChangesRef.current = merged;
      } else {
        const changes = diffSettings(prev, newConfig);
        if (changes.length) {
          const merged = [...pendingChangesRef.current];
          changes.forEach(c => {
            const idx = merged.findIndex(m => m.key === c.key);
            if (idx >= 0) merged[idx] = c; else merged.push(c);
          });
          pendingChangesRef.current = merged;
        }
      }
      return newConfig;
    });
  }, []);

  const handleSave = async () => {
    if (!isDirty || isSaving) return;
    setIsSaving(true);
    try {
      if (settingsId) {
        await base44.entities.GlobalSettings.update(settingsId, { autopilot_settings: config });
      } else {
        const user = await base44.auth.me();
        const created = await base44.entities.GlobalSettings.create({ created_by: user?.email, autopilot_settings: config });
        if (created?.id) setSettingsId(created.id);
      }
      setSavedConfig(config);
      const msg = buildChangeMessage(pendingChangesRef.current);
      if (msg) toast.success(msg.title, { description: msg.description });
      else toast.success('Einstellungen gespeichert');
      pendingChangesRef.current = [];
    } catch (e) {
      toast.error('Speichern fehlgeschlagen', { description: e?.message || 'Bitte versuche es erneut.' });
    } finally {
      setIsSaving(false);
    }
  };

  // Warn before leaving with unsaved changes
  useEffect(() => {
    if (!isDirty) return;
    const handler = (e) => { e.preventDefault(); e.returnValue = ''; };
    window.addEventListener('beforeunload', handler);
    return () => window.removeEventListener('beforeunload', handler);
  }, [isDirty]);

  return (
    <div className="w-full">
      <div className="mb-6">
        <h1 className="text-[22px] font-semibold text-foreground tracking-tight">Einstellungen</h1>
        <p className="text-[13px] text-muted-foreground mt-1">Konfiguriere Persönlichkeit, Antwortverhalten und Servicezeiten deines KI-Agenten.</p>
      </div>

      {/* Tabs + Save button on the same row */}
      <div style={{
        display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between',
        borderBottom: '1px solid #E5E7EB', marginBottom: 32, gap: 16,
      }}>
        <div style={{ display: 'flex', gap: 4 }}>
          {TABS.map(tab => {
            const isActive = activeTab === tab.key;
            return (
              <button key={tab.key} onClick={() => setActiveTab(tab.key)}
                style={{
                  position: 'relative', padding: '10px 16px', fontSize: 14,
                  fontWeight: isActive ? 600 : 500,
                  color: isActive ? '#0F172A' : '#64748B',
                  background: 'transparent', border: 'none', cursor: 'pointer',
                  transition: 'color 120ms',
                }}>
                {tab.label}
                {isActive && (
                  <span style={{
                    position: 'absolute', bottom: -1, left: 12, right: 12, height: 2,
                    background: '#6366F1', borderRadius: 2,
                  }} />
                )}
              </button>
            );
          })}
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 12, paddingBottom: 8 }}>
          {(isDirty || isSaving) && (
            <SaveButton isDirty={isDirty} isSaving={isSaving} onClick={handleSave} />
          )}
        </div>
      </div>

      {activeTab === 'general' && <AgentGeneralTab config={config} onChange={handleChange} />}
      {activeTab === 'functions' && <AgentFunctionsTab config={config} onChange={handleChange} />}
      {activeTab === 'sla' && <AgentSLATab config={config} onChange={handleChange} />}
    </div>
  );
}

function SaveButton({ isDirty, isSaving, onClick }) {
  return (
    <button
      onClick={onClick}
      disabled={isSaving}
      style={{
        display: 'inline-flex', alignItems: 'center', gap: 7,
        padding: '8px 18px', fontSize: 13, fontWeight: 600,
        borderRadius: 8, border: 'none',
        background: '#6366F1',
        color: '#FFFFFF',
        cursor: isSaving ? 'wait' : 'pointer',
        transition: 'background 120ms',
        opacity: isSaving ? 0.8 : 1,
      }}
      onMouseEnter={e => { if (!isSaving) e.currentTarget.style.background = '#4F46E5'; }}
      onMouseLeave={e => { if (!isSaving) e.currentTarget.style.background = '#6366F1'; }}
    >
      {isSaving
        ? <><Loader2 size={14} className="animate-spin" /> Speichert…</>
        : <>Speichern</>
      }
    </button>
  );
}
