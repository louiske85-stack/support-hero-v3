import React from 'react';
import { Trash2, Archive, Mail, CheckSquare2, Square } from 'lucide-react';
import { motion } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

export default function BulkSelectBar({ 
  selectedCount, 
  totalCount,
  onSelectAll, 
  onClearSelection,
  onDelete,
  onArchive,
  onMarkRead,
  onMarkUnread,
  isSelectAll
}) {
  if (selectedCount === 0) return null;

  return (
    <motion.div
      initial={{ opacity: 0, y: -10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -10 }}
      className="px-4 py-3 bg-indigo-50 border-b border-indigo-200 flex items-center justify-between"
    >
      <div className="flex items-center gap-3">
        <button
          onClick={() => isSelectAll ? onClearSelection() : onSelectAll()}
          className="flex items-center gap-2 text-sm font-medium text-slate-700 hover:text-slate-900 transition-colors"
        >
          {isSelectAll ? (
            <CheckSquare2 className="w-5 h-5 text-indigo-600" />
          ) : (
            <Square className="w-5 h-5 text-slate-400" />
          )}
          <span>{selectedCount} von {totalCount} ausgewählt</span>
        </button>
      </div>

      <div className="flex items-center gap-2">
        <Button
          variant="ghost"
          size="sm"
          onClick={onMarkRead}
          className="text-xs h-8"
          title="Mark as read"
        >
          <Mail className="w-4 h-4 mr-1" />
          Gelesen
        </Button>
        <Button
          variant="ghost"
          size="sm"
          onClick={onMarkUnread}
          className="text-xs h-8"
          title="Mark as unread"
        >
          <Mail className="w-4 h-4 mr-1" />
          Ungelesen
        </Button>
        <Button
          variant="ghost"
          size="sm"
          onClick={onArchive}
          className="text-xs h-8"
          title="Archive"
        >
          <Archive className="w-4 h-4 mr-1" />
          Archiv
        </Button>
        <Button
          variant="ghost"
          size="sm"
          onClick={onDelete}
          className="text-xs h-8 text-red-600 hover:text-red-700 hover:bg-red-50"
          title="Delete"
        >
          <Trash2 className="w-4 h-4 mr-1" />
          Löschen
        </Button>
      </div>
    </motion.div>
  );
}