import React, { useState, useCallback, useRef, useEffect } from 'react';

export default function ReplySeparator({ onResize }) {
  const [hov, setHov] = useState(false);
  const [dragging, setDragging] = useState(false);
  const startY = useRef(0);

  const onMouseDown = useCallback((e) => {
    e.preventDefault();
    startY.current = e.clientY;
    setDragging(true);
  }, []);

  useEffect(() => {
    if (!dragging) return;
    const onMove = (e) => {
      const delta = startY.current - e.clientY;
      startY.current = e.clientY;
      if (onResize) onResize(delta);
    };
    const onUp = () => setDragging(false);
    window.addEventListener('mousemove', onMove);
    window.addEventListener('mouseup', onUp);
    return () => {
      window.removeEventListener('mousemove', onMove);
      window.removeEventListener('mouseup', onUp);
    };
  }, [dragging, onResize]);

  return (
    <div
      style={{
        position: 'relative', height: 1, background: '#E2E8F0', flexShrink: 0,
        cursor: 'ns-resize',
      }}
      onMouseDown={onMouseDown}
      onMouseEnter={() => setHov(true)}
      onMouseLeave={() => { if (!dragging) setHov(false); }}
    >
      <div style={{
        position: 'absolute', left: '50%', top: '50%',
        transform: 'translate(-50%, -50%)',
        background: hov || dragging ? '#E2E8F0' : '#F1F5F9',
        border: '1px solid #E2E8F0', borderRadius: 12,
        padding: '2px 12px', fontSize: 11, color: '#94A3B8',
        cursor: 'ns-resize', userSelect: 'none',
        transition: 'background 100ms',
        lineHeight: 1.2, letterSpacing: 2,
      }}>
        •••
      </div>
    </div>
  );
}