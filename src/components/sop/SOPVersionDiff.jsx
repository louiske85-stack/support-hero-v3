import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { X, ArrowRight, CheckCircle2, AlertCircle } from 'lucide-react';
import { cn } from '@/lib/utils';

export default function SOPVersionDiff({ versionAId, versionBId, onClose }) {
  const { data: comparison, isLoading } = useQuery({
    queryKey: ['versionComparison', versionAId, versionBId],
    queryFn: async () => {
      const response = await base44.functions.invoke('compareSOPVersions', {
        version_a_id: versionAId,
        version_b_id: versionBId
      });
      return response.data;
    },
  });

  if (isLoading) {
    return (
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle>Versionsvergleich</CardTitle>
            <Button variant="ghost" size="icon" onClick={onClose}>
              <X className="w-4 h-4" />
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {[1, 2, 3].map(i => (
              <div key={i} className="h-20 bg-slate-100 rounded animate-pulse" />
            ))}
          </div>
        </CardContent>
      </Card>
    );
  }

  const { version_a, version_b, differences, has_changes } = comparison;

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="flex items-center gap-3">
            <span>Versionsvergleich</span>
            <Badge variant="outline">v{version_a.version_number}</Badge>
            <ArrowRight className="w-4 h-4 text-slate-400" />
            <Badge variant="outline">v{version_b.version_number}</Badge>
          </CardTitle>
          <Button variant="ghost" size="icon" onClick={onClose}>
            <X className="w-4 h-4" />
          </Button>
        </div>
      </CardHeader>
      <CardContent>
        {!has_changes ? (
          <Alert>
            <CheckCircle2 className="w-4 h-4" />
            <AlertDescription>
              Keine Unterschiede zwischen diesen Versionen gefunden.
            </AlertDescription>
          </Alert>
        ) : (
          <div className="space-y-4">
            <Alert>
              <AlertCircle className="w-4 h-4" />
              <AlertDescription>
                {differences.length} Änderung{differences.length !== 1 && 'en'} gefunden
              </AlertDescription>
            </Alert>

            {differences.map((diff, idx) => (
              <div key={idx} className="border border-slate-200 rounded-lg overflow-hidden">
                <div className="bg-slate-100 px-4 py-2 border-b border-slate-200">
                  <span className="font-semibold text-sm text-slate-900">
                    {diff.field.replace(/_/g, ' ').toUpperCase()}
                  </span>
                </div>
                <div className="grid md:grid-cols-2 gap-0 divide-x divide-slate-200">
                  <div className="p-4 bg-red-50">
                    <div className="text-xs text-red-600 font-semibold mb-2">
                      {diff.old_label} (ALT)
                    </div>
                    <pre className="text-xs text-slate-700 whitespace-pre-wrap font-mono bg-white p-2 rounded border border-red-200">
                      {typeof diff.old_value === 'object'
                        ? JSON.stringify(diff.old_value, null, 2)
                        : diff.old_value}
                    </pre>
                  </div>
                  <div className="p-4 bg-green-50">
                    <div className="text-xs text-green-600 font-semibold mb-2">
                      {diff.new_label} (NEU)
                    </div>
                    <pre className="text-xs text-slate-700 whitespace-pre-wrap font-mono bg-white p-2 rounded border border-green-200">
                      {typeof diff.new_value === 'object'
                        ? JSON.stringify(diff.new_value, null, 2)
                        : diff.new_value}
                    </pre>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}