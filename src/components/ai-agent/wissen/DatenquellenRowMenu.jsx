import React, { useState, useRef, useEffect, useCallback } from 'react';
import { createPortal } from 'react-dom';
import { MoreHorizontal } from 'lucide-react';

export default function DatenquellenRowMenu({ visible, status, onEdit, onToggleStatus, onDelete }) {
  const [open, setOpen] = useState(false);
  const [hovIdx, setHovIdx] = useState(-1);
  const [menuPos, setMenuPos] = useState({ top: 0, left: 0 });
  const btnRef = useRef(null);

  const updatePosition = useCallback(() => {
    if (!open || !btnRef.current) return;
    const rect = btnRef.current.getBoundingClientRect();
    const spaceBelow = window.innerHeight - rect.bottom;
    const above = spaceBelow < 220;
    setMenuPos({
      top: above ? rect.top - 4 : rect.bottom + 4,
      left: rect.right - 180,
      above,
    });
  }, [open]);

  useEffect(() => {
    updatePosition();
    if (open) {
      window.addEventListener('scroll', updatePosition, true);
      return () => window.removeEventListener('scroll', updatePosition, true);
    }
  }, [open, updatePosition]);

  if (!visible && !open) return <div style={{ width: 40 }} />;

  const isActive = status === 'active';
  const items = [
    { label: 'Bearbeiten', color: '#0F172A', action: onEdit },
    { label: isActive ? 'Deaktivieren' : 'Aktivieren', color: '#0F172A', action: onToggleStatus },
    { label: 'Löschen', color: '#EF4444', action: onDelete, isDelete: true },
  ];

  return (
    <div style={{ width: 40, display: 'flex', justifyContent: 'center', position: 'relative' }}>
      <button
        ref={btnRef}
        onClick={e => { e.stopPropagation(); setOpen(!open); }}
        style={{
          background: 'none', border: 'none', cursor: 'pointer', padding: 4,
          borderRadius: 4, display: 'flex', alignItems: 'center', justifyContent: 'center',
        }}
      >
        <MoreHorizontal size={16} color="#64748B" />
      </button>

      {open && createPortal(
        <>
          <div
            style={{ position: 'fixed', inset: 0, zIndex: 9998 }}
            onClick={e => { e.stopPropagation(); setOpen(false); }}
          />
          <div style={{
            position: 'fixed',
            top: menuPos.above ? undefined : menuPos.top,
            bottom: menuPos.above ? (window.innerHeight - menuPos.top) : undefined,
            left: Math.max(8, menuPos.left),
            background: '#FFFFFF',
            border: '1px solid #E2E8F0',
            borderRadius: 8,
            boxShadow: '0 4px 16px rgba(0, 0, 0, 0.12)',
            zIndex: 9999,
            minWidth: 180,
            padding: '4px 0',
          }}>
            {items.map((item, i) => (
              <React.Fragment key={item.label}>
                {item.isDelete && <div style={{ borderTop: '1px solid #E2E8F0', margin: '4px 0' }} />}
                <button
                  onMouseEnter={() => setHovIdx(i)}
                  onMouseLeave={() => setHovIdx(-1)}
                  onClick={e => { e.stopPropagation(); setOpen(false); item.action && item.action(); }}
                  style={{
                    display: 'block', width: '100%', textAlign: 'left',
                    padding: '10px 16px', fontSize: 14, fontWeight: 400,
                    color: item.isDelete ? '#EF4444' : '#0F172A',
                    background: hovIdx === i ? (item.isDelete ? '#FEF2F2' : '#F8FAFC') : 'transparent',
                    border: 'none', cursor: 'pointer',
                  }}
                >
                  {item.label}
                </button>
              </React.Fragment>
            ))}
          </div>
        </>,
        document.body
      )}
    </div>
  );
}