import React, { useState } from 'react';

export default function DatenquellenDeleteDialog({ count, qaCount = 0, onConfirm, onCancel, label = 'Quelle', labelPlural = 'Quellen' }) {
  const [hovConfirm, setHovConfirm] = useState(false);
  const [hovCancel, setHovCancel] = useState(false);
  const isQaMode = label === 'Frage';

  return (
    <>
      <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.3)', zIndex: 70 }} onClick={onCancel} />
      <div style={{ position: 'fixed', top: '50%', left: '50%', transform: 'translate(-50%,-50%)', width: '100%', maxWidth: 420, background: '#FFF', borderRadius: 12, boxShadow: '0 8px 30px rgba(0,0,0,0.12)', zIndex: 71, padding: 28 }}>
        <h3 style={{ fontSize: 16, fontWeight: 600, color: '#1E293B', margin: '0 0 10px' }}>{labelPlural} löschen</h3>
        <p style={{ fontSize: 14, fontWeight: 400, color: '#64748B', margin: '0 0 24px', lineHeight: 1.6 }}>
          Möchtest du {count === 1 ? `diese ${label}` : `${count} ${labelPlural}`} wirklich löschen?{' '}
          {!isQaMode && (qaCount > 0
            ? <>Dabei werden auch alle <strong>{qaCount}</strong> zugehörigen Fragen &amp; Antworten unwiderruflich gelöscht. </>
            : <>Dabei werden auch alle zugehörigen Fragen &amp; Antworten gelöscht, falls vorhanden. </>
          )}
          Diese Aktion kann nicht rückgängig gemacht werden.
        </p>
        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8 }}>
          <button onClick={onCancel}
            onMouseEnter={() => setHovCancel(true)} onMouseLeave={() => setHovCancel(false)}
            style={{ padding: '8px 18px', fontSize: 13, fontWeight: 500, color: '#334155', background: hovCancel ? '#F8FAFC' : '#FFF', border: '1px solid #E2E8F0', borderRadius: 8, cursor: 'pointer', transition: 'background 100ms' }}>
            Abbrechen
          </button>
          <button onClick={onConfirm}
            onMouseEnter={() => setHovConfirm(true)} onMouseLeave={() => setHovConfirm(false)}
            style={{ padding: '8px 18px', fontSize: 13, fontWeight: 500, color: '#FFF', background: hovConfirm ? '#DC2626' : '#EF4444', border: 'none', borderRadius: 8, cursor: 'pointer', transition: 'background 100ms' }}>
            Löschen
          </button>
        </div>
      </div>
    </>
  );
}