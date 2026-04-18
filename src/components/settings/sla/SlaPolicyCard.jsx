import React from 'react';
import { GripVertical, Pencil, Trash2 } from 'lucide-react';

const PRIO_COLORS = {
  urgent: '#EF4444',
  high: '#F59E0B',
  medium: '#645CFF',
  low: '#94A3B8',
};

const PRIO_LABELS = { urgent: 'Urgent', high: 'High', medium: 'Medium', low: 'Low' };

function TimeBadge({ label, firstReply, resolution, color }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 2 }}>
      <div style={{ width: 8, height: 8, borderRadius: '50%', background: color }} />
      <span style={{ fontSize: 10, color: '#94A3B8', fontWeight: 500 }}>{label}</span>
      <span style={{ fontSize: 12, fontWeight: 600, color: '#0F172A' }}>{firstReply}</span>
      <span style={{ fontSize: 10, color: '#64748B' }}>{resolution}</span>
    </div>
  );
}

export default function SlaPolicyCard({ policy, onEdit, onDelete, dragHandleProps }) {
  const p = policy;
  return (
    <div style={{
      background: '#FFF', border: '1px solid #E2E8F0', borderRadius: 8, padding: '16px 20px',
      display: 'flex', alignItems: 'center', gap: 16, marginBottom: 8,
    }}>
      <div {...(dragHandleProps || {})} style={{ cursor: 'grab', color: '#CBD5E1' }}>
        <GripVertical size={16} />
      </div>
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4 }}>
          <span style={{ fontSize: 14, fontWeight: 600, color: '#0F172A' }}>{p.name}</span>
          {p.isFallback && (
            <span style={{ fontSize: 10, fontWeight: 600, padding: '2px 6px', borderRadius: 4, background: '#FEF3C7', color: '#92400E' }}>Fallback</span>
          )}
          {p.businessHours && (
            <span style={{ fontSize: 10, fontWeight: 500, padding: '2px 6px', borderRadius: 4, background: '#F1F5F9', color: '#64748B' }}>BH</span>
          )}
        </div>
        {p.description && <p style={{ fontSize: 12, color: '#64748B', margin: 0 }}>{p.description}</p>}
      </div>
      <div style={{ display: 'flex', gap: 16 }}>
        {['urgent', 'high', 'medium', 'low'].map(prio => (
          <TimeBadge key={prio} label={PRIO_LABELS[prio]} color={PRIO_COLORS[prio]}
            firstReply={p.targets?.[prio]?.firstReply || '—'}
            resolution={p.targets?.[prio]?.resolution || '—'} />
        ))}
      </div>
      <div style={{ display: 'flex', gap: 4 }}>
        <button onClick={() => onEdit(p)} style={{ padding: 6, background: 'none', border: 'none', cursor: 'pointer', color: '#94A3B8', borderRadius: 4 }}>
          <Pencil size={14} />
        </button>
        <button onClick={() => onDelete(p)} style={{ padding: 6, background: 'none', border: 'none', cursor: 'pointer', color: '#94A3B8', borderRadius: 4 }}>
          <Trash2 size={14} />
        </button>
      </div>
    </div>
  );
}