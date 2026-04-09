import React, { useState } from 'react';
import { Copy, Check } from 'lucide-react';

export default function SidebarCustomerHeader({ conversation }) {
  const [copied, setCopied] = useState(false);
  const name = conversation?.customerName || 'Kunde';
  const email = conversation?.customerEmail || '';
  const initials = name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);

  const copyEmail = () => {
    navigator.clipboard.writeText(email);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  const stats = [
    { label: 'Kundenwert', value: '€0.00' },
    { label: 'Bestellungen', value: '0' },
    { label: 'Tickets', value: '3' },
  ];

  return (
    <div style={{ padding: '14px 16px', borderBottom: '1px solid #E2E8F0' }}>
      {/* Avatar + Name row */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
        <div style={{
          width: 36, height: 36, borderRadius: '50%', background: '#F1F5F9',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          fontSize: 13, fontWeight: 600, color: '#334155', flexShrink: 0,
        }}>
          {initials}
        </div>
        <div style={{ minWidth: 0, flex: 1 }}>
          <div style={{ fontSize: 14, fontWeight: 600, color: '#1E293B', lineHeight: 1.3, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
            {name}
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 3, marginTop: 1 }}>
            <span style={{ fontSize: 12, color: '#64748B', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{email}</span>
            <button onClick={copyEmail} style={{ background: 'none', border: 'none', cursor: 'pointer', padding: 1, display: 'flex', flexShrink: 0 }}>
              {copied
                ? <Check size={11} color="#16A34A" strokeWidth={2} />
                : <Copy size={11} color="#94A3B8" strokeWidth={1.8} />
              }
            </button>
          </div>
        </div>
      </div>

      {/* Micro stats row */}
      <div style={{ display: 'flex', alignItems: 'center', marginTop: 12, gap: 0 }}>
        {stats.map((s, i) => (
          <React.Fragment key={s.label}>
            {i > 0 && <div style={{ width: 1, height: 24, background: '#E2E8F0', flexShrink: 0 }} />}
            <div style={{ flex: 1, textAlign: 'center' }}>
              <div style={{ fontSize: 10, color: '#94A3B8', lineHeight: 1.2 }}>{s.label}</div>
              <div style={{ fontSize: 13, fontWeight: 600, color: '#1E293B', lineHeight: 1.4 }}>{s.value}</div>
            </div>
          </React.Fragment>
        ))}
      </div>
    </div>
  );
}