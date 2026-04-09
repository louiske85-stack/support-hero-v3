import React, { useState } from 'react';
import { X } from 'lucide-react';

export default function InboxCreateViewModal({ onClose, onSave }) {
  const [name, setName] = useState('');
  const [status, setStatus] = useState('all');
  const [channel, setChannel] = useState('all');
  const [assigned, setAssigned] = useState('all');

  function handleSave() {
    if (!name.trim()) return;
    const filter = {};
    if (channel !== 'all') filter.channel = channel === 'email' ? 'email' : 'livechat';
    if (status !== 'all') filter.status = status;
    if (assigned === 'me') filter.assignedTo = 'me';
    else if (assigned === 'unassigned') filter.assignedTo = null;
    onSave({ name: name.trim(), filter });
    onClose();
  }

  const selectStyle = {
    width: '100%', padding: '7px 10px', borderRadius: 6, border: '1px solid #E5E7EB',
    fontSize: 13, color: '#374151', background: '#FFFFFF', outline: 'none',
  };

  return (
    <div style={{ position: 'fixed', inset: 0, zIndex: 200, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <div style={{ position: 'absolute', inset: 0, background: 'rgba(0,0,0,0.2)' }} onClick={onClose} />
      <div style={{ position: 'relative', background: '#FFFFFF', borderRadius: 12, width: 380, padding: 24, boxShadow: '0 8px 32px rgba(0,0,0,0.12)' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 20 }}>
          <span style={{ fontSize: 16, fontWeight: 600, color: '#1A1F36' }}>Neue Ansicht erstellen</span>
          <button onClick={onClose} style={{ background: 'none', border: 'none', cursor: 'pointer' }}>
            <X size={18} color="#9CA3AF" />
          </button>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <div>
            <label style={{ fontSize: 12, fontWeight: 500, color: '#6B7280', display: 'block', marginBottom: 4 }}>Name</label>
            <input
              value={name}
              onChange={e => setName(e.target.value)}
              placeholder="z.B. Dringende E-Mails"
              style={{ ...selectStyle }}
            />
          </div>

          <div>
            <label style={{ fontSize: 12, fontWeight: 500, color: '#6B7280', display: 'block', marginBottom: 4 }}>Status</label>
            <select value={status} onChange={e => setStatus(e.target.value)} style={selectStyle}>
              <option value="all">Alle</option>
              <option value="open">Offen</option>
              <option value="closed">Gelöst</option>
            </select>
          </div>

          <div>
            <label style={{ fontSize: 12, fontWeight: 500, color: '#6B7280', display: 'block', marginBottom: 4 }}>Kanal</label>
            <select value={channel} onChange={e => setChannel(e.target.value)} style={selectStyle}>
              <option value="all">Alle</option>
              <option value="email">E-Mail</option>
              <option value="livechat">Live-Chat</option>
            </select>
          </div>

          <div>
            <label style={{ fontSize: 12, fontWeight: 500, color: '#6B7280', display: 'block', marginBottom: 4 }}>Zugewiesen an</label>
            <select value={assigned} onChange={e => setAssigned(e.target.value)} style={selectStyle}>
              <option value="all">Alle</option>
              <option value="me">Mir</option>
              <option value="unassigned">Nicht zugewiesen</option>
            </select>
          </div>
        </div>

        <button
          onClick={handleSave}
          style={{
            width: '100%', marginTop: 20, padding: '9px 0', borderRadius: 8,
            background: '#6366F1', color: '#FFFFFF', border: 'none', cursor: 'pointer',
            fontSize: 13, fontWeight: 500,
          }}
        >
          Speichern
        </button>
      </div>
    </div>
  );
}