import React from 'react';
import { Clock } from 'lucide-react';

const LABEL = { fontSize: 10, fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em', color: '#94A3B8', marginBottom: 8 };

function Cell({ label, children }) {
  return (
    <div>
      <div style={{ fontSize: 10, color: '#94A3B8', marginBottom: 2 }}>{label}</div>
      <div style={{ fontSize: 12, color: '#1E293B' }}>{children}</div>
    </div>
  );
}

export default function SidebarTicketInfo({ conversation }) {
  const c = conversation;
  const statusColor = c?.status === 'open' ? '#16A34A' : '#94A3B8';
  const statusLabel = c?.status === 'open' ? 'Offen' : 'Geschlossen';
  const channel = c?.channel === 'email' ? 'E-Mail' : 'Live-Chat';

  return (
    <div style={{ padding: '0 16px' }}>
      <div style={LABEL}>Ticket</div>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px 16px' }}>
        <Cell label="Status">
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}>
            <span style={{ width: 6, height: 6, borderRadius: '50%', background: statusColor, flexShrink: 0 }} />
            {statusLabel}
          </span>
        </Cell>
        <Cell label="Priorität">Normal</Cell>
        <Cell label="Kanal">{channel}</Cell>
        <Cell label="Erstellt">03.04.2026</Cell>
      </div>
      {/* SLA */}
      <div style={{ marginTop: 10 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 4, fontSize: 11, color: '#64748B', marginBottom: 4 }}>
          <Clock size={13} color="#64748B" strokeWidth={1.8} />
          Antwort fällig in 4h 23min
        </div>
        <div style={{ height: 3, background: '#E2E8F0', borderRadius: 2, overflow: 'hidden' }}>
          <div style={{ height: '100%', width: '62%', background: '#334155', borderRadius: 2 }} />
        </div>
      </div>
    </div>
  );
}