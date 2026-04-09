import React, { useState } from 'react';
import { ChevronDown, X } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';

export default function AdvancedFilters({ 
  filters = {}, 
  onFilterChange,
  onClearFilters
}) {
  const [isOpen, setIsOpen] = useState(false);
  const activeFilterCount = Object.values(filters).filter(v => v).length;

  const toggleFilter = (key, value) => {
    onFilterChange({
      ...filters,
      [key]: filters[key] === value ? null : value
    });
  };

  return (
    <div className="relative">
      <motion.button
        onClick={() => setIsOpen(!isOpen)}
        className={cn(
          'flex items-center gap-2 px-3 py-1.5 text-xs font-medium rounded-md transition-colors duration-200',
          activeFilterCount > 0
            ? 'bg-indigo-100 text-indigo-700 hover:bg-indigo-200'
            : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
        )}
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
      >
        <span>Filter</span>
        {activeFilterCount > 0 && (
          <span className="bg-indigo-600 text-white text-xs font-bold rounded-full w-5 h-5 flex items-center justify-center">
            {activeFilterCount}
          </span>
        )}
        <ChevronDown className={cn('w-3 h-3 transition-transform', isOpen && 'rotate-180')} />
      </motion.button>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: -5 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -5 }}
            className="absolute right-0 top-full mt-1 bg-white border border-slate-200 rounded-lg shadow-lg z-10 min-w-[200px] p-3 space-y-3"
          >
            <div>
              <label className="text-xs font-semibold text-slate-700 block mb-2">Lesestatus</label>
              <div className="space-y-1">
                <button
                  onClick={() => toggleFilter('readStatus', 'unread')}
                  className={cn(
                    'w-full text-left px-2 py-1.5 text-xs rounded transition-colors',
                    filters.readStatus === 'unread'
                      ? 'bg-indigo-50 text-indigo-700'
                      : 'hover:bg-slate-50'
                  )}
                >
                  Ungelesen
                </button>
                <button
                  onClick={() => toggleFilter('readStatus', 'read')}
                  className={cn(
                    'w-full text-left px-2 py-1.5 text-xs rounded transition-colors',
                    filters.readStatus === 'read'
                      ? 'bg-indigo-50 text-indigo-700'
                      : 'hover:bg-slate-50'
                  )}
                >
                  Gelesen
                </button>
              </div>
            </div>

            <div>
              <label className="text-xs font-semibold text-slate-700 block mb-2">Anhänge</label>
              <button
                onClick={() => toggleFilter('hasAttachments', true)}
                className={cn(
                  'w-full text-left px-2 py-1.5 text-xs rounded transition-colors',
                  filters.hasAttachments
                    ? 'bg-indigo-50 text-indigo-700'
                    : 'hover:bg-slate-50'
                )}
              >
                Mit Anhängen
              </button>
            </div>

            {activeFilterCount > 0 && (
              <Button
                variant="outline"
                size="sm"
                onClick={onClearFilters}
                className="w-full h-8 text-xs"
              >
                <X className="w-3 h-3 mr-1" />
                Filter löschen
              </Button>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}