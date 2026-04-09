import React, { useState } from 'react';
import { RotateCcw, Ticket, MapPin, Package, PackageX } from 'lucide-react';

const actions = [
  { icon: RotateCcw, title: 'Erstattung veranlassen', desc: 'Voll- oder Teilerstattung für diese Bestellung' },
  { icon: Ticket, title: 'Gutschein erstellen', desc: 'Rabattcode oder Wertgutschein generieren' },
  { icon: MapPin, title: 'Lieferadresse ändern', desc: 'Versandadresse für aktive Bestellung anpassen' },
  { icon: Package, title: 'Ersatzlieferung senden', desc: 'Neuen Versand für fehlende/falsche Artikel' },
  { icon: PackageX, title: 'Retoure einleiten', desc: 'Rücksendung für den Kunden starten' },
];

function ActionCard({ icon: Icon, title, desc }) {
  const [hov, setHov] = useState(false);
  return (
    <button
      onMouseEnter={() => setHov(true)}
      onMouseLeave={() => setHov(false)}
      style={{
        display: 'flex', alignItems: 'flex-start', gap: 10, width: '100%',
        padding: '10px 12px', borderRadius: 8, cursor: 'pointer',
        border: '1px solid #E2E8F0', background: hov ? '#F8FAFC' : '#FFFFFF',
        borderLeft: hov ? '3px solid #334155' : '1px solid #E2E8F0',
        paddingLeft: hov ? 10 : 12,
        transition: 'all 100ms', textAlign: 'left',
      }}
    >
      <Icon size={18} color="#64748B" strokeWidth={1.7} style={{ flexShrink: 0, marginTop: 1 }} />
      <div>
        <div style={{ fontSize: 13, fontWeight: 500, color: '#1E293B', lineHeight: 1.3 }}>{title}</div>
        <div style={{ fontSize: 11, color: '#94A3B8', lineHeight: 1.3, marginTop: 2 }}>{desc}</div>
      </div>
    </button>
  );
}

const LABEL = { fontSize: 10, fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em', color: '#94A3B8', marginBottom: 8 };

export default function SidebarAktionen() {
  return (
    <div style={{ padding: '0 16px' }}>
      <div style={LABEL}>Aktionen</div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
        {actions.map(a => <ActionCard key={a.title} icon={a.icon} title={a.title} desc={a.desc} />)}
      </div>
    </div>
  );
}