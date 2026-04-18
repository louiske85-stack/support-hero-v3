import React from 'react';
import { Rocket } from 'lucide-react';

export default function ComingSoonPanel({ title = 'Coming Soon', description = 'Dieses Feature ist noch in Entwicklung und wird bald verfügbar sein.' }) {
  return (
    <div style={{
      minHeight: 400,
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      padding: 32,
    }}>
      <div style={{ textAlign: 'center', maxWidth: 420 }}>
        <div style={{
          width: 64, height: 64, borderRadius: 16,
          background: '#F5F3FF', color: '#645CFF',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          margin: '0 auto 20px',
        }}>
          <Rocket size={28} />
        </div>
        <h2 style={{ fontSize: 22, fontWeight: 600, color: '#0F172A', margin: '0 0 8px', letterSpacing: '-0.01em' }}>{title}</h2>
        <p style={{ fontSize: 14, color: '#64748B', lineHeight: 1.6, margin: 0 }}>{description}</p>
      </div>
    </div>
  );
}
