import React, { useState } from 'react';
import { ChevronDown, Brain } from 'lucide-react';

const SidebarSection = ({ title, expanded, onToggle, children }) => (
  <div className="mb-2">
    <button
      onClick={onToggle}
      className="w-full flex items-center gap-1 px-2 py-2 text-xs font-semibold text-gray-400 uppercase tracking-wider hover:text-gray-600 transition-colors"
    >
      <ChevronDown className={`w-3.5 h-3.5 transition-transform ${expanded ? '' : '-rotate-90'}`} />
      <span>{title}</span>
    </button>
    {expanded && <div className="mt-1">{children}</div>}
  </div>
);

const SidebarItem = ({ dot, outline, label, count, active, onClick }) => {
  const dotColors = {
    green: 'bg-green-500',
    violet: 'bg-violet-600',
    red: 'bg-red-500',
    gray: 'bg-gray-400',
    amber: 'bg-amber-400',
  };
  return (
    <button
      onClick={onClick}
      className={`w-full flex items-center justify-between px-3 py-2.5 rounded-lg text-sm transition-colors ${
        active ? 'bg-gray-100 font-medium' : 'hover:bg-gray-50'
      }`}
    >
      <div className="flex items-center gap-3">
        {outline && <div className="w-4 h-4 rounded-full border-2 border-gray-300" />}
        {dot && <span className={`w-2.5 h-2.5 rounded-full ${dotColors[dot]}`} />}
        <span className={active ? 'text-gray-900' : 'text-gray-700'}>{label}</span>
      </div>
      {count !== undefined && count > 0 && (
        <span className={`text-xs font-medium px-2 py-0.5 rounded ${active ? 'bg-gray-700 text-white' : 'text-gray-500'}`}>
          {count}
        </span>
      )}
    </button>
  );
};

export default function DecisionSidebar({
  activeFilter, onFilterChange,
  statusFilter, onStatusFilter,
  confidenceFilter, onConfidenceFilter,
  actionFilter, onActionFilter,
  counts,
}) {
  const [expanded, setExpanded] = useState({ ansichten: true, status: true, konfidenz: true, aktion: true });
  const toggle = (k) => setExpanded(p => ({ ...p, [k]: !p[k] }));

  return (
    <div className="w-60 border-r border-gray-200 flex flex-col overflow-hidden flex-shrink-0 bg-white">
      {/* Header */}
      <div className="px-4 py-5 flex-shrink-0 border-b border-gray-100">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-violet-100 flex items-center justify-center">
            <Brain className="w-4 h-4 text-violet-600" />
          </div>
          <span className="font-bold text-base text-gray-900">KI-Entscheidungen</span>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto px-3 pb-4 pt-3">
        {/* ANSICHTEN */}
        <SidebarSection title="ANSICHTEN" expanded={expanded.ansichten} onToggle={() => toggle('ansichten')}>
          <SidebarItem label="Alle Entscheidungen" count={counts.alle} active={activeFilter === 'alle'} onClick={() => onFilterChange('alle')} />
          <SidebarItem dot="green" label="Auto-gesendet" count={counts.auto} active={activeFilter === 'auto'} onClick={() => onFilterChange('auto')} />
          <SidebarItem dot="violet" label="Entwurf erstellt" count={counts.draft} active={activeFilter === 'draft'} onClick={() => onFilterChange('draft')} />
          <SidebarItem dot="red" label="Eskaliert" count={counts.escalated} active={activeFilter === 'escalated'} onClick={() => onFilterChange('escalated')} />
          <SidebarItem dot="gray" label="Kein SOP gefunden" count={counts['no-sop']} active={activeFilter === 'no-sop'} onClick={() => onFilterChange('no-sop')} />
        </SidebarSection>

        {/* STATUS */}
        <SidebarSection title="STATUS" expanded={expanded.status} onToggle={() => toggle('status')}>
          <SidebarItem outline label="Alle" active={statusFilter === 'alle'} onClick={() => onStatusFilter('alle')} />
          <SidebarItem dot="green" label="Auto-Send" active={statusFilter === 'auto'} onClick={() => onStatusFilter('auto')} />
          <SidebarItem dot="violet" label="Draft" active={statusFilter === 'draft'} onClick={() => onStatusFilter('draft')} />
          <SidebarItem dot="red" label="Eskaliert" active={statusFilter === 'escalated'} onClick={() => onStatusFilter('escalated')} />
          <SidebarItem dot="gray" label="Kein SOP" active={statusFilter === 'no-sop'} onClick={() => onStatusFilter('no-sop')} />
        </SidebarSection>

        {/* KONFIDENZ */}
        <SidebarSection title="KONFIDENZ" expanded={expanded.konfidenz} onToggle={() => toggle('konfidenz')}>
          <SidebarItem outline label="Alle" active={confidenceFilter === 'alle'} onClick={() => onConfidenceFilter('alle')} />
          <SidebarItem dot="green" label="Hoch  >90%" active={confidenceFilter === 'hoch'} onClick={() => onConfidenceFilter('hoch')} />
          <SidebarItem dot="amber" label="Mittel  70–90%" active={confidenceFilter === 'mittel'} onClick={() => onConfidenceFilter('mittel')} />
          <SidebarItem dot="red" label="Niedrig  <70%" active={confidenceFilter === 'niedrig'} onClick={() => onConfidenceFilter('niedrig')} />
        </SidebarSection>

        {/* AKTION */}
        <SidebarSection title="AKTION" expanded={expanded.aktion} onToggle={() => toggle('aktion')}>
          <SidebarItem outline label="Alle" active={actionFilter === 'alle'} onClick={() => onActionFilter('alle')} />
          <SidebarItem dot="violet" label="Info-Antwort" active={actionFilter === 'Info-Antwort'} onClick={() => onActionFilter('Info-Antwort')} />
          <SidebarItem dot="amber" label="Teilerstattung" active={actionFilter === 'Teilerstattung'} onClick={() => onActionFilter('Teilerstattung')} />
          <SidebarItem dot="violet" label="Ersatzlieferung" active={actionFilter === 'Ersatzlieferung'} onClick={() => onActionFilter('Ersatzlieferung')} />
          <SidebarItem dot="green" label="Vollerstattung" active={actionFilter === 'Vollerstattung'} onClick={() => onActionFilter('Vollerstattung')} />
        </SidebarSection>
      </div>
    </div>
  );
}