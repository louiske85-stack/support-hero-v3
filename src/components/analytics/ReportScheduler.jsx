import React, { useState } from 'react';
import { base44 } from '@/api/base44Client';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Calendar, Mail, Plus, Trash2, Power, PowerOff, Send } from 'lucide-react';
import { toast } from 'sonner';
import { format } from 'date-fns';
import { de } from 'date-fns/locale';

export default function ReportScheduler() {
  const [open, setOpen] = useState(false);
  const [name, setName] = useState('');
  const [frequency, setFrequency] = useState('weekly');
  const [timeRange, setTimeRange] = useState('7');
  const [recipients, setRecipients] = useState('');
  const queryClient = useQueryClient();

  const { data: user } = useQuery({
    queryKey: ['user'],
    queryFn: () => base44.auth.me(),
  });

  const { data: schedules = [] } = useQuery({
    queryKey: ['reportSchedules', user?.email],
    queryFn: async () => {
      if (!user) return [];
      return base44.entities.ReportSchedule.filter({ created_by: user.email });
    },
    enabled: !!user,
  });

  const { data: workspace } = useQuery({
    queryKey: ['workspace', user?.email],
    queryFn: async () => {
      if (!user) return null;
      const workspaces = await base44.entities.Workspace.filter(
        { owner_email: user.email },
        '-created_date',
        1
      );
      return workspaces[0];
    },
    enabled: !!user,
  });

  const createMutation = useMutation({
    mutationFn: async (data) => {
      const schedule = await base44.entities.ReportSchedule.create(data);
      
      // Create automation for the schedule
      const cronExpressions = {
        daily: '0 8 * * *',     // 8 AM daily
        weekly: '0 8 * * 1',    // 8 AM every Monday
        monthly: '0 8 1 * *',   // 8 AM first day of month
      };

      // Note: This would need to be implemented via an API endpoint
      // For now, we'll create the schedule and handle automation separately
      
      return schedule;
    },
    onSuccess: () => {
      queryClient.invalidateQueries(['reportSchedules']);
      toast.success('Report-Planung erstellt');
      setOpen(false);
      resetForm();
    },
    onError: (error) => {
      toast.error('Fehler beim Erstellen: ' + error.message);
    },
  });

  const toggleMutation = useMutation({
    mutationFn: ({ id, is_active }) => 
      base44.entities.ReportSchedule.update(id, { is_active: !is_active }),
    onSuccess: () => {
      queryClient.invalidateQueries(['reportSchedules']);
      toast.success('Status aktualisiert');
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => base44.entities.ReportSchedule.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries(['reportSchedules']);
      toast.success('Planung gelöscht');
    },
  });

  const testReportMutation = useMutation({
    mutationFn: async (scheduleId) => {
      return base44.functions.invoke('generateAnalyticsReport', { schedule_id: scheduleId });
    },
    onSuccess: () => {
      toast.success('Test-Report wurde versendet');
    },
    onError: (error) => {
      toast.error('Fehler beim Senden: ' + error.message);
    },
  });

  const resetForm = () => {
    setName('');
    setFrequency('weekly');
    setTimeRange('7');
    setRecipients('');
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    
    if (!name.trim() || !recipients.trim()) {
      toast.error('Bitte füllen Sie alle Felder aus');
      return;
    }

    const recipientList = recipients.split(',').map(r => r.trim()).filter(r => r);
    
    if (recipientList.length === 0) {
      toast.error('Bitte geben Sie mindestens einen Empfänger an');
      return;
    }

    if (!workspace) {
      toast.error('Kein Workspace gefunden');
      return;
    }

    createMutation.mutate({
      workspace_id: workspace.id,
      name: name.trim(),
      frequency,
      time_range: timeRange,
      recipients: recipientList,
      is_active: true,
    });
  };

  const frequencyLabels = {
    daily: 'Täglich',
    weekly: 'Wöchentlich',
    monthly: 'Monatlich',
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-semibold">Automatische Reports</h3>
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild>
            <Button>
              <Plus className="w-4 h-4 mr-2" />
              Report planen
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-md">
            <DialogHeader>
              <DialogTitle>Neuen Report planen</DialogTitle>
            </DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <Label htmlFor="name">Name</Label>
                <Input
                  id="name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="z.B. Wöchentlicher Report"
                  required
                />
              </div>

              <div>
                <Label htmlFor="frequency">Häufigkeit</Label>
                <Select value={frequency} onValueChange={setFrequency}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="daily">Täglich (8:00 Uhr)</SelectItem>
                    <SelectItem value="weekly">Wöchentlich (Montag 8:00 Uhr)</SelectItem>
                    <SelectItem value="monthly">Monatlich (1. Tag 8:00 Uhr)</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div>
                <Label htmlFor="timeRange">Zeitraum</Label>
                <Select value={timeRange} onValueChange={setTimeRange}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="7">Letzte 7 Tage</SelectItem>
                    <SelectItem value="14">Letzte 14 Tage</SelectItem>
                    <SelectItem value="30">Letzte 30 Tage</SelectItem>
                    <SelectItem value="90">Letzte 90 Tage</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div>
                <Label htmlFor="recipients">Empfänger</Label>
                <Input
                  id="recipients"
                  value={recipients}
                  onChange={(e) => setRecipients(e.target.value)}
                  placeholder="email@example.com, email2@example.com"
                  required
                />
                <p className="text-xs text-slate-500 mt-1">
                  Mehrere E-Mails mit Komma trennen
                </p>
              </div>

              <div className="flex justify-end gap-2">
                <Button type="button" variant="outline" onClick={() => setOpen(false)}>
                  Abbrechen
                </Button>
                <Button type="submit" disabled={createMutation.isPending}>
                  {createMutation.isPending ? 'Erstellt...' : 'Erstellen'}
                </Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {schedules.length === 0 ? (
        <Card>
          <CardContent className="p-8 text-center">
            <Calendar className="w-12 h-12 text-slate-300 mx-auto mb-3" />
            <p className="text-slate-500">Noch keine geplanten Reports</p>
            <p className="text-sm text-slate-400 mt-1">
              Erstellen Sie automatische Reports für regelmäßige Updates
            </p>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-3">
          {schedules.map((schedule) => (
            <Card key={schedule.id}>
              <CardContent className="p-4">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-2">
                      <h4 className="font-medium">{schedule.name}</h4>
                      <Badge variant={schedule.is_active ? 'default' : 'secondary'}>
                        {schedule.is_active ? 'Aktiv' : 'Pausiert'}
                      </Badge>
                    </div>
                    
                    <div className="space-y-1 text-sm text-slate-600">
                      <div className="flex items-center gap-2">
                        <Calendar className="w-4 h-4" />
                        {frequencyLabels[schedule.frequency]} • Letzte {schedule.time_range} Tage
                      </div>
                      <div className="flex items-center gap-2">
                        <Mail className="w-4 h-4" />
                        {schedule.recipients.length} Empfänger: {schedule.recipients.join(', ')}
                      </div>
                      {schedule.last_sent_at && (
                        <div className="text-xs text-slate-500">
                          Zuletzt gesendet: {format(new Date(schedule.last_sent_at), 'dd.MM.yyyy HH:mm', { locale: de })}
                        </div>
                      )}
                    </div>
                  </div>
                  
                  <div className="flex items-center gap-1">
                    <Button
                      size="icon"
                      variant="ghost"
                      onClick={() => testReportMutation.mutate(schedule.id)}
                      disabled={testReportMutation.isPending}
                      title="Test-Report senden"
                    >
                      <Send className="w-4 h-4" />
                    </Button>
                    <Button
                      size="icon"
                      variant="ghost"
                      onClick={() => toggleMutation.mutate({ id: schedule.id, is_active: schedule.is_active })}
                      title={schedule.is_active ? 'Pausieren' : 'Aktivieren'}
                    >
                      {schedule.is_active ? (
                        <PowerOff className="w-4 h-4" />
                      ) : (
                        <Power className="w-4 h-4" />
                      )}
                    </Button>
                    <Button
                      size="icon"
                      variant="ghost"
                      onClick={() => {
                        if (confirm('Möchten Sie diese Planung wirklich löschen?')) {
                          deleteMutation.mutate(schedule.id);
                        }
                      }}
                      title="Löschen"
                    >
                      <Trash2 className="w-4 h-4 text-red-600" />
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}