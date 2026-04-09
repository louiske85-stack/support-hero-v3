import React from 'react';

const events = [
  { text: 'Ticket #29 erstellt', time: 'Heute, 02:35', current: true },
  { text: 'Bestellung #4821 aufgegeben', time: '01.04.2026', current: false },
  { text: 'Ticket #24 gelöst', time: '28.03.2026', current: false },
  { text: 'Retoure #12 abgeschlossen', time: '20.03.2026', current: false },
  { text: 'Erste Kontaktaufnahme', time: '15.03.2026', current: false },
];

export default function SidebarTabTimeline() {
  return (
    <div style={{ position: 'relative' }}>
      {events.map((ev, i) => (
        <div key={i} style={{ display: 'flex', gap: 10, position: 'relative', paddingBottom: i < events.length - 1 ? 16 : 0 }}>
          {/* Dot + line column */}
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', width: 12, flexShrink: 0 }}>
            <div style={{
              width: 6, height: 6, borderRadius: '50%',
              background: ev.current ? '#334155' : '#CBD5E1',
              marginTop: 4, flexShrink: 0,
            }} />
            {i < events.length - 1 && (
              <div style={{ width: 1, flex: 1, background: '#E2E8F0', marginTop: 4 }} />
            )}
          </div>
          {/* Content */}
          <div style={{ minWidth: 0, paddingTop: 0 }}>
            <div style={{ fontSize: 12, color: '#334155', lineHeight: 1.4 }}>{ev.text}</div>
            <div style={{ fontSize: 11, color: '#94A3B8', marginTop: 1 }}>{ev.time}</div>
          </div>
        </div>
      ))}
    </div>
  );
}