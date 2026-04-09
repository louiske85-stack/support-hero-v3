import React, { useState } from 'react';
import { Copy, Check, User } from 'lucide-react';
import AccordionSection from './AccordionSection';

function MiniStat({ label, value }) {
  return (
    <div style={{
      flex: 1, background: '#F8FAFC', border: '1px solid #E2E8F0',
      borderRadius: 8, padding: '8px 10px', textAlign: 'center',
    }}>
      <div style={{ fontSize: 10, fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em', color: '#94A3B8', marginBottom: 2 }}>
        {label}
      </div>
      <div style={{ fontSize: 14, fontWeight: 600, color: '#1E293B' }}>{value}</div>
    </div>
  );
}

export default function CustomerProfile({ conversation }) {
  const [copied, setCopied] = useState(false);
  const name = conversation?.customerName || 'Kunde';
  const email = conversation?.customerEmail || '';
  const initials = name.split(' ').map(n => n[0]).join('').toUpperCase();

  const copyEmail = () => {
    navigator.clipboard.writeText(email);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  return (
    <AccordionSection title="Kundenprofil" icon={User}>
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8, paddingTop: 4 }}>
        <div style={{
          width: 48, height: 48, borderRadius: '50%', background: '#F1F5F9',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          fontSize: 16, fontWeight: 600, color: '#334155',
        }}>
          {initials}
        </div>
        <div style={{ textAlign: 'center' }}>
          <div style={{ fontSize: 14, fontWeight: 600, color: '#1E293B' }}>{name}</div>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 4, marginTop: 2 }}>
            <span style={{ fontSize: 13, color: '#64748B' }}>{email}</span>
            <button
              onClick={copyEmail}
              style={{ background: 'none', border: 'none', cursor: 'pointer', padding: 2, display: 'flex' }}
            >
              {copied
                ? <Check size={12} color="#16A34A" strokeWidth={2} />
                : <Copy size={12} color="#94A3B8" strokeWidth={1.8} />
              }
            </button>
          </div>
        </div>
        <div style={{ display: 'flex', gap: 8, width: '100%', marginTop: 4 }}>
          <MiniStat label="Kundenwert" value="€0.00" />
          <MiniStat label="Bestellungen" value="0" />
        </div>
      </div>
    </AccordionSection>
  );
}