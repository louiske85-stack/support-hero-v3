import React, { useState, useEffect, useRef } from 'react';
import { X, Search, Hash, Mail } from 'lucide-react';

export default function LinkOrderDialog({ onClose, onLink }) {
  const [mode, setMode] = useState('number'); // 'number' | 'email'
  const [value, setValue] = useState('');
  const [loading, setLoading] = useState(false);
  const [results, setResults] = useState([]);
  const [error, setError] = useState('');
  const searchTimerRef = useRef(null);

  // W12: Esc schließt den Dialog.
  useEffect(() => {
    const onKey = (e) => { if (e.key === 'Escape') { e.preventDefault(); onClose(); } };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  // F31: Auto-Search nach 300ms Idle — User muss nicht Enter drücken.
  useEffect(() => {
    if (searchTimerRef.current) clearTimeout(searchTimerRef.current);
    if (!value.trim()) { setResults([]); setError(''); return; }
    searchTimerRef.current = setTimeout(() => {
      doSearch(value.trim());
    }, 300);
    return () => { if (searchTimerRef.current) clearTimeout(searchTimerRef.current); };
  }, [value, mode]);

  const doSearch = (v) => {
    setError('');
    if (mode === 'number') {
      const digits = v.replace(/[#\s]/g, '');
      if (!/^\d+$/.test(digits)) {
        setResults([]);
        setError('Bitte eine gültige Bestellnummer eingeben (nur Ziffern, optional mit #).');
        return;
      }
      setLoading(true);
      setTimeout(() => {
        setResults([
          { id: digits, number: `#${digits}`, date: new Date().toLocaleDateString('de-DE'), total: '22,99 €', customer: 'louis.kessler@example.de' },
        ]);
        setLoading(false);
      }, 200);
      return;
    }
    const emailRe = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRe.test(v)) {
      setResults([]);
      setError('Bitte eine gültige E-Mail-Adresse eingeben.');
      return;
    }
    setLoading(true);
    setTimeout(() => {
      setResults([
        { id: `email-${v}-1`, number: '#1019', date: '04.04.2026', total: '22,99 €', customer: v },
        { id: `email-${v}-2`, number: '#987',  date: '12.03.2026', total: '48,50 €', customer: v },
      ]);
      setLoading(false);
    }, 200);
  };

  const handleSearch = (e) => {
    e?.preventDefault();
    const v = value.trim();
    if (!v) return;
    doSearch(v);
  };

  return (
    <>
      <div onClick={onClose} style={{ position: 'fixed', inset: 0, background: 'rgba(15,23,42,0.35)', zIndex: 80 }} />
      <div role="dialog" style={{
        position: 'fixed', top: '50%', left: '50%', transform: 'translate(-50%,-50%)',
        width: 'min(460px, 92vw)', background: '#FFF',
        border: '1px solid #E2E8F0', borderRadius: 12,
        boxShadow: '0 1px 2px rgba(15,23,42,0.04), 0 12px 32px rgba(15,23,42,0.12)',
        zIndex: 81, overflow: 'hidden',
      }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '12px 16px', borderBottom: '1px solid #F1F5F9' }}>
          <div>
            <div style={{ fontSize: 14, fontWeight: 600, color: '#0F172A', letterSpacing: '-0.005em' }}>Bestellung verknüpfen</div>
            <div style={{ fontSize: 12, color: '#64748B', marginTop: 2 }}>Suche nach Bestellnummer oder E-Mail-Adresse.</div>
          </div>
          <button onClick={onClose} style={{ width: 28, height: 28, border: 'none', background: 'transparent', cursor: 'pointer', borderRadius: 6, display: 'flex', alignItems: 'center', justifyContent: 'center' }}
            onMouseEnter={e => e.currentTarget.style.background = '#F1F5F9'}
            onMouseLeave={e => e.currentTarget.style.background = 'transparent'}>
            <X size={16} color="#64748B" />
          </button>
        </div>

        <div style={{ padding: 18 }}>
          {/* Mode toggle */}
          <div style={{ display: 'flex', gap: 4, padding: 4, background: '#F1F5F9', borderRadius: 8, marginBottom: 14 }}>
            {[
              { k: 'number', label: 'Bestellnummer', icon: Hash },
              { k: 'email', label: 'E-Mail', icon: Mail },
            ].map(({ k, label, icon: Icon }) => (
              <button key={k} onClick={() => { setMode(k); setResults([]); setError(''); }}
                style={{
                  flex: 1, display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: 6,
                  padding: '7px 10px', borderRadius: 6, border: 'none', cursor: 'pointer',
                  fontSize: 13, fontWeight: 500, fontFamily: 'inherit',
                  background: mode === k ? '#FFFFFF' : 'transparent',
                  color: mode === k ? '#0F172A' : '#64748B',
                  boxShadow: mode === k ? '0 1px 2px rgba(15,23,42,0.06)' : 'none',
                  transition: 'background 120ms, color 120ms, box-shadow 120ms',
                }}>
                <Icon size={13} strokeWidth={1.8} />
                {label}
              </button>
            ))}
          </div>

          {/* Input */}
          <form onSubmit={handleSearch} style={{ position: 'relative' }}>
            <Search size={14} color="#94A3B8" style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)' }} />
            <input
              autoFocus
              value={value}
              onChange={e => setValue(e.target.value)}
              placeholder={mode === 'number' ? 'z. B. 1019 oder #1019' : 'z. B. kunde@example.com'}
              style={{
                width: '100%', padding: '10px 12px 10px 34px',
                fontSize: 13, color: '#0F172A',
                background: '#FFFFFF', border: '1px solid #E2E8F0', borderRadius: 8,
                outline: 'none', boxSizing: 'border-box',
              }}
            />
          </form>

          {/* Results */}
          <div style={{ marginTop: 14, minHeight: 60 }}>
            {loading && <div style={{ fontSize: 13, color: '#94A3B8' }}>Suche läuft…</div>}
            {!loading && results.length === 0 && !value && (
              <div style={{ fontSize: 12, color: '#CBD5E1', textAlign: 'center', padding: '10px 0' }}>
                Tippe eine {mode === 'number' ? 'Bestellnummer' : 'E-Mail'}, um Treffer zu sehen.
              </div>
            )}
            {!loading && results.map(r => (
              <button key={r.id} onClick={() => { onLink(r); onClose(); }}
                style={{
                  width: '100%', textAlign: 'left', padding: '10px 12px',
                  background: '#FFFFFF', border: '1px solid #E2E8F0', borderRadius: 8,
                  cursor: 'pointer', marginBottom: 6, transition: 'background 100ms',
                }}
                onMouseEnter={e => e.currentTarget.style.background = '#F8FAFC'}
                onMouseLeave={e => e.currentTarget.style.background = '#FFFFFF'}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
                  <span style={{ fontSize: 13, fontWeight: 600, color: '#0F172A' }}>{r.number}</span>
                  <span style={{ fontSize: 13, fontWeight: 600, color: '#0F172A' }}>{r.total}</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12, color: '#94A3B8', marginTop: 2 }}>
                  <span>{r.customer}</span>
                  <span>{r.date}</span>
                </div>
              </button>
            ))}
            {error && <div style={{ fontSize: 13, color: '#DC2626' }}>{error}</div>}
          </div>
        </div>
      </div>
    </>
  );
}
