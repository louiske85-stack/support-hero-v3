import React, { useState } from 'react';
import { ChevronDown, Mail, AlertCircle, Check, Clock, Inbox, User, UserMinus, Flag, Flame, Circle, Dot, Tag } from 'lucide-react';
import { cn } from '@/lib/utils';
import { motion, AnimatePresence } from 'framer-motion';

const SECTIONS = {
  assignments: {
    title: 'ZUWEISUNGEN',
    items: [
      { id: 'all', label: 'Alle Tickets', count: 0, icon: Inbox },
      { id: 'my', label: 'Meine Tickets', count: 0, icon: User },
      { id: 'unassigned', label: 'Nicht zugewiesen', count: 0, icon: UserMinus },
    ]
  },
  status: {
    title: 'STATUS',
    items: [
      { id: 'open', label: 'Offen', icon: AlertCircle },
      { id: 'pending', label: 'Warten!', icon: Clock },
      { id: 'closed', label: 'Geschlossen', icon: Check },
    ]
  },
  priority: {
    title: 'PRIORITÄT',
    items: [
      { id: 'all-prio', label: 'Alle', count: 0, icon: Circle },
      { id: 'urgent', label: 'Dringend', count: 0, icon: Flame, color: 'text-red-500' },
      { id: 'high', label: 'Hoch', count: 0, icon: Flag, color: 'text-amber-500' },
      { id: 'normal', label: 'Normal', count: 0, icon: Circle, color: 'text-slate-400' },
    ]
  },
};

export default function InboxSidebarV2({ activeFilter, onFilterChange, counts = {} }) {
  const [expandedSections, setExpandedSections] = useState({
    assignments: true,
    status: true,
    priority: false,
  });

  const toggleSection = (section) => {
    setExpandedSections(prev => ({
      ...prev,
      [section]: !prev[section]
    }));
  };

  return (
    <div className="w-full min-w-[220px] bg-white/80 border-r border-slate-200 backdrop-blur-sm flex flex-col h-full overflow-hidden">
      {/* HEADER */}
      <div className="p-5 border-b border-slate-200 flex-shrink-0">
        <h2 className="text-[16px] font-bold text-slate-900 mb-1">Posteingang</h2>
        <p className="text-[12px] text-slate-500 m-0">{counts.total || 0} Tickets</p>
      </div>

      {/* SECTIONS */}
      <div style={{ flex: 1, overflowY: 'auto' }}>
        {Object.entries(SECTIONS).map(([key, section]) => (
          <div key={key} className="border-b border-slate-200">
            {/* SECTION HEADER */}
            <button
              onClick={() => toggleSection(key)}
              className="w-full px-4 py-2.5 text-[11px] font-semibold text-slate-500 uppercase tracking-wide flex items-center gap-2 hover:text-slate-900 transition-colors"
            >
              <motion.div
                animate={{ rotate: expandedSections[key] ? 0 : -90 }}
                transition={{ duration: 0.2 }}
              >
                <ChevronDown className="w-3.5 h-3.5" />
              </motion.div>
              {section.title}
            </button>

            {/* SECTION ITEMS */}
            <AnimatePresence>
              {expandedSections[key] && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  exit={{ opacity: 0, height: 0 }}
                  transition={{ duration: 0.2 }}
                  className="overflow-hidden px-0 py-1"
                >
                  {section.items.map((item) => (
                    <motion.button
                      key={item.id}
                      onClick={() => onFilterChange(item.id)}
                      className={cn(
                        'w-full flex items-center gap-2 px-3 py-2 text-[13px] transition rounded-md',
                        activeFilter === item.id
                          ? 'text-primary font-semibold bg-slate-50'
                          : 'text-slate-700 hover:bg-slate-50'
                      )}


                    >
                      {item.icon && (
                        <item.icon
                          className={cn(
                            'w-4 h-4 flex-shrink-0',
                            activeFilter === item.id ? 'text-primary' : (item.color || 'text-slate-400')
                          )}
                        />
                      )}
                      <span className="flex-1 text-left">{item.label}</span>
                      {item.count > 0 && (
                        <span className="bg-slate-200 text-slate-700 px-2 py-0.5 rounded-full text-xs font-semibold">
                          {item.count}
                        </span>
                      )}
                    </motion.button>
                  ))}
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        ))}

        {/* LABELS SECTION */}
        <div className="border-b border-slate-200">
          <button
            onClick={() => toggleSection('labels')}
            className="w-full px-4 py-2.5 text-xs font-bold uppercase tracking-wide text-slate-500 hover:text-slate-700 flex items-center gap-2 transition-colors"
          >
            <motion.div
              animate={{ rotate: expandedSections.labels ? 0 : -90 }}
              transition={{ duration: 0.2 }}
            >
              <ChevronDown className="w-3.5 h-3.5" />
            </motion.div>
            LABELS
          </button>

          <AnimatePresence>
            {expandedSections.labels && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                transition={{ duration: 0.2 }}
                className="overflow-hidden px-2 py-2 space-y-1"
              >
                {['Reklamationen', 'Bestellstatus', 'Lieferstatus', 'Nachrichts', 'Werbung', 'System', 'Geschaftsprüfung', 'Allgemein'].map((label) => (
                  <button
                    key={label}
                    className="w-full flex items-center gap-2 text-left px-3 py-2 rounded-md text-[13px] text-slate-700 hover:bg-slate-50 transition-colors"
                  >
                    <Dot className="w-4 h-4 text-slate-400" />
                    {label}
                  </button>
                ))}
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>

      {/* TAGS */}
      <div className="p-5 border-t border-slate-200 flex-shrink-0">
        <button className="w-full text-[13px] font-semibold text-slate-700 bg-slate-50 hover:bg-slate-100 border border-slate-200 rounded-md px-3 py-2 flex items-center gap-2">
          <Tag className="w-4 h-4 text-slate-500" />
          <span>Alle Tags</span>
        </button>
      </div>
    </div>
  );
}