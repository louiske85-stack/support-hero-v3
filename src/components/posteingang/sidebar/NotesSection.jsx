import React from 'react';
import { StickyNote, Plus } from 'lucide-react';
import AccordionSection from './AccordionSection';

export default function NotesSection() {
  // TODO: load notes from entity
  const notes = [];

  return (
    <AccordionSection
      title="Notizen"
      icon={StickyNote}
      rightAction={{
        element: <Plus size={13} color="#94A3B8" strokeWidth={2} />,
        onClick: () => {},
      }}
    >
      {notes.length === 0 ? (
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', padding: '12px 0', gap: 4 }}>
          <StickyNote size={24} color="#CBD5E1" strokeWidth={1.5} />
          <span style={{ fontSize: 12, color: '#94A3B8' }}>Keine Notizen vorhanden</span>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
          {notes.map((note, i) => (
            <div key={i} style={{ padding: '8px 10px', borderRadius: 8, background: '#F8FAFC' }}>
              <div style={{ fontSize: 12, color: '#334155', marginBottom: 4 }}>{note.text}</div>
              <div style={{ fontSize: 11, color: '#94A3B8' }}>{note.author} · {note.time}</div>
            </div>
          ))}
        </div>
      )}
    </AccordionSection>
  );
}