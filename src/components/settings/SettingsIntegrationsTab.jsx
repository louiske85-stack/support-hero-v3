import React, { useState, useMemo } from "react";
import { 
  Mail, ShoppingBag, CreditCard, Truck, Globe,
  Settings, Unplug, Link2, RefreshCw, Trash2,
  CheckCircle2, Activity, AlertCircle,
} from 'lucide-react';
import IntegrationSetupModal from "@/components/integrations/IntegrationSetupModal";

// Status config
const statusConfig = {
  connected: {
    dot: 'bg-green-500',
    bg: 'bg-green-100',
    text: 'text-green-700',
    border: 'border-green-200',
    label: 'Verbunden',
  },
  error: {
    dot: 'bg-red-500',
    bg: 'bg-red-100',
    text: 'text-red-700',
    border: 'border-red-200',
    label: 'Fehler',
  },
  disconnected: {
    dot: 'bg-gray-300',
    bg: 'bg-gray-100',
    text: 'text-gray-600',
    border: 'border-gray-200',
    label: 'Nicht verbunden',
  },
};

// Category Row Component (Horizontal Layout)
const CategoryRow = ({ icon: Icon, iconBg, iconColor, title, description, children }) => (
  <div className="bg-white rounded-xl border border-gray-200 p-4">
    <div className="flex items-center gap-6">
      {/* Category Label - Left */}
      <div className="flex items-center gap-3 w-52 flex-shrink-0">
        <div className={`w-10 h-10 rounded-xl ${iconBg} flex items-center justify-center`}>
          <Icon className={`w-5 h-5 ${iconColor}`} />
        </div>
        <div>
          <h2 className="text-sm font-semibold text-gray-900">{title}</h2>
          <p className="text-xs text-gray-500">{description}</p>
        </div>
      </div>
      {/* Integration Cards - Right (Horizontal) */}
      <div className="flex-1 flex items-stretch gap-4 overflow-x-auto">
        {children}
      </div>
    </div>
  </div>
);

