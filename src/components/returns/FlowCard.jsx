import React from 'react';
import { Mail, ChevronRight } from 'lucide-react';

const ACCENT = '#7c3aed';
const ACCENT_BG = '#ede9fe';
const GRAY_100 = '#f3f4f6';
const GRAY_200 = '#e5e7eb';
const GRAY_300 = '#d1d5db';
const GRAY_400 = '#9ca3af';
const GRAY_500 = '#6b7280';
const GRAY_900 = '#111827';

const STATUS_MAP = {
  live: { label: 'Live', color: '#22c55e' },
  paused: { label: 'Pausiert', color: '#f59e0b' },
  draft: { label: 'Entwurf', color: GRAY_400 },
};

function formatDate(dateString) {
  if (!dateString) return '–';
  const d = new Date(dateString);
  if (isNaN(d.getTime())) return '–';
  return d.toLocaleDateString('de-DE', { day: '2-digit', month: '2-digit', year: 'numeric' });
}

export default function FlowCard({ flow, onSelect, onToggle }) {
  const isLive = flow.status === 'live';
  const status = STATUS_MAP[flow.status] || STATUS_MAP.draft;

  return (
    <div
      className="bg-white relative group transition-all cursor-pointer"
      style={{
        padding: '24px 28px',
        borderRadius: 18,
        border: `1px solid ${GRAY_200}`,
      }}
      onClick={onSelect}
      onMouseOver={e => { e.currentTarget.style.boxShadow = '0 4px 20px rgba(0,0,0,0.06)'; e.currentTarget.style.borderColor = '#d1d5db'; }}
      onMouseOut={e => { e.currentTarget.style.boxShadow = 'none'; e.currentTarget.style.borderColor = GRAY_200; }}
    >
      {/* Top row: icon + status + toggle */}
      <div className="flex items-start justify-between mb-4">
        {/* Icon */}
        <div
          className="flex items-center justify-center flex-shrink-0"
          style={{
            width: 48,
            height: 48,
            borderRadius: '50%',
            backgroundColor: isLive || flow.status === 'paused' ? ACCENT_BG : GRAY_100,
          }}
        >
          <Mail size={22} style={{ color: isLive || flow.status === 'paused' ? ACCENT : GRAY_400 }} />
        </div>

        {/* Status + Toggle */}
        <div className="flex items-center gap-3" onClick={e => e.stopPropagation()}>
          {/* Status badge */}
          <div className="flex items-center gap-1.5">
            <div style={{ width: 8, height: 8, borderRadius: '50%', backgroundColor: status.color }} />
            <span style={{ fontSize: 13, fontWeight: 500, color: status.color }}>{status.label}</span>
          </div>

          {/* Toggle */}
          <button
            type="button"
            onClick={onToggle}
            className="relative flex-shrink-0"
            style={{
              width: 42,
              height: 24,
              borderRadius: 999,
              backgroundColor: isLive ? ACCENT : GRAY_300,
              transition: 'background-color 0.2s',
              border: 'none',
              cursor: 'pointer',
            }}
          >
            <div
              style={{
                position: 'absolute',
                top: 2,
                left: isLive ? 20 : 2,
                width: 20,
                height: 20,
                borderRadius: '50%',
                backgroundColor: '#fff',
                boxShadow: '0 1px 3px rgba(0,0,0,0.15)',
                transition: 'left 0.2s',
              }}
            />
          </button>
        </div>
      </div>

      {/* Title + description */}
      <h3 style={{
        fontSize: 16,
        fontWeight: 700,
        color: flow.status === 'draft' ? GRAY_500 : ACCENT,
        marginBottom: 4,
      }}>
        {flow.name}
      </h3>
      <p style={{ fontSize: 13, color: GRAY_400, lineHeight: 1.5 }}>{flow.beschreibung}</p>

      {/* Metrics row */}
      <div className="flex items-center gap-6 mt-5 mb-5">
        <div>
          <span style={{ fontSize: 12, color: GRAY_400 }}>Eingespart: </span>
          <span style={{ fontSize: 14, fontWeight: 700, color: flow.stats.eingespart > 0 ? ACCENT : GRAY_400 }}>
            €{flow.stats.eingespart.toLocaleString()}
          </span>
        </div>
        <div>
          <span style={{ fontSize: 12, color: GRAY_400 }}>Annahmerate: </span>
          <span style={{ fontSize: 14, fontWeight: 700, color: flow.stats.annahmerate > 0 ? GRAY_900 : GRAY_400 }}>
            {flow.stats.annahmerate > 0 ? `${flow.stats.annahmerate}%` : '–'}
          </span>
        </div>
      </div>

      {/* Tags + chevron */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <TagChip label={`${flow.emailCount} E-Mails`} />
          <TagChip label={formatDate(flow.lastUpdated)} />
        </div>
        <ChevronRight size={18} style={{ color: GRAY_300 }} className="group-hover:translate-x-0.5 transition-transform" />
      </div>
    </div>
  );
}

function TagChip({ label }) {
  return (
    <span
      style={{
        padding: '4px 12px',
        borderRadius: 8,
        backgroundColor: '#f3f4f6',
        color: '#6b7280',
        fontSize: 12,
        fontWeight: 500,
      }}
    >
      {label}
    </span>
  );
}