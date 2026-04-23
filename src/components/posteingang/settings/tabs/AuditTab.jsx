import React, { useMemo, useState } from 'react';
import { FileText, Tag, Zap, User, Settings, Trash2, Edit3 } from 'lucide-react';
import SettingsShell, { inputStyle, Label } from '../SettingsShell';
import { loadAuditLogs } from '../settingsStore';

const CATEGORY_META = {
  rule:   { label: 'Regel',      color: '#645CFF', Icon: Zap },
  macro:  { label: 'Macro',      color: '#3B82F6', Icon: FileText },
  tag:    { label: 'Tag',        color: '#10B981', Icon: Tag },
  system: { label: 'System',     color: '#64748B', Icon: Settings },
  user:   { label: 'User',       color: '#F59E0B', Icon: User },
  field:  { label: 'Feld',       color: '#EC4899', Icon: Edit3 },
};

function formatRelative(when) {
  const diff = Date.now() - when;
  if (diff < 60_000) return 'gerade eben';
  if (diff < 3_600_000) return `vor ${Math.floor(diff / 60_000)} min`;
  if (diff < 86_400_000) return `vor ${Math.floor(diff / 3_600_000)} h`;
  return `vor ${Math.floor(diff / 86_400_000)} Tagen`;
}

export default function AuditTab() {
  const logs = useMemo(() => loadAuditLogs().sort((a, b) => b.when - a.when), []);
  const [filter, setFilter] = useState('all');
  const [search, setSearch] = useState('');

  const filtered = useMemo(() => {
    return logs.filter(l => {
      if (filter !== 'all' && l.category !== filter) return false;
      if (search) {
        const q = search.toLowerCase();
        if (!l.action.toLowerCase().includes(q) &&
            !l.target.toLowerCase().includes(q) &&
            !l.actor.toLowerCase().includes(q)) return false;
      }
      return true;
    });
  }, [logs, filter, search]);

  return (
    <SettingsShell
      title="Audit-Log"
      description="Chronik aller Änderungen — wer hat wann was geändert. Für Compliance und Nachvollziehbarkeit."
    >
      {/* Filter */}
      <div style={{ display: 'flex', gap: 10, marginBottom: 16, alignItems: 'center' }}>
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Suchen…"
          style={{ ...inputStyle, flex: 1, maxWidth: 240 }}
        />
        <div style={{ display: 'flex', gap: 4 }}>
          <FilterPill label="Alle" active={filter === 'all'} onClick={() => setFilter('all')} />
          {Object.entries(CATEGORY_META).map(([k, m]) => (
            <FilterPill key={k} label={m.label} active={filter === k} onClick={() => setFilter(k)} />
          ))}
        </div>
      </div>

      {/* List */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
        {filtered.length === 0 && (
          <div style={{ padding: 28, textAlign: 'center', color: '#94A3B8', fontSize: 13 }}>
            Keine Einträge für diesen Filter.
          </div>
        )}
        {filtered.map(l => {
          const meta = CATEGORY_META[l.category] || CATEGORY_META.system;
          const Icon = meta.Icon;
          return (
            <div key={l.id} style={{
              display: 'flex', alignItems: 'center', gap: 12,
              padding: '10px 12px', borderRadius: 6,
              borderBottom: '1px solid #F1F5F9',
            }}>
              <span style={{
                width: 28, height: 28, borderRadius: 6, flexShrink: 0,
                background: meta.color + '12',
                display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
              }}>
                <Icon size={12} color={meta.color} strokeWidth={1.9} />
              </span>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ fontSize: 13, color: '#0F172A' }}>
                  <strong style={{ fontWeight: 600 }}>{l.actor}</strong>
                  {' '}
                  <span style={{ color: '#475569' }}>{l.action.toLowerCase()}</span>
                  {' '}
                  <span style={{ fontWeight: 500 }}>„{l.target}"</span>
                </div>
                <div style={{ fontSize: 11, color: '#94A3B8', marginTop: 2 }}>
                  {meta.label} · {formatRelative(l.when)} · {new Date(l.when).toLocaleString('de-DE')}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </SettingsShell>
  );
}

function FilterPill({ label, active, onClick }) {
  return (
    <button
      onClick={onClick}
      style={{
        padding: '4px 10px', borderRadius: 999, border: 'none',
        background: active ? '#0F172A' : '#F1F5F9',
        color: active ? '#FFFFFF' : '#64748B',
        fontSize: 11.5, fontWeight: active ? 600 : 500,
        cursor: 'pointer', fontFamily: 'inherit',
      }}>{label}</button>
  );
}
