import React, { useState } from 'react';
import { Package, Copy, Check, Pencil, RotateCcw, X } from 'lucide-react';

function ProductRow({ name, variant, qty, price }) {
  return (
    <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
      <div style={{
        width: 32, height: 32, borderRadius: 6, background: '#F1F5F9',
        display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0,
      }}>
        <Package size={13} color="#94A3B8" strokeWidth={1.5} />
      </div>
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ fontSize: 12, fontWeight: 600, color: '#1E293B', lineHeight: 1.2 }}>{name}</div>
        <div style={{ fontSize: 11, color: '#94A3B8', lineHeight: 1.2, marginTop: 1 }}>{variant}</div>
      </div>
      <span style={{ fontSize: 12, color: '#334155', flexShrink: 0 }}>{qty}× {price}</span>
    </div>
  );
}

function SumRow({ label, value, bold }) {
  return (
    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', padding: '1.5px 0' }}>
      <span style={{ fontSize: 11, color: bold ? '#64748B' : '#94A3B8' }}>{label}</span>
      <span style={{
        fontSize: bold ? 12 : 11, fontWeight: bold ? 600 : 400,
        color: bold ? '#1E293B' : '#334155',
      }}>{value}</span>
    </div>
  );
}

function ActionPill({ label, icon }) {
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
        color: '#64748B',
        cursor: 'pointer', transition: 'all 0.15s', lineHeight: 1,
      }}
    >
      <span style={{ fontSize: 10, color: '#94A3B8', display: 'flex' }}>{icon}</span>
      {label}
    </button>
  );
}

export default function OrderExpandedDetail({ order }) {
  const [copiedTrack, setCopiedTrack] = useState(false);
  const copyTracking = () => {
    navigator.clipboard.writeText(order.tracking);
    setCopiedTrack(true);
    setTimeout(() => setCopiedTrack(false), 1500);
  };

  const shortAddress = order.address
    ? order.address.split('\n').slice(1).join(', ')
    : '';

  const divider = <div style={{ height: 1, background: '#F1F5F9' }} />;

  return (
    <>
      {divider}

      {/* ZONE 2 — Artikel */}
      <div style={{ padding: '10px 12px', display: 'flex', flexDirection: 'column', gap: 6 }}>
        {order.products.map((p, i) => <ProductRow key={i} {...p} />)}
      </div>

      {divider}

      {/* ZONE 3 — Zusammenfassung */}
      <div style={{ padding: '8px 12px' }}>
        <SumRow label="Zwischensumme" value={order.subtotal} />
        {order.discount && <SumRow label="Rabatt" value={order.discount} />}
        <SumRow label="Gesamt" value={order.total} bold />
      </div>

      {(shortAddress || order.tracking) && (
        <>
          {divider}
          {/* ZONE 4 — Details */}
          <div style={{ padding: '8px 12px', display: 'flex', flexDirection: 'column', gap: 3 }}>
            {shortAddress && (
              <div style={{ display: 'flex', alignItems: 'center', gap: 4, fontSize: 11, color: '#94A3B8' }}>
                <span>📍</span>
                <span style={{ flex: 1, color: '#64748B' }}>{shortAddress}</span>
                <button style={{ background: 'none', border: 'none', cursor: 'pointer', padding: 1, display: 'flex' }}>
                  <Pencil size={9} color="#94A3B8" strokeWidth={1.5} />
                </button>
              </div>
            )}
            {order.tracking && (
              <div style={{ display: 'flex', alignItems: 'center', gap: 4, fontSize: 11, color: '#94A3B8' }}>
                <span>📦</span>
                <span style={{ flex: 1, color: '#64748B' }}>{order.carrier} · {order.tracking}</span>
                <button onClick={copyTracking} style={{ background: 'none', border: 'none', cursor: 'pointer', padding: 1, display: 'flex' }}>
                  {copiedTrack ? <Check size={9} color="#64748B" strokeWidth={2} /> : <Copy size={9} color="#94A3B8" strokeWidth={1.5} />}
                </button>
              </div>
            )}
          </div>
        </>
      )}

      {divider}

      {/* ZONE 5 — Aktionen */}
      <div style={{
        padding: '10px 12px 10px 12px',
        display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8,
        flexWrap: 'wrap',
        borderRadius: '0 0 7px 7px',
      }}>
        <ActionPill label="Erstatten" icon={<RotateCcw size={10} strokeWidth={1.8} />} />
        <ActionPill label="Stornieren" icon={<X size={10} strokeWidth={1.8} />} />
      </div>
    </>
  );
}