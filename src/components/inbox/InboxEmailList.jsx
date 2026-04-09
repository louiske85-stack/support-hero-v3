import React, { useState } from 'react';
import { Search, Filter, ArrowUpDown, MoreVertical } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';

function getInitials(name) {
  return name
    .split(' ')
    .map(n => n[0])
    .join('')
    .toUpperCase()
    .slice(0, 2);
}

function getTimeAgo(date) {
  const now = new Date();
  const then = new Date(date);
  const seconds = Math.floor((now - then) / 1000);
  
  if (seconds < 60) return 'gerade';
  if (seconds < 3600) return `${Math.floor(seconds / 60)}m`;
  if (seconds < 86400) return `${Math.floor(seconds / 3600)}h`;
  return `${Math.floor(seconds / 86400)}d`;
}

function StateBadge({ state }) {
  const stateConfig = {
    'Unassigned': { label: 'Aussortierung', color: 'bg-orange-100 text-orange-700' },
    'Draft': { label: 'Support-Prüfung', color: 'bg-blue-100 text-blue-700' },
    'NeedsHuman': { label: 'Wartend', color: 'bg-yellow-100 text-yellow-700' },
    'Sent': { label: 'Gesendet', color: 'bg-green-100 text-green-700' },
  };

  const config = stateConfig[state] || { label: state, color: 'bg-slate-100 text-slate-700' };

  return (
    <span className={cn('text-xs font-medium px-2 py-1 rounded-full', config.color)}>
      {config.label}
    </span>
  );
}

export default function InboxEmailList({ 
  emails = [], 
  selectedEmail, 
  onSelectEmail,
  isLoading 
}) {
  const [searchTerm, setSearchTerm] = useState('');

  const filteredEmails = emails.filter(email =>
    email.from_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    email.from_email?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    email.subject?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="w-96 border-r border-slate-200 bg-white flex flex-col h-full">
      {/* Header */}
      <div className="px-4 py-3 border-b border-slate-200">
        <h2 className="text-xs font-bold uppercase tracking-wide text-slate-600 mb-3">Inbox</h2>
        
        {/* Search & Controls */}
        <div className="flex items-center gap-2">
          <div className="flex-1 flex items-center gap-2 bg-slate-100 border border-slate-300 rounded-md px-2.5 py-1.5">
            <Search className="w-4 h-4 text-slate-400" />
            <input
              type="text"
              placeholder="Suchen..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="flex-1 bg-transparent text-xs focus:outline-none placeholder:text-slate-400"
            />
          </div>
          <Button variant="ghost" size="sm" className="h-8 w-8 px-0 text-slate-500 hover:text-slate-700 hover:bg-slate-100">
            <Filter className="w-4 h-4" />
          </Button>
          <Button variant="ghost" size="sm" className="h-8 w-8 px-0 text-slate-500 hover:text-slate-700 hover:bg-slate-100">
            <ArrowUpDown className="w-4 h-4" />
          </Button>
        </div>
      </div>

      {/* Email List */}
      <div className="flex-1 overflow-y-auto">
        {isLoading ? (
          <div className="p-4 text-center text-sm text-slate-400">Laden...</div>
        ) : filteredEmails.length === 0 ? (
          <div className="p-4 text-center text-sm text-slate-400">Keine E-Mails</div>
        ) : (
          <div className="divide-y divide-slate-100">
            {filteredEmails.map((email) => (
              <button
                key={email.id}
                onClick={() => onSelectEmail(email)}
                className={cn(
                  'w-full text-left px-3 py-2.5 hover:bg-slate-50 transition-colors duration-200 border-l-2',
                  selectedEmail?.id === email.id
                    ? 'border-l-indigo-600 bg-blue-50'
                    : 'border-l-transparent'
                )}
              >
                <div className="flex items-start gap-2.5">
                  {/* Avatar */}
                  <div className="w-8 h-8 rounded-full bg-red-500 flex items-center justify-center text-white text-xs font-bold flex-shrink-0">
                    {getInitials(email.from_name || email.from_email)}
                  </div>

                  <div className="flex-1 min-w-0">
                    {/* Name & Time */}
                    <div className="flex items-center justify-between gap-2 mb-0.5">
                      <span className="text-sm font-semibold text-slate-900 truncate">
                        {email.from_name || email.from_email.split('@')[0]}
                      </span>
                      <span className="text-xs text-slate-500 flex-shrink-0 font-medium">
                        {getTimeAgo(email.received_at)}
                      </span>
                    </div>

                    {/* Subject */}
                    <p className="text-sm text-slate-700 truncate mb-1.5 leading-tight">
                      {email.subject}
                    </p>

                    {/* Badges */}
                    <div className="flex items-center gap-1.5 flex-wrap">
                      <StateBadge state={email.state} />
                      {email.order_id && (
                        <span className="text-xs bg-slate-150 text-slate-700 px-2 py-0.5 rounded font-mono text-[11px]">
                          #{email.order_id.slice(-8)}
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Menu */}
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                    }}
                    className="p-1 hover:bg-slate-200 rounded text-slate-400 hover:text-slate-600 flex-shrink-0"
                  >
                    <MoreVertical className="w-3.5 h-3.5" />
                  </button>
                </div>
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}