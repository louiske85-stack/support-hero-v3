import React from 'react';
import { MessageCircle } from 'lucide-react';

export default function LiveChat() {
  return (
    <div style={{ padding: 32, fontFamily: 'Inter, sans-serif' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 14, marginBottom: 8 }}>
        <div style={{ width: 40, height: 40, borderRadius: 10, background: '#F0F0FF', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <MessageCircle size={20} color="#6366F1" />
        </div>
        <div>
          <h1 style={{ fontSize: 20, fontWeight: 600, color: '#111827', margin: 0 }}>Live-Chat</h1>
          <p style={{ fontSize: 13, color: '#6B7280', margin: '2px 0 0' }}>Live-Chat Widget konfigurieren</p>
        </div>
      </div>
    </div>
  );
}