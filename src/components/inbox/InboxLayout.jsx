import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Card } from '@/components/ui/card';
import { format } from 'date-fns';
import { de } from 'date-fns/locale';
import { cn } from '@/lib/utils';
import {
  Mail, Clock, Send, CheckCircle2, AlertCircle, FileQuestion, UserX,
  Search, Zap, ArrowRight, Sparkles, CircleDot, Trash2, RotateCcw,
  ChevronRight, Package, User, Calendar
} from 'lucide-react';
import EmailDetail from './EmailDetail';
import CustomerContextPanel from './CustomerContextPanel';
import ResponseDraftPanel from './ResponseDraftPanel';
import EmptyState from '@/components/ui/empty-state';

const STATUS_GROUPS = [
  {
    id: 'action_required',
    title: 'Aktion erforderlich',
    icon: AlertCircle,
    color: 'text-orange-600',
    bgColor: 'bg-orange-50',
    states: ['Unassigned', 'NeedsSOP', 'NeedsHuman']
  },
  {
    id: 'in_progress',
    title: 'In Bearbeitung',
    icon: Clock,
    color: 'text-blue-600',
    bgColor: 'bg-blue-50',
    states: ['Draft', 'AutoSendQueued']
  },
  {
    id: 'completed',
    title: 'Abgeschlossen',
    icon: CheckCircle2,
    color: 'text-green-600',
    bgColor: 'bg-green-50',
    states: ['Sent']
  }
];

const STATE_CONFIG = {
  Unassigned: { label: 'Neu', icon: Mail, color: 'orange', priority: 1 },
  NeedsSOP: { label: 'SOP fehlt', icon: FileQuestion, color: 'purple', priority: 2 },
  NeedsHuman: { label: 'Eskaliert', icon: UserX, color: 'red', priority: 3 },
  Draft: { label: 'Entwurf', icon: Clock, color: 'amber', priority: 4 },
  AutoSendQueued: { label: 'Bereit', icon: Send, color: 'emerald', priority: 5 },
  Sent: { label: 'Gesendet', icon: CheckCircle2, color: 'green', priority: 6 },
  Error: { label: 'Fehler', icon: AlertCircle, color: 'red', priority: 0 }
};

function EmailCard({ email, isSelected, onSelect, onAction, compact = false }) {
  const stateConfig = STATE_CONFIG[email.state] || STATE_CONFIG.Unassigned;
  const StateIcon = stateConfig.icon;
  const timeSince = email.received_at 
    ? format(new Date(email.received_at), 'kk:mm', { locale: de })
    : '—';
  const dayLabel = email.received_at
    ? format(new Date(email.received_at), 'dd.MM', { locale: de })
    : '—';

  return (
    <div
      className={cn(
        "p-4 border-b transition-all cursor-pointer hover:bg-slate-50",
        isSelected ? 'bg-indigo-50 border-l-4 border-l-indigo-600' : 'border-l-4 border-l-transparent'
      )}
      onClick={() => onSelect(email)}
    >
      {/* Header: From + Priority */}
      <div className="flex items-start justify-between gap-3 mb-2">
        <div className="flex items-center gap-2 min-w-0 flex-1">
          <div className="w-8 h-8 rounded-full bg-slate-200 flex items-center justify-center flex-shrink-0 text-xs font-semibold">
            {(email.from_name || email.from_email).charAt(0).toUpperCase()}
          </div>
          <div className="min-w-0 flex-1">
            <p className="font-semibold text-slate-900 text-sm truncate">
              {email.from_name || email.from_email}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2 flex-shrink-0">
          {(email.priority === 'high' || email.priority === 'urgent') && (
            <div className="w-2 h-2 rounded-full bg-red-500" />
          )}
          <span className="text-xs text-slate-500 whitespace-nowrap">{timeSince}</span>
        </div>
      </div>

      {/* Subject */}
      <p className="text-sm font-medium text-slate-900 line-clamp-1 mb-2">
        {email.subject}
      </p>

      {/* Tags/Badges */}
      <div className="flex items-center gap-2 mb-2 flex-wrap">
        {email.order_id && (
          <Badge variant="secondary" className="text-xs font-mono">
            #{email.order_id}
          </Badge>
        )}
        <Badge className={cn(
          "text-xs",
          `bg-${stateConfig.color}-100 text-${stateConfig.color}-700`
        )}>
          {stateConfig.label}
        </Badge>
        {email.priority === 'high' && (
          <Badge className="bg-red-100 text-red-700 text-xs">Wichtig</Badge>
        )}
      </div>

      {/* Preview */}
      {email.body_plain && (
        <p className="text-xs text-slate-500 line-clamp-1">
          {email.body_plain.substring(0, 80)}...
        </p>
      )}
    </div>
  );
}

