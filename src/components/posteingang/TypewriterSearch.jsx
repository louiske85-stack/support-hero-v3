import React from 'react';
import { Search } from 'lucide-react';

export default function TypewriterSearch() {
  return (
    <button
      style={{
        display: 'flex', alignItems: 'center', gap: 10,
        padding: '0 10px', height: 32,
        border: 'none', borderRadius: 8,
        background: 'rgb(248,250,252)', cursor: 'pointer',
        width: '100%', boxSizing: 'border-box',
        transition: 'background 150ms',
      }}
      onMouseEnter={e => e.currentTarget.style.background = 'rgb(241,245,249)'}
      onMouseLeave={e => e.currentTarget.style.background = 'rgb(248,250,252)'}
    >
      <Search size={15} color="rgb(148,163,184)" strokeWidth={1.5} style={{ flexShrink: 0 }} />
      <span style={{ fontSize: 13, fontWeight: 400, color: 'rgb(148,163,184)' }}>Suche...</span>
    </button>
  );
}