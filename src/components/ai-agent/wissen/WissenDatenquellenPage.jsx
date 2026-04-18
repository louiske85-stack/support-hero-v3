import React, { useState } from 'react';
import { Search, Globe, FileText, Edit3, Table, MoreVertical, ChevronDown, Loader2 } from 'lucide-react';

const card = { background: '#FFFFFF', border: '1px solid #E2E8F0', borderRadius: 12, boxShadow: '0 1px 3px rgba(0,0,0,0.04)' };

const demoData = [
  { name: 'support.example.com', type: 'Website', icon: Globe, status: 'active', statusText: 'Aktiv · 23 Seiten', date: '07.04.2026, 14:30' },
  { name: 'FAQ Dokument.pdf', type: 'PDF', icon: FileText, status: 'active', statusText: 'Aktiv', date: '05.04.2026, 09:15' },
  { name: 'Versand & Retouren', type: 'Manuell', icon: Edit3, status: 'active', statusText: 'Aktiv', date: '03.04.2026, 16:45' },
  { name: 'produkt-katalog.csv', type: 'CSV', icon: Table, status: 'processing', statusText: 'Wird verarbeitet...', date: 'Gerade eben' },
];

const cols = [
  { label: 'NAME', flex: 3 },
  { label: 'QUELLE', flex: 1.5 },
  { label: 'STATUS', flex: 2 },
  { label: 'LETZTE AKTUALISIERUNG', flex: 2 },
  { label: '', flex: 0.4 },
];

function FilterBtn({ children }) {
  const [h, setH] = useState(false);
  return (
    <button onMouseEnter={() => setH(true)} onMouseLeave={() => setH(false)} style={{
      display: 'inline-flex', alignItems: 'center', gap: 4,
      border: '1px solid #E2E8F0', borderRadius: 6, padding: '6px 12px',
      fontSize: 13, color: '#64748B', background: h ? '#F8FAFC' : '#FFF',
      cursor: 'pointer', transition: 'background 100ms',
    }}>
      {children} <ChevronDown size={13} />
    </button>
  );
}

export default function WissenDatenquellenPage() {
  const [search, setSearch] = useState('');

  const filtered = demoData.filter(d => d.name.toLowerCase().includes(search.toLowerCase()));

  return (
    <div>


      {/* Search */}
      <div style={{ position: 'relative', marginBottom: 14 }}>
        <Search size={15} style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: '#94A3B8' }} />
        <input value={search} onChange={e => setSearch(e.target.value)}
          placeholder="Nach Quelle, URL oder Schlüsselwort suchen..."
          style={{ width: '100%', border: '1px solid #E2E8F0', borderRadius: 8, padding: '8px 12px 8px 36px', fontSize: 14, color: '#1E293B', outline: 'none', boxSizing: 'border-box' }}
        />
      </div>

      {/* Filters */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 }}>
        <div style={{ display: 'flex', gap: 8 }}>
          <FilterBtn>Quelle: Alle</FilterBtn>
          <FilterBtn>Status: Alle</FilterBtn>
        </div>
        <FilterBtn>Neueste zuerst</FilterBtn>
      </div>

      {/* Table */}
      <div style={{ ...card, overflow: 'hidden' }}>
        <div style={{ display: 'flex', padding: '12px 16px', borderBottom: '1px solid #F1F5F9' }}>
          {cols.map((c, i) => (
            <div key={i} style={{ flex: c.flex, fontSize: 11, fontWeight: 600, color: '#94A3B8', textTransform: 'uppercase', letterSpacing: '0.5px' }}>{c.label}</div>
          ))}
        </div>
        {filtered.map((row, i) => {
          const Icon = row.icon;
          return (
            <div key={i} style={{
              display: 'flex', padding: '12px 16px', alignItems: 'center',
              borderBottom: i < filtered.length - 1 ? '1px solid #F1F5F9' : 'none',
              cursor: 'pointer', transition: 'background 80ms',
            }}
              onMouseEnter={e => e.currentTarget.style.background = '#F8FAFC'}
              onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
            >
              <div style={{ flex: 3, fontSize: 14, fontWeight: 500, color: '#1E293B' }}>{row.name}</div>
              <div style={{ flex: 1.5, display: 'flex', alignItems: 'center', gap: 6, fontSize: 13, color: '#64748B' }}>
                <Icon size={14} style={{ color: '#94A3B8' }} /> {row.type}
              </div>
              <div style={{ flex: 2, display: 'flex', alignItems: 'center', gap: 6, fontSize: 13, color: '#64748B' }}>
                {row.status === 'active' ? (
                  <span style={{ width: 8, height: 8, borderRadius: '50%', background: '#22C55E', flexShrink: 0 }} />
                ) : (
                  <Loader2 size={14} style={{ color: '#64748B', animation: 'spin 1s linear infinite' }} />
                )}
                {row.statusText}
              </div>
              <div style={{ flex: 2, fontSize: 13, color: '#94A3B8' }}>{row.date}</div>
              <div style={{ flex: 0.4, display: 'flex', justifyContent: 'flex-end' }}>
                <MoreVertical size={16} style={{ color: '#94A3B8', cursor: 'pointer' }} />
              </div>
            </div>
          );
        })}
      </div>

      <style>{`@keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }`}</style>
    </div>
  );
}