import React, { useState, useEffect } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import SettingsShell, { inputStyle, PrimaryBtn } from '../SettingsShell';
import { loadTopics, saveTopics } from '../settingsStore';

const COLORS = ['#645CFF', '#3B82F6', '#8B5CF6', '#10B981', '#F59E0B', '#EC4899', '#14B8A6', '#EF4444', '#6366F1', '#64748B'];

export default function TopicsTab() {
  const [topics, setTopics] = useState(() => loadTopics());

  useEffect(() => { saveTopics(topics); }, [topics]);

  const addTopic = () => setTopics([...topics, { key: `t_${Date.now().toString(36)}`, label: 'Neues Thema', color: COLORS[topics.length % COLORS.length] }]);
  const updateTopic = (key, patch) => setTopics(topics.map(t => t.key === key ? { ...t, ...patch } : t));
  const deleteTopic = (key) => setTopics(topics.filter(t => t.key !== key));

  return (
    <SettingsShell
      title="Themen-Kategorien"
      description="Themen helfen beim Kategorisieren von Conversations für Reports und Help-Center. Können in Rules und Formularen verwendet werden."
      headerExtra={<PrimaryBtn size="sm" onClick={addTopic}><Plus size={11} strokeWidth={2} />Thema</PrimaryBtn>}
    >
      <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
        {topics.length === 0 && (
          <div style={{ padding: 28, textAlign: 'center', color: '#94A3B8', fontSize: 13, border: '1px dashed #E5E7EB', borderRadius: 8 }}>
            Noch keine Themen.
          </div>
        )}
        {topics.map((t) => (
          <div key={t.key} style={{
            display: 'flex', alignItems: 'center', gap: 10,
            padding: '10px 12px', borderRadius: 8,
            border: '1px solid #E5E7EB', background: '#FFFFFF',
          }}>
            <ColorDot color={t.color} onChange={(c) => updateTopic(t.key, { color: c })} />
            <input
              value={t.label}
              onChange={(e) => updateTopic(t.key, { label: e.target.value })}
              style={{ ...inputStyle, flex: 1, border: 'none', background: 'transparent', padding: 0 }}
            />
            <span style={{ fontSize: 11, color: '#94A3B8', fontFamily: 'monospace' }}>#{t.key}</span>
            <button
              onClick={() => { if (confirm(`Thema „${t.label}" löschen?`)) deleteTopic(t.key); }}
              title="Löschen"
              style={{
                width: 26, height: 26, borderRadius: 5, border: 'none',
                background: 'transparent', color: '#CBD5E1', cursor: 'pointer',
                display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
              }}
              onMouseEnter={(e) => { e.currentTarget.style.color = '#EF4444'; e.currentTarget.style.background = '#FEF2F2'; }}
              onMouseLeave={(e) => { e.currentTarget.style.color = '#CBD5E1'; e.currentTarget.style.background = 'transparent'; }}
            >
              <Trash2 size={12} strokeWidth={1.8} />
            </button>
          </div>
        ))}
      </div>
    </SettingsShell>
  );
}

function ColorDot({ color, onChange }) {
  const [open, setOpen] = useState(false);
  return (
    <div style={{ position: 'relative' }}>
      <button
        onClick={() => setOpen(o => !o)}
        onBlur={() => setTimeout(() => setOpen(false), 150)}
        style={{
          width: 16, height: 16, borderRadius: '50%', border: '2px solid #FFFFFF',
          background: color, boxShadow: '0 0 0 1px rgba(226,232,240,0.9)',
          cursor: 'pointer',
        }}
      />
      {open && (
        <div style={{
          position: 'absolute', top: '100%', left: 0, marginTop: 4, zIndex: 5,
          padding: 6, background: '#FFFFFF',
          border: '1px solid #E5E7EB', borderRadius: 8,
          boxShadow: '0 4px 12px rgba(15,23,42,0.12)',
          display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: 4, width: 130,
        }}>
          {COLORS.map(c => (
            <button
              key={c}
              onMouseDown={() => { onChange(c); setOpen(false); }}
              style={{
                width: 18, height: 18, borderRadius: '50%', border: c === color ? '2px solid #0F172A' : '1px solid rgba(226,232,240,0.7)',
                background: c, cursor: 'pointer',
              }}
            />
          ))}
        </div>
      )}
    </div>
  );
}
