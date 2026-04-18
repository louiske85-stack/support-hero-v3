import React, { useState } from 'react';
import { Search, Globe, FileText, PenLine, MoreHorizontal, ChevronDown } from 'lucide-react';

const card = { background: '#FFFFFF', border: '1px solid #E2E8F0', borderRadius: 12, boxShadow: '0 1px 3px rgba(0,0,0,0.04)' };

const demoData = [
  { name: 'pfotenquelle.com', source: 'Website', status: 'Aktiv', date: '02.04.2026' },
  { name: 'pfotenquelle.com/versand', source: 'Website', status: 'Aktiv', date: '02.04.2026' },
  { name: 'pfotenquelle.com/retouren', source: 'Website', status: 'Aktiv', date: '02.04.2026' },
  { name: 'pfotenquelle.com/faq', source: 'Website', status: 'Aktiv', date: '02.04.2026' },
  { name: 'pfotenquelle.com/agb', source: 'Website', status: 'Aktiv', date: '02.04.2026' },
  { name: 'Versand-Richtlinien.pdf', source: 'PDF', status: 'Aktiv', date: '01.04.2026' },
  { name: 'Retourenformular.pdf', source: 'PDF', status: 'Aktiv', date: '01.04.2026' },
  { name: 'Produktpflege-Tipps', source: 'Manuell', status: 'Aktiv', date: '28.03.2026' },
  { name: 'Zahlungsoptionen', source: 'Manuell', status: 'Aktiv', date: '28.03.2026' },
  { name: 'Größentabelle Halsbänder', source: 'Manuell', status: 'Aktiv', date: '25.03.2026' },
];

const sourceIcons = {
  Website: <Globe size={14} style={{ color: '#64748B' }} />,
  PDF: <FileText size={14} style={{ color: '#64748B' }} />,
  Manuell: <PenLine size={14} style={{ color: '#64748B' }} />,
};

function FilterBtn({ children }) {
  const [h, setH] = useState(false);
  return (
    <button onMouseEnter={() => setH(true)} onMouseLeave={() => setH(false)}
      style={{
        display: 'inline-flex', alignItems: 'center', gap: 4,
        border: '1px solid #E2E8F0', borderRadius: 6, padding: '6px 12px',
        fontSize: 13, color: '#64748B', background: h ? '#F8FAFC' : '#FFF',
        cursor: 'pointer', transition: 'background 100ms',
      }}>
      {children}
      <ChevronDown size={13} />
    </button>
  );
}

const headerCols = [
  { label: 'NAME', flex: 3 },
  { label: 'QUELLE', flex: 1.5 },
  { label: 'STATUS', flex: 1 },
  { label: 'LETZTE AKTUALISIERUNG', flex: 2 },
  { label: '', flex: 0.5 },
];

export default function WissenDatenquellen() {
  const [search, setSearch] = useState('');
  const filtered = demoData.filter(d => d.name.toLowerCase().includes(search.toLowerCase()));

  return (
    <div>
      <p style={{ fontSize: 14, color: '#64748B', margin: '0 0 16px' }}>
        Der Agent nutzt dieses Wissen, um Kundenfragen zu beantworten.
      </p>

      {/* Search */}
      <div style={{ position: 'relative', marginBottom: 16 }}>
        <Search size={16} style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: '#94A3B8' }} />
        <input
          value={search} onChange={e => setSearch(e.target.value)}
          placeholder="Nach Schlüsselwort oder URL suchen..."
          style={{
            width: '100%', border: '1px solid #E2E8F0', borderRadius: 8,
            padding: '8px 12px 8px 36px', fontSize: 14, color: '#1E293B',
            outline: 'none', boxSizing: 'border-box',
          }}
        />
      </div>

      {/* Filters */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 }}>
        <div style={{ display: 'flex', gap: 8 }}>
          <FilterBtn>Quellen: Alle</FilterBtn>
          <FilterBtn>Status: Alle</FilterBtn>
        </div>
        <FilterBtn>Neueste zuerst</FilterBtn>
      </div>

      {/* Count */}
      <div style={{ fontSize: 13, color: '#94A3B8', marginBottom: 12 }}>Ergebnisse: {filtered.length}</div>

      {/* Table */}
      <div style={{ ...card, overflow: 'hidden' }}>
        {/* Header */}
        <div style={{ display: 'flex', padding: '10px 18px', borderBottom: '1px solid #E2E8F0' }}>
          {headerCols.map((c, i) => (
            <div key={i} style={{ flex: c.flex, fontSize: 12, fontWeight: 600, color: '#94A3B8', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
              {c.label}
            </div>
          ))}
        </div>
        {/* Rows */}
        {filtered.map((row, i) => (
          <div key={i} style={{
            display: 'flex', padding: '12px 18px', alignItems: 'center',
            borderBottom: i < filtered.length - 1 ? '1px solid #F1F5F9' : 'none',
            cursor: 'pointer', transition: 'background 80ms',
          }}
            onMouseEnter={e => e.currentTarget.style.background = '#F8FAFC'}
            onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
          >
            <div style={{ flex: 3, fontSize: 14, fontWeight: 500, color: '#1E293B' }}>{row.name}</div>
            <div style={{ flex: 1.5, display: 'flex', alignItems: 'center', gap: 6, fontSize: 13, color: '#64748B' }}>
              {sourceIcons[row.source]} {row.source}
            </div>
            <div style={{ flex: 1, display: 'flex', alignItems: 'center', gap: 6, fontSize: 13, color: '#334155' }}>
              <span style={{ width: 8, height: 8, borderRadius: '50%', background: row.status === 'Aktiv' ? '#22C55E' : '#F59E0B', flexShrink: 0 }} />
              {row.status}
            </div>
            <div style={{ flex: 2, fontSize: 13, color: '#64748B' }}>{row.date}</div>
            <div style={{ flex: 0.5, display: 'flex', justifyContent: 'flex-end' }}>
              <MoreHorizontal size={16} style={{ color: '#94A3B8', cursor: 'pointer' }} />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}