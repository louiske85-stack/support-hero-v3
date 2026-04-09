import React from 'react';
import { ShoppingBag } from 'lucide-react';

export default function OrderProductItem({ name, variant, qty, price }) {
  return (
    <div style={{ display: 'flex', gap: 10, alignItems: 'flex-start' }}>
      <div style={{
        width: 40, height: 40, borderRadius: 8, background: '#F1F5F9',
        border: '1px solid #E2E8F0', display: 'flex', alignItems: 'center',
        justifyContent: 'center', flexShrink: 0,
      }}>
        <ShoppingBag size={18} color="#94A3B8" strokeWidth={1.5} />
      </div>
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ fontSize: 12, fontWeight: 600, color: '#1E293B' }}>{name}</div>
        <div style={{ fontSize: 11, color: '#64748B', marginTop: 1 }}>{variant}</div>
      </div>
      <div style={{ textAlign: 'right', flexShrink: 0 }}>
        <div style={{ fontSize: 12, fontWeight: 500, color: '#1E293B' }}>{qty}x</div>
        <div style={{ fontSize: 12, fontWeight: 600, color: '#1E293B' }}>{price}</div>
      </div>
    </div>
  );
}