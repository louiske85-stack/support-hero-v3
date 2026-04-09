import React, { useState } from 'react';
import { cn } from '@/lib/utils';
import {
  ChevronDown,
  Plus,
  Search,
  Mail,
  CheckCircle2,
  Clock,
  AlertCircle,
  Trash2,
  Archive
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import CategoriesSection from './CategoriesSection';

const FILTER_GROUPS = {
  status: {
    label: 'Status',
    filters: [
      { id: 'Unassigned', label: 'Nicht zugewiesen', icon: AlertCircle, color: 'bg-red-100 text-red-700' },
      { id: 'Draft', label: 'Entwurf', icon: Mail, color: 'bg-blue-100 text-blue-700' },
      { id: 'NeedsSOP', label: 'Braucht SOP', icon: Clock, color: 'bg-amber-100 text-amber-700' },
      { id: 'NeedsHuman', label: 'Braucht Mensch', icon: AlertCircle, color: 'bg-orange-100 text-orange-700' },
      { id: 'Sent', label: 'Versendet', icon: CheckCircle2, color: 'bg-green-100 text-green-700' }
    ]
  },
  read: {
    label: 'Lesestatus',
    filters: [
      { id: 'unread', label: 'Ungelesen', icon: Mail, color: 'bg-blue-100 text-blue-700' },
      { id: 'read', label: 'Gelesen', icon: CheckCircle2, color: 'bg-slate-100 text-slate-700' }
    ]
  }
};

export default function InboxNavigation({ activeFilter, onFilterChange, onSearch, searchQuery = '', counts = {} }) {
  const [expandedSections, setExpandedSections] = useState({
    categories: true,
    status: true,
    read: false
  });

  const toggleSection = (section) => {
    setExpandedSections(prev => ({
      ...prev,
      [section]: !prev[section]
    }));
  };

  const SectionHeader = ({ section, label }) => (
    <motion.button
      onClick={() => toggleSection(section)}
      className="w-full flex items-center gap-2 px-3 py-2 text-xs font-bold uppercase tracking-wider text-slate-500 hover:text-slate-700 transition-colors duration-150 group"
      whileHover={{ x: 2 }}
    >
      <motion.div
        animate={{ rotate: expandedSections[section] ? 0 : -90 }}
        transition={{ duration: 0.2 }}
      >
        <ChevronDown className="w-3.5 h-3.5" />
      </motion.div>
      <span>{label}</span>
    </motion.button>
  );

  const FilterButton = ({ filter, isActive, section }) => (
    <motion.button
      onClick={() => onFilterChange(filter.id)}
      className={cn(
        'w-full flex items-center gap-3 px-3 py-2.5 rounded-md text-xs font-medium transition-all duration-200',
        isActive
          ? 'bg-slate-100 text-slate-900 shadow-sm'
          : 'text-slate-700 hover:bg-slate-50'
      )}
      whileHover={{ x: 4 }}
      whileTap={{ scale: 0.98 }}
    >
      {filter.icon && (
        <filter.icon className="w-4 h-4 flex-shrink-0" />
      )}
      <span className="flex-1 text-left">{filter.label}</span>
      {counts[filter.id] > 0 && (
        <span className="inline-flex items-center justify-center min-w-[20px] h-5 px-2 bg-slate-200 text-slate-700 text-xs font-semibold rounded-full">
          {counts[filter.id]}
        </span>
      )}
    </motion.button>
  );

  return (
    <div className="w-64 border-r border-slate-200 bg-white flex flex-col h-full overflow-hidden">
      {/* Header */}
      <div className="px-4 py-4 border-b border-slate-200 flex-shrink-0">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-bold text-slate-900">Posteingang</h2>
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            className="p-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg transition-colors duration-200"
          >
            <Plus className="w-4 h-4" />
          </motion.button>
        </div>
        
        {/* Search */}
        <div className="relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-slate-400" />
          <input
            type="text"
            placeholder="Suchen..."
            value={searchQuery}
            onChange={(e) => onSearch?.(e.target.value)}
            className="w-full pl-9 pr-3 py-2 text-xs border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent bg-white text-slate-900 placeholder:text-slate-400 transition-all duration-200"
          />
        </div>
      </div>

      {/* Scrollable Content */}
      <div className="flex-1 overflow-y-auto">
        {/* Categories Section */}
        <div className="border-b border-slate-200">
          <SectionHeader section="categories" label="Ordner" />
          <AnimatePresence>
            {expandedSections.categories && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                transition={{ duration: 0.2 }}
                className="overflow-hidden"
              >
                <CategoriesSection
                  activeFilter={activeFilter}
                  onCategoryClick={onFilterChange}
                  systemUnreadCounts={counts}
                />
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Status Section */}
        <div className="border-b border-slate-200">
          <SectionHeader section="status" label="Status" />
          <AnimatePresence>
            {expandedSections.status && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                transition={{ duration: 0.2 }}
                className="overflow-hidden px-2 py-2 space-y-1"
              >
                {FILTER_GROUPS.status.filters.map((filter, index) => (
                  <motion.div
                    key={filter.id}
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ duration: 0.2, delay: index * 0.05 }}
                  >
                    <FilterButton
                      filter={filter}
                      isActive={activeFilter === filter.id}
                      section="status"
                    />
                  </motion.div>
                ))}
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Read Status Section */}
        <div className="border-b border-slate-200">
          <SectionHeader section="read" label="Lesestatus" />
          <AnimatePresence>
            {expandedSections.read && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                transition={{ duration: 0.2 }}
                className="overflow-hidden px-2 py-2 space-y-1"
              >
                {FILTER_GROUPS.read.filters.map((filter, index) => (
                  <motion.div
                    key={filter.id}
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ duration: 0.2, delay: index * 0.05 }}
                  >
                    <FilterButton
                      filter={filter}
                      isActive={activeFilter === filter.id}
                      section="read"
                    />
                  </motion.div>
                ))}
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}