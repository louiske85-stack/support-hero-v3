import React, { useState, useRef, useEffect, useMemo } from 'react';
import { Trash2, Plus, StickyNote, Pencil } from 'lucide-react';
import SidebarAccordion from './SidebarAccordion';

// Notizen werden pro Kunde in localStorage persistiert (Key = customerEmail|customerId).
// Fallback auf 'global' wenn keine Identität vorhanden — so überlebt die Demo F5.
const STORAGE_KEY_PREFIX = 'sh:inbox:notes:v1:';
const ME_NAME = 'Louis Keßler';

function storageKey(conversation) {
  return STORAGE_KEY_PREFIX + (conversation?.customerEmail || conversation?.customerId || 'global');
}

function loadNotes(conversation) {
  try {
    const raw = localStorage.getItem(storageKey(conversation));
    if (raw) {
      const arr = JSON.parse(raw);
      if (Array.isArray(arr)) return arr;
    }
  } catch { /* ignore */ }
  return [];
}
function saveNotes(conversation, notes) {
  try { localStorage.setItem(storageKey(conversation), JSON.stringify(notes)); } catch { /* ignore */ }
}
function formatNow() {
  const now = new Date();
  const pad = n => String(n).padStart(2, '0');
  return `${pad(now.getDate())}.${pad(now.getMonth() + 1)}.${now.getFullYear()}, ${pad(now.getHours())}:${pad(now.getMinutes())}`;
}

function NoteEditor({ initial = '', onSave, onCancel }) {
  const [text, setText] = useState(initial);
  const ref = useRef(null);

  useEffect(() => {
    if (ref.current) {
      ref.current.style.height = 'auto';
      ref.current.style.height = Math.max(60, ref.current.scrollHeight) + 'px';
      ref.current.focus();
      // Cursor ans Ende bei Edit.
      const l = ref.current.value.length;
      try { ref.current.setSelectionRange(l, l); } catch { /* ignore */ }
    }
  }, [text]);

  const handleKey = (e) => {
    if (e.key === 'Escape') {
      e.preventDefault();
      onCancel();
    }
    if ((e.metaKey || e.ctrlKey) && e.key === 'Enter') {
      e.preventDefault();
      if (text.trim()) onSave(text.trim());
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
      <textarea
        ref={ref}
        value={text}
        onChange={e => setText(e.target.value)}
        onKeyDown={handleKey}
        placeholder="Notiz schreiben…"
        aria-label="Notiz-Text"
        style={{
          width: '100%', minHeight: 60, resize: 'none', padding: '8px 10px',
          border: '1px solid #E2E8F0', borderRadius: 8,
          fontSize: 12, color: '#334155', lineHeight: 1.5,
          fontFamily: 'Inter, sans-serif', outline: 'none',
          transition: 'border-color 120ms',
        }}
        onFocus={e => (e.target.style.borderColor = '#CBD5E1')}
        onBlur={e => (e.target.style.borderColor = '#E2E8F0')}
      />
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 6 }}>
        <span style={{ fontSize: 10, color: '#94A3B8' }}>⌘ + ↵ speichert · Esc bricht ab</span>
        <div style={{ display: 'flex', gap: 6 }}>
          <PillButton label="Abbrechen" onClick={onCancel} />
          <PillButton label="Speichern" primary onClick={() => text.trim() && onSave(text.trim())} />
        </div>
      </div>
    </div>
  );
}

function PlusHeaderIcon() {
  const [hov, setHov] = useState(false);
  return (
    <span
      onMouseEnter={() => setHov(true)} onMouseLeave={() => setHov(false)}
      style={{ display: 'flex', cursor: 'pointer' }}
    >
      <Plus size={14} color={hov ? '#64748B' : '#94A3B8'} strokeWidth={2} />
    </span>
  );
}

function PillButton({ label, onClick, primary }) {
  const [hov, setHov] = useState(false);
  const base = primary
    ? { background: hov ? '#4F46E5' : '#6366F1', color: '#FFFFFF', border: '1px solid transparent' }
    : { background: hov ? '#F8FAFC' : '#FFFFFF', color: '#64748B', border: `1px solid ${hov ? '#CBD5E1' : '#E2E8F0'}` };

  return (
    <button
      onClick={onClick}
      onMouseEnter={() => setHov(true)} onMouseLeave={() => setHov(false)}
      style={{
        ...base, padding: '5px 12px', borderRadius: 9999,
        fontSize: 11, fontWeight: 500, cursor: 'pointer',
        transition: 'background 120ms, border-color 120ms',
        lineHeight: 1,
        fontFamily: 'inherit',
      }}
    >{label}</button>
  );
}

