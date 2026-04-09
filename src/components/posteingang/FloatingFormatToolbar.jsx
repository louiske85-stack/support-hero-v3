import React, { useState, useEffect, useCallback } from 'react';
import { Bold, Italic, Underline } from 'lucide-react';

function FmtBtn({ icon: Icon, command }) {
  const [hov, setHov] = useState(false);
  return (
    <button
      onMouseDown={e => {
        e.preventDefault();
        document.execCommand(command, false, null);
      }}
      onMouseEnter={() => setHov(true)}
      onMouseLeave={() => setHov(false)}
      style={{
        width: 28, height: 28, display: 'flex', alignItems: 'center', justifyContent: 'center',
        background: hov ? 'rgba(255,255,255,0.15)' : 'transparent',
        border: 'none', cursor: 'pointer', borderRadius: 4,
        transition: 'background 120ms',
      }}
    >
      <Icon size={14} color="#FFFFFF" strokeWidth={2} />
    </button>
  );
}

export default function FloatingFormatToolbar({ editorRef }) {
  const [pos, setPos] = useState(null);

  const updatePosition = useCallback(() => {
    const editor = editorRef?.current;
    if (!editor) { setPos(null); return; }

    const sel = window.getSelection();
    if (!sel || sel.rangeCount === 0 || sel.isCollapsed) { setPos(null); return; }

    // Check selection is inside our editor
    if (!editor.contains(sel.anchorNode)) { setPos(null); return; }

    const range = sel.getRangeAt(0);
    const r = range.getBoundingClientRect();
    if (r.width === 0) { setPos(null); return; }

    setPos({ left: r.left + r.width / 2, top: r.top });
  }, [editorRef]);

  useEffect(() => {
    const handler = () => setTimeout(updatePosition, 10);
    document.addEventListener('selectionchange', handler);
    return () => document.removeEventListener('selectionchange', handler);
  }, [updatePosition]);

  if (!pos) return null;

  return (
    <div style={{
      position: 'fixed',
      left: pos.left,
      top: pos.top - 8,
      transform: 'translateX(-50%) translateY(-100%)',
      background: '#1E293B',
      borderRadius: 8,
      padding: '4px 6px',
      display: 'flex', alignItems: 'center', gap: 2,
      boxShadow: '0 4px 16px rgba(0,0,0,0.18)',
      zIndex: 9999,
      animation: 'fadeIn 150ms ease',
    }}>
      <FmtBtn icon={Bold} command="bold" />
      <FmtBtn icon={Italic} command="italic" />
      <FmtBtn icon={Underline} command="underline" />
      <div style={{
        position: 'absolute', bottom: -5, left: '50%',
        transform: 'translateX(-50%)',
        width: 0, height: 0,
        borderLeft: '5px solid transparent',
        borderRight: '5px solid transparent',
        borderTop: '5px solid #1E293B',
      }} />
      <style>{`@keyframes fadeIn { from { opacity: 0; } to { opacity: 1; } }`}</style>
    </div>
  );
}