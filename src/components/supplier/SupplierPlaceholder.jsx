import React from 'react';
import { Package, MessageSquare, Settings } from 'lucide-react';

const TAB_META = {
  pakete:   { Icon: Package,       title: 'Pakete',        desc: 'Paket-Tracking, SLA-Übersicht und Ausnahmen verwalten.' },
  komm:     { Icon: MessageSquare, title: 'Kommunikation', desc: 'WhatsApp-Supplier-Gruppe und automatische Kunden-Mails.' },
  settings: { Icon: Settings,      title: 'Einstellungen', desc: 'SLA-Schwellen, Carrier-Verbindungen und Automatisierungen konfigurieren.' },
};

export default function SupplierPlaceholder({ tabKey }) {
  const meta = TAB_META[tabKey] || { Icon: Package, title: tabKey, desc: '' };
  const { Icon } = meta;
  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', minHeight: 300, gap: 14, color: '#94A3B8' }}>
      <div style={{ width: 56, height: 56, borderRadius: 14, background: '#F1F5F9', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <Icon size={26} strokeWidth={1.5} color="#94A3B8" />
      </div>
      <div style={{ fontSize: 15, fontWeight: 600, color: '#64748B' }}>{meta.title}</div>
      <div style={{ fontSize: 13, color: '#94A3B8', maxWidth: 320, textAlign: 'center', lineHeight: 1.6 }}>{meta.desc}</div>
    </div>
  );
}