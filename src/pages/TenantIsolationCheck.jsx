import React from 'react';
import { base44 } from '@/api/base44Client';
import { useQuery } from '@tanstack/react-query';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Badge } from '@/components/ui/badge';
import { AlertTriangle, CheckCircle2, Shield, RefreshCw } from 'lucide-react';
import { toast } from 'sonner';

export default function TenantIsolationCheck() {
  const [migrating, setMigrating] = React.useState(false);

  const { data: user } = useQuery({
    queryKey: ['user'],
    queryFn: () => base44.auth.me(),
  });

  const { data: workspaces = [], refetch: refetchWorkspaces } = useQuery({
    queryKey: ['workspaces'],
    queryFn: () => base44.asServiceRole.entities.Workspace.list(),
    enabled: user?.role === 'admin',
  });

  const { data: allEmails = [], refetch: refetchEmails } = useQuery({
    queryKey: ['allEmails'],
    queryFn: () => base44.asServiceRole.entities.EmailMessage.list('', 1000),
    enabled: user?.role === 'admin',
  });

  const { data: allIntegrations = [] } = useQuery({
    queryKey: ['allIntegrations'],
    queryFn: () => base44.asServiceRole.entities.IntegrationAccount.list(),
    enabled: user?.role === 'admin',
  });

  const { data: allSOPs = [] } = useQuery({
    queryKey: ['allSOPs'],
    queryFn: () => base44.asServiceRole.entities.SOP.list(),
    enabled: user?.role === 'admin',
  });

  const { data: allSettings = [] } = useQuery({
    queryKey: ['allSettings'],
    queryFn: () => base44.asServiceRole.entities.GlobalSettings.list(),
    enabled: user?.role === 'admin',
  });

  const { data: allLogs = [] } = useQuery({
    queryKey: ['allLogs'],
    queryFn: () => base44.asServiceRole.entities.AIDecisionLog.list('', 1000),
    enabled: user?.role === 'admin',
  });

  if (user?.role !== 'admin') {
    return (
      <Alert className="max-w-2xl mx-auto mt-8">
        <AlertTriangle className="w-5 h-5" />
        <AlertDescription>Nur für Admins verfügbar</AlertDescription>
      </Alert>
    );
  }

  // Analyze data
  const emailsWithoutWorkspace = allEmails.filter(e => !e.workspace_id);
  const emailsWithoutIntegration = allEmails.filter(e => !e.integration_account_id);
  const integrationsWithoutWorkspace = allIntegrations.filter(i => !i.workspace_id);
  const sopsWithoutWorkspace = allSOPs.filter(s => !s.workspace_id);
  const settingsWithoutWorkspace = allSettings.filter(s => !s.workspace_id);
  const logsWithoutWorkspace = allLogs.filter(l => !l.workspace_id);

  const emailsByWorkspace = {};
  allEmails.forEach(e => {
    if (e.workspace_id) {
      emailsByWorkspace[e.workspace_id] = (emailsByWorkspace[e.workspace_id] || 0) + 1;
    }
  });

  const hasIssues = emailsWithoutWorkspace.length > 0 || 
                    emailsWithoutIntegration.length > 0 ||
                    integrationsWithoutWorkspace.length > 0 ||
                    sopsWithoutWorkspace.length > 0 ||
                    settingsWithoutWorkspace.length > 0 ||
                    logsWithoutWorkspace.length > 0;

  const handleMigration = async () => {
    if (!window.confirm('Migration starten? Dies fügt workspace_id zu allen Daten hinzu.')) {
      return;
    }

    setMigrating(true);
    try {
      const response = await base44.functions.invoke('migrateToMultiTenant');
      toast.success('Migration abgeschlossen!');
      console.log('Migration report:', response.data);
      
      // Refresh all data
      refetchWorkspaces();
      refetchEmails();
    } catch (error) {
      toast.error('Migration fehlgeschlagen: ' + error.message);
    } finally {
      setMigrating(false);
    }
  };

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Shield className="w-8 h-8 text-violet-600" />
          <div>
            <h1 className="text-2xl font-bold">Tenant Isolation Check</h1>
            <p className="text-sm text-slate-600">Überprüfe Multi-Tenant Datenisolation</p>
          </div>
        </div>
        {hasIssues && (
          <Button
            onClick={handleMigration}
            disabled={migrating}
            className="bg-orange-600 hover:bg-orange-700"
          >
            {migrating ? (
              <>
                <RefreshCw className="w-4 h-4 mr-2 animate-spin" />
                Migriere...
              </>
            ) : (
              'Migration starten'
            )}
          </Button>
        )}
      </div>

      {/* Status Card */}
      <Card className={hasIssues ? 'border-red-300 bg-red-50' : 'border-green-300 bg-green-50'}>
        <CardContent className="p-6">
          <div className="flex items-center gap-3">
            {hasIssues ? (
              <>
                <AlertTriangle className="w-8 h-8 text-red-600" />
                <div>
                  <h3 className="font-semibold text-red-900">⚠️ Isolation Issues gefunden</h3>
                  <p className="text-sm text-red-700">Es gibt Daten ohne workspace_id - Migration erforderlich</p>
                </div>
              </>
            ) : (
              <>
                <CheckCircle2 className="w-8 h-8 text-green-600" />
                <div>
                  <h3 className="font-semibold text-green-900">✓ Alle Daten korrekt isoliert</h3>
                  <p className="text-sm text-green-700">Jede Entity hat workspace_id</p>
                </div>
              </>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Workspaces Overview */}
      <Card>
        <CardHeader>
          <CardTitle>Workspaces ({workspaces.length})</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {workspaces.map(ws => (
              <div key={ws.id} className="flex items-center justify-between p-3 bg-slate-50 rounded-lg">
                <div>
                  <p className="font-semibold">{ws.name}</p>
                  <p className="text-sm text-slate-600">{ws.owner_email}</p>
                </div>
                <div className="flex items-center gap-3">
                  <Badge variant="outline">
                    {emailsByWorkspace[ws.id] || 0} E-Mails
                  </Badge>
                  <Badge className={ws.status === 'active' ? 'bg-green-100 text-green-800' : ''}>
                    {ws.status}
                  </Badge>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Issues Grid */}
      <div className="grid grid-cols-3 gap-4">
        <Card className={emailsWithoutWorkspace.length > 0 ? 'border-red-300' : ''}>
          <CardHeader>
            <CardTitle className="text-base">E-Mails ohne workspace_id</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">
              {emailsWithoutWorkspace.length}
            </div>
            <p className="text-sm text-slate-600 mt-1">von {allEmails.length} total</p>
          </CardContent>
        </Card>

        <Card className={emailsWithoutIntegration.length > 0 ? 'border-red-300' : ''}>
          <CardHeader>
            <CardTitle className="text-base">E-Mails ohne integration_id</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">
              {emailsWithoutIntegration.length}
            </div>
            <p className="text-sm text-slate-600 mt-1">KRITISCH - darf nicht passieren</p>
          </CardContent>
        </Card>

        <Card className={integrationsWithoutWorkspace.length > 0 ? 'border-red-300' : ''}>
          <CardHeader>
            <CardTitle className="text-base">Integrations ohne workspace_id</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">
              {integrationsWithoutWorkspace.length}
            </div>
            <p className="text-sm text-slate-600 mt-1">von {allIntegrations.length} total</p>
          </CardContent>
        </Card>

        <Card className={sopsWithoutWorkspace.length > 0 ? 'border-red-300' : ''}>
          <CardHeader>
            <CardTitle className="text-base">SOPs ohne workspace_id</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">
              {sopsWithoutWorkspace.length}
            </div>
            <p className="text-sm text-slate-600 mt-1">von {allSOPs.length} total</p>
          </CardContent>
        </Card>

        <Card className={settingsWithoutWorkspace.length > 0 ? 'border-red-300' : ''}>
          <CardHeader>
            <CardTitle className="text-base">Settings ohne workspace_id</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">
              {settingsWithoutWorkspace.length}
            </div>
            <p className="text-sm text-slate-600 mt-1">von {allSettings.length} total</p>
          </CardContent>
        </Card>

        <Card className={logsWithoutWorkspace.length > 0 ? 'border-red-300' : ''}>
          <CardHeader>
            <CardTitle className="text-base">Logs ohne workspace_id</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">
              {logsWithoutWorkspace.length}
            </div>
            <p className="text-sm text-slate-600 mt-1">von {allLogs.length} total</p>
          </CardContent>
        </Card>
      </div>

      {/* Email Distribution */}
      <Card>
        <CardHeader>
          <CardTitle>E-Mail Verteilung pro Workspace</CardTitle>
        </CardHeader>
        <CardContent>
          {Object.keys(emailsByWorkspace).length === 0 ? (
            <p className="text-slate-600">Keine E-Mails mit workspace_id vorhanden</p>
          ) : (
            <div className="space-y-2">
              {Object.entries(emailsByWorkspace).map(([wsId, count]) => {
                const ws = workspaces.find(w => w.id === wsId);
                return (
                  <div key={wsId} className="flex items-center justify-between p-2 bg-slate-50 rounded">
                    <span className="text-sm">
                      {ws?.name || wsId} ({ws?.owner_email})
                    </span>
                    <Badge>{count} E-Mails</Badge>
                  </div>
                );
              })}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}