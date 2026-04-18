import React from 'react';
import { Folder } from 'lucide-react';

export default function DatenquellenCategorySidebar({ categories, activeKey, onSelect }) {
  return (
    <div style={{ width: 220, flexShrink: 0, borderRight: '1px solid #F1F5F9', padding: '20px 0', display: 'flex', flexDirection: 'column' }}>
      <div style={{ padding: '0 16px', marginBottom: 12 }}>
        <span style={{ fontSize: 11, fontWeight: 600, color: '#94A3B8', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Kategorien</span>
      </div>

      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 2, padding: '0 8px' }}>
        {categories.map(cat => {
          const isActive = cat.key === activeKey;
          return (
            <button key={cat.key} onClick={() => onSelect(cat.key)}
              style={{
                display: 'flex', alignItems: 'center', gap: 8, width: '100%',
                padding: '8px 12px', borderRadius: 8, border: 'none', cursor: 'pointer',
                background: isActive ? '#F8FAFC' : 'transparent',
                fontSize: 13, fontWeight: isActive ? 600 : 500,
                color: isActive ? '#1E293B' : '#64748B', textAlign: 'left',
              }}
              onMouseEnter={e => { if (!isActive) e.currentTarget.style.background = '#F8FAFC'; }}
              onMouseLeave={e => { if (!isActive) e.currentTarget.style.background = 'transparent'; }}>
              <Folder size={15} strokeWidth={1.8} style={{ color: '#94A3B8', flexShrink: 0 }} />
              <span style={{ flex: 1, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{cat.label}</span>
              <span style={{ fontSize: 13, color: '#94A3B8', flexShrink: 0 }}>{cat.count}</span>
            </button>
          );
        })}
      </div>

      <div style={{ margin: '16px 8px 0', padding: 12, background: '#F8FAFC', borderRadius: 8 }}>
        <span style={{ fontSize: 12, color: '#94A3B8', lineHeight: 1.5 }}>
          Ziehe Dokumente auf eine Kategorie, um sie zu verschieben
        </span>
      </div>
    </div>
  );
}