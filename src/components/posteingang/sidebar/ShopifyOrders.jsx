import React from 'react';
import { ShoppingBag } from 'lucide-react';
import AccordionSection from './AccordionSection';
import ShopifyLogo from './ShopifyLogo';

export default function ShopifyOrders() {
  return (
    <AccordionSection title="Shopify Bestellungen" iconElement={<ShopifyLogo size={16} />}>
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', padding: '12px 0', gap: 4 }}>
        <ShoppingBag size={24} color="#CBD5E1" strokeWidth={1.5} />
        <span style={{ fontSize: 12, color: '#94A3B8' }}>Keine Bestellungen gefunden</span>
      </div>
    </AccordionSection>
  );
}