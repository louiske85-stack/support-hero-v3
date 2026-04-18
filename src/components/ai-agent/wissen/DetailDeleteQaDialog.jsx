import React from 'react';

export default function DetailDeleteQaDialog({ onConfirm, onCancel }) {
  return (
    <>
      <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.3)', zIndex: 70 }} onClick={onCancel} />
      <div style={{ position: 'fixed', top: '50%', left: '50%', transform: 'translate(-50%,-50%)', width: '100%', maxWidth: 400, background: '#FFF', borderRadius: 12, boxShadow: '0 8px 30px rgba(0,0,0,0.12)', zIndex: 71, padding: 28 }}>
        <h3 style={{ fontSize: 16, fontWeight: 600, color: '#1E293B', margin: '0 0 10px' }}>Frage löschen</h3>
        <p style={{ fontSize: 14, fontWeight: 400, color: '#64748B', margin: '0 0 24px', lineHeight: 1.5 }}>
          Diese Frage wirklich löschen? Diese Aktion kann nicht rückgängig gemacht werden.
        </p>
        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8 }}>
          <button onClick={onCancel}
            style={{ padding: '8px 18px', fontSize: 13, fontWeight: 500, color: '#334155', background: '#FFF', border: '1px solid #E2E8F0', borderRadius: 8, cursor: 'pointer' }}>
            Abbrechen
          </button>
          <button onClick={onConfirm}
            style={{ padding: '8px 18px', fontSize: 13, fontWeight: 500, color: '#FFF', background: '#EF4444', border: 'none', borderRadius: 8, cursor: 'pointer' }}>
            Löschen
          </button>
        </div>
      </div>
    </>
  );
}