import React, { useState, useEffect } from 'react';
import api from '@/api/apiClient';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { 
  Package, 
  RefreshCw,
  Settings,
  Globe
} from 'lucide-react';
import RetourenList from '@/components/retouren/RetourenList';
import RetourenAnalytics from '@/components/retouren/RetourenAnalytics';
import RetourenDialog from '@/components/retouren/RetourenDialog';
import { toast } from 'sonner';
import { cn } from '@/lib/utils';
import { Link } from 'react-router-dom';
import { createPageUrl } from '@/utils';

const TABS = [
  { key: 'overview', label: 'Retouren', icon: Package },
  { key: 'portal', label: 'Portal', icon: Globe },
  { key: 'settings', label: 'Einstellungen', icon: Settings },
];

export default function RetourenPage() {
  const queryClient = useQueryClient();
  const [activeTab, setActiveTab] = useState('overview');
  const [selectedRetoure, setSelectedRetoure] = useState(null);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [workspaceId, setWorkspaceId] = useState(null);

  // Get workspace (auto-creates wenn keiner existiert)
  useEffect(() => {
    const loadWorkspace = async () => {
      try {
        const user = await api.auth.me();
        const workspaces = await api.entities.Workspace.filter({ owner_email: user.email });
        if (workspaces.length > 0) {
          setWorkspaceId(workspaces[0].id);
        } else {
          const created = await api.entities.Workspace.create({
            owner_email: user.email,
            name: user.full_name || 'Mein Workspace',
          });
          setWorkspaceId(created.id);
        }
      } catch (error) {
        console.error('Error loading workspace:', error);
      }
    };
    loadWorkspace();
  }, []);

  // Fetch returns
  const { data: retouren = [], isLoading } = useQuery({
    queryKey: ['retouren', workspaceId],
    queryFn: async () => {
      if (!workspaceId) return [];
      return await api.entities.ReturnsSheet.filter({ workspace_id: workspaceId }, '-created_date');
    },
    enabled: !!workspaceId,
  });

  const handleEdit = (retoure) => {
    setSelectedRetoure(retoure);
    setDialogOpen(true);
  };

  const handleRefresh = () => {
    queryClient.invalidateQueries(['retouren', workspaceId]);
    toast.success('Retouren aktualisiert');
  };

  return (
    <div className="space-y-6">
      {/* Sub-Tabs */}
      <div className="w-full overflow-x-auto">
        <div className="flex min-w-max gap-1 border-b border-slate-200">
          {TABS.map(({ key, label, icon: Icon }) => {
            const isActive = key === activeTab;
            return (
              <button
                key={key}
                onClick={() => setActiveTab(key)}
                className={cn(
                  'flex items-center gap-2 px-4 py-3 text-sm font-medium transition-colors border-b-2',
                  isActive
                    ? 'text-violet-600 border-violet-600'
                    : 'text-slate-600 border-transparent hover:text-slate-900'
                )}
              >
                <Icon className="w-4 h-4" />
                {label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Tab Content */}
      {activeTab === 'overview' && (
        <div className="space-y-6">
          {/* Header */}
          <div className="flex items-center justify-between">
            <div>
              <p className="text-slate-500 text-sm">
                Übersicht und Verwaltung aller Rückerstattungen
              </p>
            </div>
            <Button onClick={handleRefresh} variant="outline">
              <RefreshCw className="w-4 h-4 mr-2" />
              Aktualisieren
            </Button>
          </div>

          {/* Analytics Dashboard */}
          <RetourenAnalytics retouren={retouren} />

          {/* Returns List */}
          <Card>
            <CardHeader>
              <CardTitle>Alle Retouren</CardTitle>
              <CardDescription>
                Vollständige Liste aller Rückerstattungen
              </CardDescription>
            </CardHeader>
            <CardContent>
              <RetourenList 
                retouren={retouren} 
                onEdit={handleEdit}
                isLoading={isLoading}
              />
            </CardContent>
          </Card>
        </div>
      )}

      {activeTab === 'portal' && (
        <div className="bg-white rounded-2xl border border-gray-200 p-8 text-center">
          <Globe className="w-12 h-12 text-gray-300 mx-auto mb-4" />
          <h3 className="text-lg font-semibold text-gray-900 mb-2">Retouren-Portal</h3>
          <p className="text-gray-500 mb-4">Konfigurieren Sie Ihr Kundenportal für Rückgaben</p>
          <Link to={createPageUrl('ReturnsPortalDashboard')}>
            <Button>Portal konfigurieren</Button>
          </Link>
        </div>
      )}

      {activeTab === 'settings' && (
        <div className="bg-white rounded-2xl border border-gray-200 p-8 text-center">
          <Settings className="w-12 h-12 text-gray-300 mx-auto mb-4" />
          <h3 className="text-lg font-semibold text-gray-900 mb-2">Retouren-Einstellungen</h3>
          <p className="text-gray-500 mb-4">Passen Sie Ihre Retouren-Regeln und Einstellungen an</p>
          <Link to={createPageUrl('ReturnsSettings')}>
            <Button>Einstellungen öffnen</Button>
          </Link>
        </div>
      )}

      {/* Edit Dialog */}
      <RetourenDialog
        retoure={selectedRetoure}
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        workspaceId={workspaceId}
      />
    </div>
  );
}