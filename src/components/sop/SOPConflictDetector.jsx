import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { AlertTriangle, FileText } from 'lucide-react';
import { Button } from '@/components/ui/button';

export default function SOPConflictDetector({ currentSOP, onViewSOP }) {
  const { data: allSOPs = [] } = useQuery({
    queryKey: ['sops'],
    queryFn: () => base44.entities.SOP.list(),
  });

  const detectConflicts = () => {
    if (!currentSOP || !currentSOP.coverage_criteria) return [];

    const conflicts = [];
    const activeSOPs = allSOPs.filter(
      s => s.id !== currentSOP.id && ['Approved', 'Testing'].includes(s.status)
    );

    for (const sop of activeSOPs) {
      if (!sop.coverage_criteria) continue;

      // Simple overlap detection based on coverage criteria
      const currentCriteria = JSON.stringify(currentSOP.coverage_criteria).toLowerCase();
      const otherCriteria = JSON.stringify(sop.coverage_criteria).toLowerCase();

      // Check for common keywords/topics
      const currentKeywords = extractKeywords(currentCriteria);
      const otherKeywords = extractKeywords(otherCriteria);

      const overlap = currentKeywords.filter(k => otherKeywords.includes(k));

      if (overlap.length >= 2) {
        conflicts.push({
          sop,
          overlapCount: overlap.length,
          keywords: overlap
        });
      }
    }

    return conflicts.sort((a, b) => b.overlapCount - a.overlapCount);
  };

  const extractKeywords = (text) => {
    const common = ['und', 'oder', 'der', 'die', 'das', 'ein', 'eine', 'ist', 'sind', 'von', 'zu', 'mit', 'für'];
    return text
      .split(/[\s,.:;]+/)
      .filter(word => word.length > 3 && !common.includes(word))
      .slice(0, 20);
  };

  const conflicts = detectConflicts();

  if (conflicts.length === 0) {
    return null;
  }

  return (
    <Card className="border-amber-200 bg-amber-50 dark:bg-amber-950 dark:border-amber-800">
      <CardHeader className="pb-3">
        <CardTitle className="text-sm font-medium flex items-center gap-2 text-amber-900 dark:text-amber-200">
          <AlertTriangle className="w-4 h-4" />
          Potenzielle SOP-Konflikte ({conflicts.length})
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        {conflicts.map((conflict, idx) => (
          <div key={idx} className="p-3 bg-white dark:bg-slate-800 rounded-lg border border-amber-200 dark:border-amber-800">
            <div className="flex items-start justify-between mb-2">
              <div>
                <div className="font-medium text-sm text-slate-900 dark:text-slate-100">{conflict.sop.title}</div>
                <Badge variant="outline" className="text-xs mt-1">{conflict.sop.status}</Badge>
              </div>
              <Button
                size="sm"
                variant="ghost"
                onClick={() => onViewSOP && onViewSOP(conflict.sop)}
                className="text-xs"
              >
                <FileText className="w-3 h-3 mr-1" />
                Ansehen
              </Button>
            </div>
            <div className="text-xs text-slate-600 dark:text-slate-400">
              <strong>{conflict.overlapCount} gemeinsame Themen:</strong>{' '}
              {conflict.keywords.slice(0, 5).join(', ')}
            </div>
          </div>
        ))}
        <div className="text-xs text-amber-800 dark:text-amber-300 mt-2">
          ⚠️ Diese SOPs könnten für ähnliche Emails verwendet werden. Prüfe ob die Abgrenzung klar ist.
        </div>
      </CardContent>
    </Card>
  );
}