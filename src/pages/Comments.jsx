import React from 'react';
import { MessageSquare } from 'lucide-react';

export default function Comments() {
  return (
    <div style={{ padding: 32, fontFamily: 'Inter, sans-serif' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 14, marginBottom: 8 }}>
        <div style={{ width: 40, height: 40, borderRadius: 10, background: '#F0F0FF', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <MessageSquare size={20} color="#6366F1" />
        </div>
        <div>
          <h1 style={{ fontSize: 20, fontWeight: 600, color: '#111827', margin: 0 }}>Kommentare</h1>
          <p style={{ fontSize: 13, color: '#6B7280', margin: '2px 0 0' }}>Social Media Kommentare verwalten</p>
        </div>
      </div>
    </div>
  );
}