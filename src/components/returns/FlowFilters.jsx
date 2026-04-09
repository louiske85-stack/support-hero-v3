import React, { useState } from 'react';
import { Search, ChevronDown, Plus } from 'lucide-react';

const ACCENT = '#7c3aed';
const GRAY_200 = '#e5e7eb';
const GRAY_400 = '#9ca3af';
const GRAY_500 = '#6b7280';
const GRAY_900 = '#111827';

const STATUS_OPTIONS = [
  { value: 'all', label: 'Alle Status' },
  { value: 'live', label: 'Live' },
  { value: 'paused', label: 'Pausiert' },
  { value: 'draft', label: 'Entwurf' },
];

export default function FlowFilters({ searchQuery, onSearchChange, statusFilter, onStatusChange, onCreateFlow }) {
  const [statusOpen, setStatusOpen] = useState(false);
  const currentStatus = STATUS_OPTIONS.find(s => s.value === statusFilter) || STATUS_OPTIONS[0];

  return (
    <div
      className="flex items-center justify-between flex-wrap gap-3"
      style={{ padding: '14px 20px', borderRadius: 14, border: `1px solid ${GRAY_200}`, background: '#fff' }}
    >
      <div className="flex items-center gap-3">
        {/* Search */}
        <div className="relative">
          <Search
            size={16}
            style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: GRAY_400 }}
          />
          <input
            type="text"
            value={searchQuery}
            onChange={e => onSearchChange(e.target.value)}
            placeholder="Flows durchsuchen..."
            style={{
              paddingLeft: 36,
              paddingRight: 14,
              paddingTop: 9,
              paddingBottom: 9,
              borderRadius: 10,
              border: `1px solid ${GRAY_200}`,
              fontSize: 14,
              color: GRAY_900,
              outline: 'none',
              width: 220,
              transition: 'border-color 0.15s, box-shadow 0.15s',
            }}
            onFocus={e => {
              e.target.style.borderColor = ACCENT;
              e.target.style.boxShadow = '0 0 0 3px rgba(124,58,237,0.08)';
            }}
            onBlur={e => {
              e.target.style.borderColor = GRAY_200;
              e.target.style.boxShadow = 'none';
            }}
          />
        </div>

        {/* Status dropdown */}
        <div className="relative">
          <button
            type="button"
            onClick={() => setStatusOpen(!statusOpen)}
            className="flex items-center gap-2 transition-colors"
            style={{
              padding: '9px 14px',
              borderRadius: 10,
              border: `1px solid ${statusOpen ? ACCENT : GRAY_200}`,
              background: '#fff',
              fontSize: 14,
              color: GRAY_500,
              cursor: 'pointer',
              boxShadow: statusOpen ? '0 0 0 3px rgba(124,58,237,0.08)' : 'none',
            }}
          >
            {currentStatus.label} <ChevronDown size={14} />
          </button>
          {statusOpen && (
            <>
              <div className="fixed inset-0 z-30" onClick={() => setStatusOpen(false)} />
              <div
                className="absolute top-full left-0 mt-1 z-40 bg-white"
                style={{ borderRadius: 12, border: `1px solid ${GRAY_200}`, boxShadow: '0 8px 24px rgba(0,0,0,0.1)', overflow: 'hidden', minWidth: 140 }}
              >
                {STATUS_OPTIONS.map(opt => (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => { onStatusChange(opt.value); setStatusOpen(false); }}
                    className="w-full text-left transition-colors"
                    style={{
                      padding: '10px 14px',
                      fontSize: 14,
                      color: statusFilter === opt.value ? ACCENT : GRAY_900,
                      fontWeight: statusFilter === opt.value ? 600 : 400,
                      backgroundColor: statusFilter === opt.value ? '#f5f3ff' : '#fff',
                    }}
                    onMouseOver={e => { e.currentTarget.style.backgroundColor = '#f9fafb'; }}
                    onMouseOut={e => { e.currentTarget.style.backgroundColor = statusFilter === opt.value ? '#f5f3ff' : '#fff'; }}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </>
          )}
        </div>

        {/* Tags button */}
        <button
          type="button"
          className="flex items-center gap-2 transition-colors"
          style={{ padding: '9px 14px', borderRadius: 10, border: `1px solid ${GRAY_200}`, background: '#fff', fontSize: 14, color: GRAY_500, cursor: 'pointer' }}
          onMouseOver={e => { e.currentTarget.style.background = '#f9fafb'; }}
          onMouseOut={e => { e.currentTarget.style.background = '#fff'; }}
        >
          Tags <ChevronDown size={14} />
        </button>
      </div>

      {/* Right: Create button */}
      <button
        type="button"
        onClick={onCreateFlow}
        className="flex items-center gap-2 transition-colors"
        style={{ padding: '9px 18px', borderRadius: 10, background: ACCENT, color: '#fff', fontSize: 14, fontWeight: 600, border: 'none', cursor: 'pointer' }}
        onMouseOver={e => { e.currentTarget.style.background = '#6d28d9'; }}
        onMouseOut={e => { e.currentTarget.style.background = ACCENT; }}
      >
        <Plus size={16} /> Flow erstellen
      </button>
    </div>
  );
}