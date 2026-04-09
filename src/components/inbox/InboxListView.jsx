import React, { useState } from 'react';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { ScrollArea } from '@/components/ui/scroll-area';
import { format } from 'date-fns';
import { de } from 'date-fns/locale';
import { cn } from '@/lib/utils';
import {
  Mail, Clock, Send, CheckCircle2, AlertCircle, FileQuestion, 
  UserX, Zap, Search, Package, Trash2
} from 'lucide-react';
import EmptyState from '@/components/ui/empty-state';

const stateConfig = {
  Unassigned: { label: 'Eingehend', color: 'bg-slate-100 text-slate-700 border-slate-300', icon: Mail, actionLabel: 'Verarbeiten' },
  Draft: { label: 'Entwurf', color: 'bg-amber-100 text-amber-700 border-amber-300', icon: Clock, actionLabel: 'Prüfen' },
  AutoSendQueued: { label: 'Auto-Send', color: 'bg-emerald-100 text-emerald-700 border-emerald-300', icon: Send, actionLabel: null },
  Sent: { label: 'Gesendet', color: 'bg-green-100 text-green-700 border-green-300', icon: CheckCircle2, actionLabel: null },
  NeedsSOP: { label: 'SOP fehlt', color: 'bg-purple-100 text-purple-700 border-purple-300', icon: FileQuestion, actionLabel: 'SOP erstellen' },
  NeedsHuman: { label: 'Eskalation', color: 'bg-orange-100 text-orange-700 border-orange-300', icon: UserX, actionLabel: 'Bearbeiten' },
  Error: { label: 'Fehler', color: 'bg-red-100 text-red-700 border-red-300', icon: AlertCircle, actionLabel: 'Prüfen' },
};

