import React from 'react';
import { ChevronLeft, MoreVertical, Tag, Archive, AlertCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import ResponseDraftPanel from './ResponseDraftPanel';
import CustomerContextPanel from './CustomerContextPanel';

function formatDate(date) {
  return new Date(date).toLocaleString('de-DE', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  });
}

export default function InboxDetailPanel({
  email,
  decision,
  onBack,
  onGenerateDecision,
  onSaveDraft,
  onApproveAndSend,
  onSendNow,
  generating
}) {
  if (!email) {
    return (
      <div className="flex-1 flex items-center justify-center bg-slate-50 text-slate-500">
        <p className="text-sm">Wählen Sie eine E-Mail</p>
      </div>
    );
  }

  return (
    <div className="flex-1 flex bg-white">
      {/* Center Column - Email Detail */}
      <div className="flex-1 border-r border-slate-200 flex flex-col">
        {/* Email Header */}
        <div className="border-b border-slate-200 p-4">
          <div className="flex items-start justify-between mb-3">
            <div className="flex-1">
              <h2 className="text-lg font-semibold text-slate-900 mb-1">
                {email.subject}
              </h2>
              <div className="flex items-center gap-3 text-sm">
                <span className="font-medium text-slate-900">
                  {email.from_name || email.from_email}
                </span>
                <span className="text-slate-500">{email.from_email}</span>
                <span className="text-slate-400 text-xs">
                  {formatDate(email.received_at)}
                </span>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <Button variant="ghost" size="icon" className="h-8 w-8">
                <Archive className="w-4 h-4" />
              </Button>
              <Button variant="ghost" size="icon" className="h-8 w-8">
                <MoreVertical className="w-4 h-4" />
              </Button>
            </div>
          </div>

          {/* Status Badge */}
          {email.state && (
            <Badge className="bg-yellow-100 text-yellow-800">Wartend</Badge>
          )}
        </div>

        {/* Email Body */}
        <div className="flex-1 overflow-y-auto px-4 py-3">
          <div className="bg-slate-50 rounded-lg p-4 border border-slate-200 text-sm text-slate-700 whitespace-pre-wrap leading-relaxed">
            {email.body_plain}
          </div>
        </div>

        {/* Reply Composer */}
        <ResponseDraftPanel
          decision={decision}
          email={email}
          onGenerateDecision={onGenerateDecision}
          onSaveDraft={onSaveDraft}
          onApproveAndSend={onApproveAndSend}
          onSendNow={onSendNow}
          generating={generating}
        />
      </div>

      {/* Right Column - Customer Context */}
      <div className="w-80 bg-slate-50 border-l border-slate-200">
        <CustomerContextPanel email={email} />
      </div>
    </div>
  );
}