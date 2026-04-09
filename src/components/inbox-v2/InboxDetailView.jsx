import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { X, Send, Archive, Trash2, Copy, ExternalLink } from 'lucide-react';
import { base44 } from '@/api/base44Client';
import { useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { cn } from '@/lib/utils';

function getInitials(name) {
  return name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);
}

function getAvatarColor(email) {
  const colors = ['bg-red-500', 'bg-blue-500', 'bg-purple-500', 'bg-green-500'];
  const hash = email.from_email.charCodeAt(0);
  return colors[hash % colors.length];
}

export default function InboxDetailView({ item, sops, settings, onClose, onRefresh }) {
  const { email, decision } = item;
  const [responseText, setResponseText] = useState(decision?.response_body_text || '');
  const [sending, setSending] = useState(false);
  const queryClient = useQueryClient();
  const avatarColor = getAvatarColor(email);

  const sop = decision?.sop_selected_id ? sops.find(s => s.id === decision.sop_selected_id) : null;

  const handleSendEmail = async () => {
    if (!responseText.trim()) {
      toast.error('Nachricht nicht leer');
      return;
    }

    setSending(true);
    try {
      // Create Gmail draft
      const draftRes = await base44.functions.invoke('gmailCreateDraft', {
        to: email.from_email,
        subject: `Re: ${email.subject}`,
        body_text: responseText,
        thread_id: email.thread_id,
        integration_account_id: email.integration_account_id
      });

      const draftId = draftRes.data.draft_id;

      // Send draft
      const sendRes = await base44.functions.invoke('gmailSendDraft', {
        draft_id: draftId,
        integration_account_id: email.integration_account_id
      });

      // Update decision
      if (decision) {
        await base44.entities.AIDecisionLog.update(decision.id, {
          execution_status: 'Sent',
          gmail_send_id: sendRes.data.message_id,
          response_body_text: responseText
        });
      }

      // Update email
      await base44.entities.EmailMessage.update(email.id, {
        state: 'Sent'
      });

      queryClient.invalidateQueries({ queryKey: ['emails-v2', 'decisions-v2'] });
      toast.success('E-Mail versendet');
      onClose();
    } catch (error) {
      console.error('Send error:', error);
      toast.error('Fehler: ' + error.message);
    } finally {
      setSending(false);
    }
  };

  const handleDelete = async () => {
    try {
      await base44.entities.EmailMessage.update(email.id, {
        deleted_at: new Date().toISOString()
      });
      queryClient.invalidateQueries({ queryKey: ['emails-v2'] });
      toast.success('Gelöscht');
      onClose();
    } catch (error) {
      toast.error('Fehler beim Löschen');
    }
  };

  return (
    <motion.div
      initial={{ x: 500, opacity: 0 }}
      animate={{ x: 0, opacity: 1 }}
      exit={{ x: 500, opacity: 0 }}
      transition={{ type: 'spring', damping: 25, stiffness: 300 }}
      className="w-96 bg-white border-l border-slate-200 flex flex-col overflow-hidden shadow-2xl"
    >
      {/* Header */}
      <div className="px-6 py-4 border-b border-slate-200 bg-gradient-to-r from-slate-50 to-blue-50 flex items-center justify-between">
        <h2 className="font-bold text-slate-900">E-Mail Details</h2>
        <button
          onClick={onClose}
          className="p-2 hover:bg-white rounded-lg transition-colors text-slate-600"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* Scrollable Content */}
      <div className="flex-1 overflow-y-auto">
        {/* Sender Info */}
        <div className="px-6 py-4 border-b border-slate-200">
          <div className="flex items-start gap-3">
            <div className={cn('w-12 h-12 rounded-lg flex items-center justify-center text-white font-bold text-sm', avatarColor)}>
              {getInitials(email.from_name || email.from_email)}
            </div>
            <div className="flex-1 min-w-0">
              <h3 className="font-semibold text-slate-900">{email.from_name || email.from_email}</h3>
              <p className="text-sm text-slate-600">{email.from_email}</p>
              <p className="text-xs text-slate-500 mt-1">{new Date(email.received_at).toLocaleString('de-DE')}</p>
            </div>
          </div>
        </div>

        {/* Subject & Body */}
        <div className="px-6 py-4 border-b border-slate-200">
          <h4 className="font-semibold text-slate-900 mb-2">{email.subject}</h4>
          <div className="bg-slate-50 rounded-lg p-3 text-sm text-slate-700 whitespace-pre-wrap max-h-32 overflow-y-auto">
            {email.body_plain}
          </div>
        </div>

        {/* AI Analysis */}
        {decision && (
          <div className="px-6 py-4 border-b border-slate-200 space-y-3">
            <h4 className="font-semibold text-slate-900 text-sm">KI-Analyse</h4>

            {/* SOP Match */}
            {sop && (
              <div className="bg-blue-50 border border-blue-200 rounded-lg p-3">
                <p className="text-xs font-semibold text-blue-900 mb-1">Matched SOP</p>
                <p className="text-sm text-blue-800">{sop.title}</p>
              </div>
            )}

            {/* Action & Confidence */}
            <div className="grid grid-cols-2 gap-2">
              <div className="bg-slate-100 rounded-lg p-3">
                <p className="text-xs font-semibold text-slate-700 mb-1">Aktion</p>
                <p className="text-sm font-medium text-slate-900">{decision.action_selected}</p>
              </div>
              <div className="bg-slate-100 rounded-lg p-3">
                <p className="text-xs font-semibold text-slate-700 mb-1">Konfidenz</p>
                <p className="text-sm font-bold text-slate-900">{(decision.confidence * 100).toFixed(0)}%</p>
              </div>
            </div>

            {/* Summary */}
            {decision.classification_summary && (
              <div className="bg-amber-50 border border-amber-200 rounded-lg p-3">
                <p className="text-xs font-semibold text-amber-900 mb-1">Zusammenfassung</p>
                <p className="text-sm text-amber-800">{decision.classification_summary}</p>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Response Area */}
      {decision && (
        <div className="px-6 py-4 border-t border-slate-200 bg-slate-50 space-y-3">
          <label className="block text-sm font-semibold text-slate-900">
            Antwort verfassen
          </label>
          <textarea
            value={responseText}
            onChange={(e) => setResponseText(e.target.value)}
            placeholder="Deine Antwort..."
            className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
            rows={4}
          />
          <div className="flex gap-2">
            <motion.button
              onClick={handleSendEmail}
              disabled={sending || !responseText.trim()}
              className="flex-1 px-4 py-2 bg-blue-600 hover:bg-blue-700 disabled:bg-slate-300 text-white text-sm font-semibold rounded-lg transition-colors flex items-center justify-center gap-2"
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
            >
              {sending ? <span className="animate-spin">⏳</span> : <Send className="w-4 h-4" />}
              Senden
            </motion.button>
            <motion.button
              onClick={handleDelete}
              className="px-3 py-2 bg-red-100 hover:bg-red-200 text-red-700 text-sm font-semibold rounded-lg transition-colors"
              whileHover={{ scale: 1.02 }}
            >
              <Trash2 className="w-4 h-4" />
            </motion.button>
          </div>
        </div>
      )}
    </motion.div>
  );
}