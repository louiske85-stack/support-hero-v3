import React, { useState } from 'react';
import { Plus } from 'lucide-react';
import PriorityRuleSlideOver from './PriorityRuleSlideOver';

const PRIO_COLORS = { urgent: '#EF4444', high: '#F59E0B', medium: '#FBBF24', low: '#94A3B8' };

const DEFAULT_RULES = [
  { id: 'r1', name: 'Hoher Kundenwert', description: 'CLTV über 5.000€', logic: 'and', conditions: [{ field: 'Shopify CLTV (€)', operator: '>', value: '5000' }], priority: 'urgent' },
  { id: 'r2', name: 'Stammkunden', description: 'Mehr als 10 Bestellungen', logic: 'and', conditions: [{ field: 'Bestellanzahl', operator: '>', value: '10' }], priority: 'high' },
];

export default function PriorityRulesSection({ config, onChange }) {
  const c = config || {};
  const rules = c.priorityRules || DEFAULT_RULES;
  const [editRule, setEditRule] = useState(null);

  const updateRules = (next) => onChange({ ...c, priorityRules: next });

  const handleSave = (rule) => {
    const idx = rules.findIndex(r => r.id === rule.id);
    const next = [...rules];
    if (idx >= 0) next[idx] = rule;
    else next.push({ ...rule, id: 'r_' + Date.now() });
    updateRules(next);
    setEditRule(null);
  };

  const handleDelete = (id) => {
    updateRules(rules.filter(r => r.id !== id));
    setEditRule(null);
  };

  return (
    <div>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 8 }}>
        <h3 style={{ fontSize: 16, fontWeight: 600, color: '#0F172A' }}>Priority Rules</h3>
        <button onClick={() => setEditRule({ id: null, name: '', description: '', logic: 'and', conditions: [{ field: 'Shopify CLTV (€)', operator: '>', value: '' }], priority: 'medium' })}
          style={{
            display: 'inline-flex', alignItems: 'center', gap: 6, padding: '7px 16px',
            fontSize: 13, fontWeight: 500, color: '#FFF', background: '#645CFF',
            border: 'none', borderRadius: 6, cursor: 'pointer',
          }}>
          <Plus size={14} /> Neue Rule
        </button>
      </div>
      <p style={{ fontSize: 13, color: '#64748B', marginBottom: 16 }}>
        Definiere Bedingungen für automatische Priorisierung
      </p>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
        {rules.map(r => (
          <RuleRow key={r.id} rule={r} onClick={() => setEditRule(r)} />
        ))}
        {rules.length === 0 && (
          <div style={{ textAlign: 'center', padding: 32, color: '#94A3B8', fontSize: 13 }}>Noch keine Rules definiert.</div>
        )}
      </div>

      {editRule && (
        <PriorityRuleSlideOver
          rule={editRule}
          onSave={handleSave}
          onDelete={editRule.id ? () => handleDelete(editRule.id) : null}
          onClose={() => setEditRule(null)}
        />
      )}
    </div>
  );
}

function RuleRow({ rule, onClick }) {
  const [hov, setHov] = useState(false);
  const color = PRIO_COLORS[rule.priority] || '#94A3B8';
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
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ fontSize: 14, fontWeight: 600, color: '#0F172A', marginBottom: 2 }}>{rule.name}</div>
        {rule.description && <div style={{ fontSize: 12, color: '#64748B' }}>{rule.description}</div>}
      </div>
      <span style={{
        fontSize: 11, fontWeight: 700, padding: '3px 10px', borderRadius: 4,
        color, background: color + '15', textTransform: 'uppercase',
      }}>
        {rule.priority}
      </span>
    </div>
  );
}