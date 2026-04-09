import React from "react";
import { 
  CheckCircle2, RefreshCw, AlertCircle, Settings,
  Unplug, Trash2, Link2, Globe, Mail, ShoppingBag, CreditCard, Truck, Wallet
} from 'lucide-react';

const statusConfig = {
  connected: {
    dot: 'bg-green-500',
    border: 'border-green-200',
    bg: 'bg-green-50',
    text: 'text-green-700',
    label: 'Verbunden',
  },
  error: {
    dot: 'bg-red-500',
    border: 'border-red-200',
    bg: 'bg-red-50',
    text: 'text-red-700',
    label: 'Fehler',
  },
  disconnected: {
    dot: 'bg-gray-300',
    border: 'border-gray-200',
    bg: 'bg-gray-50',
    text: 'text-gray-600',
    label: 'Nicht verbunden',
  },
};

// Fallback icons for when logos don't load
const fallbackIcons = {
  gmail: <Mail className="w-6 h-6 text-red-500" />,
  shopify: <ShoppingBag className="w-6 h-6 text-green-600" />,
  paypal: <CreditCard className="w-6 h-6 text-blue-600" />,
  airwallex: <Wallet className="w-6 h-6 text-violet-600" />,
  dhl: <Truck className="w-6 h-6 text-yellow-600" />,
  'custom-domain': <Globe className="w-6 h-6 text-gray-400" />,
  default: <Globe className="w-6 h-6 text-gray-400" />,
};

export default function IntegrationCard({ 
  id,
  name, 
  description, 
  logo, 
  status, 
  connectedSince,
  lastSync,
  errorMessage,
  recommended,
  onConnect,
  onSettings,
  onDisconnect,
  onReconnect,
  onDelete,
}) {
  const config = statusConfig[status];
  const [imgError, setImgError] = React.useState(false);
  
  const renderLogo = () => {
    if (!logo || imgError) {
      return fallbackIcons[id] || fallbackIcons.default;
    }
    return (
      <img 
        src={logo} 
        alt={name} 
        className="w-full h-full object-contain"
        onError={() => setImgError(true)}
      />
    );
  };
  
  return (
    <div className={`relative bg-white rounded-lg border-2 transition-all hover:shadow-md ${
      status === 'connected' ? 'border-green-200 hover:border-green-300' :
      status === 'error' ? 'border-red-200 hover:border-red-300' :
      'border-gray-200 hover:border-violet-300'
    }`}>
      
      {/* Recommended Badge */}
      {recommended && (
        <div className="absolute -top-2 left-3 px-2 py-0.5 bg-violet-600 text-white text-xs font-semibold rounded shadow-sm">
          Empfohlen
        </div>
      )}
      
      {/* Card Content */}
      <div className="p-4">
        
        {/* Header: Logo + Status Dot */}
        <div className="flex items-start justify-between mb-3">
          {/* Logo */}
          <div className="w-12 h-12 rounded-lg bg-white border border-gray-200 flex items-center justify-center p-2">
            {renderLogo()}
          </div>
          
          {/* Status Dot */}
          <div className="relative">
            <div className={`w-3 h-3 rounded-full ${config.dot} ${
              status === 'connected' ? 'animate-pulse' : ''
            }`} />
          </div>
        </div>
        
        {/* Name & Description */}
        <h3 className="font-semibold text-gray-900 text-sm mb-0.5">{name}</h3>
        <p className="text-xs text-gray-500 mb-3 line-clamp-1">{description}</p>
        
        {/* Status Badge */}
        <div className="mb-3">
          <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-xs font-medium ${config.bg} ${config.text} border ${config.border}`}>
            <div className={`w-1 h-1 rounded-full ${config.dot}`} />
            {config.label}
          </span>
        </div>
        
        {/* Connected Info */}
        {status === 'connected' && (
          <div className="space-y-1 mb-3 text-xs text-gray-600">
            <div className="flex items-center gap-1.5">
              <CheckCircle2 className="w-3 h-3 text-green-500" />
              <span>{connectedSince}</span>
            </div>
            {lastSync && (
              <div className="flex items-center gap-1.5">
                <RefreshCw className="w-3 h-3 text-gray-400" />
                <span>Sync {lastSync}</span>
              </div>
            )}
          </div>
        )}
        
        {/* Error Info */}
        {status === 'error' && (
          <div className="mb-3 p-2 bg-red-50 rounded-lg border border-red-200">
            <div className="flex items-start gap-1.5">
              <AlertCircle className="w-3 h-3 text-red-600 flex-shrink-0 mt-0.5" />
              <p className="text-xs text-red-700 line-clamp-2">{errorMessage}</p>
            </div>
          </div>
        )}
        
        {/* Disconnected Info */}
        {status === 'disconnected' && (
          <div className="mb-3 p-2 bg-gray-50 rounded-lg border border-gray-200">
            <p className="text-xs text-gray-600">Noch nicht verbunden</p>
          </div>
        )}
        
        {/* Action Buttons */}
        <div className="flex gap-2">
          {status === 'connected' && (
            <>
              <button 
                onClick={() => onSettings?.(id)}
                className="flex-1 px-3 py-1.5 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-lg text-xs font-medium transition-colors flex items-center justify-center gap-1"
              >
                <Settings className="w-3 h-3" />
                Setup
              </button>
              {/* RED DISCONNECT BUTTON */}
              <button 
                onClick={() => onDisconnect?.(id)}
                className="px-3 py-1.5 bg-red-100 hover:bg-red-200 border border-red-300 text-red-700 rounded-lg text-xs font-medium transition-colors"
              >
                <Unplug className="w-3 h-3" />
              </button>
            </>
          )}
          
          {status === 'error' && (
            <>
              <button 
                onClick={() => onReconnect?.(id)}
                className="flex-1 px-3 py-1.5 bg-red-600 hover:bg-red-700 text-white rounded-lg text-xs font-medium transition-colors flex items-center justify-center gap-1"
              >
                <RefreshCw className="w-3 h-3" />
                Reconnect
              </button>
              <button 
                onClick={() => onDelete?.(id)}
                className="px-3 py-1.5 bg-red-100 hover:bg-red-200 border border-red-300 text-red-700 rounded-lg text-xs font-medium transition-colors"
              >
                <Trash2 className="w-3 h-3" />
              </button>
            </>
          )}
          
          {status === 'disconnected' && (
            <button 
              onClick={() => onConnect?.(id)}
              className="w-full px-3 py-1.5 bg-violet-600 hover:bg-violet-700 text-white rounded-lg text-xs font-medium transition-colors flex items-center justify-center gap-1"
            >
              <Link2 className="w-3 h-3" />
              Verbinden
            </button>
          )}
        </div>
        
      </div>
      
    </div>
  );
}