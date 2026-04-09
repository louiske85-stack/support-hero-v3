import React, { useState, useEffect } from 'react';
import { base44 } from '@/api/base44Client';
import { Bold, Italic, Underline, Link as LinkIcon, Paperclip, Smile, Zap, Wand2, Languages, RefreshCw, Send, List, RotateCcw, FileText, Pen, Mic, Sparkles } from 'lucide-react';
import { toast } from 'sonner';
import { cn } from '@/lib/utils';
import { useQuery } from '@tanstack/react-query';
import { DropdownMenu, DropdownMenuTrigger, DropdownMenuContent, DropdownMenuItem } from '@/components/ui/dropdown-menu';

function getInitials(name) {
  return name
    ?.split(' ')
    .map(n => n[0])
    .join('')
    .toUpperCase()
    .slice(0, 2) || '?';
}

const STATE_LABELS = {
  Unassigned: 'Nicht zugewiesen',
  Draft: 'Support-Prüfung',
  Processing: 'Support-Prüfung',
  Sent: 'Versendet',
  NeedsSOP: 'Braucht SOP',
  NeedsHuman: 'Braucht Mensch',
};

const STATE_COLORS = {
  Unassigned: 'bg-red-100 text-red-700',
  Draft: 'bg-amber-100 text-amber-700',
  Processing: 'bg-amber-100 text-amber-700',
  Sent: 'bg-green-100 text-green-700',
  NeedsSOP: 'bg-yellow-100 text-yellow-700',
  NeedsHuman: 'bg-orange-100 text-orange-700',
};

