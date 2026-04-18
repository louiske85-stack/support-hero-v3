import React from 'react';

const typeColors = {
  websites: { bg: '#EEF2FF', text: '#645CFF', label: 'Website' },
  qna: { bg: '#F0FDF4', text: '#16A34A', label: 'Q&A' },
  csv: { bg: '#FEF9C3', text: '#A16207', label: 'CSV' },
  files: { bg: '#FFF7ED', text: '#EA580C', label: 'PDF' },
  pdf: { bg: '#FFF7ED', text: '#EA580C', label: 'PDF' },
  text: { bg: '#F8FAFC', text: '#64748B', label: 'Text' },
};

const statusColors = {
  'Aktiv': { bg: '#F0FDF4', text: '#16A34A', dot: '#22C55E' },
  'Inaktiv': { bg: '#F8FAFC', text: '#94A3B8', dot: '#94A3B8' },
  'Scannt...': { bg: '#EEF2FF', text: '#645CFF', dot: '#645CFF' },
  'Fehler': { bg: '#FEF2F2', text: '#EF4444', dot: '#EF4444' },
};

export function TypeBadge({ type }) {
  const c = typeColors[type] || typeColors.text;
  return (
    <span style={{ display: 'inline-flex', alignItems: 'center', padding: '3px 10px', borderRadius: 99, fontSize: 12, fontWeight: 500, background: c.bg, color: c.text }}>
      {c.label}
    </span>
  );
}

export function StatusBadge({ status }) {
  const c = statusColors[status] || statusColors['Aktiv'];
  return (
    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5, padding: '3px 10px', borderRadius: 99, fontSize: 12, fontWeight: 500, background: c.bg, color: c.text }}>
      <span style={{ width: 6, height: 6, borderRadius: '50%', background: c.dot }} />
      {status}
    </span>
  );
}