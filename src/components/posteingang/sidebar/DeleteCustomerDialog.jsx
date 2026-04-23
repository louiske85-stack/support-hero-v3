import React, { useEffect, useState } from 'react';
import { AlertTriangle, X } from 'lucide-react';

export default function DeleteCustomerDialog({ customerName, onClose, onConfirm }) {
  const [loading, setLoading] = useState(false);

  const handleConfirm = async () => {
    setLoading(true);
    try { await onConfirm(); } finally { setLoading(false); }
  };

  useEffect(() => {
    const onKey = (e) => { if (e.key === 'Escape' && !loading) { e.preventDefault(); onClose(); } };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose, loading]);

  return (
    <>
      <div onClick={loading ? undefined : onClose} style={{ position: 'fixed', inset: 0, background: 'rgba(15,23,42,0.35)', zIndex: 80 }} />
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="delete-customer-title"
        style={{
          position: 'fixed', top: '50%', left: '50%', transform: 'translate(-50%,-50%)',
          width: 'min(460px, 92vw)', background: '#FFF',
          border: '1px solid #E2E8F0', borderRadius: 12,
          boxShadow: '0 1px 2px rgba(15,23,42,0.04), 0 12px 32px rgba(15,23,42,0.12)',
          zIndex: 81, overflow: 'hidden',
        }}
      >
        <button
          onClick={onClose}
          disabled={loading}
          aria-label="Dialog schließen"
          style={{
            position: 'absolute', top: 10, right: 10,
            width: 28, height: 28, display: 'flex', alignItems: 'center', justifyContent: 'center',
            background: 'transparent', border: 'none', borderRadius: 6, cursor: loading ? 'default' : 'pointer',
            color: '#94A3B8', transition: 'background 120ms',
          }}
          onMouseEnter={e => { if (!loading) e.currentTarget.style.background = '#F1F5F9'; }}
          onMouseLeave={e => { e.currentTarget.style.background = 'transparent'; }}
        >
          <X size={16} strokeWidth={1.8} />
        </button>
        <div style={{ padding: 20 }}>
          <div style={{ display: 'flex', gap: 14, alignItems: 'flex-start' }}>
            <div style={{
              width: 32, height: 32, borderRadius: 8, flexShrink: 0,
              background: '#FEF2F2', border: '1px solid #FECACA',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
            }}>
              <AlertTriangle size={16} color="#DC2626" strokeWidth={2} />
            </div>
            <div style={{ flex: 1, minWidth: 0 }}>
              <div id="delete-customer-title" style={{ fontSize: 14, fontWeight: 600, color: '#0F172A', letterSpacing: '-0.005em' }}>
                Kundendaten löschen?
              </div>
              <div style={{ fontSize: 12.5, color: '#64748B', lineHeight: 1.55, marginTop: 6 }}>
                Alle personenbezogenen Daten von <strong style={{ color: '#0F172A' }}>{customerName}</strong> werden unwiderruflich entfernt
                (Name, E-Mail, Telefon, Adresse, Tags). Tickets bleiben als anonymisierte Einträge erhalten, damit Statistiken nicht verfälscht werden.
              </div>
              <div style={{ marginTop: 14, padding: '10px 12px', background: '#FFFBEB', border: '1px solid #FDE68A', borderRadius: 8, fontSize: 11.5, color: '#92400E', lineHeight: 1.5 }}>
                Diese Aktion ist <strong>DSGVO-konform</strong> und kann nicht rückgängig gemacht werden.
              </div>
            </div>
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8, marginTop: 18 }}>
            <button
              onClick={onClose} disabled={loading}
              style={{
                height: 32, padding: '0 12px', fontSize: 13, fontWeight: 500,
                color: '#334155', background: '#FFF', border: '1px solid #E2E8F0',
                borderRadius: 7, cursor: loading ? 'default' : 'pointer',
                opacity: loading ? 0.5 : 1, fontFamily: 'inherit',
                transition: 'background 120ms',
              }}
              onMouseEnter={e => { if (!loading) e.currentTarget.style.background = '#F8FAFC'; }}
              onMouseLeave={e => { e.currentTarget.style.background = '#FFFFFF'; }}
            >
              Abbrechen
            </button>
            <button
              onClick={handleConfirm} disabled={loading}
              style={{
                height: 32, padding: '0 14px', fontSize: 13, fontWeight: 600,
                color: '#FFFFFF',
                background: loading ? '#FCA5A5' : '#DC2626',
                border: 'none', borderRadius: 7,
                cursor: loading ? 'default' : 'pointer', fontFamily: 'inherit',
                transition: 'background 120ms',
              }}
              onMouseEnter={e => { if (!loading) e.currentTarget.style.background = '#B91C1C'; }}
              onMouseLeave={e => { if (!loading) e.currentTarget.style.background = '#DC2626'; }}
            >
              {loading ? 'Wird gelöscht…' : 'Endgültig löschen'}
            </button>
          </div>
        </div>
      </div>
    </>
  );
}
