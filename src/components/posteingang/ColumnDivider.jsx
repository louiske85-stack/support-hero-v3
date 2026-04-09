import React, { useState, useCallback, useEffect } from 'react';

export default function ColumnDivider({ onResize }) {
  const [dragging, setDragging] = useState(false);
  const [hovered, setHovered] = useState(false);

  const handleMouseDown = useCallback((e) => {
    e.preventDefault();
    setDragging(true);
    const startX = e.clientX;

    const onMove = (e2) => {
      const delta = e2.clientX - startX;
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
    document.body.style.cursor = 'col-resize';
    document.body.style.userSelect = 'none';
  }, [onResize]);

  const active = dragging || hovered;

  return (
    <div
      onMouseDown={handleMouseDown}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      style={{
        width: 4,
        flexShrink: 0,
        cursor: 'col-resize',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        position: 'relative',
        zIndex: 10,
      }}
    >
      <div style={{
        width: 2,
        height: '100%',
        background: dragging ? '#94A3B8' : (hovered ? '#E2E8F0' : 'transparent'),
        transition: dragging ? 'none' : 'background 150ms',
        borderRadius: 1,
      }} />
    </div>
  );
}