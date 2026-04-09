import React, { useState } from 'react';
import { Plus } from 'lucide-react';

export default function SidebarTabNotes() {
  const [notes] = useState([]);

  return (
    <div>
      {/* Add note button */}
      <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: 8 }}>
        <button
          style={{
            display: 'flex', alignItems: 'center', gap: 4,
            background: 'none', border: '1px solid #E2E8F0', borderRadius: 6,
            padding: '4px 8px', cursor: 'pointer', fontSize: 11, color: '#64748B',
          }}
        >
          <Plus size={12} strokeWidth={2} />
          Notiz
        </button>
      </div>

      {notes.length === 0 ? (
        <div style={{ textAlign: 'center', fontSize: 12, color: '#94A3B8', padding: '6px 0' }}>
          Keine Notizen
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
          {notes.map((note, i) => (
            <div key={i} style={{ background: '#F8FAFC', borderRadius: 8, padding: '8px 10px' }}>
              <div style={{ fontSize: 12, color: '#334155' }}>{note.text}</div>
              <div style={{ fontSize: 11, color: '#94A3B8', marginTop: 4 }}>{note.author} · {note.time}</div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}