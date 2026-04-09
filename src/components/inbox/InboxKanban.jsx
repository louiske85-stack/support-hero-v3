import React, { useState } from 'react';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { ScrollArea } from '@/components/ui/scroll-area';
import { format } from 'date-fns';
import { de } from 'date-fns/locale';
import { cn } from '@/lib/utils';
import {
  Mail, Clock, Send, CheckCircle2, AlertCircle, FileQuestion, 
  UserX, Zap, ArrowRight, MoreVertical, Trash2, Package
} from 'lucide-react';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';

const stateColumns = [
  {
    id: 'Unassigned',
    label: 'Eingehend',
    icon: Mail,
    color: 'slate',
    description: 'Neue E-Mails, noch nicht verarbeitet'
  },
  {
    id: 'Draft',
    label: 'Entwürfe',
    icon: Clock,
    color: 'amber',
    description: 'Antworten vorbereitet, manuelle Prüfung erforderlich'
  },
  {
    id: 'AutoSendQueued',
    label: 'Auto-Send',
    icon: Send,
    color: 'emerald',
    description: 'Bereit zum automatischen Versand'
  },
  {
    id: 'Sent',
    label: 'Gesendet',
    icon: CheckCircle2,
    color: 'green',
    description: 'Antwort erfolgreich versendet'
  },
];

const alertColumns = [
  {
    id: 'NeedsSOP',
    label: 'SOP fehlt',
    icon: FileQuestion,
    color: 'purple',
    description: 'Keine passende Richtlinie gefunden'
  },
  {
    id: 'NeedsHuman',
    label: 'Eskalation',
    icon: UserX,
    color: 'orange',
    description: 'Manuelle Bearbeitung erforderlich'
  },
];

function EmailCard({ email, isSelected, onSelect, onQuickAction, compact }) {
  const [showMenu, setShowMenu] = useState(false);
  
  const getIntentSummary = (email) => {
    if (email.order_id) return `Bestellung #${email.order_id}`;
    if (email.subject?.toLowerCase().includes('retoure')) return 'Rückerstattung';
    if (email.subject?.toLowerCase().includes('lieferung')) return 'Versand';
    return 'Kundenanfrage';
  };

  const timeSince = email.received_at 
    ? format(new Date(email.received_at), 'dd.MM. HH:mm', { locale: de })
    : '—';

  return (
    <Card
      className={cn(
        "group relative cursor-pointer transition-all hover:shadow-md border-2",
        isSelected ? 'border-violet-500 bg-violet-50/50' : 'border-slate-200 hover:border-slate-300',
        compact ? 'p-2' : 'p-3'
      )}
      onClick={() => onSelect(email)}
    >
      <div className="space-y-2">
        {/* Header */}
        <div className="flex items-start justify-between gap-2">
          <div className="flex-1 min-w-0">
            <p className="font-semibold text-slate-900 text-sm truncate">
              {email.from_name || 'Unbekannt'}
            </p>
            <p className="text-xs text-slate-500 truncate">{email.from_email}</p>
          </div>
          <div className="flex items-center gap-1 flex-shrink-0">
            {email.priority === 'high' || email.priority === 'urgent' ? (
              <Badge className="bg-red-100 text-red-700 text-xs px-1.5 py-0">!</Badge>
            ) : null}
            <DropdownMenu open={showMenu} onOpenChange={setShowMenu}>
              <DropdownMenuTrigger asChild>
                <Button
                  variant="ghost"
                  size="sm"
                  className="h-6 w-6 p-0 opacity-0 group-hover:opacity-100"
                  onClick={(e) => {
                    e.stopPropagation();
                  }}
                >
                  <MoreVertical className="h-3 w-3" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" onClick={(e) => e.stopPropagation()}>
                <DropdownMenuItem onClick={() => onQuickAction('delete', email)}>
                  <Trash2 className="h-3 w-3 mr-2" />
                  Löschen
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>

        {/* Subject */}
        <p className="text-sm font-medium text-slate-700 line-clamp-2 leading-tight">
          {email.subject}
        </p>

        {/* Intent/Summary */}
        <div className="flex items-center gap-2">
          <Badge variant="outline" className="text-xs bg-white">
            <Package className="h-3 w-3 mr-1" />
            {getIntentSummary(email)}
          </Badge>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between text-xs text-slate-400 pt-1 border-t">
          <span>{timeSince}</span>
          {email.state === 'Unassigned' && (
            <Button
              size="sm"
              variant="ghost"
              className="h-6 px-2 text-xs opacity-0 group-hover:opacity-100 hover:bg-violet-100 hover:text-violet-700"
              onClick={(e) => {
                e.stopPropagation();
                onQuickAction('process', email);
              }}
            >
              <Zap className="h-3 w-3 mr-1" />
              Verarbeiten
            </Button>
          )}
          {email.state === 'Draft' && (
            <Button
              size="sm"
              variant="ghost"
              className="h-6 px-2 text-xs opacity-0 group-hover:opacity-100 hover:bg-emerald-100 hover:text-emerald-700"
              onClick={(e) => {
                e.stopPropagation();
                onQuickAction('send', email);
              }}
            >
              <Send className="h-3 w-3 mr-1" />
              Senden
            </Button>
          )}
        </div>
      </div>
    </Card>
  );
}

