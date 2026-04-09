import React, { useState } from 'react';
import { Search, Plus, Filter, ArrowUpDown } from 'lucide-react';
import { cn } from '@/lib/utils';

function getInitials(name) {
  return name
    ?.split(' ')
    .map(n => n[0])
    .join('')
    .toUpperCase()
    .slice(0, 2) || '?';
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

const STATE_COLORS = {
  Unassigned: 'bg-red-100 text-red-700',
  Draft: 'bg-amber-100 text-amber-700',
  Processing: 'bg-amber-100 text-amber-700',
  Sent: 'bg-green-100 text-green-700',
  NeedsSOP: 'bg-yellow-100 text-yellow-700',
  NeedsHuman: 'bg-orange-100 text-orange-700',
  Error: 'bg-red-100 text-red-700',
};

const STATE_LABELS = {
  Unassigned: 'Nicht zugewiesen',
  Draft: 'Support-Prüfung',
  Processing: 'Support-Prüfung',
  Sent: 'Versendet',
  NeedsSOP: 'Braucht SOP',
  NeedsHuman: 'Braucht Mensch',
  Error: 'Fehler',
};

export default function InboxMainList({
  emails,
  isLoading,
  selectedEmail,
  onSelectEmail,
  searchQuery,
  onSearchChange,
}) {
  return (
    <div className="w-full flex flex-col bg-white/60 backdrop-blur-sm h-full">
      {/* EMAIL LIST - SCROLLBAR */}
      <div className="flex-1 overflow-y-auto p-1.5 space-y-1.5 thin-scrollbar min-h-0">
        {isLoading ? (
          <div className="flex items-center justify-center h-full text-slate-500">
            Lädt...
          </div>
        ) : emails.length === 0 ? (
          <div className="flex items-center justify-center h-full text-slate-500">
            Keine Emails gefunden
          </div>
        ) : (
          emails.map((email, idx) => (
            <div
              key={email.id}
              className={cn(
                'p-2 rounded-lg border border-slate-200 bg-white/80 cursor-pointer hover:shadow-sm transition',
                selectedEmail?.id === email.id && 'bg-white ring-1 ring-slate-400 border-transparent'
              )}
              onClick={() => onSelectEmail(email)}
            >
              {/* SENDER + TIME */}
              <div className="flex items-center gap-2 mb-1">
                <div className="w-7 h-7 rounded-full bg-gradient-to-br from-slate-600 to-slate-500 text-white flex items-center justify-center text-[10px] font-bold flex-shrink-0">
                  {getInitials(email.from_name || email.from_email)}
                </div>
                <span className="text-[12px] font-semibold text-slate-900 flex-1 truncate">
                  {email.from_name || email.from_email}
                </span>
                <span className="text-[11px] text-slate-500 flex-shrink-0">{getTimeAgo(email.received_at)}</span>
              </div>

              {/* SUBJECT */}
              <p className="text-[12px] text-slate-700 font-medium truncate mb-1 leading-snug">{email.subject}</p>

              {/* BADGES */}
              <div className="flex items-center gap-1 flex-wrap">
                {email.state && (
                  <span className={cn('inline-block px-1.5 py-0.5 text-[11px] font-semibold rounded', STATE_COLORS[email.state] || 'bg-slate-100 text-slate-700')}>
                    {STATE_LABELS[email.state] || email.state}
                  </span>
                )}
                {email.order_id && (
                  <span className="inline-block px-1.5 py-0.5 text-[11px] font-mono bg-slate-100 text-slate-700 rounded">
                    #TKT-{email.order_id.slice(-8).toUpperCase()}
                  </span>
                )}
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}