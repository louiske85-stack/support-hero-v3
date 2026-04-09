import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Slider } from '@/components/ui/slider';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { FlaskConical, TrendingUp, Trophy, Play, Pause, BarChart3, Trash2 } from 'lucide-react';
import { toast } from 'sonner';

export default function SOPABTestManager({ workspaceId }) {
  const [creatingTest, setCreatingTest] = useState(false);
  const [testName, setTestName] = useState('');
  const [sopA, setSopA] = useState('');
  const [sopB, setSopB] = useState('');
  const [trafficSplit, setTrafficSplit] = useState(50);
  const queryClient = useQueryClient();

  const { data: sops = [] } = useQuery({
    queryKey: ['sops'],
    queryFn: () => base44.entities.SOP.filter({ status: 'Approved' }),
  });

  const { data: tests = [] } = useQuery({
    queryKey: ['abTests', workspaceId],
    queryFn: () => base44.entities.SOPABTest.filter({ workspace_id: workspaceId }),
    enabled: !!workspaceId,
  });

  const createTestMutation = useMutation({
    mutationFn: (testData) => base44.entities.SOPABTest.create(testData),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['abTests'] });
      setCreatingTest(false);
      setTestName('');
      setSopA('');
      setSopB('');
      toast.success('A/B Test erstellt');
    },
  });

  const toggleTestMutation = useMutation({
    mutationFn: ({ testId, newStatus }) => 
      base44.entities.SOPABTest.update(testId, { status: newStatus }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['abTests'] });
      toast.success('Test Status aktualisiert');
    },
  });

  const deleteTestMutation = useMutation({
    mutationFn: (testId) => base44.entities.SOPABTest.delete(testId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['abTests'] });
      toast.success('Test gelöscht');
    },
  });

  const handleCreateTest = () => {
    if (!testName || !sopA || !sopB) {
      toast.error('Bitte alle Felder ausfüllen');
      return;
    }

    createTestMutation.mutate({
      workspace_id: workspaceId,
      test_name: testName,
      sop_a_id: sopA,
      sop_b_id: sopB,
      traffic_split: trafficSplit,
      status: 'active',
      start_date: new Date().toISOString(),
      results: {
        variant_a_count: 0,
        variant_b_count: 0,
        variant_a_avg_confidence: 0,
        variant_b_avg_confidence: 0,
        variant_a_auto_send_rate: 0,
        variant_b_auto_send_rate: 0
      }
    });
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-semibold flex items-center gap-2">
          <FlaskConical className="w-5 h-5 text-violet-600" />
          A/B Tests
        </h3>
        <Button onClick={() => setCreatingTest(!creatingTest)} size="sm">
          {creatingTest ? 'Abbrechen' : 'Neuer Test'}
        </Button>
      </div>

      {creatingTest && (
        <Card>
          <CardContent className="p-4 space-y-4">
            <div>
              <Label>Test Name</Label>
              <Input
                value={testName}
                onChange={(e) => setTestName(e.target.value)}
                placeholder="z.B. Refund SOP Optimierung"
              />
            </div>

            <div className="grid md:grid-cols-2 gap-4">
              <div>
                <Label>Variante A</Label>
                <Select value={sopA} onValueChange={setSopA}>
                  <SelectTrigger>
                    <SelectValue placeholder="SOP wählen" />
                  </SelectTrigger>
                  <SelectContent>
                    {sops.map(sop => (
                      <SelectItem key={sop.id} value={sop.id}>
                        {sop.title} (v{sop.version})
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div>
                <Label>Variante B</Label>
                <Select value={sopB} onValueChange={setSopB}>
                  <SelectTrigger>
                    <SelectValue placeholder="SOP wählen" />
                  </SelectTrigger>
                  <SelectContent>
                    {sops.filter(s => s.id !== sopA).map(sop => (
                      <SelectItem key={sop.id} value={sop.id}>
                        {sop.title} (v{sop.version})
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-2">
                <Label>Traffic Split (A / B)</Label>
                <span className="text-sm font-medium">{trafficSplit}% / {100 - trafficSplit}%</span>
              </div>
              <Slider
                value={[trafficSplit]}
                onValueChange={([value]) => setTrafficSplit(value)}
                max={100}
                step={10}
              />
            </div>

            <Button onClick={handleCreateTest} className="w-full">
              <Play className="w-4 h-4 mr-2" />
              Test starten
            </Button>
          </CardContent>
        </Card>
      )}

      {/* Active Tests */}
      <div className="space-y-3">
        {tests.map(test => {
          const sopAData = sops.find(s => s.id === test.sop_a_id);
          const sopBData = sops.find(s => s.id === test.sop_b_id);
          const results = test.results || {};

          return (
            <Card key={test.id}>
              <CardContent className="p-4">
                <div className="flex items-start justify-between mb-3">
                  <div>
                    <h4 className="font-semibold text-slate-900">{test.test_name}</h4>
                    <Badge className={
                      test.status === 'active' ? 'bg-green-100 text-green-700' :
                      test.status === 'paused' ? 'bg-amber-100 text-amber-700' :
                      'bg-slate-100 text-slate-700'
                    }>
                      {test.status}
                    </Badge>
                  </div>
                  <div className="flex gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => toggleTestMutation.mutate({
                        testId: test.id,
                        newStatus: test.status === 'active' ? 'paused' : 'active'
                      })}
                    >
                      {test.status === 'active' ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => {
                        if (confirm('Test wirklich löschen?')) {
                          deleteTestMutation.mutate(test.id);
                        }
                      }}
                      className="text-red-600 hover:text-red-700 hover:bg-red-50"
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3 mb-3">
                  <div className="p-3 bg-blue-50 rounded-lg">
                    <div className="text-xs text-blue-600 font-semibold mb-1">Variante A ({test.traffic_split}%)</div>
                    <div className="text-sm font-medium">{sopAData?.title}</div>
                    <div className="mt-2 space-y-1 text-xs text-slate-600">
                      <div>Tests: {results.variant_a_count || 0}</div>
                      <div>Ø Konfidenz: {((results.variant_a_avg_confidence || 0) * 100).toFixed(0)}%</div>
                      <div>Auto-Send: {((results.variant_a_auto_send_rate || 0) * 100).toFixed(0)}%</div>
                    </div>
                  </div>

                  <div className="p-3 bg-green-50 rounded-lg">
                    <div className="text-xs text-green-600 font-semibold mb-1">Variante B ({100 - test.traffic_split}%)</div>
                    <div className="text-sm font-medium">{sopBData?.title}</div>
                    <div className="mt-2 space-y-1 text-xs text-slate-600">
                      <div>Tests: {results.variant_b_count || 0}</div>
                      <div>Ø Konfidenz: {((results.variant_b_avg_confidence || 0) * 100).toFixed(0)}%</div>
                      <div>Auto-Send: {((results.variant_b_auto_send_rate || 0) * 100).toFixed(0)}%</div>
                    </div>
                  </div>
                </div>

                {test.winner && test.winner !== 'undecided' && (
                  <div className="flex items-center gap-2 p-2 bg-amber-50 rounded border border-amber-200">
                    <Trophy className="w-4 h-4 text-amber-600" />
                    <span className="text-sm text-amber-900">
                      Gewinner: Variante {test.winner.toUpperCase()}
                    </span>
                  </div>
                )}
              </CardContent>
            </Card>
          );
        })}
      </div>

      {tests.length === 0 && !creatingTest && (
        <div className="text-center py-8 text-slate-500">
          <BarChart3 className="w-12 h-12 mx-auto mb-3 opacity-30" />
          <p>Keine aktiven A/B Tests</p>
        </div>
      )}
    </div>
  );
}