import React, { useState } from 'react';
import { AlertTriangle, X } from 'lucide-react';

export default function DeleteCustomerDialog({ customerName, onClose, onConfirm }) {
  const [loading, setLoading] = useState(false);

  const handleConfirm = async () => {
    setLoading(true);
    await onConfirm();
    setLoading(false);
  };

  return (
    <>
      <div onClick={onClose} style={{ position: 'fixed', inset: 0, background: 'rgba(15,23,42,0.35)', zIndex: 80 }} />
      <div role="dialog" style={{
        position: 'fixed', top: '50%', left: '50%', transform: 'translate(-50%,-50%)',
        width: 'min(460px, 92vw)', background: '#FFF',
        border: '1px solid #E2E8F0', borderRadius: 14,
        boxShadow: '0 20px 40px rgba(15,23,42,0.18)',
        zIndex: 81, overflow: 'hidden',
      }}>
        <div style={{ padding: 20 }}>
          <div style={{ display: 'flex', gap: 14, alignItems: 'flex-start' }}>
            <div style={{
              width: 36, height: 36, borderRadius: 10, flexShrink: 0,
              background: '#FEF2F2',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
            }}>
              <AlertTriangle size={18} color="#DC2626" strokeWidth={2} />
            </div>
            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={{ fontSize: 15, fontWeight: 600, color: '#0F172A' }}>Kundendaten löschen?</div>
              <div style={{ fontSize: 13, color: '#64748B', lineHeight: 1.55, marginTop: 6 }}>
                Alle personenbezogenen Daten von <strong style={{ color: '#0F172A' }}>{customerName}</strong> werden unwiderruflich entfernt
                (Name, E-Mail, Telefon, Adresse, Tags). Tickets bleiben als anonymisierte Einträge erhalten, damit Statistiken nicht verfälscht werden.
              </div>
              <div style={{ marginTop: 14, padding: '10px 12px', background: '#FFFBEB', border: '1px solid #FDE68A', borderRadius: 8, fontSize: 12, color: '#92400E', lineHeight: 1.5 }}>
                Diese Aktion ist <strong>DSGVO-konform</strong> und kann nicht rückgängig gemacht werden.
              </div>
            </div>
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8, marginTop: 22 }}>
            <button onClick={onClose} disabled={loading}
              style={{ padding: '8px 16px', fontSize: 13, fontWeight: 500, color: '#334155', background: '#FFF', border: '1px solid #E2E8F0', borderRadius: 8, cursor: loading ? 'default' : 'pointer', opacity: loading ? 0.5 : 1 }}>
              Abbrechen
            </button>
            <button onClick={handleConfirm} disabled={loading}
              style={{ padding: '8px 16px', fontSize: 13, fontWeight: 500, color: '#FFF', background: loading ? '#FCA5A5' : '#DC2626', border: 'none', borderRadius: 8, cursor: loading ? 'default' : 'pointer' }}>
              {loading ? 'Wird gelöscht…' : 'Endgültig löschen'}
            </button>
          </div>
        </div>
      </div>
    </>
  );
}
