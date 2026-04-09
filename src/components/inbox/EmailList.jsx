import React from 'react';
import { format } from 'date-fns';
import { de } from 'date-fns/locale';
import { cn } from '@/lib/utils';
import { Badge } from '@/components/ui/badge';
import { Checkbox } from '@/components/ui/checkbox';
import { useLanguage } from '@/components/i18n/LanguageProvider';
import {
  Mail,
  AlertCircle,
  CheckCircle2,
  Clock,
  FileQuestion,
  UserX,
  Send,
  AlertTriangle,
  Trash,
  RotateCcw
} from 'lucide-react';
import { Button } from '@/components/ui/button';

const priorityColors = {
  low: 'bg-slate-100 text-slate-600',
  medium: 'bg-blue-100 text-blue-600',
  high: 'bg-orange-100 text-orange-600',
  urgent: 'bg-red-100 text-red-600',
};

export default function EmailList({ emails, selectedId, onSelect, loading, onDelete, showTrash, onRestore, onPermanentlyDelete }) {
  const { t } = useLanguage();
  
  const stateConfig = {
    Unassigned: { label: t.inbox.states.unassigned, color: 'bg-slate-100 text-slate-700', icon: Mail },
    Draft: { label: t.inbox.states.draft, color: 'bg-amber-100 text-amber-700', icon: Clock },
    AutoSendQueued: { label: t.inbox.states.autoSendQueued, color: 'bg-emerald-100 text-emerald-700', icon: Send },
    Sent: { label: t.inbox.states.sent, color: 'bg-green-100 text-green-700', icon: CheckCircle2 },
    NeedsSOP: { label: t.inbox.states.needsSOP, color: 'bg-purple-100 text-purple-700', icon: FileQuestion },
    NeedsHuman: { label: t.inbox.states.needsHuman, color: 'bg-orange-100 text-orange-700', icon: UserX },
    Error: { label: t.inbox.states.error, color: 'bg-red-100 text-red-700', icon: AlertTriangle },
  };
  if (loading) {
    return (
      <div className="space-y-2">
        {[1, 2, 3, 4, 5].map(i => (
          <div key={i} className="bg-white rounded-lg p-4 animate-pulse">
            <div className="h-4 bg-slate-200 rounded w-1/3 mb-2" />
            <div className="h-3 bg-slate-100 rounded w-2/3 mb-2" />
            <div className="h-3 bg-slate-100 rounded w-1/2" />
          </div>
        ))}
      </div>
    );
  }

  if (emails.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-12 px-4 text-center">
        <div className="w-12 h-12 bg-slate-100 rounded-lg flex items-center justify-center mb-3">
          <Mail className="w-6 h-6 text-slate-400" />
        </div>
        <h3 className="font-medium text-slate-900 mb-1">{t.inbox.emailList.noEmails}</h3>
        <p className="text-sm text-slate-500">{t.inbox.emailList.noEmailsDesc}</p>
      </div>
    );
  }

  return (
    <div className="space-y-3" role="list" aria-label="Email list">
      {emails.map((email) => {
        const state = stateConfig[email.state] || stateConfig.Unassigned;
        const StateIcon = state.icon;
        const isSelected = selectedId === email.id;

        return (
          <div
            key={email.id}
            onClick={() => onSelect(email)}
            role="listitem"
            tabIndex={0}
            aria-selected={isSelected}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                onSelect(email);
              }
            }}
            className={cn(
              "rounded-lg p-3 cursor-pointer transition-all border focus:outline-none focus:ring-2 focus:ring-violet-500",
              isSelected
                ? "bg-slate-50 dark:bg-slate-800 border-slate-400 dark:border-slate-600 shadow-sm"
                : "bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 hover:border-slate-300"
            )}
          >
            <div className="space-y-2">
              {/* Top row: Sender and State Badge */}
              <div className="flex items-center justify-between gap-2">
                <span className="font-semibold text-slate-900 dark:text-white text-sm truncate">
                  {email.from_name || email.from_email}
                </span>
                <div className="flex gap-1 flex-shrink-0 flex-wrap justify-end">
                  <Badge className={cn("text-xs whitespace-nowrap", state.color)}>
                    <StateIcon className="w-3 h-3 mr-1" aria-hidden="true" />
                    <span className="sr-only">Status: </span>
                    {state.label}
                  </Badge>
                  {email.priority && email.priority !== 'medium' && (
                    <Badge className={cn("text-xs", priorityColors[email.priority])}>
                      <span className="sr-only">Priority: </span>
                      {t.inbox.priority[email.priority]}
                    </Badge>
                  )}
                </div>
              </div>

              {/* Subject */}
              <h4 className="text-sm font-semibold text-slate-800 dark:text-slate-200 line-clamp-1 lg:line-clamp-2">
                {email.subject}
              </h4>
              
              {/* Preview */}
              <p className="text-xs text-slate-500 dark:text-slate-400 line-clamp-2 hidden sm:block">
                {email.body_plain?.substring(0, 80)}
              </p>
              
              {/* Footer: Metadata */}
              <div className="flex items-center justify-between text-xs text-slate-400 pt-1 border-t border-slate-100">
                <span className="truncate">{email.from_email}</span>
                <div className="flex gap-2 ml-2">
                  {email.order_id && (
                    <span className="text-violet-600 font-medium">#{email.order_id}</span>
                  )}
                  <span className="whitespace-nowrap">
                    {email.received_at && format(new Date(email.received_at), 'HH:mm', { locale: de })}
                  </span>
                </div>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}