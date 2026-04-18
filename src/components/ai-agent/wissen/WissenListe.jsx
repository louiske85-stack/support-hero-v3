import React, { useState } from 'react';
import { Search } from 'lucide-react';

const card = {
  background: '#FFFFFF',
  border: '1px solid #E2E8F0',
  borderRadius: 12,
  boxShadow: '0 1px 3px rgba(0,0,0,0.04)',
  overflow: 'hidden',
};

const demoData = [
  { name: 'pfotenquelle.com', typ: 'Website', date: '02.04.2026' },
  { name: 'pfotenquelle.com/versand', typ: 'Website', date: '02.04.2026' },
  { name: 'pfotenquelle.com/retouren', typ: 'Website', date: '02.04.2026' },
  { name: 'pfotenquelle.com/faq', typ: 'Website', date: '02.04.2026' },
  { name: 'pfotenquelle.com/agb', typ: 'Website', date: '02.04.2026' },
  { name: 'Versand-Richtlinien.pdf', typ: 'PDF', date: '01.04.2026' },
  { name: 'Retourenformular.pdf', typ: 'PDF', date: '01.04.2026' },
  { name: 'Produktpflege-Tipps', typ: 'F&A', date: '28.03.2026' },
  { name: 'Zahlungsoptionen', typ: 'F&A', date: '28.03.2026' },
  { name: 'Größentabelle Halsbänder', typ: 'F&A', date: '25.03.2026' },
];

const cols = [
  { label: 'NAME', flex: 4 },
  { label: 'TYP', flex: 1.2 },
  { label: 'STATUS', flex: 1.2 },
  { label: 'AKTUALISIERT', flex: 1.5 },
];

export default function WissenListe() {
  const [search, setSearch] = useState('');
  const filtered = demoData.filter(d => d.name.toLowerCase().includes(search.toLowerCase()));

  return (
    <div style={{ marginTop: 32 }}>
      <div style={{ fontSize: 16, fontWeight: 600, color: '#1E293B', marginBottom: 16 }}>Alle Wissenseinträge</div>

      <div style={card}>
        {/* Search */}
        <div style={{ padding: '10px 16px', borderBottom: '1px solid #F1F5F9', display: 'flex', alignItems: 'center', gap: 8 }}>
          <Search size={15} style={{ color: '#94A3B8', flexShrink: 0 }} />
          <input
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="Suchen..."
            style={{
              border: 'none', outline: 'none', flex: 1, fontSize: 14, color: '#1E293B',
              background: 'transparent',
            }}
          />
        </div>

        {/* Header */}
        <div style={{ display: 'flex', padding: '12px 16px', borderBottom: '1px solid #F1F5F9' }}>
          {cols.map((c, i) => (
            <div key={i} style={{
              flex: c.flex, fontSize: 12, fontWeight: 600, color: '#94A3B8',
              textTransform: 'uppercase', letterSpacing: '0.04em',
            }}>
              {c.label}
            </div>
          ))}
        </div>

        {/* Rows */}
        {filtered.map((row, i) => (
          <div
            key={i}
            style={{
              display: 'flex', padding: '11px 16px', alignItems: 'center',
              borderBottom: i < filtered.length - 1 ? '1px solid #F1F5F9' : 'none',
              cursor: 'pointer', transition: 'background 80ms',
            }}
            onMouseEnter={e => e.currentTarget.style.background = '#F8FAFC'}
            onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
          >
            <div style={{ flex: 4, fontSize: 14, fontWeight: 500, color: '#1E293B' }}>{row.name}</div>
            <div style={{ flex: 1.2 }}>
              <span style={{
                display: 'inline-block', background: '#F1F5F9', color: '#64748B',
                borderRadius: 4, padding: '2px 8px', fontSize: 11, fontWeight: 500,
              }}>
                {row.typ}
              </span>
            </div>
            <div style={{ flex: 1.2, display: 'flex', alignItems: 'center', gap: 6, fontSize: 13, color: '#64748B' }}>
              <span style={{ width: 6, height: 6, borderRadius: '50%', background: '#22C55E', flexShrink: 0 }} />
              Aktiv
            </div>
            <div style={{ flex: 1.5, fontSize: 13, color: '#94A3B8' }}>{row.date}</div>
          </div>
        ))}

        {filtered.length === 0 && (
          <div style={{ padding: 24, textAlign: 'center', fontSize: 13, color: '#94A3B8' }}>Keine Ergebnisse gefunden</div>
        )}
      </div>
    </div>
  );
}