import React, { useState, useEffect, useMemo, useRef } from 'react';
import { AtSign, Users } from 'lucide-react';

// Default-Team + Agents — könnten später aus Workspace-Settings kommen
export const DEFAULT_AGENTS = [
  { id: 'lk',     name: 'Louis Keßler',     initials: 'LK',   online: true  },
  { id: 'sk',     name: 'Sarah Klein',       initials: 'SK',   online: true  },
  { id: 'tw',     name: 'Tom Weber',         initials: 'TW',   online: false },
  { id: 'am',     name: 'Anna Müller',        initials: 'AM',   online: true  },
  { id: 'jf',     name: 'Julia Fischer',      initials: 'JF',   online: false },
];

export const DEFAULT_TEAMS = [
  { id: 'cs',     name: 'Customer Support', initials: 'CS' },
  { id: 'sales',  name: 'Sales',             initials: 'SA' },
  { id: 'ops',   name: 'Operations',         initials: 'OP' },
  { id: 'fraud', name: 'Fraud',              initials: 'FR' },
];

export default function MentionPicker({ open, query, onPick, onClose, anchorStyle }) {
  const [selectedIdx, setSelectedIdx] = useState(0);
  const rootRef = useRef(null);

  const matches = useMemo(() => {
    const q = query.toLowerCase();
    const filteredAgents = DEFAULT_AGENTS.filter(a =>
      a.name.toLowerCase().includes(q) || a.initials.toLowerCase().includes(q) || a.id.includes(q)
    );
    const filteredTeams = DEFAULT_TEAMS.filter(t =>
      t.name.toLowerCase().includes(q) || t.id.includes(q)
    );
    return { agents: filteredAgents, teams: filteredTeams };
  }, [query]);

  const flat = [...matches.agents.map(a => ({ kind: 'agent', item: a })), ...matches.teams.map(t => ({ kind: 'team', item: t }))];

  useEffect(() => { setSelectedIdx(0); }, [query, open]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e) => {
      if (e.key === 'ArrowDown') {
        e.preventDefault();
        setSelectedIdx(i => Math.min(flat.length - 1, i + 1));
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        setSelectedIdx(i => Math.max(0, i - 1));
      } else if (e.key === 'Enter') {
        if (flat[selectedIdx]) {
          e.preventDefault();
          onPick?.(flat[selectedIdx]);
        }
      } else if (e.key === 'Escape') {
        e.preventDefault();
        onClose?.();
      }
    };
    document.addEventListener('keydown', onKey, true);
    return () => document.removeEventListener('keydown', onKey, true);
  }, [open, flat, selectedIdx, onPick, onClose]);

  useEffect(() => {
    if (!open) return;
    const onClick = (e) => {
      if (rootRef.current && !rootRef.current.contains(e.target)) onClose?.();
    };
    document.addEventListener('mousedown', onClick);
    return () => document.removeEventListener('mousedown', onClick);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      ref={rootRef}
      style={{
        position: 'absolute',
        background: '#FFFFFF',
        border: '1px solid rgba(226,232,240,0.9)',
        borderRadius: 10,
        boxShadow: '0 12px 32px rgba(15,23,42,0.12), 0 2px 6px rgba(15,23,42,0.04)',
        width: 260, maxHeight: 320, overflow: 'hidden',
        zIndex: 300, display: 'flex', flexDirection: 'column',
        ...anchorStyle,
      }}>
      {/* Header */}
      <div style={{
        display: 'flex', alignItems: 'center', gap: 6,
        padding: '8px 12px', borderBottom: '1px solid #F1F5F9',
        flexShrink: 0,
      }}>
        <AtSign size={11} color="#645CFF" strokeWidth={2} />
        <span style={{ fontSize: 11.5, fontWeight: 600, color: '#0F172A' }}>
          {query ? `Suche „${query}"` : 'Person oder Team'}
        </span>
      </div>

      <div style={{ flex: 1, overflowY: 'auto', padding: '4px 0' }}>
        {flat.length === 0 && (
          <div style={{ padding: '16px 14px', textAlign: 'center', color: '#94A3B8', fontSize: 12 }}>
            Nichts gefunden.
          </div>
        )}

        {matches.agents.length > 0 && (
          <div style={{ padding: '4px 0' }}>
            <div style={{
              padding: '4px 12px 2px', fontSize: 10, fontWeight: 600, color: '#94A3B8',
              textTransform: 'uppercase', letterSpacing: '.05em',
            }}>Agents</div>
            {matches.agents.map((a, i) => {
              const flatIdx = i;
              return (
                <MentionRow
                  key={a.id}
                  name={a.name}
                  initials={a.initials}
                  online={a.online}
                  selected={selectedIdx === flatIdx}
                  onClick={() => onPick?.({ kind: 'agent', item: a })}
                  onHover={() => setSelectedIdx(flatIdx)}
                />
              );
            })}
          </div>
        )}

        {matches.teams.length > 0 && (
          <div style={{ padding: '4px 0', borderTop: matches.agents.length > 0 ? '1px solid #F1F5F9' : 'none' }}>
            <div style={{
              padding: '6px 12px 2px', fontSize: 10, fontWeight: 600, color: '#94A3B8',
              textTransform: 'uppercase', letterSpacing: '.05em',
            }}>Teams</div>
            {matches.teams.map((t, i) => {
              const flatIdx = matches.agents.length + i;
              return (
                <MentionRow
                  key={t.id}
                  name={t.name}
                  initials={t.initials}
                  isTeam
                  selected={selectedIdx === flatIdx}
                  onClick={() => onPick?.({ kind: 'team', item: t })}
                  onHover={() => setSelectedIdx(flatIdx)}
                />
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}

function MentionRow({ name, initials, online, isTeam, selected, onClick, onHover }) {
  return (
    <button
      onClick={onClick}
      onMouseEnter={onHover}
      style={{
        display: 'flex', alignItems: 'center', gap: 8,
        width: '100%', padding: '6px 12px', border: 'none', cursor: 'pointer',
        background: selected ? '#F8F7FC' : 'transparent',
        borderLeft: `2px solid ${selected ? '#645CFF' : 'transparent'}`,
        fontFamily: 'inherit', textAlign: 'left',
      }}>
      <span style={{
        position: 'relative',
        width: 22, height: 22, borderRadius: isTeam ? 6 : '50%', flexShrink: 0,
        background: isTeam ? '#F1F5F9' : '#EEF0FF',
        color: isTeam ? '#64748B' : '#645CFF',
        display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
        fontSize: 10, fontWeight: 600,
      }}>
        {isTeam ? <Users size={11} strokeWidth={1.8} /> : initials}
        {!isTeam && online && (
          <span style={{
            position: 'absolute', bottom: -1, right: -1,
            width: 7, height: 7, borderRadius: '50%', background: '#16A34A',
            border: '1.5px solid #FFFFFF',
          }} />
        )}
      </span>
      <span style={{ fontSize: 12.5, color: '#0F172A', fontWeight: 500 }}>{name}</span>
    </button>
  );
}

// Inline-Trigger: User tippt `@` → Mention-Picker. Nur in Private-Notes aktiv (via prop enabled).
export function useMentionTrigger(editorRef, { enabled } = {}) {
  const [state, setState] = useState({ active: false, query: '', rect: null });

  useEffect(() => {
    if (!enabled) return;
    const el = editorRef.current;
    if (!el) return;

    const update = () => {
      const sel = window.getSelection();
      if (!sel || !sel.rangeCount) return setState(s => s.active ? { ...s, active: false } : s);
      const range = sel.getRangeAt(0);
      if (!el.contains(range.startContainer)) return;
      const node = range.startContainer;
      if (node.nodeType !== Node.TEXT_NODE) return setState(s => s.active ? { ...s, active: false } : s);
      const before = node.textContent.slice(0, range.startOffset);
      const match = before.match(/(?:^|\s)@([a-zA-ZäöüÄÖÜß]*)$/);
      if (!match) return setState(s => s.active ? { ...s, active: false, query: '' } : s);
      const rect = range.getBoundingClientRect();
      setState({ active: true, query: match[1], rect });
    };

    const onInput = () => update();
    const onKey = () => setTimeout(update, 0);
    el.addEventListener('input', onInput);
    el.addEventListener('keyup', onKey);
    el.addEventListener('mouseup', onKey);
    return () => {
      el.removeEventListener('input', onInput);
      el.removeEventListener('keyup', onKey);
      el.removeEventListener('mouseup', onKey);
    };
  }, [editorRef, enabled]);

  return state;
}

// Fügt Mention als Span mit Pill-Styling ein
export function insertMentionAtCursor(editorRef, mention) {
  const el = editorRef.current;
  if (!el) return;
  const sel = window.getSelection();
  if (!sel || !sel.rangeCount) return;
  const range = sel.getRangeAt(0);
  if (!el.contains(range.startContainer)) return;

  // Lösche @query-Prefix
  const node = range.startContainer;
  if (node.nodeType === Node.TEXT_NODE) {
    const before = node.textContent.slice(0, range.startOffset);
    const m = before.match(/(^|\s)@([a-zA-ZäöüÄÖÜß]*)$/);
    if (m) {
      const start = before.length - (m[0].startsWith(' ') ? m[0].length - 1 : m[0].length);
      const replaceRange = document.createRange();
      replaceRange.setStart(node, start);
      replaceRange.setEnd(node, range.startOffset);
      replaceRange.deleteContents();
      const newSel = window.getSelection();
      newSel.removeAllRanges();
      newSel.addRange(replaceRange);
    }
  }

  // Insert Mention-Pill as a contentEditable=false span
  const pill = document.createElement('span');
  pill.className = 'sh-mention';
  pill.contentEditable = 'false';
  pill.setAttribute('data-mention-id', mention.item.id);
  pill.setAttribute('data-mention-kind', mention.kind);
  pill.setAttribute('title', mention.kind === 'team' ? `Team: ${mention.item.name}` : mention.item.name);
  pill.style.cssText = 'display:inline-block;padding:1px 8px;margin:0 1px;border-radius:999px;background:rgba(100,92,255,0.12);color:#645CFF;font-weight:500;font-size:12px;cursor:default;';
  pill.textContent = `@${mention.item.name}`;

  const newRange = window.getSelection().getRangeAt(0);
  newRange.insertNode(pill);
  // Insert a space after the pill
  const space = document.createTextNode('\u00A0');
  pill.parentNode.insertBefore(space, pill.nextSibling);

  // Move cursor after space
  const afterRange = document.createRange();
  afterRange.setStartAfter(space);
  afterRange.collapse(true);
  const sel2 = window.getSelection();
  sel2.removeAllRanges();
  sel2.addRange(afterRange);

  el.dispatchEvent(new Event('input', { bubbles: true }));
}
