import React from 'react';
import { Trash2, X, Eye, EyeOff } from 'lucide-react';
import pl from '@/lib/pluralize';

const ghostBtn = (color) => ({
  display: 'inline-flex', alignItems: 'center', gap: 5,
  background: 'none', border: 'none', borderRadius: 6,
  padding: '6px 12px', fontSize: 13, fontWeight: 500,
  color, cursor: 'pointer', transition: 'background 100ms',
});

function GhostButton({ onClick, color, hoverBg, children }) {
  return (
    <button
      onClick={onClick}
      style={ghostBtn(color)}
      onMouseEnter={e => e.currentTarget.style.background = hoverBg}
      onMouseLeave={e => e.currentTarget.style.background = 'none'}
    >
      {children}
    </button>
  );
}

export default function QaBulkActionBar({ count, onDelete, onDeselectAll, onActivate, onDeactivate, showActivate, showDeactivate }) {
  if (count === 0) return null;
  return (
    <div style={{
      display: 'flex', alignItems: 'center', justifyContent: 'space-between',
      background: '#F8FAFC', border: '1px solid #E2E8F0', borderRadius: 8,
      padding: '10px 16px', marginBottom: 12,
      animation: 'bulkSlideIn 200ms ease-out',
    }}>
      <style>{`@keyframes bulkSlideIn { from { opacity: 0; transform: translateY(-8px); } to { opacity: 1; transform: translateY(0); } }`}</style>
      <span style={{ fontSize: 14, fontWeight: 500, color: '#1E293B' }}>
        {pl(count, 'Frage', 'Fragen')} ausgewählt
      </span>
      <div style={{ display: 'flex', gap: 4 }}>
        {showActivate && (
          <GhostButton onClick={onActivate} color="#16A34A" hoverBg="#F0FDF4">
            <Eye size={14} /> Aktivieren
          </GhostButton>
        )}
        {showDeactivate && (
          <GhostButton onClick={onDeactivate} color="#64748B" hoverBg="#F1F5F9">
            <EyeOff size={14} /> Deaktivieren
          </GhostButton>
        )}
        <GhostButton onClick={onDeselectAll} color="#64748B" hoverBg="#F1F5F9">
          <X size={14} /> Abwählen
        </GhostButton>
        <GhostButton onClick={onDelete} color="#EF4444" hoverBg="#FEF2F2">
          <Trash2 size={14} /> Löschen
        </GhostButton>
      </div>
    </div>
  );
}