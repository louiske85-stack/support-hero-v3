import React, { useState, useRef, useEffect } from 'react';
import { CheckCircle, Circle, Send } from 'lucide-react';

const OPTIONS = [
  { key: 'send_close', label: 'Senden & Schließen', icon: 'radio' },
  { key: 'send_open', label: 'Senden & Offen lassen', icon: 'radio' },
];

export default function SendDropdown({ open, onClose, selected, onSelect, onSendNow, anchorRef }) {
  const menuRef = useRef(null);

  useEffect(() => {
    if (!open) return;
    const handler = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target) &&
          anchorRef?.current && !anchorRef.current.contains(e.target)) {
        onClose();
      }
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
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
        boxShadow: '0 4px 16px rgba(0,0,0,0.1)',
        padding: '6px 0',
        zIndex: 50,
      }}
    >
      {OPTIONS.map((opt) => (
        <DropdownItem
          key={opt.key}
          label={opt.label}
          isSelected={selected === opt.key}
          onClick={() => { onSelect(opt.key); onClose(); }}
        />
      ))}
      <div style={{ height: 1, background: '#F1F5F9', margin: '2px 0' }} />
      <SendNowItem onClick={() => { onSendNow(); onClose(); }} />
    </div>
  );
}

function DropdownItem({ label, isSelected, onClick }) {
  const [hov, setHov] = useState(false);
  return (
    <button
      onClick={onClick}
      onMouseEnter={() => setHov(true)}
      onMouseLeave={() => setHov(false)}
      style={{
        display: 'flex', alignItems: 'center', gap: 10,
        width: '100%', padding: '10px 16px',
        background: hov ? '#F8FAFC' : 'transparent',
        border: 'none', cursor: 'pointer',
        fontSize: 14, color: '#1E293B',
        transition: 'background 100ms',
      }}
    >
      {isSelected
        ? <CheckCircle size={20} color="#7C3AED" strokeWidth={1.5} />
        : <Circle size={20} color="#CBD5E1" strokeWidth={1.5} />
      }
      {label}
    </button>
  );
}

function SendNowItem({ onClick }) {
  const [hov, setHov] = useState(false);
  return (
    <button
      onClick={onClick}
      onMouseEnter={() => setHov(true)}
      onMouseLeave={() => setHov(false)}
      style={{
        display: 'flex', alignItems: 'center', gap: 10,
        width: '100%', padding: '10px 16px',
        background: hov ? '#F8FAFC' : 'transparent',
        border: 'none', cursor: 'pointer',
        fontSize: 14, color: '#1E293B',
        transition: 'background 100ms',
      }}
    >
      <Send size={20} color="#64748B" strokeWidth={1.5} />
      Jetzt senden
    </button>
  );
}