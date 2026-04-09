import React from 'react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { 
  CheckCircle2, 
  X, 
  Trash2, 
  Mail, 
  AlertCircle,
  FileText,
  Zap
} from 'lucide-react';
import { cn } from '@/lib/utils';

export default function BulkActionsBar({ 
  selectedCount, 
  onClear,
  onMarkAsDraft,
  onMarkAsNeedsSOP,
  onMarkAsNeedsHuman,
  onDelete,
  onGenerateBulk,
  className 
}) {
  if (selectedCount === 0) return null;

  return (
    <div className={cn(
      "fixed bottom-6 left-1/2 -translate-x-1/2 z-50",
      "bg-slate-900 dark:bg-slate-800 text-white rounded-full shadow-2xl border border-slate-700",
      "px-6 py-3 flex items-center gap-4",
      "animate-in slide-in-from-bottom-4",
      className
    )}>
      <Badge variant="secondary" className="bg-violet-600 text-white">
        {selectedCount} ausgewählt
      </Badge>

      <div className="flex items-center gap-2 border-l border-slate-600 pl-4">
        <Button
          size="sm"
          variant="ghost"
          onClick={onGenerateBulk}
          className="text-white hover:bg-slate-800 hover:text-white"
        >
          <Zap className="w-4 h-4 mr-1" />
          KI generieren
        </Button>

        <Button
          size="sm"
          variant="ghost"
          onClick={onMarkAsDraft}
          className="text-white hover:bg-slate-800 hover:text-white"
        >
          <Mail className="w-4 h-4 mr-1" />
          Als Draft
        </Button>

        <Button
          size="sm"
          variant="ghost"
          onClick={onMarkAsNeedsSOP}
          className="text-white hover:bg-slate-800 hover:text-white"
        >
          <FileText className="w-4 h-4 mr-1" />
          Needs SOP
        </Button>

        <Button
          size="sm"
          variant="ghost"
          onClick={onMarkAsNeedsHuman}
          className="text-white hover:bg-slate-800 hover:text-white"
        >
          <AlertCircle className="w-4 h-4 mr-1" />
          Needs Human
        </Button>

        <Button
          size="sm"
          variant="ghost"
          onClick={onDelete}
          className="text-red-400 hover:bg-slate-800 hover:text-red-400"
        >
          <Trash2 className="w-4 h-4 mr-1" />
          Löschen
        </Button>
      </div>

      <Button
        size="sm"
        variant="ghost"
        onClick={onClear}
        className="ml-2 text-slate-400 hover:bg-slate-800 hover:text-white"
      >
        <X className="w-4 h-4" />
      </Button>
    </div>
  );
}