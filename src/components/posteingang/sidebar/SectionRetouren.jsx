import React, { useState } from 'react';
import { Undo2, Package, Copy, Check } from 'lucide-react';
import SidebarAccordion from './SidebarAccordion';

const demoReturn = {
  id: 'R-4201',
  orderId: '#52425',
  date: '28.03.2026',
  status: 'In Bearbeitung',
  amount: '32,80 €',
  reason: 'Falscher Artikel erhalten',
  refundMethod: 'Originalzahlungsmethode',
  tracking: { carrier: 'DHL Retoure', code: 'DE987654321' },
  product: { name: 'Rote Hose Größe L', qty: 1, price: '32,80 €' },
};

function ActionPill({ label, hoverColor }) {
  const [hov, setHov] = useState(false);
  return (
    <button
      onMouseEnter={() => setHov(true)} onMouseLeave={() => setHov(false)}
      style={{
        display: 'inline-flex', alignItems: 'center', gap: 4,
        padding: '5px 12px', borderRadius: 9999,
        border: `1px solid ${hov ? '#CBD5E1' : '#E2E8F0'}`,
        background: hov ? '#F8FAFC' : 'transparent',
        fontSize: 11, fontWeight: 500,
        color: hov ? (hoverColor || '#7C3AED') : '#64748B',
        cursor: 'pointer', transition: 'all 0.15s', lineHeight: 1,
      }}
    >
      {label}
    </button>
  );
}

function DetailRow({ label, value, copyable }) {
  const [copied, setCopied] = useState(false);
  const handleCopy = () => {
    navigator.clipboard.writeText(value);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 4, fontSize: 11, padding: '2px 0' }}>
      <span style={{ color: '#94A3B8', flexShrink: 0 }}>{label}</span>
      <span style={{ color: '#334155', flex: 1, minWidth: 0, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{value}</span>
      {copyable && (
        <button onClick={handleCopy} style={{ background: 'none', border: 'none', cursor: 'pointer', padding: 1, display: 'flex', flexShrink: 0 }}>
          {copied ? <Check size={9} color="#64748B" strokeWidth={2} /> : <Copy size={9} color="#94A3B8" strokeWidth={1.5} />}
        </button>
      )}
    </div>
  );
}

function ReturnCard({ ret }) {
  const [expanded, setExpanded] = useState(false);
  const [hov, setHov] = useState(false);

  const divider = <div style={{ height: 1, background: '#F1F5F9' }} />;

  return (
    <div
      onMouseEnter={() => setHov(true)} onMouseLeave={() => setHov(false)}
      style={{
        background: '#FFFFFF', borderRadius: 8,
        border: `1px solid ${hov ? '#CBD5E1' : '#E2E8F0'}`,
        transition: 'border-color 0.15s',
      }}
    >
      {/* Zone 1: Header */}
      <div
        onClick={() => setExpanded(!expanded)}
        style={{ padding: '10px 12px', cursor: 'pointer' }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
          <span style={{ fontSize: 12, fontWeight: 600, color: '#1E293B' }}>#{ret.id}</span>
          <span style={{ fontSize: 12, fontWeight: 600, color: '#1E293B' }}>{ret.amount}</span>
        </div>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', marginTop: 2 }}>
          <span style={{ fontSize: 11, color: '#94A3B8' }}>{ret.date}</span>
          <span style={{ fontSize: 11, color: '#94A3B8' }}>{ret.status}</span>
        </div>
      </div>

      {expanded && (
        <>
          {divider}

          {/* Zone 2: Artikel */}
          <div style={{ padding: '10px 12px' }}>
            <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
              <div style={{
                width: 32, height: 32, borderRadius: 6, background: '#F1F5F9',
                display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0,
              }}>
                <Package size={13} color="#94A3B8" strokeWidth={1.5} />
              </div>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ fontSize: 12, fontWeight: 600, color: '#1E293B', lineHeight: 1.2 }}>{ret.product.name}</div>
                <div style={{ fontSize: 11, color: '#94A3B8', lineHeight: 1.2, marginTop: 1 }}>Bestellung {ret.orderId}</div>
              </div>
              <span style={{ fontSize: 12, color: '#334155', flexShrink: 0 }}>{ret.product.qty}× {ret.product.price}</span>
            </div>
          </div>

          {divider}

          {/* Zone 3: Details */}
          <div style={{ padding: '8px 12px' }}>
            <DetailRow label="Grund:" value={ret.reason} />
            <DetailRow label="Erstattung:" value={ret.refundMethod} />
            <DetailRow label="Tracking:" value={`${ret.tracking.carrier} · ${ret.tracking.code}`} copyable />
          </div>

          {divider}

          {/* Zone 4: Actions */}
          <div style={{
            padding: '10px 12px',
            display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8,
            flexWrap: 'wrap',
          }}>
            <ActionPill label="Retoure genehmigen" />
            <ActionPill label="Retoure ablehnen" hoverColor="#EF4444" />
          </div>
        </>
      )}
    </div>
  );
}

export default function SectionRetouren() {
  return (
    <SidebarAccordion title={<>Retouren <span style={{ fontSize: 12, color: '#94A3B8', fontWeight: 400 }}>(1)</span></>} defaultOpen={false} icon={<Undo2 size={14} color="#94A3B8" strokeWidth={1.8} />}>
      <div style={{ padding: '8px 12px 12px' }}>
        <ReturnCard ret={demoReturn} />
      </div>
    </SidebarAccordion>
  );
}