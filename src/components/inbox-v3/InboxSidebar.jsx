import React from 'react';
import { cn } from '@/lib/utils';
import { Search, Plus, Mail, AlertCircle, Clock, CheckCircle2, Inbox } from 'lucide-react';

const FILTERS = [
  { id: 'Alle', label: 'Alle', icon: Inbox, color: 'text-slate-600' },
  { id: 'Meine Inbox', label: 'Meine Inbox', icon: Mail, color: 'text-blue-600' },
  { id: 'Nicht zugewiesen', label: 'Nicht zugewiesen', icon: AlertCircle, color: 'text-red-600' },
];

export default function InboxSidebar({ activeFilter, onFilterChange, emailCount }) {
  return (
    <div className="w-64 bg-white border-r border-slate-200 flex flex-col flex-shrink-0 h-full overflow-hidden">
      {/* HEADER */}
      <div className="p-4 border-b border-slate-200">
        <h1 className="text-xl font-bold text-slate-900 mb-4">Inbox</h1>
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <input
            type="text"
            placeholder="Suchen..."
            className="w-full pl-9 pr-3 py-2 text-xs border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white"
          />
        </div>
      </div>

      {/* FILTERS */}
      <nav className="flex-1 min-h-0 overflow-y-auto px-2 py-4 space-y-1">
        <h3 className="text-xs font-bold uppercase tracking-wide text-slate-500 px-3 mb-3">
          ZUWEISUNGEN
        </h3>
        
        {FILTERS.map((filter) => {
          const Icon = filter.icon;
          return (
            <button
              key={filter.id}
              onClick={() => onFilterChange(filter.id)}
              className={cn(
                'w-full flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition',
                activeFilter === filter.id
                  ? 'bg-slate-100 text-slate-900'
                  : 'text-slate-700 hover:bg-slate-50'
              )}
            >
              <Icon className={cn('w-4 h-4', filter.color)} />
              <span className="flex-1 text-left">{filter.label}</span>
            </button>
          );
        })}
      </nav>

      {/* FOOTER */}
      <div className="p-4 border-t border-slate-200">
        <button className="w-full px-4 py-2 bg-blue-600 text-white text-sm font-semibold rounded-lg hover:bg-blue-700 transition flex items-center gap-2 justify-center">
          <Plus className="w-4 h-4" />
          Neue Email
        </button>
      </div>
    </div>
  );
}