import React from 'react';
import { Mail, Send, FileText, Trash2, CheckSquare2, Plus, Search } from 'lucide-react';
import { cn } from '@/lib/utils';

export default function InboxSidebarNew({ activeFilter, onFilterChange, counts = {} }) {
  const folders = [
    { id: 'inbox', label: 'Alle', icon: Mail, count: counts.inbox },
    { id: 'unread', label: 'Meine Inbox', icon: CheckSquare2, count: counts.unread },
    { id: 'drafts', label: 'Nicht zugewiesen', icon: FileText, count: counts.drafts },
  ];

  return (
    <div className="w-48 bg-white border-r border-slate-200 flex flex-col h-full">
      {/* Header */}
      <div className="px-4 py-4 border-b border-slate-200">
        <h1 className="text-xl font-bold text-slate-900 mb-4">Inbox</h1>
        
        {/* Search */}
        <div className="flex items-center gap-2 bg-slate-100 border border-slate-300 rounded-lg px-2.5 py-2">
          <Search className="w-4 h-4 text-slate-400" />
          <input
            type="text"
            placeholder="Suchen..."
            className="flex-1 bg-transparent text-sm focus:outline-none placeholder:text-slate-400"
          />
        </div>
      </div>

      {/* New Email Button */}
      <div className="px-4 py-4 border-b border-slate-200">
        <button className="w-full flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg px-4 py-2 font-medium text-sm transition-colors">
          <Plus className="w-4 h-4" />
          Neue E-Mail
        </button>
      </div>

      {/* Folders */}
      <div className="flex-1 overflow-y-auto px-3 py-3">
        <div className="text-xs font-semibold uppercase tracking-wider text-slate-500 mb-3 px-1">
          Zuweisungen
        </div>
        
        {folders.map(folder => {
          const Icon = folder.icon;
          const isActive = activeFilter === folder.id;
          
          return (
            <button
              key={folder.id}
              onClick={() => onFilterChange(folder.id)}
              className={cn(
                'w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-200 mb-1',
                isActive
                  ? 'bg-blue-50 text-blue-700'
                  : 'text-slate-700 hover:bg-slate-50'
              )}
            >
              <Icon className="w-4 h-4 flex-shrink-0" />
              <span className="flex-1 text-left">{folder.label}</span>
              {folder.count > 0 && (
                <span className={cn(
                  'inline-flex items-center justify-center min-w-[20px] h-5 px-2 rounded-full text-xs font-semibold',
                  isActive ? 'bg-blue-200 text-blue-700' : 'bg-slate-200 text-slate-700'
                )}>
                  {folder.count}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* Footer */}
      <div className="px-4 py-4 border-t border-slate-200 text-xs text-slate-500">
        <p>© 2026 Support Hero</p>
      </div>
    </div>
  );
}