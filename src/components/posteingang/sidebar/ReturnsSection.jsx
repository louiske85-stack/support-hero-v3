import React from 'react';
import { PackageCheck } from 'lucide-react';
import AccordionSection from './AccordionSection';

export default function ReturnsSection() {
  return (
    <AccordionSection title="Retouren" icon={PackageCheck}>
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', padding: '12px 0', gap: 4 }}>
        <PackageCheck size={24} color="#CBD5E1" strokeWidth={1.5} />
        <span style={{ fontSize: 12, color: '#94A3B8' }}>Keine Retouren gefunden</span>
      </div>
    </AccordionSection>
  );
}