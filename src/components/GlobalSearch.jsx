import React, { useState, useMemo, useRef, useEffect } from 'react';
import { Search, Mail, FileText, RotateCcw } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { format } from 'date-fns';
import { de } from 'date-fns/locale';
import { base44 } from '@/api/base44Client';
import { useQuery } from '@tanstack/react-query';
import { createPageUrl } from '@/utils';

export default function GlobalSearch() {
  const [searchTerm, setSearchTerm] = useState('');
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef(null);

  const handleResultClick = (type, id) => {
    setIsOpen(false);
    if (type === 'email') {
      window.location.href = createPageUrl(`Inbox?emailId=${id}`);
    } else if (type === 'log') {
      window.location.href = createPageUrl(`Logs?logId=${id}`);
    } else if (type === 'return') {
      window.location.href = createPageUrl(`ReturnsSheet?returnId=${id}`);
    }
  };

  // Fetch all searchable data
  const { data: emails = [] } = useQuery({
    queryKey: ['globalSearch:emails'],
    queryFn: () => base44.entities.EmailMessage.list('-received_at', 500),
  });

  const { data: logs = [] } = useQuery({
    queryKey: ['globalSearch:logs'],
    queryFn: () => base44.entities.AIDecisionLog.list('-created_date', 500),
  });

  const { data: returns = [] } = useQuery({
    queryKey: ['globalSearch:returns'],
    queryFn: () => base44.entities.ReturnsSheet.list('-created_date', 500),
  });

  // Global search across all data
  const results = useMemo(() => {
    if (!searchTerm.trim()) return { emails: [], logs: [], returns: [] };

    const searchLower = searchTerm.toLowerCase();

    const emailResults = emails.filter(e =>
      (e.from_email?.toLowerCase().includes(searchLower)) ||
      (e.from_name?.toLowerCase().includes(searchLower)) ||
      (e.subject?.toLowerCase().includes(searchLower)) ||
      (e.body_plain?.toLowerCase().includes(searchLower)) ||
      (e.order_id?.toString().includes(searchTerm)) ||
      (e.customer_id?.toLowerCase().includes(searchLower))
    ).slice(0, 5);

    const logResults = logs.filter(l =>
      (l.action_selected?.toLowerCase().includes(searchLower)) ||
      (l.classification_summary?.toLowerCase().includes(searchLower)) ||
      (l.email_message_id?.includes(searchTerm)) ||
      (l.sop_selected_id?.includes(searchTerm))
    ).slice(0, 5);

    const returnResults = returns.filter(r =>
      (r.order_number?.toString().includes(searchTerm)) ||
      (r.customer_name?.toLowerCase().includes(searchLower)) ||
      (r.customer_email?.toLowerCase().includes(searchLower)) ||
      (r.reason?.toLowerCase().includes(searchLower))
    ).slice(0, 5);

    return { emails: emailResults, logs: logResults, returns: returnResults };
  }, [searchTerm, emails, logs, returns]);

  const totalResults = results.emails.length + results.logs.length + results.returns.length;

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        setIsOpen(false);
      }
    };

    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [isOpen]);

  return (
    <div ref={containerRef} className="relative flex-1 max-w-xs">
      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
        <Input
          placeholder="Suchen..."
          value={searchTerm}
          onChange={(e) => {
            setSearchTerm(e.target.value);
            setIsOpen(true);
          }}
          onFocus={() => setIsOpen(true)}
          className="pl-9 bg-slate-50 border-slate-200 focus:bg-white"
        />
      </div>

      {/* Dropdown Results */}
      {isOpen && (
        <div className="absolute top-full left-0 right-0 mt-2 bg-white border border-slate-200 rounded-lg shadow-lg z-50 max-h-96 overflow-auto">
          {!searchTerm.trim() ? (
            <div className="p-4 text-center text-slate-500 text-sm">
              Geben Sie einen Suchbegriff ein
            </div>
          ) : totalResults === 0 ? (
            <div className="p-4 text-center text-slate-500 text-sm">
              Keine Ergebnisse gefunden
            </div>
          ) : (
            <div className="divide-y divide-slate-200">
              {/* Emails */}
              {results.emails.length > 0 && (
                <div className="p-3">
                  <p className="text-xs font-semibold text-slate-500 uppercase mb-2">E-Mails</p>
                  <div className="space-y-1">
                    {results.emails.map((email) => (
                      <div
                        key={email.id}
                        className="p-2 hover:bg-slate-50 rounded cursor-pointer transition-colors"
                        onClick={() => handleResultClick('email', email.id)}
                      >
                        <div className="flex items-start gap-2">
                          <Mail className="w-3 h-3 text-blue-500 flex-shrink-0 mt-1" />
                          <div className="min-w-0">
                            <p className="text-xs font-medium text-slate-900 truncate">
                              {email.subject}
                            </p>
                            <p className="text-xs text-slate-500">
                              von {email.from_name || email.from_email}
                            </p>
                            {email.order_id && (
                              <Badge className="mt-1 text-xs">#{email.order_id}</Badge>
                            )}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Logs */}
              {results.logs.length > 0 && (
                <div className="p-3">
                  <p className="text-xs font-semibold text-slate-500 uppercase mb-2">Logs</p>
                  <div className="space-y-1">
                    {results.logs.map((log) => (
                      <div
                        key={log.id}
                        className="p-2 hover:bg-slate-50 rounded cursor-pointer transition-colors"
                        onClick={() => handleResultClick('log', log.id)}
                      >
                        <div className="flex items-start gap-2">
                          <FileText className="w-3 h-3 text-orange-500 flex-shrink-0 mt-1" />
                          <div className="min-w-0">
                            <p className="text-xs font-medium text-slate-900 truncate">
                              {log.classification_summary || log.action_selected}
                            </p>
                            <p className="text-xs text-slate-500">
                              {format(new Date(log.created_date), 'PPp', { locale: de })}
                            </p>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Returns */}
              {results.returns.length > 0 && (
                <div className="p-3">
                  <p className="text-xs font-semibold text-slate-500 uppercase mb-2">Retouren</p>
                  <div className="space-y-1">
                    {results.returns.map((ret) => (
                      <div
                        key={ret.id}
                        className="p-2 hover:bg-slate-50 rounded cursor-pointer transition-colors"
                        onClick={() => handleResultClick('return', ret.id)}
                      >
                        <div className="flex items-start gap-2">
                          <RotateCcw className="w-3 h-3 text-emerald-500 flex-shrink-0 mt-1" />
                          <div className="min-w-0">
                            <p className="text-xs font-medium text-slate-900 truncate">
                              {ret.customer_name} - Bestellung #{ret.order_number}
                            </p>
                            <p className="text-xs text-slate-500">{ret.reason}</p>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
}