export default function EmailDetail({ email, onStateChange }) {
  const [replyText, setReplyText] = useState('');
  const [sending, setSending] = useState(false);
  const [genLoading, setGenLoading] = useState(false);
  const [translateLoading, setTranslateLoading] = useState(false);
  const [targetLang, setTargetLang] = useState('de');

  // Fetch AI decision if available
  const { data: aiDecision } = useQuery({
    queryKey: ['ai-decision', email?.last_ai_decision_id],
    queryFn: async () => {
      if (!email?.last_ai_decision_id) return null;
      try {
        const results = await base44.entities.AIDecisionLog.filter(
          { id: email.last_ai_decision_id },
          null,
          1
        );
        return results?.[0];
      } catch (e) {
        console.error('Error fetching AI decision:', e);
        return null;
      }
    },
    enabled: !!email?.last_ai_decision_id,
  });

  const handleSendReply = async () => {
    if (!replyText.trim()) {
      toast.error('Nachricht ist leer');
      return;
    }

    setSending(true);
    try {
      await base44.functions.invoke('gmailCreateDraft', {
        to: email.from_email,
        subject: `Re: ${email.subject}`,
        body_text: replyText,
        thread_id: email.thread_id,
        integration_account_id: email.integration_account_id,
      });

      toast.success('Draft erstellt');
      setReplyText('');
    } catch (e) {
      console.error('Error:', e);
      toast.error('Fehler beim Erstellen des Drafts');
    } finally {
      setSending(false);
    }
  };

  const stateInfo = email.state ? {
    label: STATE_LABELS[email.state] || email.state,
    color: STATE_COLORS[email.state] || 'bg-slate-100 text-slate-700',
  } : null;

  const langName = { de: 'Deutsch', en: 'Englisch', fr: 'Französisch', es: 'Spanisch' };

  const handleGenerateAI = async (variant = 'default') => {
    setGenLoading(true);
    try {
      const prompt = `Formuliere eine freundliche, professionelle Antwort in ${langName[targetLang]} auf die folgende Kunden-E-Mail. Halte sie prägnant und biete klare nächste Schritte.${variant === 'alt' ? ' Nutze eine alternative Formulierung bei gleicher Intention.' : ''}\n\nKunden-E-Mail:\nBetreff: ${email.subject}\nText:\n${email.body_plain || ''}`;
      const res = await base44.integrations.Core.InvokeLLM({ prompt });
      const text = typeof res === 'string' ? res : (res.text || JSON.stringify(res));
      setReplyText((text || '').trim());
      toast.success('Antwort generiert');
    } catch (e) {
      console.error(e);
      toast.error('Konnte Antwort nicht generieren');
    } finally {
      setGenLoading(false);
    }
  };

  const handleRegenerate = () => handleGenerateAI('alt');

  const handleTranslate = async (lang) => {
    const text = (replyText || '').trim();
    if (!text) { toast.error('Kein Text zum Übersetzen'); return; }
    setTranslateLoading(true);
    setTargetLang(lang);
    try {
      const res = await base44.integrations.Core.InvokeLLM({
        prompt: `Übersetze den folgenden Support-Text ins ${langName[lang]} und gib ausschließlich den übersetzten Text zurück, ohne Zusatz:\n\n${text}`
      });
      const out = typeof res === 'string' ? res : (res.text || JSON.stringify(res));
      setReplyText((out || '').trim());
      toast.success(`Übersetzt (${langName[lang]})`);
    } catch (e) {
      console.error(e);
      toast.error('Übersetzen fehlgeschlagen');
    } finally {
      setTranslateLoading(false);
    }
  };

  const handleSendNow = async () => {
    if (!replyText.trim()) { toast.error('Nachricht ist leer'); return; }
    setSending(true);
    try {
      const draftRes = await base44.functions.invoke('gmailCreateDraft', {
        to: email.from_email,
        subject: `Re: ${email.subject}`,
        body_text: replyText,
        body_html: `<p>${replyText.replace(/\n/g,'<br>')}</p>`,
        thread_id: email.thread_id,
        integration_account_id: email.integration_account_id,
      });
      const draftId = draftRes.data?.draft_id;
      if (!draftId) throw new Error('Kein Draft erstellt');
      await base44.functions.invoke('gmailSendDraft', {
        draft_id: draftId,
        integration_account_id: email.integration_account_id,
      });
      toast.success('E-Mail gesendet');
      if (onStateChange) onStateChange('Sent');
    } catch (e) {
      console.error(e);
      toast.error('Senden fehlgeschlagen');
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="h-full min-h-0 min-w-0 flex flex-col bg-gradient-to-b from-slate-50 to-white overflow-hidden">
      {/* HEADER */}
      <div className="border-b border-slate-200 px-4 py-3 flex items-center justify-between flex-shrink-0 bg-white">
        <h3 className="text-base font-semibold text-slate-900 truncate">{email.subject}</h3>
        <div className="flex items-center gap-2">
          <span className="text-xs text-slate-500 bg-slate-100 px-2 py-0.5 rounded">stlcom...</span>
          {stateInfo && (
            <span className={cn('px-2.5 py-1 text-xs font-medium rounded-full', stateInfo.color)}>
              • {stateInfo.label}
            </span>
          )}
        </div>
      </div>

      {/* AI DECISION */}
      {aiDecision && (
        <div className="px-4 py-1.5 bg-slate-50 border-b border-slate-200 flex-shrink-0">
          <div className="flex items-center gap-2 text-xs">
            <Zap className="w-3.5 h-3.5 text-slate-500" />
            <span className="font-medium text-slate-600">AI: {aiDecision.action_selected}</span>
            {aiDecision.confidence && <span className="text-slate-400">({(aiDecision.confidence * 100).toFixed(0)}%)</span>}
          </div>
        </div>
      )}

      {/* BODY - scrollable */}
      <div className="flex-1 min-h-0 px-4 py-4 overflow-y-auto">
        <div className="flex gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-teal-500 to-teal-600 text-white flex items-center justify-center text-sm font-bold flex-shrink-0">
            {getInitials(email.from_name || email.from_email)}
          </div>
          <div className="flex-1 min-w-0">
            <div className="bg-white border border-slate-200 rounded-2xl rounded-tl-sm p-4 shadow-sm">
              <div className="flex items-center justify-between mb-2">
                <span className="font-semibold text-slate-900 text-sm">{email.from_name || email.from_email}</span>
                <div className="flex items-center gap-2 text-xs text-slate-400">
                  <Languages className="w-3.5 h-3.5" />
                  <span>{new Date(email.received_at).toLocaleString('de-DE', {hour:'2-digit', minute:'2-digit'})} vor 2h</span>
                </div>
              </div>
              <p className="text-sm text-slate-700 whitespace-pre-wrap leading-relaxed">
                {email.body_plain || email.body_html || 'Keine Nachricht'}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* REPLY COMPOSER - fixed at bottom with modern design */}
      <div className="border-t border-slate-200 bg-gradient-to-b from-slate-50 to-slate-100 flex-shrink-0">
        {/* Drag handle */}
        <div className="flex justify-center py-1.5">
          <div className="w-8 h-1 bg-slate-300 rounded-full" />
        </div>
        
        {/* An/Von Row */}
        <div className="px-4 py-2 flex items-center gap-4 text-xs border-b border-slate-200/60">
          <span className="text-slate-400 font-medium">AN</span>
          <span className="text-slate-700">{email.from_email}</span>
          <span className="text-slate-400 font-medium ml-4">VON</span>
          <div className="flex items-center gap-1.5">
            <div className="w-4 h-4 bg-gradient-to-br from-red-500 to-red-600 rounded flex items-center justify-center">
              <span className="text-white text-[8px] font-bold">M</span>
            </div>
            <span className="text-slate-700">support@example.com</span>
          </div>
          <div className="flex-1" />
          <span className="text-slate-400 hover:text-slate-600 cursor-pointer">CC</span>
          <span className="text-slate-400 hover:text-slate-600 cursor-pointer ml-2">BCC</span>
        </div>

        {/* Toolbar Row */}
        <div className="px-4 py-2 flex items-center justify-between border-b border-slate-200/60">
          <div className="flex items-center gap-1">
            <button className="p-1.5 hover:bg-white rounded-lg transition"><Bold className="w-4 h-4 text-slate-500" /></button>
            <button className="p-1.5 hover:bg-white rounded-lg transition"><Italic className="w-4 h-4 text-slate-500" /></button>
            <button className="p-1.5 hover:bg-white rounded-lg transition"><Underline className="w-4 h-4 text-slate-500" /></button>
            <div className="w-px h-4 bg-slate-300 mx-1" />
            <button className="p-1.5 hover:bg-white rounded-lg transition"><List className="w-4 h-4 text-slate-500" /></button>
            <button className="p-1.5 hover:bg-white rounded-lg transition"><LinkIcon className="w-4 h-4 text-slate-500" /></button>
          </div>
          <div className="flex items-center gap-2">
            <button onClick={() => handleGenerateAI()} disabled={genLoading} className="h-7 px-3 text-xs bg-teal-500 text-white rounded-lg font-medium flex items-center gap-1.5 hover:bg-teal-600 transition">
              <Send className="w-3.5 h-3.5" /> {genLoading ? '...' : 'Antwort'}
            </button>
            <button className="h-7 px-3 text-xs bg-white border border-slate-200 text-slate-600 rounded-lg font-medium flex items-center gap-1.5 hover:bg-slate-50 transition">
              <FileText className="w-3.5 h-3.5" /> Notiz
            </button>
          </div>
        </div>

        {/* Textarea */}
        <div className="p-4">
          <textarea
            value={replyText}
            onChange={(e) => setReplyText(e.target.value)}
            placeholder="Ihre Antwort..."
            className="w-full h-24 px-0 py-0 text-sm bg-transparent focus:outline-none resize-none placeholder:text-slate-400"
          />
        </div>

        {/* Bottom toolbar */}
        <div className="px-4 py-3 flex items-center justify-between border-t border-slate-200/60">
          <div className="flex items-center gap-1">
            <button className="w-8 h-8 flex items-center justify-center rounded-full border border-slate-200 bg-white hover:bg-slate-50 transition">
              <RotateCcw className="w-4 h-4 text-slate-500" />
            </button>
            <button className="w-8 h-8 flex items-center justify-center rounded-full border border-slate-200 bg-white hover:bg-slate-50 transition">
              <FileText className="w-4 h-4 text-slate-500" />
            </button>
            <button className="w-8 h-8 flex items-center justify-center rounded-full border border-slate-200 bg-white hover:bg-slate-50 transition">
              <Pen className="w-4 h-4 text-slate-500" />
            </button>
            <button className="w-8 h-8 flex items-center justify-center rounded-full border border-slate-200 bg-white hover:bg-slate-50 transition">
              <Paperclip className="w-4 h-4 text-slate-500" />
            </button>
            <button className="w-8 h-8 flex items-center justify-center rounded-full border border-slate-200 bg-white hover:bg-slate-50 transition">
              <Smile className="w-4 h-4 text-slate-500" />
            </button>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <button className="w-8 h-8 flex items-center justify-center rounded-full border border-slate-200 bg-white hover:bg-slate-50 transition">
                  <Languages className="w-4 h-4 text-slate-500" />
                </button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="start">
                <DropdownMenuItem onClick={() => handleTranslate('de')}>Deutsch</DropdownMenuItem>
                <DropdownMenuItem onClick={() => handleTranslate('en')}>Englisch</DropdownMenuItem>
                <DropdownMenuItem onClick={() => handleTranslate('fr')}>Französisch</DropdownMenuItem>
                <DropdownMenuItem onClick={() => handleTranslate('es')}>Spanisch</DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
          <div className="flex items-center gap-2">
            <button onClick={() => handleGenerateAI()} disabled={genLoading} className="w-9 h-9 flex items-center justify-center rounded-full bg-slate-200 hover:bg-slate-300 transition">
              <Sparkles className="w-4 h-4 text-slate-600" />
            </button>
            <button className="w-9 h-9 flex items-center justify-center rounded-full bg-slate-200 hover:bg-slate-300 transition">
              <Mic className="w-4 h-4 text-slate-600" />
            </button>
            <button onClick={handleSendNow} disabled={sending || !replyText.trim()} className="w-9 h-9 flex items-center justify-center rounded-full bg-teal-500 hover:bg-teal-600 transition disabled:opacity-50">
              <Send className="w-4 h-4 text-white" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}