import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { ScrollArea } from '@/components/ui/scroll-area';
import { History, GitCompare, User, Calendar } from 'lucide-react';
import { format } from 'date-fns';
import { de } from 'date-fns/locale';
import SOPVersionDiff from './SOPVersionDiff';

export default function SOPVersionHistory({ sop }) {
  const [selectedVersions, setSelectedVersions] = useState([]);
  const [showDiff, setShowDiff] = useState(false);

  const { data: versions = [], isLoading } = useQuery({
    queryKey: ['sopVersions', sop.id],
    queryFn: () => base44.entities.SOPVersion.filter({ sop_id: sop.id }, '-version_number'),
    enabled: !!sop.id,
  });

  const handleSelectVersion = (versionId) => {
    setSelectedVersions(prev => {
      if (prev.includes(versionId)) {
        return prev.filter(id => id !== versionId);
      }
      if (prev.length >= 2) {
        return [prev[1], versionId];
      }
      return [...prev, versionId];
    });
  };

  const handleCompare = () => {
    if (selectedVersions.length === 2) {
      setShowDiff(true);
    }
  };

  if (showDiff && selectedVersions.length === 2) {
    return (
      <SOPVersionDiff 
        versionAId={selectedVersions[0]}
        versionBId={selectedVersions[1]}
        onClose={() => setShowDiff(false)}
      />
    );
  }

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="flex items-center gap-2">
            <History className="w-5 h-5" />
            Versionshistorie
          </CardTitle>
          {selectedVersions.length === 2 && (
            <Button onClick={handleCompare} size="sm">
              <GitCompare className="w-4 h-4 mr-2" />
              Versionen vergleichen
            </Button>
          )}
        </div>
      </CardHeader>
      <CardContent>
        {isLoading ? (
          <div className="space-y-2">
            {[1, 2, 3].map(i => (
              <div key={i} className="h-16 bg-slate-100 rounded animate-pulse" />
            ))}
          </div>
        ) : versions.length === 0 ? (
          <div className="text-center py-8 text-slate-500">
            <History className="w-12 h-12 mx-auto mb-3 opacity-30" />
            <p>Keine Versionshistorie vorhanden</p>
          </div>
        ) : (
          <ScrollArea className="h-[400px] pr-4">
            <div className="space-y-2">
              {versions.map((version) => (
                <div
                  key={version.id}
                  className={`p-4 border-2 rounded-lg cursor-pointer transition-colors ${
                    selectedVersions.includes(version.id)
                      ? 'border-violet-500 bg-violet-50'
                      : 'border-slate-200 hover:border-slate-300'
                  }`}
                  onClick={() => handleSelectVersion(version.id)}
                >
                  <div className="flex items-start justify-between mb-2">
                    <div className="flex items-center gap-2">
                      <Badge className="bg-violet-100 text-violet-700">
                        v{version.version_number}
                      </Badge>
                      {version.version_number === sop.version && (
                        <Badge className="bg-green-100 text-green-700">Aktuell</Badge>
                      )}
                    </div>
                    <div className="text-xs text-slate-500 flex items-center gap-1">
                      <Calendar className="w-3 h-3" />
                      {format(new Date(version.created_date), 'dd.MM.yyyy HH:mm', { locale: de })}
                    </div>
                  </div>
                  <p className="text-sm font-medium text-slate-900 mb-1">
                    {version.title}
                  </p>
                  {version.change_summary && (
                    <p className="text-xs text-slate-600 mb-2">{version.change_summary}</p>
                  )}
                  <div className="flex items-center gap-1 text-xs text-slate-500">
                    <User className="w-3 h-3" />
                    {version.changed_by || version.created_by}
                  </div>
                </div>
              ))}
            </div>
          </ScrollArea>
        )}
        {selectedVersions.length > 0 && selectedVersions.length < 2 && (
          <p className="text-xs text-slate-500 mt-3 text-center">
            Wählen Sie eine zweite Version zum Vergleichen
          </p>
        )}
      </CardContent>
    </Card>
  );
}