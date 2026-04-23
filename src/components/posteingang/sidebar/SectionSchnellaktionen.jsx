import React, { useState } from 'react';
import { Zap } from 'lucide-react';
import { toast } from 'sonner';
import SidebarAccordion from './SidebarAccordion';
import ShopifyLogo from './ShopifyLogo';

function ActionBtn({ icon: Icon, label, isImg, onClick }) {
  const [hov, setHov] = useState(false);
  return (
    <button
      onClick={onClick}
      onMouseEnter={() => setHov(true)}
      onMouseLeave={() => setHov(false)}
      style={{
        display: 'flex', alignItems: 'center', gap: 8,
        width: '100%', padding: '8px 10px',
        background: hov ? '#F8FAFC' : '#FFFFFF',
        border: '1px solid #E2E8F0',
        borderRadius: 8, cursor: 'pointer',
        transition: 'background 120ms, border-color 120ms',
        fontFamily: 'inherit',
      }}
    >
      {isImg ? <Icon size={14} /> : <Icon size={14} color={hov ? '#64748B' : '#94A3B8'} strokeWidth={1.5} />}
      <span style={{ fontSize: 12, fontWeight: 500, color: hov ? '#334155' : '#64748B' }}>
        {label}
      </span>
    </button>
  );
}

export default function SectionSchnellaktionen() {
  const handle = (action) => {
    toast.success(`${action} angestoßen`, {
      description: 'Die Aktion wurde in der Shopify-Warteschlange platziert.',
    });
  };

  return (
    <SidebarAccordion
      title="Schnellaktionen"
      icon={<Zap size={14} color="#94A3B8" strokeWidth={1.5} />}
      defaultOpen={true}
    >
      <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
        <ActionBtn icon={ShopifyLogo} label="Rabattcode erstellen" isImg onClick={() => handle('Rabattcode')} />
        <ActionBtn icon={ShopifyLogo} label="Gutschein erstellen" isImg onClick={() => handle('Gutschein')} />
        <ActionBtn icon={ShopifyLogo} label="Ersatzlieferung veranlassen" isImg onClick={() => handle('Ersatzlieferung')} />
      </div>
    </SidebarAccordion>
  );
}
