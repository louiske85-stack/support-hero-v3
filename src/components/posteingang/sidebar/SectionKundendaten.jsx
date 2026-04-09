import React, { useState } from 'react';
import { Copy, Check, User } from 'lucide-react';
import SidebarAccordion from './SidebarAccordion';

function StatCard({ label, value }) {
  return (
    <div style={{
      flex: 1, background: '#F8FAFC', borderRadius: 6,
      padding: '8px 12px',
    }}>
      <div style={{ fontSize: 10, fontWeight: 600, color: '#94A3B8', textTransform: 'uppercase', letterSpacing: 0.5, lineHeight: 1 }}>
        {label}
      </div>
      <div style={{ fontSize: 13, fontWeight: 600, color: '#1E293B', marginTop: 4, lineHeight: 1 }}>
        {value}
      </div>
    </div>
  );
}

function InfoRow({ label, value }) {
  return (
    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
      <span style={{ fontSize: 11, color: '#94A3B8' }}>{label}</span>
      <span style={{ fontSize: 11, color: '#334155' }}>{value}</span>
    </div>
  );
}

export default function SectionKundendaten({ conversation }) {
  const [copied, setCopied] = useState(false);
  const name = conversation?.customerName || 'Lisa Müller';
  const email = conversation?.customerEmail || 'lisa.mueller@gmail.com';
  const initials = name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);

  const handleCopy = () => {
    navigator.clipboard.writeText(email);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  return (
    <SidebarAccordion title="Kundendaten" icon={<User size={14} color="#94A3B8" strokeWidth={1.5} />}>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
        {/* Customer header */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <div style={{
            width: 36, height: 36, borderRadius: '50%', background: '#F1F5F9',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontSize: 12, fontWeight: 600, color: '#64748B', flexShrink: 0,
          }}>
            {initials}
          </div>
          <div style={{ minWidth: 0 }}>
            <div style={{ fontSize: 14, fontWeight: 600, color: '#1E293B', lineHeight: 1.2 }}>{name}</div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 4, marginTop: 2 }}>
              <a
                href={`mailto:${email}`}
                style={{ fontSize: 12, color: '#64748B', textDecoration: 'none', lineHeight: 1.2 }}
                onMouseEnter={e => (e.target.style.textDecoration = 'underline')}
                onMouseLeave={e => (e.target.style.textDecoration = 'none')}
              >
                {email}
              </a>
              <button
                onClick={handleCopy}
                style={{ background: 'none', border: 'none', cursor: 'pointer', padding: 1, display: 'flex', flexShrink: 0 }}
              >
                {copied
                  ? <Check size={11} color="#64748B" strokeWidth={2} />
                  : <Copy size={11} color="#CBD5E1" strokeWidth={1.5} />
                }
              </button>
            </div>
          </div>
        </div>

        {/* Stats row */}
        <div style={{ display: 'flex', gap: 8 }}>
          <StatCard label="CLTV" value="62.80 EUR" />
          <StatCard label="Bestellungen" value="3" />
        </div>

        {/* Quick info rows */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
          <InfoRow label="Sprache" value="Deutsch" />
          <InfoRow label="Erstellt" value="15.03.2024" />
          <InfoRow label="Letzter Kontakt" value="vor 2 Tagen" />
        </div>
      </div>
    </SidebarAccordion>
  );
}