import React, { useState, useRef, useEffect } from 'react';

export default function ActionTooltip({ text, children }) {
  const [show, setShow] = useState(false);
  const ref = useRef(null);
  const [style, setStyle] = useState({});

  useEffect(() => {
    if (show && ref.current) {
      const rect = ref.current.getBoundingClientRect();
      setStyle({
        position: 'fixed',
        top: rect.top - 6,
        left: rect.left + rect.width / 2,
        transform: 'translate(-50%, -100%)',
        zIndex: 99999,
      });
    }
  }, [show]);

  return (
    <div
      ref={ref}
      style={{ position: 'relative', display: 'inline-flex' }}
      onMouseEnter={() => setShow(true)}
      onMouseLeave={() => setShow(false)}
    >
      {children}
      {show && (
        <div style={{
          ...style,
          background: '#1E293B',
          color: '#FFFFFF',
          fontSize: 11,
          fontWeight: 500,
          padding: '4px 8px',
          borderRadius: 4,
          whiteSpace: 'nowrap',
          pointerEvents: 'none',
          lineHeight: '16px',
        }}>
          {text}
          <div style={{
            position: 'absolute',
            top: '100%',
            left: '50%',
            transform: 'translateX(-50%)',
            width: 0,
            height: 0,
            borderLeft: '4px solid transparent',
            borderRight: '4px solid transparent',
            borderTop: '4px solid #1E293B',
          }} />
        </div>
      )}
    </div>
  );
}