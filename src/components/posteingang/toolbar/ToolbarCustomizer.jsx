import React, { useState } from 'react';
import { Sparkles, UserPlus, AlertCircle, Clock, Copy, GitMerge, Flag, ChevronUp, Globe, Pin } from 'lucide-react';

const ALL_ACTIONS = [
  { id: 'ai', label: 'KI-Zusammenfassung', icon: Sparkles, color: '#7C3AED' },
  { id: 'assign', label: 'Zuweisen', icon: UserPlus, color: '#64748B' },
  { id: 'spam', label: 'Als Spam markieren', icon: AlertCircle, color: '#94A3B8' },
  { id: 'snooze', label: 'Zurückstellen', icon: Clock, color: '#F97316' },
  { id: 'copy', label: 'Konversation kopieren', icon: Copy, color: '#64748B' },
  { id: 'merge', label: 'Tickets zusammenführen', icon: GitMerge, color: '#64748B' },
  { id: 'priority', label: 'Priorität setzen', icon: Flag, color: '#64748B' },
  { id: 'escalate', label: 'Eskalieren', icon: ChevronUp, color: '#64748B' },
  { id: 'translate', label: 'Übersetzen', icon: Globe, color: '#64748B' },
];

function ActionRow({ action, pinned, onToggle }) {
  const [hov, setHov] = useState(false);
  const Icon = action.icon;
  return (
    <div
      onMouseEnter={() => setHov(true)}
      onMouseLeave={() => setHov(false)}
      style={{
        display: 'flex', alignItems: 'center', gap: 10,
        padding: '7px 12px', borderRadius: 6,
        background: hov ? '#F8FAFC' : 'transparent',
        transition: 'background 80ms',
      }}
    >
      <Icon size={14} color={action.color} strokeWidth={1.8} />
      <span style={{ flex: 1, fontSize: 13, color: '#334155' }}>{action.label}</span>
      <button
        onClick={() => onToggle(action.id)}
        style={{
          width: 26, height: 26, borderRadius: 6, border: 'none', cursor: 'pointer',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          background: pinned ? '#F5F3FF' : 'transparent',
          transition: 'background 100ms',
        }}
      >
        <Pin size={13} color={pinned ? '#7C3AED' : '#CBD5E1'} strokeWidth={1.8} />
      </button>
    </div>
  );
}

export default function ToolbarCustomizer({ onClose }) {
  const [pinned, setPinned] = useState(new Set(ALL_ACTIONS.map(a => a.id)));

  const toggle = (id) => {
    setPinned(prev => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  return (
    <div style={{ width: 280, padding: '10px 4px' }}>
      <div style={{ padding: '4px 12px 10px', fontSize: 13, fontWeight: 600, color: '#1E293B' }}>
        Toolbar anpassen
      </div>
      {ALL_ACTIONS.map(a => (
        <ActionRow key={a.id} action={a} pinned={pinned.has(a.id)} onToggle={toggle} />
      ))}
      <div style={{ height: 1, background: '#F1F5F9', margin: '8px 0 6px' }} />
      <p style={{ padding: '2px 12px', fontSize: 11, color: '#94A3B8', margin: 0 }}>
        Klicke auf das Pin-Icon um Aktionen ein-/auszublenden
      </p>
    </div>
  );
}