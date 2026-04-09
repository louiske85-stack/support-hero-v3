import React, { useState } from 'react';
import { RotateCcw, Ticket } from 'lucide-react';
import AccordionSection from './AccordionSection';
import ShopifyLogo from './ShopifyLogo';

function ActionBtn({ icon: Icon, label }) {
  const [hov, setHov] = useState(false);
  return (
    <button
      onMouseEnter={() => setHov(true)}
      onMouseLeave={() => setHov(false)}
      style={{
        flex: 1, display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: 6,
        padding: '7px 10px', borderRadius: 8,
        border: '1px solid #E2E8F0', cursor: 'pointer',
        background: hov ? '#F8FAFC' : '#FFFFFF',
        color: '#334155', fontSize: 12, fontWeight: 500,
        transition: 'background 100ms',
      }}
    >
      <Icon size={14} strokeWidth={1.8} />
      {label}
    </button>
  );
}

export default function ShopifyActions() {
  return (
    <AccordionSection title="Shopify Aktionen" iconElement={<ShopifyLogo size={16} />}>
      <div style={{ display: 'flex', gap: 8 }}>
        <ActionBtn icon={RotateCcw} label="Erstattung" />
        <ActionBtn icon={Ticket} label="Gutschein" />
      </div>
    </AccordionSection>
  );
}