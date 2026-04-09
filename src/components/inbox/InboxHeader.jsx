import React from 'react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { 
  RefreshCw, Trash2, LayoutGrid, LayoutList, 
  Zap, Mail, Clock, Send, CheckCircle2
} from 'lucide-react';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';

export default function InboxHeader({
  viewMode,
  onViewModeChange,
  onRefresh,
  refreshing,
  showTrash,
  onTrashToggle,
  trashCount,
  counts,
  autoRefreshComponent
}) {
  const totalEmails = Object.values(counts).reduce((a, b) => a + b, 0);
  const needsAttention = (counts.Unassigned || 0) + (counts.NeedsSOP || 0) + (counts.NeedsHuman || 0);

  return (
    <div className="flex items-center justify-between p-4 bg-white border-b sticky top-0 z-10">
      {/* Left: Title & Stats */}
      <div className="flex items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Inbox</h1>
          <div className="flex items-center gap-2 mt-1">
            <span className="text-sm text-slate-500">{totalEmails} E-Mails</span>
            {needsAttention > 0 && (
              <>
                <span className="text-slate-300">•</span>
                <Badge className="bg-orange-100 text-orange-700 text-xs">
                  <Zap className="w-3 h-3 mr-1" />
                  {needsAttention} benötigen Aufmerksamkeit
                </Badge>
              </>
            )}
          </div>
        </div>

        {/* Quick Stats */}
        <div className="hidden lg:flex items-center gap-3 ml-4 pl-4 border-l">
          <div className="flex items-center gap-2 text-sm">
            <Mail className="w-4 h-4 text-slate-400" />
            <span className="font-semibold">{counts.Unassigned || 0}</span>
            <span className="text-slate-500">neu</span>
          </div>
          <div className="flex items-center gap-2 text-sm">
            <Clock className="w-4 h-4 text-amber-500" />
            <span className="font-semibold">{counts.Draft || 0}</span>
            <span className="text-slate-500">Entwürfe</span>
          </div>
          <div className="flex items-center gap-2 text-sm">
            <Send className="w-4 h-4 text-emerald-500" />
            <span className="font-semibold">{counts.AutoSendQueued || 0}</span>
            <span className="text-slate-500">bereit</span>
          </div>
          <div className="flex items-center gap-2 text-sm">
            <CheckCircle2 className="w-4 h-4 text-green-500" />
            <span className="font-semibold">{counts.Sent || 0}</span>
            <span className="text-slate-500">gesendet</span>
          </div>
        </div>
      </div>

      {/* Right: Actions */}
      <div className="flex items-center gap-2">
        {autoRefreshComponent}
        
        {/* View Mode Toggle */}
        <div className="hidden md:flex bg-slate-100 rounded-lg p-1">
          <Button
            variant={viewMode === 'kanban' ? 'default' : 'ghost'}
            size="sm"
            onClick={() => onViewModeChange('kanban')}
            className="h-8"
          >
            <LayoutGrid className="w-4 h-4" />
          </Button>
          <Button
            variant={viewMode === 'list' ? 'default' : 'ghost'}
            size="sm"
            onClick={() => onViewModeChange('list')}
            className="h-8"
          >
            <LayoutList className="w-4 h-4" />
          </Button>
        </div>

        {/* Refresh */}
        <Button
          variant="outline"
          size="sm"
          onClick={onRefresh}
          disabled={refreshing}
        >
          <RefreshCw className={`w-4 h-4 mr-2 ${refreshing ? 'animate-spin' : ''}`} />
          {refreshing ? 'Lädt...' : 'Aktualisieren'}
        </Button>

        {/* Trash */}
        <Button
          variant={showTrash ? 'default' : 'outline'}
          size="sm"
          onClick={onTrashToggle}
        >
          <Trash2 className="w-4 h-4 mr-2" />
          Papierkorb
          {trashCount > 0 && (
            <Badge className="ml-2 bg-white text-slate-700" variant="secondary">
              {trashCount}
            </Badge>
          )}
        </Button>
      </div>
    </div>
  );
}