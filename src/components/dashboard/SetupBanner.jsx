import React, { useState } from 'react';
import { Check, X } from 'lucide-react';

const setupItems = [
  { label: 'Shop verbinden', done: true },
  { label: 'Retouren-Portal einrichten', done: true },
  { label: 'KI trainieren', done: false },
  { label: 'Go Live', done: false },
];

export default function SetupBanner() {
  const [dismissed, setDismissed] = useState(false);
  const doneCount = setupItems.filter(s => s.done).length;
  const total = setupItems.length;

  if (dismissed || doneCount === total) return null;

  return (
    <div style={{
      border: '1px solid #E5E7EB', borderRadius: 12, padding: '20px',
      background: '#FFFFFF', position: 'relative',
    }}>
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 14 }}>
        <span style={{ fontSize: 16, fontWeight: 600, color: '#1A1F36' }}>Setup abschließen</span>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <span style={{ fontSize: 13, fontWeight: 400, color: '#6B7280' }}>{doneCount}/{total} Schritte</span>
          <button
            onClick={() => setDismissed(true)}
            style={{
              background: 'none', border: 'none', cursor: 'pointer', padding: 4,
              borderRadius: 6, display: 'flex', alignItems: 'center', justifyContent: 'center',
            }}
            onMouseEnter={e => e.currentTarget.style.background = '#F3F4F6'}
            onMouseLeave={e => e.currentTarget.style.background = 'none'}
          >
            <X size={16} color="#9CA3AF" />
          </button>
        </div>
      </div>

      {/* Progress bar */}
      <div style={{ height: 4, background: '#E5E7EB', borderRadius: 999, overflow: 'hidden', marginBottom: 16 }}>
        <div style={{ height: '100%', width: `${(doneCount / total) * 100}%`, background: '#6366F1', borderRadius: 999, transition: 'width 0.3s' }} />
      </div>

      {/* Steps list */}
      <div>
        {setupItems.map((item, i) => (
          <div
            key={i}
            style={{
              display: 'flex', alignItems: 'center', gap: 12,
              padding: '11px 0',
              borderTop: i > 0 ? '1px solid #F3F4F6' : 'none',
            }}
          >
            {item.done ? (
              <div style={{ width: 22, height: 22, borderRadius: '50%', background: '#10B981', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                <Check size={12} color="white" strokeWidth={3} />
              </div>
            ) : (
              <div style={{ width: 22, height: 22, borderRadius: '50%', border: '2px solid #D1D5DB', flexShrink: 0 }} />
            )}
            <span style={{ flex: 1, fontSize: 14, fontWeight: 400, color: item.done ? '#6B7280' : '#1A1F36' }}>
              {item.label}
            </span>
            {item.done ? (
              <span style={{ fontSize: 13, fontWeight: 400, color: '#10B981' }}>Erledigt</span>
            ) : (
              <span style={{ fontSize: 13, fontWeight: 500, color: '#6366F1', cursor: 'pointer' }}>Starten →</span>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}