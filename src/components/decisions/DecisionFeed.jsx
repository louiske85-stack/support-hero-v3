import React from 'react';

function statusBadge(status) {
  switch (status) {
    case 'auto':
      return <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-700"><span className="w-1.5 h-1.5 rounded-full bg-green-500" />Auto-gesendet</span>;
    case 'draft':
      return <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium bg-violet-100 text-violet-700"><span className="w-1.5 h-1.5 rounded-full bg-violet-600" />Entwurf</span>;
    case 'escalated':
      return <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium bg-red-100 text-red-700"><span className="w-1.5 h-1.5 rounded-full bg-red-500" />Eskaliert</span>;
    case 'no-sop':
      return <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium bg-gray-100 text-gray-500"><span className="w-1.5 h-1.5 rounded-full bg-gray-400" />Kein SOP</span>;
    default:
      return null;
  }
}

function confidencePill(conf) {
  if (conf === null || conf === undefined) return <span className="text-xs text-gray-400">—</span>;
  if (conf >= 90) return <span className="px-2 py-0.5 rounded-full text-xs font-semibold bg-green-100 text-green-700">{conf}%</span>;
  if (conf >= 70) return <span className="px-2 py-0.5 rounded-full text-xs font-semibold bg-amber-100 text-amber-700">{conf}%</span>;
  return <span className="px-2 py-0.5 rounded-full text-xs font-semibold bg-red-100 text-red-700">{conf}%</span>;
}

function relativeTime(date) {
  const diff = Math.floor((Date.now() - date.getTime()) / 1000);
  if (diff < 60) return `${diff}s`;
  if (diff < 3600) return `${Math.floor(diff / 60)}m`;
  if (diff < 86400) return `${Math.floor(diff / 3600)}h`;
  return `${Math.floor(diff / 86400)}d`;
}

function initials(name) {
  return name.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase();
}

const AVATAR_COLORS = [
  'bg-violet-200 text-violet-800',
  'bg-blue-200 text-blue-800',
  'bg-green-200 text-green-800',
  'bg-amber-200 text-amber-800',
  'bg-pink-200 text-pink-800',
  'bg-cyan-200 text-cyan-800',
];

function avatarColor(id) {
  return AVATAR_COLORS[parseInt(id) % AVATAR_COLORS.length];
}

export default function DecisionFeed({ decisions, selectedId, onSelect }) {
  return (
    <div className="w-80 flex-shrink-0 border-r border-gray-200 flex flex-col overflow-hidden bg-white">
      {/* Header */}
      <div className="px-4 py-4 border-b border-gray-100 flex-shrink-0">
        <div className="flex items-center justify-between">
          <span className="text-sm font-semibold text-gray-700">{decisions.length} Entscheidungen</span>
        </div>
      </div>

      {/* List */}
      <div className="flex-1 overflow-y-auto">
        {decisions.length === 0 && (
          <div className="flex flex-col items-center justify-center h-40 text-gray-400">
            <p className="text-sm">Keine Einträge</p>
          </div>
        )}
        {decisions.map((d) => (
          <button
            key={d.id}
            onClick={() => onSelect(d.id)}
            className={`w-full text-left px-4 py-3.5 border-b border-gray-100 transition-colors ${
              selectedId === d.id ? 'bg-violet-50' : 'hover:bg-gray-50'
            }`}
          >
            <div className="flex items-start gap-3">
              {/* Avatar */}
              <div className={`w-9 h-9 rounded-full flex items-center justify-center text-xs font-bold flex-shrink-0 ${avatarColor(d.id)}`}>
                {initials(d.customerName)}
              </div>

              <div className="flex-1 min-w-0">
                {/* Row 1: name + time */}
                <div className="flex items-center justify-between mb-0.5">
                  <span className="text-sm font-semibold text-gray-900 truncate">{d.customerName}</span>
                  <span className="text-xs text-gray-400 flex-shrink-0 ml-2">{relativeTime(d.timestamp)}</span>
                </div>

                {/* Row 2: subject */}
                <p className="text-xs text-gray-600 truncate mb-1.5">{d.subject}</p>

                {/* Row 3: SOP */}
                <p className="text-xs text-gray-400 truncate mb-2">{d.sop || 'Kein SOP gefunden'}</p>

                {/* Row 4: status + confidence */}
                <div className="flex items-center justify-between">
                  {statusBadge(d.status)}
                  {confidencePill(d.confidence)}
                </div>
              </div>
            </div>
          </button>
        ))}
      </div>
    </div>
  );
}