import React, { useState } from 'react';
import { AlertTriangle, AlertCircle, Clock, RotateCcw, ChevronRight } from 'lucide-react';

const urgentItems = [
  { type: 'urgent', icon: AlertTriangle, label: '3 Tickets warten seit über 24h', detail: 'Ältestes: vor 2 Tagen' },
  { type: 'escalation', icon: AlertCircle, label: '2 Eskalationen offen', detail: 'Zuletzt eskaliert: vor 1 Stunde' },
  { type: 'retouren', icon: RotateCcw, label: '5 neue Retouren eingegangen', detail: 'Heute, 09:14 Uhr' },
  { type: 'other', icon: Clock, label: 'KI-Modell Update bereit', detail: 'Verfügbar seit gestern' },
];

const styles = {
  urgent: { bg: '#FFF7ED', color: '#EA580C' },
  escalation: { bg: '#FEF2F2', color: '#DC2626' },
  retouren: { bg: '#EFF6FF', color: '#2563EB' },
  other: { bg: '#F3F4F6', color: '#6B7280' },
};

function UrgentRow({ icon: Icon, label, detail, type, isLast }) {
  const [hov, setHov] = useState(false);
  const s = styles[type];
  return (
    <div
      onMouseEnter={() => setHov(true)}
      onMouseLeave={() => setHov(false)}
      style={{
        display: 'flex', alignItems: 'center', gap: 12,
        padding: '12px 4px',
        borderBottom: isLast ? 'none' : '1px solid #F3F4F6',
        cursor: 'pointer',
        background: hov ? '#F9FAFB' : 'transparent',
        borderRadius: 6,
        transition: 'background 0.1s',
      }}
    >
      <div style={{ width: 34, height: 34, borderRadius: '50%', background: s.bg, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
        <Icon size={15} color={s.color} strokeWidth={2} />
      </div>
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ fontSize: 13, fontWeight: 500, color: '#1A1F36', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{label}</div>
        <div style={{ fontSize: 11, color: '#9CA3AF', marginTop: 2 }}>{detail}</div>
      </div>
      <ChevronRight size={14} color="#D1D5DB" style={{ flexShrink: 0 }} />
    </div>
  );
}

export default function ActionsList() {
  return (
    <div>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 }}>
        <span style={{ fontSize: 16, fontWeight: 600, color: '#1A1F36' }}>Handlungsbedarf</span>
        <span style={{ fontSize: 13, fontWeight: 400, color: '#6366F1', cursor: 'pointer' }}>Anzeigen</span>
      </div>
      <div>
        {urgentItems.map((item, idx) => (
          <UrgentRow key={idx} {...item} isLast={idx === urgentItems.length - 1} />
        ))}
      </div>
    </div>
  );
}