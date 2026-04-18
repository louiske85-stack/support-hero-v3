import React, { useState } from 'react';
import { Globe } from 'lucide-react';

export default function DetailDomainChips({ scannedDomains, activeDomain, onSelectDomain }) {
  if (!scannedDomains || scannedDomains.length <= 1) return null;

  const sorted = [...scannedDomains].sort((a, b) => (b.is_main ? 1 : 0) - (a.is_main ? 1 : 0) || b.qa_count - a.qa_count);

  return (
    <div style={{ background: '#FFF', border: '1px solid #E2E8F0', borderRadius: 12, boxShadow: '0 1px 3px rgba(0,0,0,0.04)', padding: '16px 20px', marginBottom: 16 }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 12 }}>
        <Globe size={14} color="#94A3B8" />
        <span style={{ fontSize: 13, fontWeight: 600, color: '#64748B', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
          Gescannte Domains ({scannedDomains.length})
        </span>
      </div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
        {/* All domains filter */}
        <DomainRow
          label="Alle Domains"
          pages={scannedDomains.reduce((s, d) => s + (d.page_count || 0), 0)}
          qa={scannedDomains.reduce((s, d) => s + (d.qa_count || 0), 0)}
          active={!activeDomain}
          onClick={() => onSelectDomain(null)}
        />
        {sorted.map(d => (
          <DomainRow
            key={d.domain}
            label={d.domain}
            pages={d.page_count}
            qa={d.qa_count}
            isMain={d.is_main}
            active={activeDomain === d.domain}
            onClick={() => onSelectDomain(d.domain)}
          />
        ))}
      </div>
    </div>
  );
}

function DomainRow({ label, pages, qa, isMain, active, onClick }) {
  const [hov, setHov] = useState(false);
  return (
    <div
      onClick={onClick}
      onMouseEnter={() => setHov(true)}
      onMouseLeave={() => setHov(false)}
      style={{
        display: 'flex', alignItems: 'center', gap: 10, padding: '8px 12px', borderRadius: 8, cursor: 'pointer',
        background: active ? '#EEF2FF' : (hov ? '#F8FAFC' : 'transparent'),
        border: active ? '1px solid #C7D2FE' : '1px solid transparent',
        transition: 'all 100ms',
      }}
    >
      <span style={{ flex: 1, fontSize: 13, fontWeight: active ? 600 : 400, color: active ? '#645CFF' : '#1E293B' }}>
        {label}
        {isMain && <span style={{ fontSize: 11, color: '#94A3B8', marginLeft: 6 }}>(Hauptdomain)</span>}
      </span>
      <span style={{ fontSize: 12, color: '#94A3B8', background: '#F1F5F9', padding: '2px 8px', borderRadius: 99 }}>
        {pages} Seiten
      </span>
      <span style={{ fontSize: 12, color: '#645CFF', background: '#EEF2FF', padding: '2px 8px', borderRadius: 99 }}>
        {qa} Q&A
      </span>
    </div>
  );
}