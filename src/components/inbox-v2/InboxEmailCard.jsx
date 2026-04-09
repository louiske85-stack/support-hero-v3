import React from 'react';
import { motion } from 'framer-motion';
import { Zap, AlertCircle, CheckCircle2, Clock } from 'lucide-react';
import { cn } from '@/lib/utils';

function getInitials(name) {
  return name
    .split(' ')
    .map(n => n[0])
    .join('')
    .toUpperCase()
    .slice(0, 2);
}

function getAvatarColor(email) {
  const colors = ['bg-red-500', 'bg-blue-500', 'bg-purple-500', 'bg-green-500', 'bg-yellow-500', 'bg-pink-500', 'bg-indigo-500'];
  const hash = email.from_email.charCodeAt(0) + email.from_email.charCodeAt(1);
  return colors[hash % colors.length];
}

function getTimeAgo(date) {
  const now = new Date();
  const then = new Date(date);
  const seconds = Math.floor((now - then) / 1000);
  
  if (seconds < 60) return 'gerade';
  if (seconds < 3600) return `${Math.floor(seconds / 60)}m`;
  if (seconds < 86400) return `${Math.floor(seconds / 3600)}h`;
  return `${Math.floor(seconds / 86400)}d`;
}

export default function InboxEmailCard({ item, isSelected, onClick, onAutoAnalyze, stateKey }) {
  const { email, decision } = item;
  const avatarColor = getAvatarColor(email);

  return (
    <motion.button
      onClick={onClick}
      className={cn(
        'w-full text-left p-4 rounded-xl transition-all duration-200 border-2',
        isSelected
          ? 'bg-gradient-to-br from-blue-50 to-blue-100 border-blue-300 shadow-lg'
          : 'bg-white border-slate-200 hover:border-slate-300 hover:shadow-md'
      )}
      whileHover={{ y: -2 }}
      whileTap={{ scale: 0.98 }}
    >
      <div className="flex items-start gap-3">
        {/* Avatar */}
        <div className={cn(
          'w-10 h-10 rounded-lg flex items-center justify-center text-white text-xs font-bold flex-shrink-0',
          avatarColor
        )}>
          {getInitials(email.from_name || email.from_email)}
        </div>

        {/* Content */}
        <div className="flex-1 min-w-0">
          {/* Header: From + Time + AI Status */}
          <div className="flex items-center justify-between gap-2 mb-2">
            <div className="min-w-0">
              <h3 className="text-sm font-semibold text-slate-900 truncate">
                {email.from_name || email.from_email.split('@')[0]}
              </h3>
              <p className="text-xs text-slate-500">{email.from_email}</p>
            </div>
            <div className="flex items-center gap-2 flex-shrink-0">
              <span className="text-xs text-slate-500 font-medium">{getTimeAgo(email.received_at)}</span>
              
              {/* AI Status Indicator */}
              {decision && (
                <div className="flex items-center gap-1">
                  {decision.execution_status === 'NotExecuted' && (
                    <div className="px-2 py-1 bg-green-100 rounded-full">
                      <CheckCircle2 className="w-3 h-3 text-green-600" />
                    </div>
                  )}
                  {decision.execution_status === 'Sent' && (
                    <div className="px-2 py-1 bg-blue-100 rounded-full">
                      <CheckCircle2 className="w-3 h-3 text-blue-600" />
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>

          {/* Subject */}
          <p className="text-sm text-slate-700 font-medium truncate mb-2">
            {email.subject}
          </p>

          {/* AI Summary or Body Preview */}
          {decision?.classification_summary ? (
            <div className="bg-slate-50 rounded-lg p-2 mb-2 border border-slate-200">
              <p className="text-xs text-slate-700">
                <span className="font-semibold text-slate-900">KI:</span> {decision.classification_summary.substring(0, 80)}...
              </p>
            </div>
          ) : (
            <p className="text-xs text-slate-600 line-clamp-2 mb-2">
              {email.body_plain?.substring(0, 100)}...
            </p>
          )}

          {/* Footer: Confidence + Action Badges */}
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 flex-wrap">
              {decision && (
                <>
                  <span className="text-xs bg-slate-100 text-slate-700 px-2 py-1 rounded-full font-mono">
                    {(decision.confidence * 100).toFixed(0)}%
                  </span>
                  {decision.action_selected && (
                    <span className="text-xs bg-blue-100 text-blue-700 px-2 py-1 rounded-full font-medium">
                      {decision.action_selected}
                    </span>
                  )}
                </>
              )}
            </div>

            {/* Auto-Analyze Button for Unprocessed */}
            {stateKey === 'unprocessed' && !decision && (
              <motion.button
                onClick={(e) => {
                  e.stopPropagation();
                  onAutoAnalyze?.();
                }}
                className="px-2 py-1 bg-blue-100 hover:bg-blue-200 text-blue-700 rounded-lg text-xs font-semibold transition-colors"
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
              >
                <Zap className="w-3 h-3 inline mr-1" />
                Analyse
              </motion.button>
            )}
          </div>
        </div>
      </div>
    </motion.button>
  );
}