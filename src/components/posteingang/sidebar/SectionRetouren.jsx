import React, { useState, useMemo } from 'react';
import { Undo2, Package, Copy, Check } from 'lucide-react';
import { toast } from 'sonner';
import SidebarAccordion from './SidebarAccordion';

function ActionPill({ label, hoverColor, onClick }) {
  const [hov, setHov] = useState(false);
  return (
    <button
      onClick={onClick}
      onMouseEnter={() => setHov(true)} onMouseLeave={() => setHov(false)}
      style={{
        display: 'inline-flex', alignItems: 'center', gap: 4,
        padding: '5px 12px', borderRadius: 9999,
        border: `1px solid ${hov ? '#CBD5E1' : '#E2E8F0'}`,
        background: hov ? '#F8FAFC' : '#FFFFFF',
        fontSize: 11, fontWeight: 500,
        color: hov ? (hoverColor || '#6366F1') : '#64748B',
        cursor: 'pointer',
        transition: 'background 120ms, border-color 120ms, color 120ms',
        lineHeight: 1,
        fontFamily: 'inherit',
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
        <button
          onClick={handleCopy}
          aria-label={copied ? 'Kopiert' : `${label} kopieren`}
          style={{ background: 'none', border: 'none', cursor: 'pointer', padding: 1, display: 'flex', flexShrink: 0 }}
        >
          {copied ? <Check size={9} color="#64748B" strokeWidth={2} /> : <Copy size={9} color="#94A3B8" strokeWidth={1.5} />}
        </button>
      )}
    </div>
  );
}

function ReturnCard({ ret, onApprove, onReject }) {
  const [expanded, setExpanded] = useState(false);
  const [hov, setHov] = useState(false);

  const divider = <div style={{ height: 1, background: '#F1F5F9' }} />;

  return (
    <div
      onMouseEnter={() => setHov(true)} onMouseLeave={() => setHov(false)}
      style={{
        background: '#FFFFFF', borderRadius: 8,
        border: `1px solid ${hov ? '#CBD5E1' : '#E2E8F0'}`,
        transition: 'border-color 120ms',
      }}
    >
      <div
        onClick={() => setExpanded(!expanded)}
        role="button"
        tabIndex={0}
        aria-expanded={expanded}
        onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); setExpanded(v => !v); } }}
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
              <span style={{ fontSize: 12, color: '#334155', flexShrink: 0, fontVariantNumeric: 'tabular-nums' }}>{ret.product.qty}× {ret.product.price}</span>
            </div>
          </div>

          {divider}

          <div style={{ padding: '8px 12px' }}>
            <DetailRow label="Grund:" value={ret.reason} />
            <DetailRow label="Erstattung:" value={ret.refundMethod} />
            <DetailRow label="Tracking:" value={`${ret.tracking.carrier} · ${ret.tracking.code}`} copyable />
          </div>

          {divider}

          <div style={{
            padding: '10px 12px',
            display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8,
            flexWrap: 'wrap',
          }}>
            <ActionPill label="Retoure genehmigen" onClick={() => onApprove?.(ret)} />
            <ActionPill label="Retoure ablehnen" hoverColor="#EF4444" onClick={() => onReject?.(ret)} />
          </div>
        </>
      )}
    </div>
  );
}

// Deterministische Retoure pro Kunde — damit verschiedene Kunden verschiedene
// Retouren sehen (oder keine, wenn der Hash-Bit sagt "kein Rückgabe-Thema").
function hash(s) { let h = 0; for (let i = 0; i < (s || '').length; i++) h = ((h << 5) - h) + s.charCodeAt(i); return Math.abs(h); }

function deriveReturnForCustomer(conversation) {
  if (conversation?.returnData) return conversation.returnData;
  const subject = (conversation?.subject || '').toLowerCase();
  const isReturnTopic = subject.includes('retour') || subject.includes('rücker') || subject.includes('falsch') || subject.includes('umtausch');
  if (!isReturnTopic) return null;

  const seed = conversation?.customerEmail || conversation?.customerName || 'default';
  const h = hash(seed);
  const pad = n => String(n).padStart(2, '0');
  const daysAgo = (d) => {
    const dt = new Date(Date.now() - d * 86400000);
    return `${pad(dt.getDate())}.${pad(dt.getMonth() + 1)}.${dt.getFullYear()}`;
  };
  const products = [
    { name: 'Rote Hose Größe L', qty: 1, price: '32,80 €' },
    { name: 'Blaue Jacke Größe M', qty: 1, price: '89,00 €' },
    { name: 'Vitamin C Cream 50ml', qty: 1, price: '34,90 €' },
    { name: 'Arctic Pro Winterjacke', qty: 1, price: '149,00 €' },
  ];
  const product = products[h % products.length];
  const amount = product.price;
  const carriers = ['DHL Retoure', 'DPD Retoure', 'Hermes Retoure'];
  return {
    id: `R-${4000 + (h % 999)}`,
    orderId: `#${5000 + (h % 9000)}`,
    date: daysAgo(1 + (h % 10)),
    status: 'In Bearbeitung',
    amount,
    reason: ['Falscher Artikel erhalten', 'Passt nicht', 'Nicht wie beschrieben', 'Beschädigt angekommen'][h % 4],
    refundMethod: 'Originalzahlungsmethode',
    tracking: { carrier: carriers[h % carriers.length], code: `DE${String(h).padStart(12, '0').slice(0, 12)}` },
    product,
  };
}

export default function SectionRetouren({ conversation }) {
  const ret = useMemo(() => deriveReturnForCustomer(conversation), [conversation?.customerEmail, conversation?.customerName, conversation?.subject]);
  const [approved, setApproved] = useState(null); // 'approved' | 'rejected' | null

  const handleApprove = (r) => {
    setApproved('approved');
    toast.success(`Retoure ${r.id} genehmigt — Erstattung wird vorbereitet`);
  };
  const handleReject = (r) => {
    setApproved('rejected');
    toast.success(`Retoure ${r.id} abgelehnt — Kunde wird benachrichtigt`);
  };

  // Wenn keine Retoure: Section trotzdem anzeigen, aber mit leerem State (nicht hardcoded "1").
  const count = ret ? 1 : 0;

  return (
    <SidebarAccordion
      title={<>Retouren {count > 0 && <span style={{ fontSize: 12, color: '#94A3B8', fontWeight: 400 }}>({count})</span>}</>}
      defaultOpen={false}
      icon={<Undo2 size={14} color="#94A3B8" strokeWidth={1.8} />}
    >
      <div style={{ padding: '8px 12px 12px' }}>
        {ret ? (
          <ReturnCard
            ret={approved ? { ...ret, status: approved === 'approved' ? 'Genehmigt' : 'Abgelehnt' } : ret}
            onApprove={handleApprove}
            onReject={handleReject}
          />
        ) : (
          <div style={{ fontSize: 12, color: '#94A3B8', padding: '4px 2px' }}>
            Keine Retouren für diesen Kunden.
          </div>
        )}
      </div>
    </SidebarAccordion>
  );
}