function StatusSection({ group, emails, selectedEmail, onSelectEmail, onAction }) {
  const GroupIcon = group.icon;

  if (emails.length === 0) return null;

  return (
    <div>
      <div className={cn("sticky top-0 flex items-center gap-2 px-4 py-2.5 bg-slate-100 border-b text-xs font-semibold")}>
        <GroupIcon className="w-4 h-4 text-slate-600" />
        <span className="text-slate-700">{group.title}</span>
        <Badge variant="secondary" className="ml-auto text-xs">{emails.length}</Badge>
      </div>
      <div>
        {emails.map(email => (
          <EmailCard
            key={email.id}
            email={email}
            isSelected={selectedEmail?.id === email.id}
            onSelect={onSelectEmail}
            onAction={onAction}
          />
        ))}
      </div>
    </div>
  );
}

export default function InboxLayout({
  emails,
  selectedEmail,
  onSelectEmail,
  currentDecision,
  currentSOP,
  activeFilter,
  onFilterChange,
  showTrash,
  onTrashToggle,
  trashCount,
  onRefresh,
  refreshing,
  generating,
  onGenerateDecision,
  onSaveDraft,
  onApproveAndSend,
  onSendNow,
  onMarkNeedsSOP,
  onEscalateHuman,
  onDelete,
  onRestore,
  onPermanentlyDelete
}) {
  const [searchTerm, setSearchTerm] = useState('');

  const handleAction = (action, email) => {
    onSelectEmail(email);
    if (action === 'process') {
      setTimeout(() => onGenerateDecision(false), 100);
    }
  };

  const filteredEmails = (showTrash 
    ? emails.filter(e => e.deleted_at)
    : emails.filter(e => !e.deleted_at)
  ).filter(email => {
    // Filter by state
    if (!showTrash && activeFilter !== 'all' && email.state !== activeFilter) {
      return false;
    }
    // Filter by search
    if (!searchTerm) return true;
    const term = searchTerm.toLowerCase();
    return (
      email.from_email?.toLowerCase().includes(term) ||
      email.from_name?.toLowerCase().includes(term) ||
      email.subject?.toLowerCase().includes(term) ||
      email.order_id?.toLowerCase().includes(term)
    );
  });

  const groupedEmails = STATUS_GROUPS.map(group => ({
    ...group,
    emails: filteredEmails
      .filter(email => group.states.includes(email.state))
      .sort((a, b) => {
        const aPriority = STATE_CONFIG[a.state]?.priority || 99;
        const bPriority = STATE_CONFIG[b.state]?.priority || 99;
        return aPriority - bPriority;
      })
  }));

  return (
    <div className="h-screen flex bg-white">
      {/* Left Sidebar: Email List */}
      <div className="w-[420px] flex-shrink-0 bg-white border-r border-slate-200 flex flex-col">
        {/* Header */}
        <div className="p-4 border-b border-slate-200 space-y-3">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-lg font-bold text-slate-900">Inbox</h2>
            </div>
            <Button
              size="sm"
              variant={showTrash ? 'default' : 'ghost'}
              onClick={onTrashToggle}
              className="relative"
            >
              <Trash2 className="w-4 h-4" />
              {trashCount > 0 && (
                <span className="absolute -top-1 -right-1 w-5 h-5 bg-red-500 text-white text-xs rounded-full flex items-center justify-center">
                  {trashCount}
                </span>
              )}
            </Button>
          </div>

          {/* Search */}
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <Input
              placeholder="Suchen..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10 h-9 text-sm"
            />
          </div>

          {/* Filters - Compact */}
          {!showTrash && (
            <div className="flex gap-1 overflow-x-auto">
              {[
                { value: 'all', label: 'Alle' },
                { value: 'Unassigned', label: 'Neu' },
                { value: 'Draft', label: 'Entwurf' },
                { value: 'AutoSendQueued', label: 'Bereit' },
                { value: 'Sent', label: 'Gesendet' },
                { value: 'NeedsSOP', label: 'SOP' },
                { value: 'NeedsHuman', label: 'Eskaliert' },
              ].map(filter => {
                const count = filter.value === 'all' 
                  ? emails.filter(e => !e.deleted_at).length
                  : emails.filter(e => !e.deleted_at && e.state === filter.value).length;
                const isActive = activeFilter === filter.value;

                return (
                  <button
                    key={filter.value}
                    onClick={() => onFilterChange(filter.value)}
                    className={cn(
                      "px-2.5 py-1 rounded text-xs font-medium whitespace-nowrap transition-all",
                      isActive
                        ? 'bg-slate-900 text-white'
                        : 'text-slate-600 hover:bg-slate-100'
                    )}
                  >
                    {filter.label}
                    {count > 0 && count < 100 && (
                      <span className="ml-1 text-[10px]">({count})</span>
                    )}
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Email List */}
        <ScrollArea className="flex-1">
          {showTrash ? (
            filteredEmails.length === 0 ? (
              <div className="p-4">
                <EmptyState
                  icon={Trash2}
                  title="Papierkorb ist leer"
                  description="Gelöschte E-Mails erscheinen hier"
                />
              </div>
            ) : (
              <div>
                {filteredEmails.map(email => (
                  <Card key={email.id} className="m-2 p-3">
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex-1 min-w-0">
                        <p className="font-medium text-sm truncate">{email.subject}</p>
                        <p className="text-xs text-slate-500 mt-1">{email.from_email}</p>
                      </div>
                      <div className="flex gap-1">
                        <Button size="sm" variant="ghost" onClick={() => onRestore(email)}>
                          <RotateCcw className="w-3 h-3" />
                        </Button>
                        <Button
                          size="sm"
                          variant="ghost"
                          className="text-red-600 hover:text-red-700"
                          onClick={() => {
                            if (confirm('Permanent löschen?')) onPermanentlyDelete(email);
                          }}
                        >
                          <Trash2 className="w-3 h-3" />
                        </Button>
                      </div>
                    </div>
                  </Card>
                ))}
              </div>
            )
          ) : filteredEmails.length === 0 ? (
            <div className="p-4">
              <EmptyState
                icon={Mail}
                title="Keine E-Mails"
                description={searchTerm ? 'Keine Ergebnisse gefunden' : 'Inbox ist leer'}
              />
            </div>
          ) : (
            <>
              {groupedEmails.map(group => (
                <StatusSection
                  key={group.id}
                  group={group}
                  emails={group.emails}
                  selectedEmail={selectedEmail}
                  onSelectEmail={onSelectEmail}
                  onAction={handleAction}
                />
              ))}
            </>
          )}
        </ScrollArea>
      </div>

      {/* Right Side: Detail View */}
      <div className="flex-1 flex">
        {selectedEmail ? (
          <>
            {/* Email Detail + Response - Middle */}
            <div className="flex-1 bg-white overflow-y-auto border-r">
              <EmailDetail email={selectedEmail} />
              
              {/* Response Draft Section */}
              <div className="border-t bg-slate-50">
                <ResponseDraftPanel
                  decision={currentDecision}
                  email={selectedEmail}
                  onGenerateDecision={onGenerateDecision}
                  onSaveDraft={onSaveDraft}
                  onApproveAndSend={onApproveAndSend}
                  onSendNow={onSendNow}
                  generating={generating}
                />
              </div>
            </div>

            {/* Right Sidebar - Customer Context (Order Info) */}
            <div className="w-[380px] flex-shrink-0 bg-slate-50 overflow-y-auto">
              <div className="p-4">
                <CustomerContextPanel email={selectedEmail} />
              </div>
            </div>
          </>
        ) : (
          <div className="flex-1 flex items-center justify-center bg-slate-50">
            <EmptyState
              icon={Mail}
              title="Keine E-Mail ausgewählt"
              description="Wählen Sie eine E-Mail aus der Liste aus"
            />
          </div>
        )}
      </div>
    </div>
  );
}