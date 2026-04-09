import React from 'react';
import { FileText } from 'lucide-react';
import AccordionSection from './AccordionSection';
import { formatFullTimestamp } from '../inboxDemoData';

function StatusBadge({ status }) {
  const isOpen = status === 'open';
  return (
    <span style={{
      display: 'inline-flex', alignItems: 'center', gap: 4,
      fontSize: 12, fontWeight: 500, padding: '2px 8px', borderRadius: 9999,
      background: isOpen ? '#F0FDF4' : '#F1F5F9',
      color: isOpen ? '#16A34A' : '#64748B',
    }}>
      <span style={{
        width: 6, height: 6, borderRadius: '50%',
        background: isOpen ? '#16A34A' : '#94A3B8',
      }} />
      {isOpen ? 'Offen' : 'Geschlossen'}
    </span>
  );
}

function PriorityBadge({ priority }) {
  const map = {
    low: { bg: '#F1F5F9', color: '#64748B', label: 'Niedrig' },
    medium: { bg: '#F1F5F9', color: '#334155', label: 'Normal' },
    high: { bg: '#FFF7ED', color: '#EA580C', label: 'Hoch' },
    urgent: { bg: '#FEF2F2', color: '#DC2626', label: 'Dringend' },
  };
  const p = map[priority] || map.medium;
  return (
    <span style={{
      fontSize: 12, fontWeight: 500, padding: '2px 8px', borderRadius: 9999,
      background: p.bg, color: p.color,
    }}>
      {p.label}
    </span>
  );
}

function Row({ label, children }) {
  return (
    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '6px 0' }}>
      <span style={{ fontSize: 12, color: '#64748B' }}>{label}</span>
      <span style={{ fontSize: 12, color: '#1E293B', fontWeight: 500 }}>{children}</span>
    </div>
  );
}

export default function TicketDetails({ conversation }) {
  const c = conversation;
  return (
    <AccordionSection title="Ticket-Details" icon={FileText}>
      <Row label="Ticket-Nr">#{c.ticketNr}</Row>
      <Row label="Kanal">{c.channel === 'email' ? 'E-Mail' : 'Live-Chat'}</Row>
      <Row label="Status"><StatusBadge status={c.status} /></Row>
      <Row label="Priorität"><PriorityBadge priority={c.priority || 'medium'} /></Row>
      <Row label="Zugewiesen">
        {c.assignedTo === 'me'
          ? <span style={{ fontWeight: 500 }}>Mir zugewiesen</span>
          : <span style={{ color: '#94A3B8', fontStyle: 'italic', fontWeight: 400 }}>Nicht zugewiesen</span>
        }
      </Row>
      <Row label="Erstellt">{formatFullTimestamp(c.timestamp)}</Row>
    </AccordionSection>
  );
}