import React, { useState, useMemo, useEffect } from 'react';
import { base44 } from '@/api/base44Client';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { subHours } from 'date-fns';
import { useLanguage } from '@/components/i18n/LanguageProvider';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { TabsContent } from '@/components/ui/tabs';
import SettingsSubTabs from '@/components/settings/SettingsSubTabs.jsx';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';

import { toast } from 'sonner';
import {
  Link2,
  Settings,
  AlertTriangle,
  RefreshCw,
  Play,
  Zap,
  ExternalLink,
  Mail,
  CheckCircle2,
  ArrowRight,
  ShoppingCart,
  AtSign,
  CreditCard,
  Truck,
  Plus
} from 'lucide-react';
import { createPageUrl } from '@/utils';
import { useNavigate } from 'react-router-dom';
import ChannelCard from '@/components/integrations/ChannelCard';
import AddChannelCard from '@/components/integrations/AddChannelCard';
import SystemIntegrationCard from '@/components/integrations/SystemIntegrationCard';

export default function Integrations() {
  const queryClient = useQueryClient();
  const navigate = useNavigate();
  const { t } = useLanguage();
  const [loading, setLoading] = useState(false);
  const [showDisconnectDialog, setShowDisconnectDialog] = useState(null);

  const { data: user } = useQuery({
    queryKey: ['user'],
    queryFn: () => base44.auth.me(),
  });

  // Workspace ermitteln und Accounts laden
  const [workspaceId, setWorkspaceId] = useState('');
  useEffect(() => {
    (async () => {
      try {
        const { data } = await base44.functions.invoke('ensureWorkspace', {});
        if (data?.workspace_id) setWorkspaceId(data.workspace_id);
      } catch (_) {}
    })();
  }, []);

  const { data: integrationAccounts = [] } = useQuery({
    queryKey: ['integrationAccounts', workspaceId],
    queryFn: async () => {
      if (!workspaceId) return [];
      return base44.entities.IntegrationAccount.filter({ workspace_id: workspaceId });
    },
    enabled: !!workspaceId,
  });

  // Fetch Gmail sync state - nur des Users
  const { data: gmailSyncStates = [] } = useQuery({
    queryKey: ['gmailSyncStates', user?.email],
    queryFn: async () => {
      if (!user) return [];
      const accounts = await base44.entities.IntegrationAccount.filter({ 
        created_by: user.email, 
        provider: 'Gmail' 
      });
      if (accounts.length === 0) return [];
      return base44.entities.GmailSyncState.filter({ 
        integration_account_id: accounts[0].id 
      });
    },
    enabled: !!user,
  });

  // Fetch Shopify sync state - nur des Users
  const { data: shopifySyncStates = [] } = useQuery({
    queryKey: ['shopifySyncStates', user?.email],
    queryFn: async () => {
      if (!user) return [];
      return base44.entities.ShopifySyncState.filter({ created_by: user.email });
    },
    enabled: !!user,
  });

  // Fetch integration logs - nur des Users
  const { data: integrationLogs = [], isLoading: logsLoading } = useQuery({
    queryKey: ['integrationLogs', user?.email],
    queryFn: async () => {
      if (!user) return [];
      const accounts = await base44.entities.IntegrationAccount.filter({ created_by: user.email });
      if (accounts.length === 0) return [];
      const allLogs = await base44.entities.IntegrationLog.list('-created_date', 100);
      return allLogs.filter(log => 
        accounts.some(acc => acc.id === log.integration_account_id)
      );
    },
    enabled: !!user,
  });

  // Fetch email messages for stats - nur des Users
  const { data: emails = [] } = useQuery({
    queryKey: ['emails', user?.email],
    queryFn: async () => {
      if (!user) return [];
      return base44.entities.EmailMessage.filter({ owner_email: user.email }, '-received_at', 200);
    },
    enabled: !!user,
  });

  // Fetch decision logs for stats - nur des Users
  const { data: userEmails = [] } = useQuery({
    queryKey: ['userEmailIds', user?.email],
    queryFn: async () => {
      if (!user) return [];
      return base44.entities.EmailMessage.filter({ owner_email: user.email });
    },
    enabled: !!user,
  });

  const { data: decisionLogs = [] } = useQuery({
    queryKey: ['decisionLogs', user?.email, userEmails.length],
    queryFn: async () => {
      if (!user || userEmails.length === 0) return [];
      const emailIds = userEmails.map(e => e.id);
      const allLogs = await base44.entities.AIDecisionLog.list('-created_date', 200);
      return allLogs.filter(log => emailIds.includes(log.email_message_id));
    },
    enabled: !!user && userEmails.length > 0,
  });

  // Map providers (workspace-scoped)
  const byProvider = (p) => integrationAccounts.find(a => a.provider === p);
  const gmailAcc = byProvider('Gmail');
  const customAcc = byProvider('CustomDomain') || byProvider('IMAP');
  const shopifyAcc = byProvider('Shopify');
  const airwallexAcc = byProvider('Airwallex');
  const dhlAcc = byProvider('DHL');

  const mapStatus = (acc) => (!acc ? 'disconnected' : acc.status === 'Error' ? 'error' : acc.status === 'Connected' ? 'connected' : 'disconnected');

  const gmailSyncState = gmailSyncStates[0];
  const shopifySyncState = shopifySyncStates[0];

  // Calculate stats
  const stats = useMemo(() => {
    const last24h = subHours(new Date(), 24);
    const recentEmails = emails.filter(e => new Date(e.received_at) > last24h);
    const recentDecisions = decisionLogs.filter(d => 
      d.mode === 'Live' && new Date(d.created_date) > last24h
    );

    return {
      ingestedLast24h: recentEmails.length,
      draftsCreated: recentDecisions.filter(d => 
        d.execution_status === 'DraftCreated' || d.send_decision === 'Draft'
      ).length,
      autoSent: recentDecisions.filter(d => d.execution_status === 'Sent').length,
      needsSOP: recentDecisions.filter(d => d.send_decision === 'NeedsSOP').length,
    };
  }, [emails, decisionLogs]);

  // Connect Gmail - Real OAuth Flow
  const handleConnectGmail = async () => {
    setLoading(true);
    try {
      // Check if backend functions are available
      if (!base44.functions || typeof base44.functions.gmail_connect !== 'function') {
        // Backend functions not enabled - show instructions
        toast.error(
          'Backend Functions müssen aktiviert werden. Gehen Sie zu Dashboard → Settings → Enable Backend Functions.',
          { duration: 8000 }
        );
        
        await base44.entities.IntegrationEventLog.create({
          shop_id: 'default',
          provider: 'Gmail',
          event_type: 'CONNECT_CLICK',
          status: 'error',
          error_code: 'BACKEND_FUNCTIONS_DISABLED',
          error_message: 'Backend Functions sind nicht aktiviert. Bitte aktivieren Sie diese in den App-Einstellungen.'
        });
        
        setLoading(false);
        return;
      }

      const result = await base44.functions.gmail_connect({ 
        shop_id: 'default' 
      });
      
      if (result.success && result.auth_url) {
        // Redirect to Google OAuth
        toast.info('Weiterleitung zu Google OAuth...');
        window.location.href = result.auth_url;
      } else {
        toast.error('OAuth-Flow konnte nicht gestartet werden');
      }
    } catch (error) {
      const errorMsg = error.message || error.toString();
      
      if (errorMsg.includes('Backend functions') || errorMsg.includes('not enabled')) {
        toast.error(
          'Backend Functions müssen zuerst aktiviert werden: Dashboard → Settings → Enable Backend Functions',
          { duration: 8000 }
        );
      } else {
        toast.error(`Fehler beim Verbinden: ${errorMsg}`);
      }
      
      // Log error
      await base44.entities.IntegrationEventLog.create({
        shop_id: 'default',
        provider: 'Gmail',
        event_type: 'CONNECT_CLICK',
        status: 'error',
        error_code: errorMsg.includes('Backend') ? 'BACKEND_FUNCTIONS_DISABLED' : 'CONNECT_ERROR',
        error_message: errorMsg
      });
    } finally {
      setLoading(false);
    }
  };

  // Disconnect Gmail
  const handleDisconnectGmail = async () => {
    setLoading(true);
    try {
      if (gmailAccount) {
        await base44.entities.IntegrationAccount.update(gmailAccount.id, {
          status: 'Disconnected',
          error_message: null
        });

        await base44.entities.IntegrationEventLog.create({
          shop_id: 'default',
          integration_account_id: gmailAccount.id,
          provider: 'Gmail',
          event_type: 'DISCONNECT',
          status: 'success'
        });
      }

      queryClient.invalidateQueries({ queryKey: ['integrationAccounts'] });
      queryClient.invalidateQueries({ queryKey: ['integrationEventLogs'] });
      toast.success('Gmail getrennt');
    } catch (error) {
      toast.error('Fehler beim Trennen');
    } finally {
      setLoading(false);
      setShowDisconnectDialog(null);
    }
  };

  // Refresh Gmail Watch
  const handleRefreshWatch = async () => {
    setLoading(true);
    try {
      // In real implementation, this would call Gmail API users.watch
      const newExpiration = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);
      
      if (gmailSyncState) {
        await base44.entities.GmailSyncState.update(gmailSyncState.id, {
          watch_expiration: newExpiration.toISOString(),
          last_sync_at: new Date().toISOString()
        });
      }

      await base44.entities.IntegrationLog.create({
        shop_id: 'default',
        provider: 'Gmail',
        event_type: 'watch_renewed',
        status: 'success',
        details: { new_expiration: newExpiration.toISOString() }
      });

      queryClient.invalidateQueries({ queryKey: ['gmailSyncStates'] });
      queryClient.invalidateQueries({ queryKey: ['integrationLogs'] });
      toast.success('Gmail Watch erneuert');
    } catch (error) {
      toast.error('Fehler beim Erneuern');
    } finally {
      setLoading(false);
    }
  };

  // Test Gmail Sync
  const handleTestSync = async () => {
    setLoading(true);
    try {
      await base44.entities.IntegrationLog.create({
        shop_id: 'default',
        provider: 'Gmail',
        event_type: 'sync_started',
        status: 'success'
      });

      // Simulate sync completion
      if (gmailSyncState) {
        await base44.entities.GmailSyncState.update(gmailSyncState.id, {
          last_sync_at: new Date().toISOString(),
          messages_synced_count: (gmailSyncState.messages_synced_count || 0) + 1
        });
      }

      await base44.entities.IntegrationLog.create({
        shop_id: 'default',
        provider: 'Gmail',
        event_type: 'sync_completed',
        status: 'success',
        details: { messages_fetched: 0 }
      });

      queryClient.invalidateQueries({ queryKey: ['gmailSyncStates'] });
      queryClient.invalidateQueries({ queryKey: ['integrationLogs'] });
      toast.success('Sync-Test abgeschlossen');
    } catch (error) {
      toast.error('Fehler beim Sync-Test');
    } finally {
      setLoading(false);
    }
  };

  // Connect Shopify (simulated)
  const handleConnectShopify = async () => {
    setLoading(true);
    try {
      toast.info('Shopify OAuth würde hier starten. Backend-Funktion erforderlich.');
      
      await base44.entities.ShopifySyncState.create({
        shop_id: 'default',
        shop_domain: 'demo-shop.myshopify.com',
        access_scopes: ['read_orders', 'read_customers', 'read_products', 'read_fulfillments'],
        status: 'Connected',
        api_version: '2024-01',
        last_sync_at: new Date().toISOString()
      });

      queryClient.invalidateQueries({ queryKey: ['shopifySyncStates'] });
      toast.success('Shopify Demo-Verbindung erstellt');
    } catch (error) {
      toast.error('Fehler beim Verbinden');
    } finally {
      setLoading(false);
    }
  };

  // Disconnect Shopify
  const handleDisconnectShopify = async () => {
    setLoading(true);
    try {
      if (shopifySyncState) {
        await base44.entities.ShopifySyncState.update(shopifySyncState.id, {
          status: 'Disconnected'
        });
      }
      queryClient.invalidateQueries({ queryKey: ['shopifySyncStates'] });
      toast.success('Shopify getrennt');
    } catch (error) {
      toast.error('Fehler beim Trennen');
    } finally {
      setLoading(false);
      setShowDisconnectDialog(null);
    }
  };

  // Simulate receiving a Gmail push notification
  const handleSimulatePush = async () => {
    setLoading(true);
    try {
      // Create a new email message as if received via push
      await base44.entities.EmailMessage.create({
        shop_id: 'default',
        source: 'gmail',
        gmail_message_id: `msg_${Date.now()}`,
        thread_id: `thread_${Date.now()}`,
        from_email: 'test.kunde@email.de',
        from_name: 'Test Kunde',
        subject: 'Bestellstatus Anfrage #99999',
        body_plain: 'Hallo, ich möchte gerne wissen, wo meine Bestellung #99999 ist. Können Sie mir bitte den Status mitteilen?',
        received_at: new Date().toISOString(),
        gmail_internal_date: new Date().toISOString(),
        label_ids: ['INBOX', 'UNREAD'],
        state: 'Unassigned',
        order_id: '99999',
        integration_account_id: gmailAccount?.id
      });

      await base44.entities.IntegrationLog.create({
        shop_id: 'default',
        provider: 'Gmail',
        event_type: 'message_fetched',
        status: 'success',
        details: { message_id: `msg_${Date.now()}` }
      });

      if (gmailSyncState) {
        await base44.entities.GmailSyncState.update(gmailSyncState.id, {
          messages_synced_count: (gmailSyncState.messages_synced_count || 0) + 1,
          last_sync_at: new Date().toISOString()
        });
      }

      queryClient.invalidateQueries({ queryKey: ['emails'] });
      queryClient.invalidateQueries({ queryKey: ['gmailSyncStates'] });
      queryClient.invalidateQueries({ queryKey: ['integrationLogs'] });
      toast.success('Test-E-Mail erstellt - prüfen Sie die Inbox');
    } catch (error) {
      toast.error('Fehler beim Simulieren');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-8">

      {/* Page Header + Settings Tabs */}
      <div>
        <div className="mb-4">
          <h1 className="text-2xl font-bold text-slate-900">Integrationen</h1>
          <p className="text-slate-500 mt-1 text-sm">Verbinde deine Kanäle und Systeme für automatisierten Support</p>
        </div>
        <SettingsSubTabs activeKey="integrations" />
      </div>

      {/* E-Mail-Kanäle - One-Page Layout nach Competitor-Stil */}
      <section>
        <div className="mb-3">
          <h2 className="text-lg font-semibold text-slate-900">E-Mail-Kanäle</h2>
          <p className="text-sm text-slate-500">Wähle, über welche E-Mail-Adressen Support-Hero E-Mails empfangen und beantworten darf.</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <ChannelCard
            icon={Mail}
            title="Gmail"
            subtitle={gmailAcc?.provider_user_email || 'Verbinde einen Gmail-Account für automatisierten E-Mail-Support.'}
            sender="Gmail"
            badges={['VERIFIZIERT', 'GMAIL', ...(gmailAcc ? ['AKTIV'] : [])]}
            status={mapStatus(gmailAcc)}
            onConnect={() => navigate(createPageUrl('GmailSetup'))}
            onEdit={() => navigate(createPageUrl('GmailSetup'))}
            onDelete={async () => gmailAcc && await base44.entities.IntegrationAccount.delete(gmailAcc.id)}
          />
          <ChannelCard
            icon={AtSign}
            title="Eigene Domain"
            subtitle={customAcc?.provider_user_email || 'Nutze deine eigene E-Mail-Domain (z. B. support@deinedomain.de).'}
            sender={customAcc ? (customAcc.provider_user_email?.split('@')[1] || 'Custom Domain') : undefined}
            badges={['CUSTOM DOMAIN', ...(customAcc ? ['VERIFIZIERT','AKTIV'] : [])]}
            status={mapStatus(customAcc)}
            onConnect={() => navigate(createPageUrl('IMAPSetup'))}
            onEdit={() => navigate(createPageUrl('IMAPSetup'))}
            onDelete={async () => customAcc && await base44.entities.IntegrationAccount.delete(customAcc.id)}
          />
          <AddChannelCard onChooseGmail={() => navigate(createPageUrl('GmailSetup'))} onChooseCustom={() => navigate(createPageUrl('IMAPSetup'))} />
        </div>
      </section>

      <Separator />

      {/* System-Integrationen */}
      <section>
        <div className="mb-3">
          <h2 className="text-lg font-semibold text-slate-900">System-Integrationen</h2>
          <p className="text-sm text-slate-500">Diese Integrationen liefern dem KI-Agenten Kontext für bessere Antworten.</p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <SystemIntegrationCard
            icon={ShoppingCart}
            title="Shopify"
            subtitle={shopifyAcc?.provider_user_email || 'Bestellungen, Kundendaten und Rückerstattungen.'}
            tags={['E-COMMERCE', 'BESTELLUNGEN']}
            status={mapStatus(shopifyAcc)}
            onConnect={() => {}}
            onEdit={() => {}}
          />
          <SystemIntegrationCard
            icon={AirwallexLogo}
            title="Airwallex"
            subtitle="Dispute-Management & Zahlungsfälle."
            tags={['ZAHLUNGEN', 'DISPUTES']}
            status={mapStatus(airwallexAcc)}
            onConnect={() => {}}
            onEdit={() => {}}
          />
          <SystemIntegrationCard
            icon={Truck}
            title="DHL Sendungsverfolgung"
            subtitle="Tracking-Informationen für Kundenanfragen abrufen."
            tags={['VERSAND', 'TRACKING']}
            status={mapStatus(dhlAcc)}
            onConnect={() => {}}
            onEdit={() => {}}
          />
          <SystemIntegrationCard
            icon={Plus}
            title="Weitere Integrationen folgen bald"
            subtitle="WooCommerce, Magento und mehr"
            tags={["BALD VERFÜGBAR"]}
            disabled
          />
        </div>
      </section>

      {/* Quick Test Section (entfernt für fokussiertes One-Page-Layout) */}

      {/* Dialoge entfallen im Overview laut Spezifikation */}
    </div>
  );
}