function EmailRow({ email, isSelected, onSelect, onQuickAction }) {
  const state = stateConfig[email.state] || stateConfig.Unassigned;
  const StateIcon = state.icon;
  
  const getIntentSummary = (email) => {
    if (email.order_id) return `Bestellung #${email.order_id}`;
    if (email.subject?.toLowerCase().includes('retoure')) return 'Rückerstattung';
    if (email.subject?.toLowerCase().includes('lieferung')) return 'Versand';
    return 'Kundenanfrage';
  };

  return (
    <div
      className={cn(
        "group flex items-center gap-4 p-3 rounded-lg cursor-pointer transition-all border-2 hover:shadow-sm",
        isSelected 
          ? 'border-violet-500 bg-violet-50/50' 
          : 'border-slate-200 hover:border-slate-300 bg-white'
      )}
      onClick={() => onSelect(email)}
    >
      {/* Status */}
      <div className="flex-shrink-0">
        <div className={cn("w-10 h-10 rounded-lg flex items-center justify-center", state.color)}>
          <StateIcon className="w-5 h-5" />
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 min-w-0 grid grid-cols-12 gap-4 items-center">
        {/* From & Subject */}
        <div className="col-span-5 min-w-0">
          <div className="flex items-center gap-2 mb-1">
            <p className="font-semibold text-slate-900 text-sm truncate">
              {email.from_name || 'Unbekannt'}
            </p>
            {(email.priority === 'high' || email.priority === 'urgent') && (
              <Badge className="bg-red-100 text-red-700 text-xs px-1.5 py-0">!</Badge>
            )}
          </div>
          <p className="text-sm text-slate-700 font-medium truncate">
            {email.subject}
          </p>
          <p className="text-xs text-slate-500 truncate mt-0.5">
            {email.from_email}
          </p>
        </div>

        {/* Intent */}
        <div className="col-span-2">
          <Badge variant="outline" className="text-xs bg-white">
            <Package className="h-3 w-3 mr-1" />
            {getIntentSummary(email)}
          </Badge>
        </div>

        {/* State */}
        <div className="col-span-2">
          <Badge className={cn("text-xs", state.color)}>
            <StateIcon className="w-3 h-3 mr-1" />
            {state.label}
          </Badge>
        </div>

        {/* Time */}
        <div className="col-span-2 text-right">
          <p className="text-xs text-slate-500">
            {email.received_at 
              ? format(new Date(email.received_at), 'dd.MM. HH:mm', { locale: de })
              : '—'}
          </p>
        </div>

        {/* Action */}
        <div className="col-span-1 flex justify-end">
          {state.actionLabel && (
            <Button
              size="sm"
              variant="ghost"
              className="h-8 px-3 text-xs opacity-0 group-hover:opacity-100 hover:bg-violet-100 hover:text-violet-700"
              onClick={(e) => {
                e.stopPropagation();
                onQuickAction(email.state === 'Unassigned' ? 'process' : 'open', email);
              }}
            >
              <Zap className="h-3 w-3 mr-1" />
              {state.actionLabel}
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}

export default function InboxListView({ 
  emails, 
  selectedEmail, 
  onSelectEmail, 
  onQuickAction,
  loading,
  activeFilter,
  onFilterChange
}) {
  const [searchTerm, setSearchTerm] = useState('');

  if (loading) {
    return (
      <div className="space-y-2 p-4">
        {[1, 2, 3, 4, 5, 6, 7, 8].map(i => (
          <div key={i} className="h-20 bg-slate-100 rounded-lg animate-pulse" />
        ))}
      </div>
    );
  }

  const filteredEmails = emails.filter(email => {
    const matchesSearch = 
      email.from_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      email.from_email?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      email.subject?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      email.order_id?.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesFilter = activeFilter === 'all' || email.state === activeFilter;
    
    return matchesSearch && matchesFilter;
  });

  if (emails.length === 0) {
    return (
      <EmptyState
        icon={Mail}
        title="Keine E-Mails"
        description="Es sind noch keine E-Mails in der Inbox vorhanden."
      />
    );
  }

  return (
    <div className="flex flex-col h-full">
      {/* Search & Filter Bar */}
      <div className="p-4 bg-white border-b space-y-3">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <Input
            placeholder="Suche nach Absender, Betreff oder Bestellnummer..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-10"
          />
        </div>

        {/* Filter Pills */}
        <div className="flex gap-2 overflow-x-auto">
          {[
            { value: 'all', label: 'Alle' },
            { value: 'Unassigned', label: 'Eingehend' },
            { value: 'Draft', label: 'Entwürfe' },
            { value: 'AutoSendQueued', label: 'Auto-Send' },
            { value: 'Sent', label: 'Gesendet' },
            { value: 'NeedsSOP', label: 'SOP fehlt' },
            { value: 'NeedsHuman', label: 'Eskalation' },
          ].map(filter => {
            const count = filter.value === 'all' 
              ? emails.length 
              : emails.filter(e => e.state === filter.value).length;
            const isActive = activeFilter === filter.value;

            return (
              <button
                key={filter.value}
                onClick={() => onFilterChange(filter.value)}
                className={cn(
                  "flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap transition-colors",
                  isActive
                    ? 'bg-slate-900 text-white'
                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                )}
              >
                {filter.label}
                {count > 0 && (
                  <Badge variant={isActive ? 'secondary' : 'outline'} className="text-xs px-1.5">
                    {count}
                  </Badge>
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Email List */}
      <ScrollArea className="flex-1">
        <div className="p-4 space-y-2">
          {filteredEmails.length === 0 ? (
            <EmptyState
              icon={Search}
              title="Keine Ergebnisse"
              description={searchTerm 
                ? `Keine E-Mails entsprechen "${searchTerm}"`
                : 'Keine E-Mails in dieser Kategorie'
              }
            />
          ) : (
            filteredEmails.map((email) => (
              <EmailRow
                key={email.id}
                email={email}
                isSelected={selectedEmail?.id === email.id}
                onSelect={onSelectEmail}
                onQuickAction={onQuickAction}
              />
            ))
          )}
        </div>
      </ScrollArea>
    </div>
  );
}