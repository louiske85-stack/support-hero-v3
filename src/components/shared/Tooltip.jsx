import React, { useState, useRef, useEffect } from 'react';
import { createPortal } from 'react-dom';

export default function Tooltip({ label, children, placement = 'top' }) {
  const [hov, setHov] = useState(false);
  const [pos, setPos] = useState(null);
  const ref = useRef(null);

  useEffect(() => {
    if (!hov || !ref.current) return;
    const r = ref.current.getBoundingClientRect();
    setPos({
      x: r.left + r.width / 2,
      yTop: r.top,
      yBot: r.bottom,
    });
  }, [hov]);

  const isTop = placement === 'top';

  return (
    <>
      <span ref={ref} style={{ display: 'inline-flex' }}
        onMouseEnter={() => setHov(true)}
        onMouseLeave={() => setHov(false)}>
        {children}
      </span>
      {hov && pos && label && createPortal(
        <div style={{
          position: 'fixed',
          left: pos.x,
          top: isTop ? pos.yTop - 10 : pos.yBot + 10,
          transform: `translateX(-50%) translateY(${isTop ? '-100%' : '0'})`,
          background: '#0F172A', color: '#FFF',
          fontSize: 11, fontWeight: 500,
          padding: '5px 9px', borderRadius: 6,
          whiteSpace: 'nowrap', pointerEvents: 'none',
          zIndex: 9999,
          boxShadow: '0 4px 12px rgba(0,0,0,0.18)',
        }}>
          {label}
          <span style={{
            position: 'absolute',
            [isTop ? 'top' : 'bottom']: '100%',
            left: '50%', transform: 'translateX(-50%)',
            width: 0, height: 0,
            borderLeft: '4px solid transparent', borderRight: '4px solid transparent',
            [isTop ? 'borderTop' : 'borderBottom']: '4px solid #0F172A',
          }} />
        </div>,
        document.body
      )}
    </>
  );
}
