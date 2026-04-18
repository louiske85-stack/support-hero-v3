import React, { useState } from 'react';
import { ChevronDown, ChevronRight, Pencil, Trash2, Eye, EyeOff } from 'lucide-react';

export default function DetailQaAccordionItem({ qa, index, onEdit, onDelete, showDomain, checked, onCheck, onToggleActive }) {
  const isInactive = qa.is_active === false;
  const [open, setOpen] = useState(false);
  const [hov, setHov] = useState(false);

  return (
    <div style={{ borderBottom: '1px solid #E2E8F0' }}>
      {/* Row */}
      <div
        onClick={() => setOpen(!open)}
        onMouseEnter={() => setHov(true)}
        onMouseLeave={() => setHov(false)}
        style={{
          display: 'flex', alignItems: 'center',
          padding: '16px 20px',
          cursor: 'pointer',
          background: checked ? '#F8F7FF' : hov ? '#F8FAFC' : 'transparent',
          transition: 'background 120ms',
          opacity: isInactive ? 0.55 : 1,
        }}
      >
        {/* Checkbox */}
        <div style={{ width: 28, flexShrink: 0, display: 'flex', alignItems: 'center' }} onClick={e => e.stopPropagation()}>
          <input
            type="checkbox"
            checked={!!checked}
            onChange={() => onCheck && onCheck(index)}
            style={{ width: 16, height: 16, accentColor: '#645CFF', cursor: 'pointer', borderRadius: 3 }}
          />
        </div>

        {/* Chevron */}
        <div style={{ width: 24, flexShrink: 0, display: 'flex', alignItems: 'center', color: '#94A3B8' }}>
          {open ? <ChevronDown size={16} /> : <ChevronRight size={16} />}
        </div>

        {/* Question text */}
        <div style={{ flex: 1, display: 'flex', alignItems: 'center', gap: 8, minWidth: 0 }}>
          <span style={{
            fontSize: 14, fontWeight: 500, color: '#1E293B',
            overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap',
          }}>
            {qa.frage}
          </span>
          {isInactive && (
            <span style={{
              flexShrink: 0, fontSize: 11, fontWeight: 500, color: '#64748B',
              background: '#F1F5F9', padding: '2px 8px', borderRadius: 99,
            }}>
              Inaktiv
            </span>
          )}
        </div>

        {/* Domain badge */}
        {showDomain && qa.source_domain && (
          <span style={{
            flexShrink: 0, fontSize: 11, color: '#94A3B8',
            background: '#F1F5F9', padding: '2px 8px', borderRadius: 99, marginRight: 8,
          }}>
            {qa.source_domain}
          </span>
        )}

        {/* Action icons — only on hover */}
        <div style={{
          display: 'flex', gap: 2, flexShrink: 0,
          opacity: hov ? 1 : 0,
          transition: 'opacity 120ms',
          pointerEvents: hov ? 'auto' : 'none',
        }}>
          <button
            onClick={e => { e.stopPropagation(); onToggleActive && onToggleActive(index); }}
            title={isInactive ? 'Aktivieren' : 'Deaktivieren'}
            style={{ background: 'none', border: 'none', cursor: 'pointer', padding: 6, borderRadius: 6, display: 'flex', alignItems: 'center' }}
            onMouseEnter={e => e.currentTarget.style.background = '#F1F5F9'}
            onMouseLeave={e => e.currentTarget.style.background = 'none'}
          >
            {isInactive ? <Eye size={15} color="#16A34A" /> : <EyeOff size={15} color="#94A3B8" />}
          </button>
          <button
            onClick={e => { e.stopPropagation(); onEdit(index); }}
            title="Bearbeiten"
            style={{ background: 'none', border: 'none', cursor: 'pointer', padding: 6, borderRadius: 6, display: 'flex', alignItems: 'center' }}
            onMouseEnter={e => e.currentTarget.style.background = '#F1F5F9'}
            onMouseLeave={e => e.currentTarget.style.background = 'none'}
          >
            <Pencil size={15} color="#94A3B8" />
          </button>
          <button
            onClick={e => { e.stopPropagation(); onDelete(index); }}
            title="Löschen"
            style={{ background: 'none', border: 'none', cursor: 'pointer', padding: 6, borderRadius: 6, display: 'flex', alignItems: 'center' }}
            onMouseEnter={e => e.currentTarget.style.background = '#FEF2F2'}
            onMouseLeave={e => e.currentTarget.style.background = 'none'}
          >
            <Trash2 size={15} color="#EF4444" />
          </button>
        </div>
      </div>

      {/* Expanded answer */}
      {open && (
        <div style={{ padding: '0 20px 16px 72px' }}>
          <div style={{
            background: '#F8FAFC', borderRadius: 8, padding: '14px 16px',
          }}>
            <div style={{ fontSize: 11, fontWeight: 600, color: '#94A3B8', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: 6 }}>
              Antwort
            </div>
            <div style={{ fontSize: 14, color: '#334155', lineHeight: 1.6 }}>
              {qa.antwort}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}