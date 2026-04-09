import React from 'react';
import { motion } from 'framer-motion';
import { Inbox, Zap, CheckCircle2, AlertCircle, User, Archive } from 'lucide-react';
import { cn } from '@/lib/utils';

const iconMap = {
  inbox: Inbox,
  zap: Zap,
  check: CheckCircle2,
  'check-circle': CheckCircle2,
  alert: AlertCircle,
  user: User,
  archive: Archive
};

const colorClasses = {
  blue: { bg: 'bg-blue-100', text: 'text-blue-600', badge: 'bg-blue-600' },
  amber: { bg: 'bg-amber-100', text: 'text-amber-600', badge: 'bg-amber-600' },
  green: { bg: 'bg-green-100', text: 'text-green-600', badge: 'bg-green-600' },
  red: { bg: 'bg-red-100', text: 'text-red-600', badge: 'bg-red-600' },
  purple: { bg: 'bg-purple-100', text: 'text-purple-600', badge: 'bg-purple-600' },
  slate: { bg: 'bg-slate-100', text: 'text-slate-600', badge: 'bg-slate-600' }
};

export default function InboxStateSelector({ states, activeState, onStateChange, counts = {} }) {
  return (
    <div className="w-56 bg-white border-r border-slate-200 flex flex-col overflow-hidden">
      {/* Title */}
      <div className="px-4 py-6 border-b border-slate-200">
        <h2 className="text-xs font-bold uppercase tracking-widest text-slate-500">Ansichten</h2>
      </div>

      {/* State List */}
      <div className="flex-1 overflow-y-auto px-2 py-4 space-y-1">
        {Object.entries(states).map(([stateKey, stateConfig]) => {
          const Icon = iconMap[stateConfig.icon];
          const count = counts[stateKey] || 0;
          const isActive = activeState === stateKey;
          const colors = colorClasses[stateConfig.color] || colorClasses.slate;

          return (
            <motion.button
              key={stateKey}
              onClick={() => onStateChange(stateKey)}
              className={cn(
                'w-full flex items-start gap-3 px-3 py-3 rounded-lg transition-all duration-200 group',
                isActive
                  ? 'bg-slate-100 shadow-sm'
                  : 'hover:bg-slate-50'
              )}
              whileHover={{ x: 2 }}
              whileTap={{ scale: 0.98 }}
            >
              <div className={cn(
                'mt-0.5 p-1.5 rounded-lg transition-colors',
                isActive ? colors.bg : 'bg-slate-50'
              )}>
                {Icon ? <Icon className={cn(
                  'w-4 h-4',
                  isActive ? colors.text : 'text-slate-400'
                )} /> : null}
              </div>

              <div className="flex-1 text-left min-w-0">
                <div className="text-sm font-semibold text-slate-900">{stateConfig.label}</div>
                <div className="text-xs text-slate-500 line-clamp-1">{stateConfig.description}</div>
              </div>

              {count > 0 && (
                <motion.div
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  className={cn(
                    'flex-shrink-0 inline-flex items-center justify-center min-w-5 h-5 px-1.5 rounded-full text-xs font-bold text-white',
                    isActive ? colors.badge : colors.bg
                  )}
                >
                  {count}
                </motion.div>
              )}
            </motion.button>
          );
        })}
      </div>

      {/* Footer Stats */}
      <div className="px-4 py-3 border-t border-slate-200 bg-slate-50 text-xs text-slate-600">
        <div className="flex justify-between">
          <span>Gesamt</span>
          <span className="font-semibold text-slate-900">
            {Object.values(counts).reduce((a, b) => a + b, 0)}
          </span>
        </div>
      </div>
    </div>
  );
}