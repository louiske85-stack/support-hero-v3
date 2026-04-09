import React, { useState } from 'react';
import { ArrowUpDown, ChevronDown } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { cn } from '@/lib/utils';

const SORT_OPTIONS = [
  { id: 'date-desc', label: 'Neueste zuerst', field: 'received_at', order: 'desc' },
  { id: 'date-asc', label: 'Älteste zuerst', field: 'received_at', order: 'asc' },
  { id: 'sender', label: 'Absender A-Z', field: 'from_name', order: 'asc' },
  { id: 'subject', label: 'Betreff A-Z', field: 'subject', order: 'asc' },
];

export default function EmailSortBar({ onSortChange, currentSort = 'date-desc' }) {
  const [isOpen, setIsOpen] = useState(false);
  const currentLabel = SORT_OPTIONS.find(o => o.id === currentSort)?.label || 'Sortieren';

  return (
    <div className="relative">
      <motion.button
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center gap-2 px-3 py-1.5 text-xs font-medium text-slate-600 hover:text-slate-900 hover:bg-slate-100 rounded-md transition-colors duration-200"
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
      >
        <ArrowUpDown className="w-4 h-4" />
        <span>{currentLabel}</span>
        <ChevronDown className={cn('w-3 h-3 transition-transform', isOpen && 'rotate-180')} />
      </motion.button>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: -5 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -5 }}
            className="absolute right-0 top-full mt-1 bg-white border border-slate-200 rounded-lg shadow-lg z-10 min-w-[160px]"
          >
            {SORT_OPTIONS.map(option => (
              <motion.button
                key={option.id}
                onClick={() => {
                  onSortChange(option);
                  setIsOpen(false);
                }}
                className={cn(
                  'w-full text-left px-4 py-2 text-xs transition-colors duration-200',
                  currentSort === option.id
                    ? 'bg-indigo-50 text-indigo-700 font-medium'
                    : 'text-slate-700 hover:bg-slate-50'
                )}
                whileHover={{ x: 2 }}
              >
                {option.label}
              </motion.button>
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}