function StateColumn({ column, emails, selectedId, onSelect, onQuickAction, showCount = true }) {
  const Icon = column.icon;
  const colorClasses = {
    slate: 'bg-slate-100 border-slate-300 text-slate-700',
    amber: 'bg-amber-100 border-amber-300 text-amber-700',
    emerald: 'bg-emerald-100 border-emerald-300 text-emerald-700',
    green: 'bg-green-100 border-green-300 text-green-700',
    purple: 'bg-purple-100 border-purple-300 text-purple-700',
    orange: 'bg-orange-100 border-orange-300 text-orange-700',
  };

  return (
    <div className="flex flex-col h-full min-w-[280px] max-w-[320px]">
      {/* Column Header */}
      <div className={cn(
        "flex items-center justify-between p-3 rounded-t-lg border-2 border-b-0",
        colorClasses[column.color]
      )}>
        <div className="flex items-center gap-2">
          <Icon className="w-4 h-4" />
          <h3 className="font-semibold text-sm">{column.label}</h3>
        </div>
        {showCount && (
          <Badge className={cn("text-xs font-bold", colorClasses[column.color])}>
            {emails.length}
          </Badge>
        )}
      </div>

      {/* Column Content */}
      <ScrollArea className="flex-1 border-2 border-slate-200 rounded-b-lg bg-slate-50/50">
        <div className="p-3 space-y-2">
          {emails.length === 0 ? (
            <div className="text-center py-8 text-slate-400">
              <Icon className="w-8 h-8 mx-auto mb-2 opacity-30" />
              <p className="text-xs">{column.description}</p>
            </div>
          ) : (
            emails.map((email) => (
              <EmailCard
                key={email.id}
                email={email}
                isSelected={selectedId === email.id}
                onSelect={onSelect}
                onQuickAction={onQuickAction}
              />
            ))
          )}
        </div>
      </ScrollArea>
    </div>
  );
}

export default function InboxKanban({ 
  emails, 
  selectedEmail, 
  onSelectEmail, 
  onQuickAction,
  loading 
}) {
  if (loading) {
    return (
      <div className="flex gap-4 h-full overflow-x-auto">
        {[...stateColumns, ...alertColumns].map((col) => (
          <div key={col.id} className="min-w-[280px] max-w-[320px] animate-pulse">
            <div className="h-12 bg-slate-200 rounded-t-lg mb-2" />
            <div className="space-y-2">
              <div className="h-32 bg-slate-100 rounded" />
              <div className="h-32 bg-slate-100 rounded" />
            </div>
          </div>
        ))}
      </div>
    );
  }

  const emailsByState = emails.reduce((acc, email) => {
    if (!acc[email.state]) acc[email.state] = [];
    acc[email.state].push(email);
    return acc;
  }, {});

  return (
    <div className="h-full flex flex-col">
      {/* Main States Row */}
      <div className="flex gap-4 overflow-x-auto pb-4 mb-4 border-b">
        {stateColumns.map((column) => (
          <StateColumn
            key={column.id}
            column={column}
            emails={emailsByState[column.id] || []}
            selectedId={selectedEmail?.id}
            onSelect={onSelectEmail}
            onQuickAction={onQuickAction}
          />
        ))}
      </div>

      {/* Alert States Row */}
      {(emailsByState['NeedsSOP']?.length > 0 || emailsByState['NeedsHuman']?.length > 0) && (
        <div className="flex gap-4 overflow-x-auto">
          {alertColumns.map((column) => (
            <StateColumn
              key={column.id}
              column={column}
              emails={emailsByState[column.id] || []}
              selectedId={selectedEmail?.id}
              onSelect={onSelectEmail}
              onQuickAction={onQuickAction}
            />
          ))}
        </div>
      )}
    </div>
  );
}