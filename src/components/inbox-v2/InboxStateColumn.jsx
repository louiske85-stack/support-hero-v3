import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, Zap, Loader2 } from 'lucide-react';
import InboxEmailCard from './InboxEmailCard';
import { cn } from '@/lib/utils';

export default function InboxStateColumn({
  state,
  stateConfig,
  items = [],
  selectedItem,
  onSelectItem,
  onAutoAnalyze,
  isLoading
}) {
  const [searchTerm, setSearchTerm] = useState('');

  const filteredItems = items.filter(item =>
    item.email.subject.toLowerCase().includes(searchTerm.toLowerCase()) ||
    item.email.from_email.toLowerCase().includes(searchTerm.toLowerCase()) ||
    item.email.from_name?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const getEmptyStateMessage = () => {
    const messages = {
      unprocessed: 'Keine neuen E-Mails. Großartig!',
      processing: 'Keine E-Mails werden gerade analysiert',
      ai_ready: 'Keine Entwürfe bereit zur Genehmigung',
      blocked: 'Keine blockierten E-Mails',
      needs_human: 'Keine E-Mails brauchen menschliche Entscheidung',
      completed: 'Keine abgeschlossenen E-Mails'
    };
    return messages[state] || 'Keine E-Mails';
  };

  return (
    <div className="flex flex-col h-full bg-gradient-to-b from-white/60 to-transparent">
      {/* Header */}
      <div className="px-6 py-4 border-b border-slate-200 bg-white/40 backdrop-blur-sm">
        <div className="flex items-center justify-between mb-3">
          <div>
            <h2 className="text-lg font-bold text-slate-900">{stateConfig.label}</h2>
            <p className="text-xs text-slate-600 mt-0.5">{stateConfig.description}</p>
          </div>
          <div className="text-right">
            <div className="text-2xl font-bold text-slate-900">{filteredItems.length}</div>
            <div className="text-xs text-slate-500">E-Mails</div>
          </div>
        </div>

        {/* Search */}
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <input
            type="text"
            placeholder="Suchen..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-9 pr-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white"
          />
        </div>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto px-6 py-4">
        {isLoading ? (
          <div className="h-full flex items-center justify-center">
            <div className="text-center">
              <Loader2 className="w-8 h-8 text-slate-400 animate-spin mx-auto mb-2" />
              <p className="text-sm text-slate-500">Wird geladen...</p>
            </div>
          </div>
        ) : filteredItems.length === 0 ? (
          <div className="h-full flex items-center justify-center">
            <div className="text-center">
              <div className="text-3xl mb-2">✨</div>
              <p className="text-sm text-slate-600">{getEmptyStateMessage()}</p>
            </div>
          </div>
        ) : (
          <motion.div className="space-y-2">
            <AnimatePresence mode="popLayout">
              {filteredItems.map((item, index) => (
                <motion.div
                  key={item.email.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, x: -100 }}
                  transition={{ delay: index * 0.05 }}
                >
                  <InboxEmailCard
                    item={item}
                    isSelected={selectedItem?.email.id === item.email.id}
                    onClick={() => onSelectItem(item)}
                    onAutoAnalyze={() => onAutoAnalyze(item.email)}
                    stateKey={state}
                  />
                </motion.div>
              ))}
            </AnimatePresence>
          </motion.div>
        )}
      </div>
    </div>
  );
}