import React, { useState, useEffect } from 'react';
import { base44 } from '@/api/base44Client';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useLanguage } from '@/components/i18n/LanguageProvider';
import {
  Save,
  CheckCircle2,
  Building2,
  Users,
  Link2,
  CreditCard,
} from 'lucide-react';
import { toast } from 'sonner';
import { cn } from '@/lib/utils';
import SettingsOrganisationTab from '@/components/settings/SettingsOrganisationTab';
import SettingsIntegrationsTab from '@/components/settings/SettingsIntegrationsTab';
import SettingsBillingTab from '@/components/settings/SettingsBillingTab';
import SettingsTeamTab from '@/components/settings/SettingsTeamTab';

const TabButton = ({ icon: Icon, label, active, onClick }) => (
  <button 
    onClick={onClick}
    className={`flex items-center gap-2 px-4 py-3 border-b-2 text-sm font-medium transition-all ${
      active 
        ? 'border-violet-600 text-violet-700 bg-violet-50/50' 
        : 'border-transparent text-gray-600 hover:text-gray-900 hover:bg-gray-50'
    }`}
  >
    <Icon className={`w-4 h-4 ${active ? 'text-violet-600' : 'text-gray-400'}`} />
    {label}
  </button>
);

export default function Settings() {
  const queryClient = useQueryClient();
  const { t } = useLanguage();
  
  // Read initial tab from URL parameter
  const getInitialTab = () => {
    const urlParams = new URLSearchParams(window.location.search);
    const tabParam = urlParams.get('tab');
    const validTabs = ['organisation', 'team', 'integrationen', 'abrechnung'];
    return validTabs.includes(tabParam) ? tabParam : 'organisation';
  };
  
  const [activeTab, setActiveTab] = useState(getInitialTab);
  const [isSaving, setIsSaving] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);

  const { data: user } = useQuery({
    queryKey: ['user'],
    queryFn: () => base44.auth.me(),
    staleTime: 120000,
    refetchOnWindowFocus: false,
    retry: 1,
    gcTime: 300000,
  });

  const { data: settings = [], isLoading } = useQuery({
    queryKey: ['globalSettings', user?.email],
    queryFn: async () => {
      if (!user) return [];
      return base44.entities.GlobalSettings.filter({ created_by: user.email });
    },
    enabled: !!user,
    staleTime: 120000,
    refetchOnWindowFocus: false,
    retry: 1,
  });

  const [formData, setFormData] = useState({
    shop_id: 'default',
    global_language: 'de',
    tone_preset_id: '',
    global_max_refund_percent: 100,
    global_max_refund_amount: 500,
    global_auto_send_min_confidence: 0.85,
    require_human_review_for_refunds: true,
    require_human_review_for_replacements: false,
    company_name: '',
    company_address: '',
    company_phone: '',
    company_website: '',
    support_email: '',
    company_logo_url: '',
    auto_send_enabled: false,
    daily_auto_send_limit: 100,
    business_hours: {
      start: '09:00',
      end: '18:00',
      timezone: 'Europe/Berlin',
      days: ['Montag', 'Dienstag', 'Mittwoch', 'Donnerstag', 'Freitag']
    }
  });

  useEffect(() => {
    if (settings.length > 0) {
      setFormData({
        ...formData,
        ...settings[0],
        business_hours: settings[0].business_hours || formData.business_hours
      });
    }
  }, [settings]);

  const saveMutation = useMutation({
    mutationFn: async (data) => {
      if (settings.length > 0) {
        return base44.entities.GlobalSettings.update(settings[0].id, data);
      } else {
        return base44.entities.GlobalSettings.create(data);
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['globalSettings'] });
      setShowSuccess(true);
      setTimeout(() => setShowSuccess(false), 2000);
    },
    onError: (error) => {
      toast.error('Fehler beim Speichern: ' + error.message);
    }
  });

  const handleSave = async () => {
    setIsSaving(true);
    try {
      let workspace_id = sessionStorage.getItem('workspace_id');
      if (!workspace_id) {
        const wsResponse = await base44.functions.invoke('ensureWorkspace');
        workspace_id = wsResponse.data.workspace_id;
        if (workspace_id) sessionStorage.setItem('workspace_id', workspace_id);
      }

      const dataToSave = {
        ...formData,
        workspace_id,
        global_language: formData.global_language || 'de'
      };
      await saveMutation.mutateAsync(dataToSave);
    } finally {
      setTimeout(() => setIsSaving(false), 800);
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-white py-6 w-full">
        <div className="animate-pulse space-y-6 w-full">
          <div className="h-8 bg-gray-200 rounded w-1/3" />
          <div className="h-4 bg-gray-100 rounded w-1/2" />
          <div className="h-64 bg-gray-50 rounded-xl" />
          <div className="h-48 bg-gray-50 rounded-xl" />
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-white">
      {/* Sticky Header + Tabs */}
      <div className="bg-white border-b border-gray-200 sticky top-0 z-10">
        <div className="w-full">
          {/* Header */}
          <div className="flex items-start justify-between py-6">
            <div>
              <h1 className="text-2xl font-semibold text-gray-900">Globale Einstellungen</h1>
              <p className="text-sm text-gray-500 mt-1">
                Zentrale Regeln, Zeiten und Organisationsdaten für dein KI-Support-System.
              </p>
            </div>
            
            <button 
              onClick={handleSave}
              disabled={isSaving || showSuccess}
              className={cn(
                "flex items-center gap-2 px-5 py-2.5 rounded-lg text-sm font-medium transition-colors shadow-sm",
                showSuccess 
                  ? "bg-green-600 hover:bg-green-700 text-white" 
                  : "bg-violet-600 hover:bg-violet-700 text-white"
              )}
            >
              {showSuccess ? (
                <>
                  <CheckCircle2 className="w-4 h-4" />
                  Gespeichert
                </>
              ) : isSaving ? (
                <>
                  <Save className="w-4 h-4 animate-spin" />
                  Speichert...
                </>
              ) : (
                <>
                  <Save className="w-4 h-4" />
                  Speichern
                </>
              )}
            </button>
          </div>
          
          {/* Tabs with Icons */}
          <div className="flex items-center gap-1 -mb-px">
            <TabButton 
              icon={Building2} 
              label="Organisation" 
              active={activeTab === 'organisation'} 
              onClick={() => setActiveTab('organisation')}
            />
            <TabButton 
              icon={Users} 
              label="Team" 
              active={activeTab === 'team'} 
              onClick={() => setActiveTab('team')}
            />
            <TabButton 
              icon={Link2} 
              label="Integrationen / Kanäle" 
              active={activeTab === 'integrationen'} 
              onClick={() => setActiveTab('integrationen')}
            />
            <TabButton 
              icon={CreditCard} 
              label="Abrechnung & Referral" 
              active={activeTab === 'abrechnung'} 
              onClick={() => setActiveTab('abrechnung')}
            />
          </div>
        </div>
      </div>
      
      {/* Content */}
      <div className="py-6 w-full">
          {activeTab === 'organisation' && (
            <SettingsOrganisationTab formData={formData} setFormData={setFormData} />
          )}
          
          {activeTab === 'team' && (
            <SettingsTeamTab />
          )}
          
          {activeTab === 'integrationen' && (
            <SettingsIntegrationsTab />
          )}
          
          {activeTab === 'abrechnung' && (
            <SettingsBillingTab />
          )}
      </div>
    </div>
  );
}