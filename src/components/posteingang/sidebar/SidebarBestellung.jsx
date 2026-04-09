import React from 'react';

const LABEL = { fontSize: 10, fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em', color: '#94A3B8', marginBottom: 8 };

export default function SidebarBestellung() {
  return (
    <div style={{ padding: '0 16px' }}>
      <div style={LABEL}>Aktuelle Bestellung</div>
      <div style={{
        background: '#F8FAFC', border: '1px solid #E2E8F0', borderRadius: 10, padding: 12,
      }}>
        {/* Row 1: Order number + date + status */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <span style={{ fontSize: 13, fontWeight: 600, color: '#1E293B' }}>#4821</span>
            <span style={{ fontSize: 11, color: '#94A3B8' }}>01.04.2026</span>
          </div>
          <span style={{
            fontSize: 10, fontWeight: 500, color: '#16A34A', background: '#F0FDF4',
            border: '1px solid #DCFCE7', borderRadius: 9999, padding: '2px 8px',
          }}>
            Versendet
          </span>
        </div>
        {/* Row 2: Product + price */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginTop: 8 }}>
          <span style={{ fontSize: 12, color: '#334155' }}>Blaue Jacke Größe M</span>
          <span style={{ fontSize: 12, fontWeight: 600, color: '#1E293B' }}>€89.90</span>
        </div>
        {/* Row 3: Address */}
        <div style={{ fontSize: 12, color: '#64748B', marginTop: 6 }}>
          Lieferadresse: Musterstr. 12, 10115 Berlin
        </div>
      </div>
    </div>
  );
}