import React, { useState, useEffect, useRef, useCallback } from 'react';
import api from '@/api/apiClient';
import { toast } from 'sonner';
import { Check, Loader2, Save, ArrowLeft } from 'lucide-react';
import AgentGeneralTab from './AgentGeneralTab';
import AgentFunctionsTab from './AgentFunctionsTab';
import AgentResolutionTab from './AgentResolutionTab';
import AgentEscalationTab from './AgentEscalationTab';
import AgentSLATab from './AgentSLATab';
import { diffSettings, buildChangeMessage } from './settingsLabels';

// Sub-Bereiche — nur über die Karten in „Allgemein" erreichbar.
const SUB_SECTIONS = {
  functions:  'Fähigkeiten',
  escalation: 'Eskalation',
  resolution: 'Ticket-Schließung',
  sla:        'SLA & Priorität',
};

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
        const user = await api.auth.me();
        if (!user) return;
        const settings = await api.entities.GlobalSettings.filter({ created_by: user.email });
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
      try {
        if (settingsId) {
          await api.entities.GlobalSettings.update(settingsId, { autopilot_settings: config });
        } else {
          const user = await api.auth.me();
          const created = await api.entities.GlobalSettings.create({ created_by: user?.email, autopilot_settings: config });
          if (created?.id) setSettingsId(created.id);
        }
      } catch (backendError) {
        console.warn('[AgentSettings] Backend-Save fehlgeschlagen:', backendError?.message || backendError);
        toast.error('Einstellungen konnten nicht gespeichert werden', {
          description: backendError?.message || 'Backend nicht erreichbar — versuche es später erneut.',
        });
        return;
      }
      setSavedConfig(config);
      const msg = buildChangeMessage(pendingChangesRef.current);
      if (msg) toast.success(msg.title, { description: msg.description });
      else toast.success('Einstellungen gespeichert');
      pendingChangesRef.current = [];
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

      {/* Save-Button oben rechts — nur sichtbar wenn unsaved */}
      {(isDirty || isSaving) && (
        <div style={{
          display: 'flex', justifyContent: 'flex-end',
          marginBottom: 14,
        }}>
          <SaveButton isDirty={isDirty} isSaving={isSaving} onClick={handleSave} />
        </div>
      )}

      {/* Zurück-Breadcrumb bei Sub-Sektionen (die nicht in der Tab-Leiste stehen) */}
      {SUB_SECTIONS[activeTab] && (
        <div style={{ marginBottom: 14, marginTop: -8 }}>
          <button
            type="button"
            onClick={() => setActiveTab('general')}
            style={{
              display: 'inline-flex', alignItems: 'center', gap: 6,
              height: 26, padding: '0 8px 0 4px',
              background: 'transparent', border: 'none', cursor: 'pointer',
              borderRadius: 5, marginLeft: -4,
              fontSize: 12, fontWeight: 500, color: '#64748B',
              letterSpacing: '-0.005em',
              transition: 'background 100ms, color 100ms',
            }}
            onMouseEnter={(e) => { e.currentTarget.style.background = '#F1F5F9'; e.currentTarget.style.color = '#1E293B'; }}
            onMouseLeave={(e) => { e.currentTarget.style.background = 'transparent'; e.currentTarget.style.color = '#64748B'; }}
          >
            <ArrowLeft size={13} strokeWidth={1.8} />
            Allgemein
          </button>
        </div>
      )}

      {activeTab === 'general' && <AgentGeneralTab config={config} onChange={handleChange} onSwitchTab={setActiveTab} />}
      {activeTab === 'functions' && <AgentFunctionsTab config={config} onChange={handleChange} />}
      {activeTab === 'escalation' && <AgentEscalationTab config={config} onChange={handleChange} />}
      {activeTab === 'resolution' && <AgentResolutionTab config={config} onChange={handleChange} />}
      {activeTab === 'sla' && <AgentSLATab config={config} onChange={handleChange} />}
    </div>
  );
}

function SaveButton({ isDirty, isSaving, onClick }) {
  const disabled = isSaving || !isDirty;
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      style={{
        display: 'inline-flex', alignItems: 'center', gap: 6,
        height: 32, padding: '0 12px',
        fontSize: 12, fontWeight: 500,
        color: disabled ? '#94A3B8' : '#FFFFFF',
        background: disabled ? '#F1F5F9' : '#6366F1',
        border: 'none', borderRadius: 6,
        cursor: disabled ? 'not-allowed' : 'pointer',
        boxShadow: disabled ? 'none' : '0 1px 2px rgba(99,102,241,0.25)',
        transition: 'background 120ms ease, color 120ms ease',
        flexShrink: 0,
      }}
      onMouseEnter={e => { if (!disabled) e.currentTarget.style.background = '#4F46E5'; }}
      onMouseLeave={e => { if (!disabled) e.currentTarget.style.background = '#6366F1'; }}
    >
      {isSaving ? (
        <><Loader2 size={14} strokeWidth={1.8} className="animate-spin" /> Speichert …</>
      ) : (
        <><Save size={14} strokeWidth={1.8} /> Speichern</>
      )}
    </button>
  );
}
