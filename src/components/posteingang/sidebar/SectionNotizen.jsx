import React, { useState, useRef, useEffect } from 'react';
import { Trash2, Plus, StickyNote, Pencil } from 'lucide-react';
import SidebarAccordion from './SidebarAccordion';

const INITIAL_NOTES = [
  {
    id: '1',
    date: '03.04.2026, 14:22',
    text: 'Kundin hat angerufen — möchte den falschen Artikel behalten und zusätzlich den richtigen erhalten. Kulanzregelung mit Teamlead abgesprochen.',
  },
  {
    id: '2',
    date: '01.04.2026, 09:15',
    text: 'Erste Kontaktaufnahme per E-Mail. Kundin ist Stammkundin mit hohem CLTV — bevorzugte Behandlung.',
  },
];

function NoteEditor({ initial = '', onSave, onCancel }) {
  const [text, setText] = useState(initial);
  const ref = useRef(null);

  useEffect(() => {
    if (ref.current) {
      ref.current.style.height = 'auto';
      ref.current.style.height = Math.max(60, ref.current.scrollHeight) + 'px';
    }
  }, [text]);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
      <textarea
        ref={ref}
        value={text}
        onChange={e => setText(e.target.value)}
        placeholder="Notiz schreiben..."
        style={{
          width: '100%', minHeight: 60, resize: 'none', padding: '8px 10px',
          border: '1px solid #E2E8F0', borderRadius: 8,
          fontSize: 12, color: '#334155', lineHeight: 1.5,
          fontFamily: 'Inter, sans-serif', outline: 'none',
        }}
        onFocus={e => (e.target.style.borderColor = '#CBD5E1')}
        onBlur={e => (e.target.style.borderColor = '#E2E8F0')}
      />
      <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 6 }}>
        <PillButton label="Abbrechen" onClick={onCancel} />
        <PillButton label="Speichern" primary onClick={() => text.trim() && onSave(text.trim())} />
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
    ? { background: hov ? '#6D28D9' : '#7C3AED', color: '#FFFFFF', border: '1px solid transparent' }
    : { background: hov ? '#F8FAFC' : 'transparent', color: '#64748B', border: `1px solid ${hov ? '#CBD5E1' : '#E2E8F0'}` };

  return (
    <button
      onClick={onClick}
      onMouseEnter={() => setHov(true)} onMouseLeave={() => setHov(false)}
      style={{
        ...base, padding: '5px 12px', borderRadius: 9999,
        fontSize: 11, fontWeight: 500, cursor: 'pointer',
        transition: 'all 0.15s', lineHeight: 1,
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
        <span style={{ fontSize: 11, color: '#94A3B8' }}>{note.date}</span>
        <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
          <button
            onClick={e => { e.stopPropagation(); onEdit(note); }}
            onMouseEnter={() => setHovEdit(true)} onMouseLeave={() => setHovEdit(false)}
            style={{ background: 'none', border: 'none', cursor: 'pointer', padding: 2, display: 'flex' }}
          >
            <Pencil size={14} color={hovEdit ? '#64748B' : '#CBD5E1'} strokeWidth={1.5} />
          </button>
          <button
            onClick={e => { e.stopPropagation(); onDelete(note.id); }}
            onMouseEnter={() => setHovTrash(true)} onMouseLeave={() => setHovTrash(false)}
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

export default function SectionNotizen() {
  const [notes, setNotes] = useState(INITIAL_NOTES);
  const [mode, setMode] = useState(null);
  const [editText, setEditText] = useState('');

  const handleNew = () => { setMode('new'); setEditText(''); };
  const handleCancel = () => setMode(null);

  const handleSave = (text) => {
    if (mode === 'new') {
      const now = new Date();
      const pad = n => String(n).padStart(2, '0');
      const dateStr = `${pad(now.getDate())}.${pad(now.getMonth() + 1)}.${now.getFullYear()}, ${pad(now.getHours())}:${pad(now.getMinutes())}`;
      setNotes(prev => [{ id: Date.now().toString(), date: dateStr, text }, ...prev]);
    } else {
      setNotes(prev => prev.map(n => n.id === mode ? { ...n, text } : n));
    }
    setMode(null);
  };

  const handleDelete = (id) => {
    setNotes(prev => prev.filter(n => n.id !== id));
    if (mode === id) setMode(null);
  };

  const handleEdit = (note) => { setMode(note.id); setEditText(note.text); };

  const countBadge = (
    <span style={{ fontSize: 11, color: '#94A3B8', fontWeight: 400, marginLeft: 4 }}>
      ({notes.length})
    </span>
  );

  return (
    <SidebarAccordion
      title={<>Notizen {countBadge}</>}
      icon={<StickyNote size={14} color="#94A3B8" strokeWidth={1.5} />}
      defaultOpen={false}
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
                <NoteEditor initial={note.text} onSave={handleSave} onCancel={handleCancel} />
              </div>
            ) : (
              <NoteCard note={note} onDelete={handleDelete} onEdit={handleEdit} />
            )}
          </React.Fragment>
        ))}

        {notes.length === 0 && !mode && (
          <div style={{ textAlign: 'center', padding: '12px 0', fontSize: 11, color: '#94A3B8' }}>
            Keine Notizen vorhanden
          </div>
        )}
      </div>
    </SidebarAccordion>
  );
}