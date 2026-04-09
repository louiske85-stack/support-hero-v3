import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { ScrollArea } from '@/components/ui/scroll-area';
import { AlertCircle, ChevronDown, ChevronRight, Mail, Plus } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { createPageUrl } from '@/utils';

export default function MissingSOPsDisplay({ missingSOPs = [] }) {
  const [expandedEmails, setExpandedEmails] = useState(new Set());
  const navigate = useNavigate();

  const toggleExpand = (emailId) => {
    setExpandedEmails(prev => {
      const newSet = new Set(prev);
      if (newSet.has(emailId)) {
        newSet.delete(emailId);
      } else {
        newSet.add(emailId);
      }
      return newSet;
    });
  };

  if (missingSOPs.length === 0) {
    return null;
  }

  return (
    <Card className="border-amber-200 bg-amber-50/50">
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-amber-900">
          <AlertCircle className="w-5 h-5" />
          Fehlende SOPs ({missingSOPs.length})
        </CardTitle>
        <p className="text-sm text-amber-700">
          Diese E-Mails konnten keiner SOP zugeordnet werden. Erstellen Sie passende SOPs für bessere Abdeckung.
        </p>
      </CardHeader>
      <CardContent>
        <ScrollArea className="h-[400px] pr-4">
          <div className="space-y-2">
            {missingSOPs.map((item, idx) => {
              const isExpanded = expandedEmails.has(idx);
              
              return (
                <Card key={idx} className="border-amber-200">
                  <CardContent className="p-3">
                    <div 
                      className="flex items-start justify-between cursor-pointer"
                      onClick={() => toggleExpand(idx)}
                    >
                      <div className="flex items-start gap-2 flex-1">
                        {isExpanded ? (
                          <ChevronDown className="w-4 h-4 text-slate-400 mt-1 shrink-0" />
                        ) : (
                          <ChevronRight className="w-4 h-4 text-slate-400 mt-1 shrink-0" />
                        )}
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 mb-1">
                            <Mail className="w-4 h-4 text-amber-600 shrink-0" />
                            <span className="font-medium text-sm text-slate-900 truncate">
                              {item.subject || item.email}
                            </span>
                          </div>
                          {item.classification && (
                            <p className="text-xs text-slate-600">{item.classification}</p>
                          )}
                        </div>
                      </div>
                    </div>

                    {isExpanded && item.body && (
                      <div className="mt-3 pt-3 border-t border-amber-200">
                        <div className="text-xs font-semibold text-amber-700 mb-2">E-Mail Inhalt:</div>
                        <div className="p-3 bg-white rounded border border-amber-200 max-h-[200px] overflow-y-auto">
                          <pre className="text-xs whitespace-pre-wrap font-sans text-slate-700">
                            {item.body}
                          </pre>
                        </div>
                        <Button
                          size="sm"
                          className="mt-3 w-full bg-violet-600 hover:bg-violet-700"
                          onClick={(e) => {
                            e.stopPropagation();
                            navigate(createPageUrl('SOPs'));
                          }}
                        >
                          <Plus className="w-3 h-3 mr-2" />
                          SOP für diesen Fall erstellen
                        </Button>
                      </div>
                    )}
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </ScrollArea>
      </CardContent>
    </Card>
  );
}