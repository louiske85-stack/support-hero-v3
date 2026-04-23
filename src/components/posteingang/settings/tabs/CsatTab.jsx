import React, { useState, useEffect } from 'react';
import { Star, ThumbsUp, Gauge } from 'lucide-react';
import SettingsShell, { SectionGroup, ToggleRow, inputStyle, Label } from '../SettingsShell';
import { loadCsat, saveCsat } from '../settingsStore';

const SCALES = [
  { key: 'stars_5', label: '5 Sterne', Icon: Star },
  { key: 'thumbs',  label: 'Daumen hoch / runter', Icon: ThumbsUp },
  { key: 'nps_10',  label: 'NPS 0–10', Icon: Gauge },
];

export default function CsatTab() {
  const [csat, setCsat] = useState(() => loadCsat());
  useEffect(() => { saveCsat(csat); }, [csat]);
  const set = (k, v) => setCsat(prev => ({ ...prev, [k]: v }));

  return (
    <SettingsShell
      title="CSAT-Umfrage"
      description="Nach Conversation-Close bekommt der Kunde automatisch eine Zufriedenheits-Bewertung — als First-Class-Feld für Reports und Rules."
    >
      <SectionGroup title="Basis">
        <ToggleRow
          label="CSAT-Umfrage aktivieren"
          hint="Kunden bekommen nach Close eine Bewertungs-Mail."
          value={csat.enabled}
          onChange={v => set('enabled', v)}
        />

        {csat.enabled && (
          <>
            <div style={{ padding: '10px 0', borderTop: '1px solid #F1F5F9' }}>
              <Label>Skala</Label>
              <div style={{ display: 'flex', gap: 8 }}>
                {SCALES.map(s => {
                  const active = csat.scale === s.key;
                  const Icon = s.Icon;
                  return (
                    <button
                      key={s.key}
                      onClick={() => set('scale', s.key)}
                      style={{
                        flex: 1, padding: '10px 12px', borderRadius: 8,
                        border: `1px solid ${active ? '#645CFF' : '#E5E7EB'}`,
                        background: active ? '#F8F7FC' : '#FFFFFF',
                        color: active ? '#645CFF' : '#334155',
                        fontSize: 12, fontWeight: active ? 600 : 500,
                        cursor: 'pointer', fontFamily: 'inherit',
                        display: 'inline-flex', alignItems: 'center', gap: 6, justifyContent: 'center',
                      }}>
                      <Icon size={12} strokeWidth={1.8} />
                      {s.label}
                    </button>
                  );
                })}
              </div>
            </div>

            <div style={{ padding: '10px 0', borderTop: '1px solid #F1F5F9' }}>
              <Label>Einleitungs-Text</Label>
              <input
                value={csat.introText}
                onChange={(e) => set('introText', e.target.value)}
                style={inputStyle}
              />
            </div>

            <div style={{ padding: '10px 0', borderTop: '1px solid #F1F5F9' }}>
              <Label>Versand-Verzögerung</Label>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <input
                  type="number" min="0" max="1440"
                  value={csat.delayMinutes}
                  onChange={(e) => set('delayMinutes', Math.max(0, Number(e.target.value) || 0))}
                  style={{ ...inputStyle, width: 90, textAlign: 'center' }}
                />
                <span style={{ fontSize: 12.5, color: '#64748B' }}>Minuten nach Close (0 = sofort)</span>
              </div>
            </div>
          </>
        )}
      </SectionGroup>

      {csat.enabled && (
        <SectionGroup title="Follow-up bei schlechter Bewertung">
          <ToggleRow
            label="Follow-up bei niedriger Bewertung"
            hint="Bei einer Bewertung unterhalb der Grenze wird Conversation automatisch an Team-Lead eskaliert."
            value={csat.followupOnLow}
            onChange={v => set('followupOnLow', v)}
          />
          {csat.followupOnLow && (
            <div style={{ padding: '4px 0 10px 38px', display: 'flex', alignItems: 'center', gap: 8 }}>
              <span style={{ fontSize: 12.5, color: '#64748B' }}>Wenn Score ≤</span>
              <input
                type="number" min="1" max="10"
                value={csat.followupMinScore}
                onChange={(e) => set('followupMinScore', Math.max(1, Math.min(10, Number(e.target.value) || 3)))}
                style={{ ...inputStyle, width: 64, textAlign: 'center' }}
              />
              <span style={{ fontSize: 12.5, color: '#64748B' }}>(von {csat.scale === 'stars_5' ? '5' : csat.scale === 'nps_10' ? '10' : '2'})</span>
            </div>
          )}
        </SectionGroup>
      )}
    </SettingsShell>
  );
}