function NoteCard({ note, onDelete, onEdit }) {
  const [expanded, setExpanded] = useState(false);
  const [hovTrash, setHovTrash] = useState(false);
  const [hovEdit, setHovEdit] = useState(false);

  return (
    <div style={{ padding: '10px 0' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 4 }}>
        <span style={{ fontSize: 11, color: '#94A3B8' }}>
          {note.author && <span style={{ color: '#64748B', fontWeight: 500 }}>{note.author} · </span>}
          {note.date}
        </span>
        <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
          <button
            onClick={e => { e.stopPropagation(); onEdit(note); }}
            onMouseEnter={() => setHovEdit(true)} onMouseLeave={() => setHovEdit(false)}
            aria-label="Notiz bearbeiten"
            style={{ background: 'none', border: 'none', cursor: 'pointer', padding: 2, display: 'flex' }}
          >
            <Pencil size={14} color={hovEdit ? '#64748B' : '#CBD5E1'} strokeWidth={1.5} />
          </button>
          <button
            onClick={e => { e.stopPropagation(); onDelete(note.id); }}
            onMouseEnter={() => setHovTrash(true)} onMouseLeave={() => setHovTrash(false)}
            aria-label="Notiz löschen"
            style={{ background: 'none', border: 'none', cursor: 'pointer', padding: 2, display: 'flex' }}
          >
            <Trash2 size={14} color={hovTrash ? '#EF4444' : '#CBD5E1'} strokeWidth={1.5} />
          </button>
        </div>
      </div>
      <div
        onClick={() => setExpanded(!expanded)}
        style={{
          fontSize: 12, color: '#334155', lineHeight: 1.5, cursor: 'pointer',
          ...(!expanded ? {
            display: '-webkit-box', WebkitLineClamp: 2,
            WebkitBoxOrient: 'vertical', overflow: 'hidden',
          } : {}),
        }}
      >
        {note.text}
      </div>
    </div>
  );
}

export default function SectionNotizen({ conversation }) {
  // Notizen werden per Kunde geladen (Fix K6, K7).
  const [notes, setNotes] = useState(() => loadNotes(conversation));
  const [mode, setMode] = useState(null);

  // Beim Ticket-Wechsel Notizen neu laden.
  useEffect(() => {
    setNotes(loadNotes(conversation));
    setMode(null);
  }, [conversation?.customerEmail, conversation?.customerId]);

  // Persist bei Änderung.
  useEffect(() => {
    saveNotes(conversation, notes);
  }, [notes, conversation]);

  const handleNew = () => { setMode('new'); };
  const handleCancel = () => setMode(null);

  const handleSave = (text) => {
    if (mode === 'new') {
      setNotes(prev => [{ id: `n-${Date.now()}`, date: formatNow(), author: ME_NAME, text }, ...prev]);
    } else {
      setNotes(prev => prev.map(n => n.id === mode ? { ...n, text, editedAt: formatNow() } : n));
    }
    setMode(null);
  };

  const handleDelete = (id) => {
    setNotes(prev => prev.filter(n => n.id !== id));
    if (mode === id) setMode(null);
  };

  // Fix K1: kein setEditText mehr — Edit-Mode führt zum NoteEditor der `initial` aus der Note selbst bekommt.
  const handleEdit = (note) => { setMode(note.id); };

  // Fix W15: Counter nur bei > 0 anzeigen.
  const countBadge = notes.length > 0 ? (
    <span style={{ fontSize: 11, color: '#94A3B8', fontWeight: 400, marginLeft: 4 }}>
      ({notes.length})
    </span>
  ) : null;

  const editingNote = useMemo(() => notes.find(n => n.id === mode), [notes, mode]);

  return (
    <SidebarAccordion
      title={<>Notizen {countBadge}</>}
      icon={<StickyNote size={14} color="#94A3B8" strokeWidth={1.5} />}
      defaultOpen={true}
      rightAction={{ element: <PlusHeaderIcon />, onClick: handleNew }}
    >
      <div style={{ display: 'flex', flexDirection: 'column', gap: 0 }}>
        {mode === 'new' && (
          <div style={{ marginBottom: 8 }}>
            <NoteEditor onSave={handleSave} onCancel={handleCancel} />
          </div>
        )}

        {notes.map((note, i) => (
          <React.Fragment key={note.id}>
            {i > 0 && <div style={{ height: 1, background: '#F1F5F9' }} />}
            {mode === note.id ? (
              <div style={{ padding: '10px 0' }}>
                <NoteEditor initial={editingNote?.text || note.text} onSave={handleSave} onCancel={handleCancel} />
              </div>
            ) : (
              <NoteCard note={note} onDelete={handleDelete} onEdit={handleEdit} />
            )}
          </React.Fragment>
        ))}

        {notes.length === 0 && !mode && (
          <div style={{ textAlign: 'center', padding: '12px 0', fontSize: 11, color: '#94A3B8' }}>
            Noch keine Notizen. Klick auf <Plus size={10} style={{ display: 'inline', verticalAlign: '-1px' }} /> oben.
          </div>
        )}
      </div>
    </SidebarAccordion>
  );
}
