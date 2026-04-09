import React from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import {
  FileText,
  Edit,
  Copy,
  Archive,
  CheckCircle2,
  Clock,
  TestTube2,
  MoreVertical,
  History
} from 'lucide-react';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { useLanguage } from '@/components/i18n/LanguageProvider';

const getStatusConfig = (t) => ({
  Draft: { label: t.sops?.editor?.statusDraft || 'Draft', color: 'bg-slate-100 text-slate-700', icon: Clock },
  Testing: { label: t.sops?.editor?.statusTesting || 'Testing', color: 'bg-amber-100 text-amber-700', icon: TestTube2 },
  Approved: { label: t.sops?.editor?.statusApproved || 'Approved', color: 'bg-green-100 text-green-700', icon: CheckCircle2 },
  Archived: { label: t.sops?.editor?.statusArchived || 'Archived', color: 'bg-slate-100 text-slate-500', icon: Archive },
});

export default function SOPList({ sops, onEdit, onDuplicate, onArchive, onTest, onShowHistory, loading }) {
  const { t } = useLanguage();
  const statusConfig = getStatusConfig(t);
  if (loading) {
    return (
      <div className="grid gap-4 md:grid-cols-2">
        {[1, 2, 3, 4].map(i => (
          <Card key={i} className="animate-pulse">
            <CardContent className="p-6">
              <div className="h-6 bg-slate-200 rounded w-2/3 mb-3" />
              <div className="h-4 bg-slate-100 rounded w-full mb-2" />
              <div className="h-4 bg-slate-100 rounded w-3/4" />
            </CardContent>
          </Card>
        ))}
      </div>
    );
  }

  if (sops.length === 0) {
    return (
      <Card className="p-12 text-center">
        <div className="w-16 h-16 bg-slate-100 rounded-full flex items-center justify-center mx-auto mb-4">
          <FileText className="w-8 h-8 text-slate-400" />
        </div>
        <h3 className="text-lg font-medium text-slate-900 mb-1">{t.sops?.noSOPs || 'No SOPs'}</h3>
        <p className="text-slate-500">{t.sops?.noSOPsDesc || 'Create your first SOP'}</p>
      </Card>
    );
  }

  return (
    <div className="grid gap-4 md:grid-cols-2">
      {sops.map((sop) => {
        const status = statusConfig[sop.status] || statusConfig.Draft;
        const StatusIcon = status.icon;

        return (
          <Card
            key={sop.id}
            className={cn(
              "hover:shadow-md transition-shadow cursor-pointer",
              sop.status === 'Archived' && "opacity-60"
            )}
            onClick={() => onEdit(sop)}
          >
            <CardContent className="p-6">
              <div className="flex items-start justify-between mb-3">
                <div className="flex items-center gap-2">
                  <div className="w-10 h-10 bg-gradient-to-br from-violet-500/10 to-indigo-500/10 rounded-lg flex items-center justify-center">
                    <FileText className="w-5 h-5 text-violet-600" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-slate-900">{sop.title || sop.name}</h3>
                    <Badge className={cn("text-xs mt-1", status.color)}>
                      <StatusIcon className="w-3 h-3 mr-1" />
                      {status.label}
                    </Badge>
                  </div>
                </div>

                <DropdownMenu>
                  <DropdownMenuTrigger asChild onClick={(e) => e.stopPropagation()}>
                    <Button variant="ghost" size="icon" className="h-8 w-8">
                      <MoreVertical className="w-4 h-4" />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end">
                    <DropdownMenuItem onClick={(e) => { e.stopPropagation(); onEdit(sop); }}>
                      <Edit className="w-4 h-4 mr-2" />
                      {t.sops?.list?.edit || 'Edit'}
                    </DropdownMenuItem>
                    <DropdownMenuItem onClick={(e) => { e.stopPropagation(); onTest(sop); }}>
                      <TestTube2 className="w-4 h-4 mr-2" />
                      {t.sops?.list?.test || 'Test'}
                    </DropdownMenuItem>
                    <DropdownMenuItem onClick={(e) => { e.stopPropagation(); onDuplicate(sop); }}>
                      <Copy className="w-4 h-4 mr-2" />
                      {t.sops?.list?.duplicate || 'Duplicate'}
                    </DropdownMenuItem>
                    {onShowHistory && (
                      <DropdownMenuItem onClick={(e) => { e.stopPropagation(); onShowHistory(sop); }}>
                        <History className="w-4 h-4 mr-2" />
                        Versionshistorie
                      </DropdownMenuItem>
                    )}
                    <DropdownMenuSeparator />
                    <DropdownMenuItem
                      onClick={(e) => { e.stopPropagation(); onArchive(sop); }}
                      className="text-red-600"
                    >
                      <Archive className="w-4 h-4 mr-2" />
                      {t.sops?.list?.archive || 'Archive'}
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </div>

              <p className="text-sm text-slate-600 mb-4 line-clamp-2">
                {sop.description}
              </p>

              <div className="flex flex-wrap gap-1 mb-4">
                {sop.allowed_actions?.map((action, idx) => (
                  <Badge key={idx} variant="outline" className="text-xs">
                    {action}
                  </Badge>
                ))}
              </div>

              <div className="flex items-center justify-between text-xs text-slate-500">
                <span>{t.sops?.list?.version || 'Version'} {sop.version}</span>
                <div className="flex items-center gap-2">
                  {sop.auto_send_allowed && (
                    <Badge className="bg-emerald-100 text-emerald-700 text-xs">
                      {t.sops?.list?.autoSend || 'Auto-Send'}
                    </Badge>
                  )}
                  {sop.constraints?.max_refund_percent && (
                    <span>{t.sops?.list?.maxRefund || 'Max Refund'} {sop.constraints.max_refund_percent}%</span>
                  )}
                </div>
              </div>
            </CardContent>
          </Card>
        );
      })}
    </div>
  );
}