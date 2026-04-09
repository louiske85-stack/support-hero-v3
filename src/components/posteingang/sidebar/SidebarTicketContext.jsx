import React from 'react';
import { Clock } from 'lucide-react';

function Cell({ label, children }) {
  return (
    <div>
      <div style={{ fontSize: 10, color: '#94A3B8', marginBottom: 2 }}>{label}</div>
      <div style={{ fontSize: 12, color: '#1E293B' }}>{children}</div>
    </div>
  );
}

export default function SidebarTicketContext({ conversation }) {
  const c = conversation;
  const statusColor = c?.status === 'open' ? '#16A34A' : '#94A3B8';
  const statusLabel = c?.status === 'open' ? 'Offen' : 'Geschlossen';
  const channel = c?.channel === 'email' ? 'E-Mail' : 'Live-Chat';
  const assignee = c?.assignedTo === 'me' ? 'Mir' : null;
  const ticketNr = c?.ticketNr || '—';

  const created = c?.timestamp
    ? new Date(c.timestamp).toLocaleDateString('de-DE', { day: '2-digit', month: '2-digit', year: 'numeric' })
    : '—';

  return (
    <div style={{ padding: '0 16px' }}>
      <div style={{
        background: '#F8FAFC', border: '1px solid #E2E8F0', borderRadius: 10,
        padding: 12,
      }}>
        {/* 2x3 grid */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px 16px' }}>
          <Cell label="Status">
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}>
              <span style={{ width: 6, height: 6, borderRadius: '50%', background: statusColor, flexShrink: 0 }} />
              {statusLabel}
            </span>
          </Cell>
          <Cell label="Priorität">Normal</Cell>
          <Cell label="Kanal">{channel}</Cell>
          <Cell label="Zugewiesen">
            {assignee
              ? <span>{assignee}</span>
              : <span style={{ color: '#94A3B8', fontStyle: 'italic' }}>—</span>
            }
          </Cell>
          <Cell label="Ticket-Nr">#{ticketNr}</Cell>
          <Cell label="Erstellt">{created}</Cell>
        </div>

        {/* SLA bar */}
        <div style={{ marginTop: 10, borderTop: '1px solid #E2E8F0', paddingTop: 8 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 4 }}>
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4, fontSize: 11, color: '#64748B' }}>
              <Clock size={14} color="#64748B" strokeWidth={1.8} />
              Antwort fällig in 4h 23min
            </span>
          </div>
          <div style={{ height: 3, background: '#E2E8F0', borderRadius: 2, overflow: 'hidden' }}>
            <div style={{ height: '100%', width: '62%', background: '#334155', borderRadius: 2 }} />
          </div>
        </div>
      </div>
    </div>
  );
}