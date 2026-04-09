import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Separator } from '@/components/ui/separator';
import { format } from 'date-fns';
import { de } from 'date-fns/locale';
import { MessageCircle, User, Calendar, ChevronDown, ChevronUp } from 'lucide-react';
import { cn } from '@/lib/utils';

export default function EmailThreadView({ email }) {
  const [expandedMessages, setExpandedMessages] = React.useState(new Set([email.id]));

  const { data: threadEmails = [] } = useQuery({
    queryKey: ['emailThread', email.thread_id],
    queryFn: async () => {
      if (!email.thread_id) return [email];
      const emails = await base44.entities.EmailMessage.filter({ 
        thread_id: email.thread_id 
      });
      return emails.sort((a, b) => 
        new Date(a.received_at) - new Date(b.received_at)
      );
    },
    enabled: !!email.thread_id,
  });

  const toggleExpand = (msgId) => {
    setExpandedMessages(prev => {
      const newSet = new Set(prev);
      if (newSet.has(msgId)) {
        newSet.delete(msgId);
      } else {
        newSet.add(msgId);
      }
      return newSet;
    });
  };

  if (threadEmails.length <= 1) {
    return null;
  }

  return (
    <Card className="mb-4">
      <CardContent className="p-4">
        <div className="flex items-center gap-2 mb-3">
          <MessageCircle className="w-4 h-4 text-violet-600" />
          <span className="text-sm font-semibold text-slate-900 dark:text-white">
            Konversation ({threadEmails.length} Nachrichten)
          </span>
        </div>

        <ScrollArea className="h-[400px]">
          <div className="space-y-3">
            {threadEmails.map((msg, idx) => {
              const isExpanded = expandedMessages.has(msg.id);
              const isCurrent = msg.id === email.id;

              return (
                <div 
                  key={msg.id}
                  className={cn(
                    "border rounded-lg transition-all",
                    isCurrent ? "border-violet-500 bg-violet-50 dark:bg-violet-950/20" : "border-slate-200 dark:border-slate-700"
                  )}
                >
                  {/* Message Header */}
                  <div 
                    className="p-3 cursor-pointer hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors"
                    onClick={() => toggleExpand(msg.id)}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 mb-1">
                          <span className="text-sm font-semibold text-slate-900 dark:text-white truncate">
                            {msg.from_name || msg.from_email}
                          </span>
                          {isCurrent && (
                            <Badge variant="outline" className="text-xs">Aktuell</Badge>
                          )}
                        </div>
                        <p className="text-xs text-slate-500 dark:text-slate-400 truncate">
                          {msg.subject}
                        </p>
                      </div>
                      <div className="flex items-center gap-2 flex-shrink-0">
                        <span className="text-xs text-slate-400">
                          {format(new Date(msg.received_at), 'dd.MM HH:mm', { locale: de })}
                        </span>
                        {isExpanded ? (
                          <ChevronUp className="w-4 h-4 text-slate-400" />
                        ) : (
                          <ChevronDown className="w-4 h-4 text-slate-400" />
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Message Body */}
                  {isExpanded && (
                    <>
                      <Separator />
                      <div className="p-3">
                        <div className="prose prose-sm max-w-none dark:prose-invert">
                          {msg.body_html ? (
                            <div dangerouslySetInnerHTML={{ __html: msg.body_html }} />
                          ) : (
                            <div className="whitespace-pre-wrap text-sm text-slate-700 dark:text-slate-300">
                              {msg.body_plain}
                            </div>
                          )}
                        </div>
                      </div>
                    </>
                  )}
                </div>
              );
            })}
          </div>
        </ScrollArea>
      </CardContent>
    </Card>
  );
}