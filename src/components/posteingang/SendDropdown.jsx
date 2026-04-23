import React, { useState, useRef, useEffect } from 'react';
import { Send, CheckCircle, FileText, Clock } from 'lucide-react';

export default function SendDropdown({ open, onClose, onSendNow, onSendClose, onSaveDraft, anchorRef }) {
  const menuRef = useRef(null);

  useEffect(() => {
    if (!open) return;
    const handler = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target) &&
          anchorRef?.current && !anchorRef.current.contains(e.target)) {
        onClose();
      }
    };
    const onKey = (e) => { if (e.key === 'Escape') onClose(); };
    document.addEventListener('mousedown', handler);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', handler);
      document.removeEventListener('keydown', onKey);
    };
  }, [open, onClose, anchorRef]);

  if (!open) return null;

  return (
    <div
      ref={menuRef}
      style={{
        position: 'absolute',
        bottom: '100%',
        right: 0,
        marginBottom: 6,
        minWidth: 220,
        background: '#FFFFFF',
        border: '1px solid #E2E8F0',
        borderRadius: 10,
        boxShadow: '0 1px 2px rgba(15,23,42,0.04), 0 12px 32px rgba(15,23,42,0.12)',
        padding: '4px 0',
        zIndex: 50,
      }}
    >
      <Item icon={Send} label="Senden · offen lassen" onClick={() => { onSendNow(); onClose(); }} />
      <Item icon={CheckCircle} label="Senden & Schließen" onClick={() => { onSendClose(); onClose(); }} />
      <div style={{ height: 1, background: '#F1F5F9', margin: '4px 0' }} />
      <Item icon={FileText} label="Als Entwurf speichern" onClick={() => { onSaveDraft(); onClose(); }} />
      <Item icon={Clock} label="Senden planen …" onClick={() => { onClose(); }} disabled />
    </div>
  );
}

function Item({ icon: Icon, label, onClick, disabled }) {
  const [hov, setHov] = useState(false);
  return (
    <button
      onClick={disabled ? undefined : onClick}
      onMouseEnter={() => setHov(true)}
      onMouseLeave={() => setHov(false)}
      disabled={disabled}
      style={{
        display: 'flex', alignItems: 'center', gap: 10,
        width: '100%', padding: '8px 14px',
        background: hov && !disabled ? '#F8FAFC' : 'transparent',
        border: 'none',
        cursor: disabled ? 'default' : 'pointer',
        fontSize: 13, color: disabled ? '#CBD5E1' : '#334155',
        transition: 'background 100ms',
        fontFamily: 'inherit',
        opacity: disabled ? 0.6 : 1,
      }}
    >
      <Icon size={14} color={disabled ? '#CBD5E1' : '#64748B'} strokeWidth={1.8} />
      {label}
      {disabled && <span style={{ marginLeft: 'auto', fontSize: 10, color: '#94A3B8' }}>bald</span>}
    </button>
  );
}
