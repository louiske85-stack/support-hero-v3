import React, { useState, useRef, useEffect } from 'react';
import { Check, ChevronDown } from 'lucide-react';

/**
 * Unified filter dropdown for the entire Wissen page.
 * 
 * Props:
 *   label    – prefix label (e.g. "Typ", "Status", "Sortierung")
 *   options  – array of { value, label } or plain strings
 *   value    – currently selected value
 *   onChange – callback(value)
 */
export default function UnifiedFilterDropdown({ label, options, value, onChange }) {
  const [open, setOpen] = useState(false);
  const [hovIdx, setHovIdx] = useState(-1);
  const btnRef = useRef(null);

  // Normalize options to { value, label }
  const normalized = options.map(o =>
    typeof o === 'string' ? { value: o, label: o } : o
  );

  const selectedLabel = normalized.find(o => o.value === value)?.label || value;

  // Close on Escape
  useEffect(() => {
    if (!open) return;
    const onKey = (e) => { if (e.key === 'Escape') setOpen(false); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open]);

  return (
    <div style={{ position: 'relative', flexShrink: 0 }}>
      {/* Trigger */}
      <button
        ref={btnRef}
        onClick={() => setOpen(!open)}
        style={{
          display: 'inline-flex',
          alignItems: 'center',
          gap: 6,
          height: 36,
          padding: '0 12px',
          fontSize: 13,
          fontWeight: 400,
          color: '#64748B',
          background: '#FFFFFF',
          border: '1px solid #E2E8F0',
          borderRadius: 6,
          cursor: 'pointer',
          whiteSpace: 'nowrap',
          transition: 'border-color 150ms',
        }}
        onMouseEnter={e => { e.currentTarget.style.borderColor = '#CBD5E1'; }}
        onMouseLeave={e => { if (!open) e.currentTarget.style.borderColor = '#E2E8F0'; }}
      >
        {label}: {selectedLabel}
        <ChevronDown size={13} color="#94A3B8" />
      </button>

      {/* Menu */}
      {open && (
        <>
          <div style={{ position: 'fixed', inset: 0, zIndex: 40 }} onClick={() => setOpen(false)} />
          <div style={{
            position: 'absolute',
            top: '100%',
            left: 0,
            marginTop: 4,
            background: '#FFFFFF',
            border: '1px solid #E2E8F0',
            borderRadius: 8,
            boxShadow: '0 4px 12px rgba(0, 0, 0, 0.1)',
            zIndex: 50,
            minWidth: 160,
            padding: '4px 0',
          }}>
            {normalized.map((opt, i) => {
              const isSelected = opt.value === value;
              const isHovered = hovIdx === i;
              return (
                <button
                  key={opt.value}
                  onClick={() => { onChange(opt.value); setOpen(false); }}
                  onMouseEnter={() => setHovIdx(i)}
                  onMouseLeave={() => setHovIdx(-1)}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 8,
                    width: '100%',
                    textAlign: 'left',
                    padding: '8px 16px',
                    fontSize: 14,
                    fontWeight: isSelected ? 600 : 400,
                    color: '#0F172A',
                    background: isSelected ? '#F1F5F9' : isHovered ? '#F8FAFC' : 'transparent',
                    border: 'none',
                    cursor: 'pointer',
                  }}
                >
                  {isSelected && <Check size={14} color="#645CFF" style={{ flexShrink: 0 }} />}
                  {!isSelected && <span style={{ width: 14, flexShrink: 0 }} />}
                  {opt.label}
                </button>
              );
            })}
          </div>
        </>
      )}
    </div>
  );
}