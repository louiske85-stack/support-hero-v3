import React, { useState, useRef, useEffect } from 'react';
import { ChevronUp, ChevronDown, RefreshCw, CalendarDays, Headphones, PackageOpen, AlertTriangle, MessageCircle } from 'lucide-react';

const CATEGORIES = [
  { key: 'tickets', label: 'Support Tickets', icon: Headphones, used: 12, total: 50 },
  { key: 'retouren', label: 'Retouren', icon: PackageOpen, used: 3, total: 50 },
  { key: 'disputes', label: 'Disputes', icon: AlertTriangle, used: 1, total: 50 },
  { key: 'kommentare', label: 'Kommentare', icon: MessageCircle, used: 7, total: 50 },
];

function UsageDots({ percentage }) {
  const filled = Math.round((percentage / 100) * 5);
  return (
    <div style={{ display: 'flex', gap: 3, alignItems: 'center' }}>
      {Array.from({ length: 5 }).map((_, i) => (
        <div key={i} style={{ width: 6, height: 6, borderRadius: '50%', background: i < filled ? '#6366F1' : '#E5E7EB' }} />
      ))}
    </div>
  );
}

function CategoryRow({ icon: Icon, label, used, total, isLast }) {
  const pct = Math.round((used / total) * 100);
  const remaining = total - used;
  return (
    <div style={{ padding: '5px 0', borderBottom: isLast ? 'none' : '1px solid #F3F4F6' }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 3 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
          <div style={{ width: 22, height: 22, borderRadius: 5, background: '#EEF2FF', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
            <Icon size={11} color="#6366F1" />
          </div>
          <div>
            <div style={{ fontSize: 12, fontWeight: 500, color: '#1A1F36', lineHeight: 1.2 }}>{label}</div>
            <div style={{ fontSize: 10, color: '#9CA3AF', lineHeight: 1.2 }}>{used} von {total}</div>
          </div>
        </div>
        <div style={{ display: 'inline-flex', alignItems: 'center', gap: 2, padding: '1px 6px', borderRadius: 20, background: '#F0FDF4', color: '#22C55E', fontSize: 9, fontWeight: 500, flexShrink: 0 }}>
          <span style={{ width: 4, height: 4, borderRadius: '50%', background: '#22C55E' }} />
          {remaining}
        </div>
      </div>
      <div style={{ height: 2, borderRadius: 99, background: '#F3F4F6', overflow: 'hidden' }}>
        <div style={{ height: '100%', borderRadius: 99, width: `${pct}%`, background: '#6366F1' }} />
      </div>
    </div>
  );
}

export default function KontingentIndicator() {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    const handler = (e) => { if (ref.current && !ref.current.contains(e.target)) setOpen(false); };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const totalUsed = CATEGORIES.reduce((s, c) => s + c.used, 0);
  const totalCap = CATEGORIES.reduce((s, c) => s + c.total, 0);
  const pct = Math.round((totalUsed / totalCap) * 100);

  return (
    <div ref={ref} style={{ position: 'relative' }}>
      <button
        onClick={() => setOpen(v => !v)}
        style={{
          display: 'flex', alignItems: 'center', gap: 8,
          background: '#FFFFFF', border: '1px solid #E5E7EB', borderRadius: 20,
          padding: '5px 12px 5px 14px', cursor: 'pointer',
          boxShadow: open ? '0 0 0 2px rgba(99,102,241,0.15)' : 'none',
        }}
        onMouseEnter={e => e.currentTarget.style.background = '#FAFAFA'}
        onMouseLeave={e => e.currentTarget.style.background = '#FFFFFF'}
      >
        <UsageDots percentage={pct} />
        <span style={{ fontSize: 12, fontWeight: 600, color: '#374151' }}>{pct}%</span>
        {open ? <ChevronUp size={12} color="#9CA3AF" /> : <ChevronDown size={12} color="#9CA3AF" />}
      </button>

      {open && (
        <div style={{
          position: 'absolute', top: 'calc(100% + 6px)', right: 0, zIndex: 100,
          width: 260, background: '#FFFFFF',
          border: '1px solid #E5E7EB', borderRadius: 10,
          boxShadow: '0 4px 16px rgba(0,0,0,0.08)', overflow: 'hidden',
        }}>
          {/* Header */}
          <div style={{ padding: '10px 12px 8px', background: 'linear-gradient(180deg, #FFFFFF 0%, #FAFAFE 100%)' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 4 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
                <svg width="12" height="12" viewBox="0 0 16 16" fill="none">
                  <path d="M2 12L5.5 6L8.5 9L11 5L14 2" stroke="#6366F1" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                  <path d="M2 14H14" stroke="#D1D5DB" strokeWidth="1" strokeLinecap="round" />
                </svg>
                <span style={{ fontSize: 12, fontWeight: 600, color: '#1A1F36' }}>Kontingent-Übersicht</span>
              </div>
              <button
                style={{ width: 20, height: 20, borderRadius: '50%', border: '1px solid #E5E7EB', background: '#FFFFFF', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer' }}
                onMouseEnter={e => e.currentTarget.style.background = '#F9FAFB'}
                onMouseLeave={e => e.currentTarget.style.background = '#FFFFFF'}
              >
                <RefreshCw size={10} color="#6B7280" />
              </button>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
              <CalendarDays size={10} color="#9CA3AF" />
              <span style={{ fontSize: 10, color: '#6B7280' }}>24. Mär – 24. Apr. 2026</span>
              <span style={{ fontSize: 10, color: '#9CA3AF' }}>·</span>
              <span style={{ fontSize: 10, color: '#6366F1', fontWeight: 500 }}>23 Tage</span>
            </div>
          </div>

          <div style={{ height: 1, background: '#F3F4F6' }} />

          {/* Items */}
          <div style={{ padding: '2px 12px 4px' }}>
            {CATEGORIES.map((cat, i) => (
              <CategoryRow key={cat.key} {...cat} isLast={i === CATEGORIES.length - 1} />
            ))}
          </div>

          <div style={{ height: 1, background: '#F3F4F6' }} />

          {/* Footer */}
          <div style={{ padding: '8px 12px', display: 'flex', gap: 6 }}>
            <button style={{ flex: 1, padding: '5px 0', borderRadius: 6, border: '1px solid #E5E7EB', background: '#FFFFFF', fontSize: 11, fontWeight: 500, color: '#374151', cursor: 'pointer' }}
              onMouseEnter={e => e.currentTarget.style.background = '#F9FAFB'}
              onMouseLeave={e => e.currentTarget.style.background = '#FFFFFF'}
            >Plan verwalten</button>
            <button style={{ flex: 1, padding: '5px 0', borderRadius: 6, border: 'none', background: '#6366F1', fontSize: 11, fontWeight: 500, color: '#FFFFFF', cursor: 'pointer' }}
              onMouseEnter={e => e.currentTarget.style.background = '#4F46E5'}
              onMouseLeave={e => e.currentTarget.style.background = '#6366F1'}
            >Upgrade</button>
          </div>
        </div>
      )}
    </div>
  );
}