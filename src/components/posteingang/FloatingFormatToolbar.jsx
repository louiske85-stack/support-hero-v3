import React, { useState, useEffect, useCallback, useRef } from 'react';
import { Bold, Italic, Underline } from 'lucide-react';

function FmtBtn({ icon: Icon, command, label }) {
  const [hov, setHov] = useState(false);
  return (
    <button
      onMouseDown={e => {
        e.preventDefault();
        // execCommand ist deprecated aber funktioniert noch in allen aktuellen Browsern.
        // Eine echte replacement-API wird später nötig. Fallback: do-nothing bei Fehler.
        try { document.execCommand(command, false, null); } catch { /* noop */ }
      }}
      onMouseEnter={() => setHov(true)}
      onMouseLeave={() => setHov(false)}
      aria-label={label}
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
  const rafRef = useRef(null);

  const updatePosition = useCallback(() => {
    const editor = editorRef?.current;
    if (!editor) { setPos(null); return; }

    const sel = window.getSelection();
    if (!sel || sel.rangeCount === 0 || sel.isCollapsed) { setPos(null); return; }

    if (!editor.contains(sel.anchorNode)) { setPos(null); return; }

    const range = sel.getRangeAt(0);
    const r = range.getBoundingClientRect();
    if (r.width === 0) { setPos(null); return; }

    setPos({ left: r.left + r.width / 2, top: r.top });
  }, [editorRef]);

  useEffect(() => {
    // Rerun auf selection, scroll (egal welches Element scrollt → capture: true),
    // und resize — die Toolbar bleibt an der Markierung (Fix H16).
    const trigger = () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
      rafRef.current = requestAnimationFrame(updatePosition);
    };
    document.addEventListener('selectionchange', trigger);
    window.addEventListener('scroll', trigger, true);
    window.addEventListener('resize', trigger);
    return () => {
      document.removeEventListener('selectionchange', trigger);
      window.removeEventListener('scroll', trigger, true);
      window.removeEventListener('resize', trigger);
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, [updatePosition]);

  if (!pos) return null;

  return (
    <div
      role="toolbar"
      aria-label="Text formatieren"
      style={{
        position: 'fixed',
        left: pos.left,
        top: pos.top - 8,
        transform: 'translateX(-50%) translateY(-100%)',
        background: '#1E293B',
        borderRadius: 8,
        padding: '4px 6px',
        display: 'flex', alignItems: 'center', gap: 2,
        boxShadow: '0 1px 2px rgba(15,23,42,0.04), 0 8px 24px rgba(15,23,42,0.18)',
        zIndex: 9999,
      }}
    >
      <FmtBtn icon={Bold} command="bold" label="Fett" />
      <FmtBtn icon={Italic} command="italic" label="Kursiv" />
      <FmtBtn icon={Underline} command="underline" label="Unterstrichen" />
      <div aria-hidden="true" style={{
        position: 'absolute', bottom: -5, left: '50%',
        transform: 'translateX(-50%)',
        width: 0, height: 0,
        borderLeft: '5px solid transparent',
        borderRight: '5px solid transparent',
        borderTop: '5px solid #1E293B',
      }} />
    </div>
  );
}
