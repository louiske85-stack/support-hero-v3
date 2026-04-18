import React, { useState, useRef } from 'react';
import { Info } from 'lucide-react';

export default function TabTooltip({ text }) {
  const [visible, setVisible] = useState(false);
  const timerRef = useRef(null);

  const show = () => {
    timerRef.current = setTimeout(() => setVisible(true), 300);
  };
  const hide = () => {
    clearTimeout(timerRef.current);
    setVisible(false);
  };

  return (
    <span
      onMouseEnter={show}
      onMouseLeave={hide}
      style={{ position: 'relative', display: 'inline-flex', alignItems: 'center', lineHeight: 1 }}
    >
      <Info size={14} style={{ color: '#CBD5E1', transition: 'color 150ms' }} onMouseEnter={e => e.currentTarget.style.color = '#94A3B8'} onMouseLeave={e => e.currentTarget.style.color = '#CBD5E1'} />
      {visible && (
        <div style={{
          position: 'absolute', left: '50%', bottom: 'calc(100% + 8px)',
          transform: 'translateX(-50%)',
          background: '#0F172A', color: '#FFF', fontSize: 13, lineHeight: 1.5,
          padding: '8px 12px', borderRadius: 6, maxWidth: 280,
          boxShadow: '0 4px 12px rgba(0,0,0,0.15)',
          whiteSpace: 'normal', zIndex: 50, pointerEvents: 'none',
        }}>
          {text}
        </div>
      )}
    </span>
  );
}