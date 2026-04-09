import React from 'react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';
import { useLanguage } from '@/components/i18n/LanguageProvider';
import {
  Mail,
  Clock,
  Send,
  CheckCircle2,
  FileQuestion,
  UserX,
  AlertTriangle,
  Filter,
  Download,
  Trash2
} from 'lucide-react';

export default function EmailFilters({ activeFilter, onFilterChange, counts, onRefresh, refreshing, showTrash, onTrashToggle, trashCount, onCleanupOrphaned }) {
  const { t } = useLanguage();
  
  const filters = [
    { id: 'all', label: t.inbox.filters.all, icon: Mail },
    { id: 'Unassigned', label: t.inbox.filters.new, icon: Mail },
    { id: 'Draft', label: t.inbox.filters.drafts, icon: Clock },
    { id: 'AutoSendQueued', label: t.inbox.filters.autoSend, icon: Send },
    { id: 'Sent', label: t.inbox.filters.sent, icon: CheckCircle2 },
    { id: 'NeedsSOP', label: t.inbox.filters.needsSOP, icon: FileQuestion },
    { id: 'NeedsHuman', label: t.inbox.filters.manual, icon: UserX },
    { id: 'Error', label: t.inbox.filters.error, icon: AlertTriangle },
  ];
  return (
    <div className="space-y-4">
      {/* Header mit Aktionen */}
      <div className="flex items-center justify-between">
        <div>
          {showTrash ? (
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-red-100 rounded-lg flex items-center justify-center">
                <Trash2 className="w-5 h-5 text-red-600" />
              </div>
              <div>
                <h3 className="font-semibold text-slate-900">{t.inbox.trash}</h3>
                <p className="text-xs text-slate-500">{trashCount || 0} {t.inbox.emails}</p>
              </div>
            </div>
          ) : (
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-violet-100 rounded-lg flex items-center justify-center">
                <Mail className="w-5 h-5 text-violet-600" />
              </div>
              <div>
                <h3 className="font-semibold text-slate-900">{t.inbox.mailbox}</h3>
                <p className="text-xs text-slate-500">
                  {Object.values(counts || {}).reduce((a, b) => a + b, 0)} {t.inbox.emails}
                </p>
              </div>
            </div>
          )}
        </div>

        <div className="flex gap-2">
          <Button
            onClick={() => onTrashToggle(!showTrash)}
            variant={showTrash ? "default" : "outline"}
            className={cn(
              "gap-2",
              showTrash ? "bg-red-600 hover:bg-red-700" : "hover:bg-slate-100"
            )}
            size="sm"
          >
            {showTrash ? t.inbox.backToMailbox : `🗑️ (${trashCount || 0})`}
          </Button>

          <Button
            onClick={onCleanupOrphaned}
            variant="outline"
            className="gap-2 hover:bg-orange-50 text-orange-600"
            size="sm"
            title={t.inbox.cleanupTooltip}
          >
            🧹
          </Button>

          <Button
            onClick={onRefresh}
            disabled={refreshing}
            className="bg-violet-600 hover:bg-violet-700 text-white gap-2"
            size="sm"
          >
            <Download className="w-4 h-4" />
            {refreshing ? t.inbox.loading : t.inbox.refresh}
          </Button>
        </div>
      </div>

      {/* Filter Grid - nur im normalen Postfach */}
      {!showTrash && (
        <div className="grid grid-cols-3 gap-2">
          {filters.map((filter) => {
            const count = filter.id === 'all' 
              ? Object.values(counts || {}).reduce((a, b) => a + b, 0)
              : counts?.[filter.id] || 0;
            const isActive = activeFilter === filter.id;
            const FilterIcon = filter.icon;

            return (
              <Button
                key={filter.id}
                variant={isActive ? "default" : "outline"}
                size="sm"
                onClick={() => onFilterChange(filter.id)}
                className={cn(
                  "flex flex-col items-center gap-1 h-auto py-2",
                  isActive && "bg-violet-600 hover:bg-violet-700 text-white border-0"
                )}
              >
                <FilterIcon className="w-5 h-5" />
                <span className="text-xs font-medium">{filter.label}</span>
                <Badge
                  variant={isActive ? "secondary" : "outline"}
                  className={cn(
                    "text-xs h-5",
                    isActive && "bg-violet-500/30 text-white border-0"
                  )}
                >
                  {count}
                </Badge>
              </Button>
            );
          })}
        </div>
      )}
    </div>
  );
}