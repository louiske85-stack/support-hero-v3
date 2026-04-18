import React from 'react';

const card = {
  flex: 1,
  background: '#FFFFFF',
  border: '1px solid #E2E8F0',
  borderRadius: 10,
  boxShadow: '0 1px 3px rgba(0,0,0,0.04)',
  padding: '16px 20px',
};
const label = { fontSize: 11, fontWeight: 600, color: '#94A3B8', textTransform: 'uppercase', letterSpacing: '0.5px', marginBottom: 6 };
const value = { fontSize: 24, fontWeight: 700, color: '#1E293B', lineHeight: 1.2 };

export default function DatenquellenKpiBar({ sources }) {
  const activeCount = sources.filter(s => s.status === 'active').length;
  const errorCount = sources.filter(s => s.status === 'error').length;
  const totalQuestions = sources.reduce((s, r) => s + r.questions, 0);

  return (
    <div style={{ display: 'flex', gap: 12 }}>
      <div style={card}>
        <div style={label}>Quellen</div>
        <div style={value}>{sources.length}</div>
      </div>
      <div style={card}>
        <div style={label}>Fragen extrahiert</div>
        <div style={value}>{totalQuestions}</div>
      </div>
      <div style={card}>
        <div style={label}>Letztes Update</div>
        <div style={value}>Heute, 14:30</div>
      </div>
      <div style={card}>
        <div style={label}>Status</div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 14, fontWeight: 500, color: '#1E293B', marginTop: 2 }}>
          <span style={{ width: 6, height: 6, borderRadius: '50%', background: '#22C55E', flexShrink: 0 }} />
          {activeCount} aktiv
        </div>
        {errorCount > 0 && (
          <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 13, fontWeight: 400, color: '#F59E0B', marginTop: 4 }}>
            <span style={{ width: 6, height: 6, borderRadius: '50%', background: '#F59E0B', flexShrink: 0 }} />
            {errorCount} Fehler
          </div>
        )}
      </div>
    </div>
  );
}