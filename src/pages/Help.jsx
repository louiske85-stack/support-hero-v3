import React from 'react';
import { HelpCircle } from 'lucide-react';

export default function Help() {
  return (
    <div style={{ padding: 32 }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 14, marginBottom: 8 }}>
        <div style={{ width: 40, height: 40, borderRadius: 10, background: '#F0F0FF', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <HelpCircle size={20} color="#6366F1" />
        </div>
        <div>
          <h1 style={{ fontSize: 20, fontWeight: 600, color: '#111827', margin: 0 }}>Hilfe</h1>
          <p style={{ fontSize: 13, color: '#6B7280', margin: '2px 0 0' }}>Support & Dokumentation</p>
        </div>
      </div>
    </div>
  );
}