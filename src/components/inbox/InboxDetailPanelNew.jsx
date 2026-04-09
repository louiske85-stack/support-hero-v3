import React, { useState } from 'react';
import { base44 } from '@/api/base44Client';
import { MoreVertical, Reply, Archive, Trash2, Check, Loader2, Send } from 'lucide-react';
import { cn } from '@/lib/utils';
import { toast } from 'sonner';
import { motion } from 'framer-motion';

function getInitials(name) {
  return name
    .split(' ')
    .map(n => n[0])
    .join('')
    .toUpperCase()
    .slice(0, 2);
}

function getAvatarColor(email) {
  const colors = [
    'bg-red-500',
    'bg-blue-500',
    'bg-purple-500',
    'bg-green-500',
    'bg-yellow-500',
    'bg-pink-500',
    'bg-indigo-500',
  ];
  const hash = email.from_email.charCodeAt(0) + email.from_email.charCodeAt(1);
  return colors[hash % colors.length];
}

export default function InboxDetailPanelNew({ 
  email, 
  decision, 
  sop,
  generating,
  onGenerateDecision,
  onApproveAndSend,
  onSendNow
}) {
  const [responseBody, setResponseBody] = useState(decision?.response_body_text || '');
  const [isSending, setIsSending] = useState(false);
  const avatarColor = getAvatarColor(email);

  const handleSendReply = async () => {
    if (!responseBody.trim()) {
      toast.error('Nachricht kann nicht leer sein');
      return;
    }

    setIsSending(true);
    try {
      await onApproveAndSend(responseBody);
      setResponseBody('');
    } finally {
      setIsSending(false);
    }
  };

  const handleQuickSend = async () => {
    setIsSending(true);
    try {
      await onSendNow();
    } finally {
      setIsSending(false);
    }
  };

  const getActionLabel = (actionType) => {
    const labels = {
      'InfoOnly': 'Nur Info',
      'Replacement': 'Ersatz',
      'PartialRefund': 'Teilrückerstattung',
      'FullRefund': 'Vollständige Rückerstattung',
      'RequestMoreInfo': 'Mehr Info anfordern',
      'EscalateHuman': 'Zum Menschen eskalieren',
      'NoAction': 'Keine Aktion'
    };
    return labels[actionType] || actionType;
  };

  const getSendDecisionBadge = (decision_type) => {
    const badges = {
      'Draft': { bg: 'bg-blue-100', text: 'text-blue-700', label: 'Entwurf' },
      'AutoSendAllowed': { bg: 'bg-green-100', text: 'text-green-700', label: 'Auto-Send OK' },
      'AutoSendBlocked': { bg: 'bg-red-100', text: 'text-red-700', label: 'Auto-Send Blockiert' },
      'NeedsSOP': { bg: 'bg-yellow-100', text: 'text-yellow-700', label: 'Braucht SOP' },
      'NeedsHuman': { bg: 'bg-orange-100', text: 'text-orange-700', label: 'Braucht Mensch' }
    };
    return badges[decision_type] || badges['Draft'];
  };

  if (!email) {
    return null;
  }

  const sendDecisionBadge = getSendDecisionBadge(decision?.send_decision);

  return (
    <div className="flex-1 bg-white flex flex-col overflow-hidden border-l border-slate-200">
      {/* Header */}
      <div className="border-b border-slate-200 px-6 py-4 flex items-start justify-between">
        <div className="flex items-start gap-4 flex-1">
          <div className={cn(
            'w-12 h-12 rounded-full flex items-center justify-center text-white text-sm font-bold flex-shrink-0',
            avatarColor
          )}>
            {getInitials(email.from_name || email.from_email)}
          </div>

          <div className="flex-1 min-w-0">
            <h2 className="text-lg font-bold text-slate-900">{email.from_name || email.from_email}</h2>
            <p className="text-sm text-slate-600">{email.from_email}</p>
            <p className="text-xs text-slate-400 mt-1">
              {new Date(email.received_at).toLocaleString('de-DE')}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button className="p-2 rounded-lg hover:bg-slate-100 text-slate-600 transition-colors">
            <MoreVertical className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto px-6 py-4 space-y-4">
        {/* Subject */}
        <div>
          <h3 className="text-xl font-bold text-slate-900">{email.subject}</h3>
        </div>

        {/* Email Body */}
        <div className="bg-slate-50 rounded-lg p-4">
          <div className="text-slate-700 whitespace-pre-wrap text-sm leading-relaxed">
            {email.body_plain || email.body_html}
          </div>
        </div>

        {/* AI Decision */}
        {decision && (
          <motion.div 
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-gradient-to-br from-slate-50 to-slate-100 rounded-lg p-4 border border-slate-200"
          >
            <div className="flex items-center justify-between mb-3">
              <h4 className="font-semibold text-slate-900 text-sm">AI-Entscheidung</h4>
              <span className={cn(
                'text-xs font-medium px-2 py-1 rounded',
                sendDecisionBadge.bg,
                sendDecisionBadge.text
              )}>
                {sendDecisionBadge.label}
              </span>
            </div>

            <div className="space-y-2 text-xs">
              {sop && (
                <div>
                  <span className="font-semibold text-slate-700">SOP: </span>
                  <span className="text-slate-600">{sop.title}</span>
                </div>
              )}
              
              <div>
                <span className="font-semibold text-slate-700">Aktion: </span>
                <span className="text-slate-600">{getActionLabel(decision.action_selected)}</span>
              </div>

              <div>
                <span className="font-semibold text-slate-700">Konfidenz: </span>
                <span className="text-slate-600">{(decision.confidence * 100).toFixed(0)}%</span>
              </div>

              {decision.classification_summary && (
                <div>
                  <span className="font-semibold text-slate-700">Zusammenfassung: </span>
                  <span className="text-slate-600">{decision.classification_summary}</span>
                </div>
              )}
            </div>
          </motion.div>
        )}

        {/* AI is generating */}
        {generating && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="bg-blue-50 rounded-lg p-4 border border-blue-200 flex items-center gap-3"
          >
            <Loader2 className="w-5 h-5 text-blue-600 animate-spin" />
            <span className="text-sm text-blue-700">AI analysiert E-Mail...</span>
          </motion.div>
        )}

        {/* Draft email suggestion */}
        {decision?.response_body_text && (
          <div className="bg-green-50 rounded-lg p-4 border border-green-200">
            <h4 className="font-semibold text-green-900 text-sm mb-2">Vorgeschlagene Antwort</h4>
            <div className="text-sm text-green-800 whitespace-pre-wrap">
              {decision.response_body_text}
            </div>
          </div>
        )}
      </div>

      {/* Reply Section */}
      {decision && (
        <div className="border-t border-slate-200 px-6 py-4 bg-slate-50 space-y-3">
          <textarea
            value={responseBody}
            onChange={(e) => setResponseBody(e.target.value)}
            placeholder="Bearbeite oder schreibe deine Antwort..."
            className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
            rows={3}
          />
          
          <div className="flex items-center gap-2">
            <button
              onClick={handleSendReply}
              disabled={isSending}
              className="px-4 py-2 bg-blue-600 hover:bg-blue-700 disabled:bg-slate-300 text-white text-sm font-medium rounded-lg transition-colors flex items-center gap-2"
            >
              <Reply className="w-4 h-4" />
              {isSending ? 'Sende...' : 'Als Draft'}
            </button>

            {decision.gmail_draft_id && (
              <button
                onClick={handleQuickSend}
                disabled={isSending}
                className="px-4 py-2 bg-green-600 hover:bg-green-700 disabled:bg-slate-300 text-white text-sm font-medium rounded-lg transition-colors flex items-center gap-2"
              >
                <Send className="w-4 h-4" />
                {isSending ? 'Sende...' : 'Senden'}
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
}