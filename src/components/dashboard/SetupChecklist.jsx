import React from 'react';

const steps = [
  { label: 'Shopify-Integration', done: true },
  { label: 'E-Mail Weiterleitung', done: true },
  { label: 'KI-Training (Knowledge Base)', done: false },
  { label: 'Domain verifizieren', done: false },
];

function CheckIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none" style={{ flexShrink: 0 }}>
      <circle cx="8" cy="8" r="8" fill="#22C55E" />
      <path d="M4.5 8.2l2.2 2.2 4.8-4.8" stroke="#FFFFFF" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function EmptyCircle() {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none" style={{ flexShrink: 0 }}>
      <circle cx="8" cy="8" r="7" stroke="#D1D5DB" strokeWidth="1.5" fill="none" />
    </svg>
  );
}

export default function SetupChecklist() {
  const doneCount = steps.filter(s => s.done).length;
  const total = steps.length;
  const pct = (doneCount / total) * 100;

  return (
    <div>
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <span style={{ fontSize: 12, fontWeight: 500, color: '#6B7280' }}>Setup-Fortschritt</span>
        <span style={{ fontSize: 12, fontWeight: 500, color: '#6366F1' }}>{doneCount} / {total}</span>
      </div>

      {/* Progress bar */}
      <div style={{ height: 3, background: '#E5E7EB', borderRadius: 999, overflow: 'hidden', marginTop: 8, marginBottom: 16 }}>
        <div style={{
          height: '100%', width: `${pct}%`, borderRadius: 999,
          background: 'linear-gradient(90deg, #6366F1, #818CF8)',
        }} />
      </div>

      {/* Checklist */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
        {steps.map((step, i) => (
          <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            {step.done ? <CheckIcon /> : <EmptyCircle />}
            <span style={{
              fontSize: 12, fontWeight: 400,
              color: step.done ? '#374151' : '#9CA3AF',
            }}>
              {step.label}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}