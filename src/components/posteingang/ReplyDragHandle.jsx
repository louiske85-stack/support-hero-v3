import React, { useState, useCallback } from 'react';

export default function ReplyDragHandle({ onResize }) {
  const [dragging, setDragging] = useState(false);
  const [hovered, setHovered] = useState(false);

  const handleMouseDown = useCallback((e) => {
    e.preventDefault();
    setDragging(true);
    let lastY = e.clientY;

    const onMove = (e2) => {
      const delta = lastY - e2.clientY; // drag up = positive = taller
      lastY = e2.clientY;
      onResize(delta);
    };

    const onUp = () => {
      setDragging(false);
      document.removeEventListener('mousemove', onMove);
      document.removeEventListener('mouseup', onUp);
      document.body.style.cursor = '';
      document.body.style.userSelect = '';
    };

    document.addEventListener('mousemove', onMove);
    document.addEventListener('mouseup', onUp);
    document.body.style.cursor = 'row-resize';
    document.body.style.userSelect = 'none';
  }, [onResize]);

  return (
    <div
      onMouseDown={handleMouseDown}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '4px 0 2px',
        cursor: 'row-resize',
      }}
    >
      <div style={{
        width: 40,
        height: 3,
        borderRadius: 2,
        background: dragging ? '#94A3B8' : (hovered ? '#94A3B8' : '#CBD5E1'),
        transition: dragging ? 'none' : 'background 150ms',
      }} />
    </div>
  );
}