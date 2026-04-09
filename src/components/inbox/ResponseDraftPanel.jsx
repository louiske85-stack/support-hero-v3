import React, { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import {
  Bold,
  Italic,
  Underline,
  Link,
  Send
} from 'lucide-react';

export default function ResponseDraftPanel({
  decision,
  email,
  onGenerateDecision,
  onSaveDraft,
  onApproveAndSend,
  onSendNow,
  generating
}) {
  const [editedResponse, setEditedResponse] = useState('');
  const [recipientEmail, setRecipientEmail] = useState('');
  const [ccEmail, setCcEmail] = useState('');
  const [bccEmail, setBccEmail] = useState('');

  useEffect(() => {
    if (decision?.response_body_text) {
      setEditedResponse(decision.response_body_text);
    }
    if (email?.from_email) {
      setRecipientEmail(email.from_email);
    }
  }, [decision, email]);

  if (!email) {
    return <div className="h-full border-l border-slate-200"></div>;
  }

  return (
    <div className="flex flex-col bg-white border-t border-slate-200">
      {/* Message Body */}
      <div className="flex-1 px-4 py-3 overflow-hidden min-h-[120px]">
        <Textarea
          value={editedResponse}
          onChange={(e) => setEditedResponse(e.target.value)}
          className="h-full resize-none text-sm border-0 focus:ring-0 p-0 focus:outline-none placeholder:text-slate-400"
          placeholder="Nachricht verfassen..."
        />
      </div>

      {/* Recipient Fields */}
      <div className="px-4 py-2.5 border-t border-slate-200 bg-slate-50 text-xs">
        <div className="flex items-center gap-2 flex-wrap">
          <span className="text-slate-600 font-medium">An</span>
          <input
            type="email"
            value={recipientEmail}
            onChange={(e) => setRecipientEmail(e.target.value)}
            className="px-2 py-1.5 border border-slate-300 rounded text-xs focus:outline-none focus:ring-1 focus:ring-indigo-500 flex-1 min-w-[150px]"
          />
          <span className="text-slate-300">|</span>
          <span className="text-slate-600 font-medium">Cc</span>
          <input
            type="email"
            value={ccEmail}
            onChange={(e) => setCcEmail(e.target.value)}
            className="px-2 py-1.5 border border-slate-300 rounded text-xs focus:outline-none focus:ring-1 focus:ring-indigo-500 flex-1 min-w-[150px]"
          />
          <span className="text-slate-300">|</span>
          <span className="text-slate-600 font-medium">Bcc</span>
          <input
            type="email"
            value={bccEmail}
            onChange={(e) => setBccEmail(e.target.value)}
            className="px-2 py-1.5 border border-slate-300 rounded text-xs focus:outline-none focus:ring-1 focus:ring-indigo-500 flex-1 min-w-[150px]"
          />
        </div>
      </div>

      {/* Toolbar & Action Buttons */}
      <div className="px-4 py-2 border-t border-slate-200 bg-white flex items-center justify-between">
        {/* Formatting Toolbar */}
        <div className="flex items-center gap-0.5">
          <button className="p-1.5 hover:bg-slate-100 rounded text-slate-600 hover:text-slate-900 transition-colors duration-200">
            <Bold className="w-3.5 h-3.5" />
          </button>
          <button className="p-1.5 hover:bg-slate-100 rounded text-slate-600 hover:text-slate-900 transition-colors duration-200">
            <Italic className="w-3.5 h-3.5" />
          </button>
          <button className="p-1.5 hover:bg-slate-100 rounded text-slate-600 hover:text-slate-900 transition-colors duration-200">
            <Underline className="w-3.5 h-3.5" />
          </button>
          <button className="p-1.5 hover:bg-slate-100 rounded text-slate-600 hover:text-slate-900 transition-colors duration-200">
            <Link className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* Action Buttons */}
        <div className="flex items-center gap-3">
          <button className="text-xs text-slate-600 hover:text-slate-900 font-medium px-2 py-1.5 hover:bg-slate-50 rounded transition-colors duration-200">
            Antwort
          </button>
          <button className="text-xs text-slate-600 hover:text-slate-900 font-medium px-2 py-1.5 hover:bg-slate-50 rounded transition-colors duration-200">
            Notiz
          </button>
          <Button
            onClick={() => onSendNow(editedResponse)}
            size="sm"
            className="bg-indigo-600 hover:bg-indigo-700 text-white h-8 text-xs px-4 font-medium rounded-md shadow-sm"
          >
            <Send className="w-3 h-3 mr-1.5" />
            Senden
          </Button>
        </div>
      </div>
    </div>
  );
}