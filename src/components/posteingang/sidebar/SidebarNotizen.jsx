import React from 'react';
import { Plus } from 'lucide-react';

const LABEL = { fontSize: 10, fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em', color: '#94A3B8' };

export default function SidebarNotizen() {
  const notes = [];

  return (
    <div style={{ padding: '0 16px' }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 8 }}>
        <div style={LABEL}>Notizen</div>
        <button style={{
          background: 'none', border: 'none', cursor: 'pointer', padding: 2, display: 'flex',
          borderRadius: 4,
        }}>
          <Plus size={14} color="#94A3B8" strokeWidth={1.8} />
        </button>
      </div>
      {notes.length === 0 ? (
        <div style={{ fontSize: 12, color: '#94A3B8' }}>Keine Notizen</div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
          {notes.map((n, i) => (
            <div key={i} style={{ fontSize: 12, color: '#334155', background: '#F8FAFC', borderRadius: 6, padding: '6px 8px', border: '1px solid #F1F5F9' }}>
              {n.text}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}