import React, { useState, useEffect } from 'react';
import { X, Search, UserPlus } from 'lucide-react';

const DEMO_CUSTOMERS = [
  { id: 'c1', name: 'Lisa Müller', email: 'lisa.mueller@gmail.com', tickets: 3 },
  { id: 'c2', name: 'Thomas Wagner', email: 'thomas.w@gmx.de', tickets: 1 },
  { id: 'c3', name: 'Anna Schmidt', email: 'anna.schmidt@web.de', tickets: 7 },
  { id: 'c4', name: 'Markus Hoffmann', email: 'm.hoffmann@outlook.com', tickets: 2 },
];

export default function MoveCustomerDialog({ currentCustomerName, onClose, onMove }) {
  const [query, setQuery] = useState('');

  useEffect(() => {
    const onKey = (e) => { if (e.key === 'Escape') { e.preventDefault(); onClose(); } };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);
  const [results] = useState(DEMO_CUSTOMERS);
  const filtered = query.trim()
    ? results.filter(r =>
        r.name.toLowerCase().includes(query.toLowerCase()) ||
        r.email.toLowerCase().includes(query.toLowerCase()))
    : results;

  return (
    <>
      <div onClick={onClose} style={{ position: 'fixed', inset: 0, background: 'rgba(15,23,42,0.35)', zIndex: 80 }} />
      <div role="dialog" style={{
        position: 'fixed', top: '50%', left: '50%', transform: 'translate(-50%,-50%)',
        width: 'min(480px, 92vw)', background: '#FFF',
        border: '1px solid #E2E8F0', borderRadius: 12,
        boxShadow: '0 1px 2px rgba(15,23,42,0.04), 0 12px 32px rgba(15,23,42,0.12)',
        zIndex: 81, overflow: 'hidden',
      }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '16px 18px', borderBottom: '1px solid #F1F5F9' }}>
          <div>
            <div style={{ fontSize: 15, fontWeight: 600, color: '#0F172A' }}>Ticket zu anderem Kunden verschieben</div>
            <div style={{ fontSize: 12, color: '#64748B', marginTop: 2 }}>
              Das Ticket wird aus <strong>{currentCustomerName}</strong> entfernt und dem ausgewählten Kunden zugeordnet.
            </div>
          </div>
          <button onClick={onClose} style={{ width: 28, height: 28, border: 'none', background: 'transparent', cursor: 'pointer', borderRadius: 6, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}
            onMouseEnter={e => e.currentTarget.style.background = '#F1F5F9'}
            onMouseLeave={e => e.currentTarget.style.background = 'transparent'}>
            <X size={16} color="#64748B" />
          </button>
        </div>

        <div style={{ padding: 18 }}>
          <div style={{ position: 'relative', marginBottom: 12 }}>
            <Search size={14} color="#94A3B8" style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)' }} />
            <input
              autoFocus value={query}
              onChange={e => setQuery(e.target.value)}
              placeholder="Nach Name oder E-Mail suchen…"
              style={{
                width: '100%', padding: '10px 12px 10px 34px',
                fontSize: 13, color: '#0F172A',
                background: '#FFFFFF', border: '1px solid #E2E8F0', borderRadius: 8,
                outline: 'none', boxSizing: 'border-box',
              }}
            />
          </div>

          <div style={{ maxHeight: 280, overflowY: 'auto', margin: '0 -18px', padding: '0 18px' }}>
            {filtered.length === 0 && (
              <div style={{ fontSize: 13, color: '#94A3B8', padding: '20px 0', textAlign: 'center' }}>
                Kein Kunde gefunden.
              </div>
            )}
            {filtered.map(c => (
              <button key={c.id} onClick={() => { onMove(c); onClose(); }}
                style={{
                  width: '100%', display: 'flex', alignItems: 'center', gap: 12,
                  padding: '10px 12px', background: '#FFF', border: '1px solid #E2E8F0',
                  borderRadius: 8, cursor: 'pointer', marginBottom: 6, textAlign: 'left',
                  transition: 'background 100ms, border-color 100ms',
                }}
                onMouseEnter={e => { e.currentTarget.style.background = '#F8FAFC'; e.currentTarget.style.borderColor = '#CBD5E1'; }}
                onMouseLeave={e => { e.currentTarget.style.background = '#FFF'; e.currentTarget.style.borderColor = '#E2E8F0'; }}>
                <div style={{
                  width: 32, height: 32, borderRadius: '50%', background: '#F1F5F9',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  fontSize: 11, fontWeight: 600, color: '#64748B', flexShrink: 0,
                }}>
                  {c.name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2)}
                </div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ fontSize: 13, fontWeight: 500, color: '#0F172A' }}>{c.name}</div>
                  <div style={{ fontSize: 12, color: '#64748B', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{c.email}</div>
                </div>
                <div style={{ fontSize: 11, color: '#94A3B8', flexShrink: 0 }}>{c.tickets} Tickets</div>
              </button>
            ))}
          </div>

          <button style={{
            display: 'flex', alignItems: 'center', gap: 6, marginTop: 10,
            padding: '8px 12px', background: 'transparent', border: '1px dashed #CBD5E1',
            borderRadius: 8, cursor: 'pointer', fontSize: 12, color: '#64748B',
            width: '100%', justifyContent: 'center',
          }}>
            <UserPlus size={13} /> Neuen Kunden anlegen
          </button>
        </div>
      </div>
    </>
  );
}