// Integration Card Component (Kompakt für horizontales Layout)
const IntegrationCard = ({ 
  id, name, description, logo, logoSize, status, 
  connectedSince, lastSync, syncInfo, errorMessage, recommended,
  onConnect, onSettings, onDisconnect, onReconnect, onDelete,
}) => {
  const [imgError, setImgError] = React.useState(false);
  const config = statusConfig[status];
  
  const renderLogo = () => {
    // Custom Domain mit Gradient Icon
    if (logo === 'custom-domain-icon') {
      return (
        <div className="w-full h-full rounded bg-gradient-to-br from-blue-500 to-cyan-600 flex items-center justify-center">
          <Globe className="w-4 h-4 text-white" />
        </div>
      );
    }
    if (!logo || imgError || typeof logo !== 'string') {
      return logo && typeof logo !== 'string' ? logo : <Globe className="w-8 h-8 text-gray-400" />;
    }
    return <img src={logo} alt={name} className="w-full h-full object-contain" onError={() => setImgError(true)} />;
  };
  
  return (
    <div className={`relative w-64 flex-shrink-0 bg-white rounded-lg border-2 transition-all hover:shadow-md ${
      status === 'connected' ? 'border-green-200 hover:border-green-300' :
      status === 'error' ? 'border-red-200 hover:border-red-300' :
      'border-gray-200 hover:border-violet-300'
    } ${recommended ? 'mt-2' : ''}`}>
      
      {recommended && (
        <div className="absolute -top-2.5 left-3 px-2 py-0.5 bg-violet-600 text-white text-[10px] font-semibold rounded shadow-sm z-10">
          Empfohlen
        </div>
      )}
      
      <div className="p-3">
        {/* Header: Logo + Name + Status Dot */}
        <div className="flex items-center gap-3 mb-2">
          <div className={`rounded-lg bg-white border border-gray-200 flex items-center justify-center overflow-hidden flex-shrink-0 ${logoSize === 'large' ? 'w-10 h-10 p-0.5' : 'w-8 h-8 p-1'}`}>
                        {renderLogo()}
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-center justify-between">
              <h3 className="font-semibold text-gray-900 text-sm">{name}</h3>
              <div className={`w-2.5 h-2.5 rounded-full ${config.dot} ${status === 'connected' ? 'animate-pulse' : ''}`} />
            </div>
            <p className="text-[11px] text-gray-500 truncate">{description}</p>
          </div>
        </div>
        
        {/* Status Badge + Info */}
        <div className="mb-2">
          <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-medium ${config.bg} ${config.text}`}>
            <div className={`w-1 h-1 rounded-full ${config.dot}`} />
            {config.label}
          </span>
        </div>
        
        {/* Connected Info - Compact */}
        {status === 'connected' && (
          <div className="mb-2 p-2 bg-green-50 rounded border border-green-200 text-[10px] text-gray-600 space-y-0.5">
            <div className="flex items-center gap-1">
              <CheckCircle2 className="w-3 h-3 text-green-600" />
              <span>{connectedSince}</span>
            </div>
            {lastSync && (
              <div className="flex items-center gap-1">
                <RefreshCw className="w-3 h-3 text-green-600" />
                <span>Sync {lastSync}</span>
              </div>
            )}
            {syncInfo && (
              <div className="flex items-center gap-1">
                <Activity className="w-3 h-3 text-green-600" />
                <span>{syncInfo}</span>
              </div>
            )}
          </div>
        )}
        
        {/* Error Info - Compact */}
        {status === 'error' && (
          <div className="mb-2 p-2 bg-red-50 rounded border border-red-200">
            <div className="flex items-start gap-1.5">
              <AlertCircle className="w-3 h-3 text-red-600 flex-shrink-0 mt-0.5" />
              <p className="text-[10px] text-red-700 line-clamp-2">{errorMessage}</p>
            </div>
          </div>
        )}
        
        {/* Disconnected Info - Compact */}
        {status === 'disconnected' && (
          <div className="mb-2 p-2 bg-gray-50 rounded border border-gray-200">
            <p className="text-[10px] text-gray-500">Nicht verbunden</p>
          </div>
        )}
        
        {/* Action Buttons - Compact */}
        <div className="flex gap-1.5">
          {status === 'connected' && (
            <>
              <button onClick={() => onSettings?.(id)} className="flex-1 px-2 py-1.5 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded text-[10px] font-medium transition-colors flex items-center justify-center gap-1">
                <Settings className="w-3 h-3" />
                Setup
              </button>
              <button onClick={() => onDisconnect?.(id)} className="px-2 py-1.5 bg-red-100 hover:bg-red-200 border border-red-300 text-red-700 rounded transition-colors">
                <Unplug className="w-3 h-3" />
              </button>
            </>
          )}
          
          {status === 'error' && (
            <>
              <button onClick={() => onReconnect?.(id)} className="flex-1 px-2 py-1.5 bg-red-600 hover:bg-red-700 text-white rounded text-[10px] font-medium transition-colors flex items-center justify-center gap-1">
                <RefreshCw className="w-3 h-3" />
                Fix
              </button>
              <button onClick={() => onDelete?.(id)} className="px-2 py-1.5 bg-red-100 hover:bg-red-200 border border-red-300 text-red-700 rounded transition-colors">
                <Trash2 className="w-3 h-3" />
              </button>
            </>
          )}
          
          {status === 'disconnected' && (
            <button onClick={() => onConnect?.(id)} className="w-full px-2 py-1.5 bg-violet-600 hover:bg-violet-700 text-white rounded text-[10px] font-medium transition-colors flex items-center justify-center gap-1">
              <Link2 className="w-3 h-3" />
              Verbinden
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

// All integrations data
const allIntegrations = {
  email: [
    { id: 'gmail', name: 'Gmail', description: 'Google Workspace E-Mail', logo: 'https://upload.wikimedia.org/wikipedia/commons/7/7e/Gmail_icon_%282020%29.svg', status: 'connected', connectedSince: 'vor 3 Tagen', lastSync: 'vor 2 Minuten', syncInfo: '124 E-Mails synchronisiert' },
    { id: 'custom-domain', name: 'Custom Domain', description: 'Eigene Domain (SMTP/IMAP)', logo: 'custom-domain-icon', status: 'disconnected' },
  ],
  ecommerce: [
    { id: 'shopify', name: 'Shopify', description: 'E-Commerce Plattform', logo: 'https://cdn.shopify.com/assets/images/logos/shopify-bag.png', status: 'connected', connectedSince: 'vor 1 Woche', lastSync: 'vor 5 Minuten', syncInfo: '1.2k Bestellungen synchronisiert', recommended: true },
  ],
  payment: [
    { id: 'airwallex', name: 'Airwallex', description: 'Internationales Payment Gateway', logo: 'https://qtrypzzcjebvfcihiynt.supabase.co/storage/v1/object/public/base44-prod/public/6968c54b17675e01a417ffd8/1fa952052_Airwallex_idR0x8_uVs_1.png', status: 'error', errorMessage: 'API-Schlüssel ungültig. Bitte in Einstellungen überprüfen.', connectedSince: 'vor 2 Tagen' },
    { id: 'paypal', name: 'PayPal', description: 'Online-Zahlungen & Rückerstattungen', logo: 'https://www.paypalobjects.com/webstatic/mktg/logo/pp_cc_mark_111x69.jpg', status: 'connected', connectedSince: 'vor 5 Tagen', lastSync: 'vor 1 Stunde', syncInfo: '€12.4k Transaktionen', logoSize: 'large' },
  ],
  shipping: [
    { id: 'dhl', name: 'DHL', description: 'Versand & Tracking Integration', logo: 'https://qtrypzzcjebvfcihiynt.supabase.co/storage/v1/object/public/base44-prod/public/6968c54b17675e01a417ffd8/ceb4e5c83_image.png', status: 'disconnected' },
  ],
};

export default function SettingsIntegrationsTab() {
  const [integrations, setIntegrations] = useState(allIntegrations);
  const [setupModal, setSetupModal] = useState(null);
  const [setupCategory, setSetupCategory] = useState(null);
  
  // Stats
  const stats = useMemo(() => {
    let connected = 0, error = 0, available = 0;
    Object.values(integrations).flat().forEach(i => {
      if (i.status === 'connected') connected++;
      else if (i.status === 'error') error++;
      else available++;
    });
    return { connected, error, available };
  }, [integrations]);
  
  const handleConnect = (category) => (id) => {
    const integration = integrations[category].find(i => i.id === id);
    setSetupModal(integration);
    setSetupCategory(category);
  };
  
  const handleCompleteConnection = (id) => {
    setIntegrations(prev => ({
      ...prev,
      [setupCategory]: prev[setupCategory].map(i => 
        i.id === id ? { ...i, status: 'connected', connectedSince: 'gerade eben', lastSync: 'gerade eben' } : i
      )
    }));
    setSetupModal(null);
  };
  
  const handleDisconnect = (category) => (id) => {
    setIntegrations(prev => ({
      ...prev,
      [category]: prev[category].map(i => 
        i.id === id ? { ...i, status: 'disconnected', connectedSince: null, lastSync: null, syncInfo: null } : i
      )
    }));
  };
  
  const handleDelete = (category) => (id) => {
    setIntegrations(prev => ({
      ...prev,
      [category]: prev[category].map(i => 
        i.id === id ? { ...i, status: 'disconnected', connectedSince: null, lastSync: null, syncInfo: null, errorMessage: null } : i
      )
    }));
  };
  
  const handleReconnect = (category) => (id) => {
    const integration = integrations[category].find(i => i.id === id);
    setSetupModal(integration);
    setSetupCategory(category);
  };
  
  const handleSettings = (id) => console.log('Settings for', id);
  
  // Helper to render cards for a category (horizontal)
  const renderCards = (category) => (
    <>
      {integrations[category].map((integration) => (
        <IntegrationCard
          key={integration.id}
          {...integration}
          onConnect={handleConnect(category)}
          onSettings={handleSettings}
          onDisconnect={handleDisconnect(category)}
          onReconnect={handleReconnect(category)}
          onDelete={handleDelete(category)}
        />
      ))}
    </>
  );
  
  return (
    <div className="min-h-0">
      {/* Header Stats */}
      <div className="flex items-center gap-4 text-xs mb-4">
        <div className="flex items-center gap-1.5">
          <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
          <span className="text-gray-600"><strong className="text-gray-900">{stats.connected}</strong> verbunden</span>
        </div>
        {stats.error > 0 && (
          <div className="flex items-center gap-1.5">
            <div className="w-2 h-2 rounded-full bg-red-500" />
            <span className="text-gray-600"><strong className="text-gray-900">{stats.error}</strong> Fehler</span>
          </div>
        )}
        <div className="flex items-center gap-1.5">
          <div className="w-2 h-2 rounded-full bg-gray-300" />
          <span className="text-gray-600"><strong className="text-gray-900">{stats.available}</strong> verfügbar</span>
        </div>
      </div>
      
      {/* Horizontal Category Rows */}
      <div className="space-y-4">
        <CategoryRow 
          icon={Mail} iconBg="bg-blue-100" iconColor="text-blue-600" 
          title="E-Mail" description="Support-Kanäle"
        >
          {renderCards('email')}
        </CategoryRow>
        
        <CategoryRow 
          icon={ShoppingBag} iconBg="bg-green-100" iconColor="text-green-600" 
          title="E-Commerce" description="Online-Shop"
        >
          {renderCards('ecommerce')}
        </CategoryRow>
        
        <CategoryRow 
          icon={CreditCard} iconBg="bg-purple-100" iconColor="text-purple-600" 
          title="Zahlungen" description="Payment-Provider"
        >
          {renderCards('payment')}
        </CategoryRow>
        
        <CategoryRow 
          icon={Truck} iconBg="bg-orange-100" iconColor="text-orange-600" 
          title="Versand" description="Tracking"
        >
          {renderCards('shipping')}
        </CategoryRow>
      </div>
      
      {setupModal && (
        <IntegrationSetupModal integration={setupModal} onClose={() => setSetupModal(null)} onConnect={handleCompleteConnection} />
      )}
    </div>
  );
}