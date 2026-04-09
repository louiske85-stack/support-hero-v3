import React, { useState, useMemo } from 'react';
import { Search, Filter, ArrowUpDown, MoreVertical, CheckSquare2, Square } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import EmailSortBar from './EmailSortBar';
import AdvancedFilters from './AdvancedFilters';
import BulkSelectBar from './BulkSelectBar';
import { AnimatePresence, motion } from 'framer-motion';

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
  isLoading,
  onBulkDelete,
  onBulkArchive,
  onBulkMarkRead,
  onBulkMarkUnread
}) {
  const [searchTerm, setSearchTerm] = useState('');
  const [sortBy, setSortBy] = useState({ field: 'received_at', order: 'desc' });
  const [advancedFilters, setAdvancedFilters] = useState({});
  const [selectedEmails, setSelectedEmails] = useState(new Set());

  // Apply filters and sort
  const filteredAndSortedEmails = useMemo(() => {
    let result = emails.filter(email =>
      email.from_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      email.from_email?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      email.subject?.toLowerCase().includes(searchTerm.toLowerCase())
    );

    // Apply advanced filters
    if (advancedFilters.readStatus) {
      result = result.filter(e => 
        advancedFilters.readStatus === 'unread' 
          ? e.read_status === 'unread'
          : e.read_status === 'read'
      );
    }

    if (advancedFilters.hasAttachments) {
      result = result.filter(e => e.attachments_meta?.length > 0);
    }

    // Sort
    result.sort((a, b) => {
      let aVal = a[sortBy.field];
      let bVal = b[sortBy.field];

      if (sortBy.field === 'received_at') {
        aVal = new Date(aVal);
        bVal = new Date(bVal);
      }

      if (sortBy.order === 'desc') {
        return bVal > aVal ? 1 : -1;
      }
      return aVal > bVal ? 1 : -1;
    });

    return result;
  }, [emails, searchTerm, sortBy, advancedFilters]);

  const isSelectAll = selectedEmails.size === filteredAndSortedEmails.length && filteredAndSortedEmails.length > 0;

  const handleToggleEmail = (emailId) => {
    const newSelected = new Set(selectedEmails);
    if (newSelected.has(emailId)) {
      newSelected.delete(emailId);
    } else {
      newSelected.add(emailId);
    }
    setSelectedEmails(newSelected);
  };

  const handleSelectAll = () => {
    if (isSelectAll) {
      setSelectedEmails(new Set());
    } else {
      setSelectedEmails(new Set(filteredAndSortedEmails.map(e => e.id)));
    }
  };

  const handleBulkDelete = async () => {
    const emailIds = Array.from(selectedEmails);
    await onBulkDelete?.(emailIds);
    setSelectedEmails(new Set());
  };

  const handleBulkArchive = async () => {
    const emailIds = Array.from(selectedEmails);
    await onBulkArchive?.(emailIds);
    setSelectedEmails(new Set());
  };

  const handleBulkMarkRead = async () => {
    const emailIds = Array.from(selectedEmails);
    await onBulkMarkRead?.(emailIds);
    setSelectedEmails(new Set());
  };

  const handleBulkMarkUnread = async () => {
    const emailIds = Array.from(selectedEmails);
    await onBulkMarkUnread?.(emailIds);
    setSelectedEmails(new Set());
  };

  return (
    <div className="w-96 border-r border-slate-200 bg-white flex flex-col h-full">
      <AnimatePresence>
        {selectedEmails.size > 0 && (
          <BulkSelectBar
            selectedCount={selectedEmails.size}
            totalCount={filteredAndSortedEmails.length}
            onSelectAll={handleSelectAll}
            onClearSelection={() => setSelectedEmails(new Set())}
            onDelete={handleBulkDelete}
            onArchive={handleBulkArchive}
            onMarkRead={handleBulkMarkRead}
            onMarkUnread={handleBulkMarkUnread}
            isSelectAll={isSelectAll}
          />
        )}
      </AnimatePresence>

      {/* Header */}
      <div className="px-4 py-3 border-b border-slate-200 flex-shrink-0">
        <h2 className="text-xs font-bold uppercase tracking-wide text-slate-600 mb-3">E-Mail Liste</h2>
        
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
          <EmailSortBar 
            currentSort={sortBy.field === 'received_at' && sortBy.order === 'desc' ? 'date-desc' : 'date-asc'}
            onSortChange={(option) => setSortBy({ field: option.field, order: option.order })}
          />
          <AdvancedFilters
            filters={advancedFilters}
            onFilterChange={setAdvancedFilters}
            onClearFilters={() => setAdvancedFilters({})}
          />
        </div>
      </div>

      {/* Email List */}
      <div className="flex-1 overflow-y-auto">
        {isLoading ? (
          <div className="p-4 text-center text-sm text-slate-400">Laden...</div>
        ) : filteredAndSortedEmails.length === 0 ? (
          <div className="p-4 text-center text-sm text-slate-400">Keine E-Mails</div>
        ) : (
          <div className="divide-y divide-slate-100">
            {filteredAndSortedEmails.map((email, index) => (
              <motion.button
                key={email.id}
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: index * 0.02 }}
                onClick={() => onSelectEmail(email)}
                className={cn(
                  'w-full text-left px-3 py-2.5 hover:bg-slate-50 transition-colors duration-200 border-l-2 flex items-start gap-2',
                  selectedEmail?.id === email.id
                    ? 'border-l-indigo-600 bg-blue-50'
                    : 'border-l-transparent'
                )}
              >
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    handleToggleEmail(email.id);
                  }}
                  className="pt-2 flex-shrink-0"
                >
                  {selectedEmails.has(email.id) ? (
                    <CheckSquare2 className="w-4 h-4 text-indigo-600" />
                  ) : (
                    <Square className="w-4 h-4 text-slate-300" />
                  )}
                </button>

                <div className="flex-1 min-w-0">
                  {/* Avatar */}
                  <div className="w-8 h-8 rounded-full bg-red-500 flex items-center justify-center text-white text-xs font-bold flex-shrink-0">
                    {getInitials(email.from_name || email.from_email)}
                  </div>

                  <div className="flex-1 min-w-0 mt-2">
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
                      {email.attachments_meta?.length > 0 && (
                        <span className="text-xs bg-slate-100 text-slate-700 px-2 py-0.5 rounded">
                          📎 {email.attachments_meta.length}
                        </span>
                      )}
                      {email.order_id && (
                        <span className="text-xs bg-slate-150 text-slate-700 px-2 py-0.5 rounded font-mono text-[11px]">
                          #{email.order_id.slice(-8)}
                        </span>
                      )}
                    </div>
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
              </motion.button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}