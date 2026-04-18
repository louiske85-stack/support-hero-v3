import React, { useState } from 'react';
import { Plus, GripVertical } from 'lucide-react';
import SLAPolicySlideOver from './SLAPolicySlideOver';

const DEFAULT_POLICIES = [
  {
    id: 'p1', name: 'VIP Kunden', description: 'Kunden mit hohem Umsatz (>5.000€)', isFallback: false,
    times: { urgent: { first: '15m', resolve: '2h' }, high: { first: '30m', resolve: '4h' }, medium: { first: '1h', resolve: '8h' }, low: { first: '2h', resolve: '24h' } },
    businessHours: true, conditions: [{ field: 'Shopify CLTV (€)', operator: '>', value: '5000' }],
  },
  {
    id: 'p2', name: 'Standard', description: 'Greift wenn keine andere matcht', isFallback: true,
    times: { urgent: { first: '1h', resolve: '4h' }, high: { first: '2h', resolve: '8h' }, medium: { first: '4h', resolve: '24h' }, low: { first: '8h', resolve: '48h' } },
    businessHours: true, conditions: [],
  },
];

const PRIO_COLORS = { urgent: '#EF4444', high: '#F59E0B', medium: '#FBBF24', low: '#94A3B8' };

export default function SLAPoliciesSection({ config, onChange }) {
  const c = config || {};
  const policies = c.slaPolicies || DEFAULT_POLICIES;
  const [editPolicy, setEditPolicy] = useState(null);

  const updatePolicies = (next) => onChange({ ...c, slaPolicies: next });

  const handleSave = (policy) => {
    const idx = policies.findIndex(p => p.id === policy.id);
    const next = [...policies];
    if (idx >= 0) next[idx] = policy;
    else next.splice(next.length - 1, 0, { ...policy, id: 'p_' + Date.now() }); // before fallback
    updatePolicies(next);
    setEditPolicy(null);
  };

  const handleDelete = (id) => {
    updatePolicies(policies.filter(p => p.id !== id));
    setEditPolicy(null);
  };

  return (
    <div>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 8 }}>
        <h3 style={{ fontSize: 16, fontWeight: 600, color: '#0F172A' }}>SLA Policies</h3>
        <button onClick={() => setEditPolicy({ id: null, name: '', description: '', isFallback: false, times: { urgent: { first: '', resolve: '' }, high: { first: '', resolve: '' }, medium: { first: '', resolve: '' }, low: { first: '', resolve: '' } }, businessHours: true, conditions: [] })}
          style={{
            display: 'inline-flex', alignItems: 'center', gap: 6, padding: '7px 16px',
            fontSize: 13, fontWeight: 500, color: '#FFF', background: '#645CFF',
            border: 'none', borderRadius: 6, cursor: 'pointer',
          }}>
          <Plus size={14} /> Neue Policy
        </button>
      </div>
      <p style={{ fontSize: 13, color: '#64748B', marginBottom: 16 }}>
        Policies werden in Reihenfolge geprüft — erste passende Policy gewinnt.
      </p>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
        {policies.map((p, i) => (
          <PolicyRow key={p.id} policy={p} index={i} onClick={() => setEditPolicy(p)} />
        ))}
      </div>

      {/* Legend */}
      <div style={{ display: 'flex', gap: 16, marginTop: 14, flexWrap: 'wrap' }}>
        {Object.entries(PRIO_COLORS).map(([k, c]) => (
          <div key={k} style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
            <div style={{ width: 8, height: 8, borderRadius: '50%', background: c }} />
            <span style={{ fontSize: 11, color: '#94A3B8', textTransform: 'capitalize' }}>{k}</span>
          </div>
        ))}
        <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
          <span style={{ fontSize: 10, background: '#F1F5F9', borderRadius: 3, padding: '1px 5px', color: '#64748B', fontWeight: 600 }}>BH</span>
          <span style={{ fontSize: 11, color: '#94A3B8' }}>= Business Hours</span>
        </div>
      </div>

      {editPolicy && (
        <SLAPolicySlideOver
          policy={editPolicy}
          onSave={handleSave}
          onDelete={editPolicy.id && !editPolicy.isFallback ? () => handleDelete(editPolicy.id) : null}
          onClose={() => setEditPolicy(null)}
        />
      )}
    </div>
  );
}

function PolicyRow({ policy, index, onClick }) {
  const [hov, setHov] = useState(false);
  const p = policy;
  return (
    <div
      onClick={onClick}
      onMouseEnter={() => setHov(true)}
      onMouseLeave={() => setHov(false)}
      style={{
        display: 'flex', alignItems: 'center', gap: 12, padding: '14px 16px',
        background: hov ? '#FAFAFA' : '#FFF', border: '1px solid #E2E8F0', borderRadius: 8,
        cursor: 'pointer', transition: 'background 80ms',
      }}
    >
      <GripVertical size={14} color="#CBD5E1" style={{ flexShrink: 0, cursor: 'grab' }} />
      <span style={{ fontSize: 12, fontWeight: 600, color: '#94A3B8', width: 24 }}>#{index + 1}</span>
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 2 }}>
          <span style={{ fontSize: 14, fontWeight: 600, color: '#0F172A' }}>{p.name}</span>
          {p.isFallback && (
            <span style={{ fontSize: 10, fontWeight: 600, color: '#645CFF', background: '#F0EDFF', padding: '2px 8px', borderRadius: 4 }}>Fallback</span>
          )}
          {p.businessHours && (
            <span style={{ fontSize: 10, fontWeight: 600, color: '#64748B', background: '#F1F5F9', padding: '2px 5px', borderRadius: 3 }}>BH</span>
          )}
        </div>
        {p.description && <div style={{ fontSize: 12, color: '#64748B' }}>{p.description}</div>}
      </div>
      <div style={{ display: 'flex', gap: 6, flexShrink: 0, flexWrap: 'wrap' }}>
        {Object.entries(PRIO_COLORS).map(([k, color]) => {
          const t = p.times?.[k];
          if (!t?.first) return null;
          return (
            <span key={k} style={{
              fontSize: 10, fontWeight: 600, padding: '2px 6px', borderRadius: 4,
              color, background: color + '15', whiteSpace: 'nowrap',
            }}>
              {t.first} / {t.resolve}
            </span>
          );
        })}
      </div>
    </div>
  );
}