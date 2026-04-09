import React, { useState, useMemo } from 'react';
import { Search, Filter, ArrowUpDown } from 'lucide-react';
import { cn } from '@/lib/utils';
import { motion, AnimatePresence } from 'framer-motion';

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

function getAvatarColor(email) {
  const colors = [
    'bg-red-500',
    'bg-blue-500',
    'bg-purple-500',
    'bg-green-500',
    'bg-yellow-500',
    'bg-pink-500',
    'bg-indigo-500',
  ];
  const hash = email.from_email.charCodeAt(0) + email.from_email.charCodeAt(1);
  return colors[hash % colors.length];
}

export default function InboxMainListNew({ 
  emails = [], 
  selectedEmail, 
  onSelectEmail,
  isLoading,
  activeFilter
}) {
  const [searchTerm, setSearchTerm] = useState('');
  const [sortBy, setSortBy] = useState('date-desc');

  const filteredEmails = useMemo(() => {
    let result = emails.filter(email =>
      email.from_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      email.from_email?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      email.subject?.toLowerCase().includes(searchTerm.toLowerCase())
    );

    // Sort
    if (sortBy === 'date-desc') {
      result.sort((a, b) => new Date(b.received_at) - new Date(a.received_at));
    } else if (sortBy === 'date-asc') {
      result.sort((a, b) => new Date(a.received_at) - new Date(b.received_at));
    } else if (sortBy === 'sender') {
      result.sort((a, b) => (a.from_name || a.from_email).localeCompare(b.from_name || b.from_email));
    } else if (sortBy === 'subject') {
      result.sort((a, b) => a.subject.localeCompare(b.subject));
    }

    return result;
  }, [emails, searchTerm, sortBy]);

  return (
    <div className="w-96 border-r border-slate-200 bg-white flex flex-col h-full">
      {/* Header */}
      <div className="px-4 py-4 border-b border-slate-200 flex-shrink-0">
        <h2 className="text-sm font-bold uppercase tracking-wide text-slate-600 mb-3">Inbox</h2>
        
        {/* Controls */}
        <div className="flex items-center gap-2">
          {/* Search */}
          <div className="flex-1 flex items-center gap-2 bg-slate-100 border border-slate-300 rounded-lg px-2.5 py-2">
            <Search className="w-4 h-4 text-slate-400" />
            <input
              type="text"
              placeholder="Suchen..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="flex-1 bg-transparent text-xs focus:outline-none placeholder:text-slate-400"
            />
          </div>

          {/* Filter */}
          <button className="p-2 rounded-lg hover:bg-slate-100 text-slate-600 transition-colors">
            <Filter className="w-4 h-4" />
          </button>

          {/* Sort */}
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            className="px-2 py-1.5 text-xs border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="date-desc">Neueste</option>
            <option value="date-asc">Älteste</option>
            <option value="sender">Absender</option>
            <option value="subject">Betreff</option>
          </select>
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
            <AnimatePresence>
              {filteredEmails.map((email, index) => {
                const isSelected = selectedEmail?.id === email.id;
                const avatarColor = getAvatarColor(email);

                return (
                  <motion.button
                    key={email.id}
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: index * 0.02 }}
                    onClick={() => onSelectEmail(email)}
                    className={cn(
                      'w-full text-left px-4 py-3 hover:bg-slate-50 transition-colors duration-200 border-l-4',
                      isSelected
                        ? 'border-l-blue-600 bg-blue-50'
                        : 'border-l-transparent'
                    )}
                  >
                    <div className="flex items-start gap-3">
                      {/* Avatar */}
                      <div className={cn(
                        'w-10 h-10 rounded-full flex items-center justify-center text-white text-sm font-bold flex-shrink-0',
                        avatarColor
                      )}>
                        {getInitials(email.from_name || email.from_email)}
                      </div>

                      <div className="flex-1 min-w-0">
                        {/* Name & Time */}
                        <div className="flex items-center justify-between gap-2 mb-1">
                          <span className="text-sm font-semibold text-slate-900 truncate">
                            {email.from_name || email.from_email.split('@')[0]}
                          </span>
                          <span className="text-xs text-slate-500 flex-shrink-0">
                            {getTimeAgo(email.received_at)}
                          </span>
                        </div>

                        {/* Subject */}
                        <p className="text-sm text-slate-700 truncate mb-2">
                          {email.subject}
                        </p>

                        {/* Badges */}
                        <div className="flex items-center gap-2 flex-wrap">
                          {email.state === 'NeedsSOP' && (
                            <span className="inline-flex items-center gap-1 text-xs bg-orange-100 text-orange-700 px-2 py-1 rounded font-medium">
                              <span>●</span> Support-Prüfung
                            </span>
                          )}
                          {email.state === 'Draft' && (
                            <span className="inline-flex items-center gap-1 text-xs bg-blue-100 text-blue-700 px-2 py-1 rounded font-medium">
                              <span>●</span> Entwurf
                            </span>
                          )}
                          {email.state === 'Unassigned' && (
                            <span className="inline-flex items-center gap-1 text-xs bg-yellow-100 text-yellow-700 px-2 py-1 rounded font-medium">
                              <span>●</span> Nicht zugewiesen
                            </span>
                          )}
                          
                          {email.tags?.includes('warning') && (
                            <span className="inline-flex items-center text-xs bg-red-100 text-red-700 px-2 py-1 rounded font-medium">
                              ⚠ Warnung
                            </span>
                          )}

                          {email.order_id && (
                            <span className="text-xs bg-slate-100 text-slate-700 px-2 py-1 rounded font-mono">
                              #{email.order_id.slice(-8)}
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                  </motion.button>
                );
              })}
            </AnimatePresence>
          </div>
        )}
      </div>
    </div>
  );
}