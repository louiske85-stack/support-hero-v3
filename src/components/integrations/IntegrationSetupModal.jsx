import React, { useState } from "react";
import { X, Link2, Info, Mail, ShoppingBag, CreditCard, Truck, Wallet, Globe } from 'lucide-react';
import { Button } from "@/components/ui/button";

const fallbackIcons = {
  gmail: <Mail className="w-8 h-8 text-red-500" />,
  shopify: <ShoppingBag className="w-8 h-8 text-green-600" />,
  paypal: <CreditCard className="w-8 h-8 text-blue-600" />,
  airwallex: <Wallet className="w-8 h-8 text-violet-600" />,
  dhl: <Truck className="w-8 h-8 text-yellow-600" />,
  'custom-domain': <Globe className="w-8 h-8 text-gray-400" />,
  default: <Globe className="w-8 h-8 text-gray-400" />,
};

const setupFields = {
  gmail: {
    title: 'Gmail verbinden',
    permissions: ['E-Mails lesen und senden', 'Labels verwalten', 'Entwürfe erstellen'],
    fields: [
      { name: 'email', label: 'Google Workspace E-Mail', type: 'email', placeholder: 'support@deinefirma.de' },
    ],
  },
  shopify: {
    title: 'Shopify verbinden',
    permissions: ['Bestellungen lesen', 'Kunden-Daten abrufen', 'Produkte verwalten'],
    fields: [
      { name: 'store', label: 'Shop-Domain', type: 'text', placeholder: 'dein-shop.myshopify.com' },
      { name: 'apiKey', label: 'API-Schlüssel', type: 'password', placeholder: 'shpat_xxxxxxxxxxxxx' },
    ],
  },
  paypal: {
    title: 'PayPal verbinden',
    permissions: ['Transaktionen lesen', 'Rückerstattungen durchführen'],
    fields: [
      { name: 'clientId', label: 'Client ID', type: 'text', placeholder: 'Client ID eingeben' },
      { name: 'clientSecret', label: 'Client Secret', type: 'password', placeholder: 'Client Secret eingeben' },
    ],
  },
  airwallex: {
    title: 'Airwallex verbinden',
    permissions: ['Zahlungen verarbeiten', 'Rückerstattungen initiieren'],
    fields: [
      { name: 'apiKey', label: 'API-Schlüssel', type: 'password', placeholder: 'API-Schlüssel eingeben' },
      { name: 'clientId', label: 'Client ID', type: 'text', placeholder: 'Client ID eingeben' },
    ],
  },
  dhl: {
    title: 'DHL verbinden',
    permissions: ['Sendungen tracken', 'Rücksendeetiketten erstellen'],
    fields: [
      { name: 'apiKey', label: 'DHL API Key', type: 'password', placeholder: 'API Key eingeben' },
      { name: 'accountNumber', label: 'Kundennummer', type: 'text', placeholder: '1234567890' },
    ],
  },
  'custom-domain': {
    title: 'Custom Domain verbinden',
    permissions: ['E-Mails über IMAP empfangen', 'E-Mails über SMTP senden'],
    fields: [
      { name: 'email', label: 'E-Mail-Adresse', type: 'email', placeholder: 'support@deine-domain.de' },
      { name: 'imapHost', label: 'IMAP Server', type: 'text', placeholder: 'imap.deine-domain.de' },
      { name: 'smtpHost', label: 'SMTP Server', type: 'text', placeholder: 'smtp.deine-domain.de' },
      { name: 'password', label: 'Passwort', type: 'password', placeholder: 'Passwort eingeben' },
    ],
  },
};

export default function IntegrationSetupModal({ integration, onClose, onConnect }) {
  const [formData, setFormData] = useState({});
  const [loading, setLoading] = useState(false);
  const [imgError, setImgError] = useState(false);
  
  if (!integration) return null;
  
  const setup = setupFields[integration.id] || {
    title: `${integration.name} verbinden`,
    permissions: [],
    fields: [],
  };
  
  const handleSubmit = async () => {
    setLoading(true);
    // Simulate connection
    await new Promise(resolve => setTimeout(resolve, 1500));
    onConnect?.(integration.id, formData);
    setLoading(false);
  };
  
  const renderLogo = () => {
    if (!integration.logo || imgError) {
      return fallbackIcons[integration.id] || fallbackIcons.default;
    }
    return (
      <img 
        src={integration.logo} 
        alt={integration.name} 
        className="w-full h-full object-contain"
        onError={() => setImgError(true)}
      />
    );
  };
  
  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl shadow-2xl max-w-lg w-full max-h-[90vh] overflow-y-auto">
        
        {/* Header */}
        <div className="flex items-center gap-4 p-6 border-b border-gray-200">
          <div className="w-16 h-16 rounded-xl bg-white border border-gray-200 flex items-center justify-center p-2 shadow-sm">
            {renderLogo()}
          </div>
          <div className="flex-1">
            <h3 className="text-xl font-semibold text-gray-900">
              {setup.title}
            </h3>
            <p className="text-sm text-gray-500">
              {integration.description}
            </p>
          </div>
          <button onClick={onClose} className="p-2 hover:bg-gray-100 rounded-lg transition-colors">
            <X className="w-5 h-5 text-gray-400" />
          </button>
        </div>
        
        {/* Content */}
        <div className="p-6">
          
          {/* Form Fields */}
          {setup.fields.map((field) => (
            <div key={field.name} className="mb-4">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                {field.label}
              </label>
              <input
                type={field.type}
                placeholder={field.placeholder}
                value={formData[field.name] || ''}
                onChange={(e) => setFormData({ ...formData, [field.name]: e.target.value })}
                className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-violet-500 focus:border-violet-500 transition-all"
              />
            </div>
          ))}
          
          {/* Permissions Info */}
          {setup.permissions.length > 0 && (
            <div className="p-4 bg-blue-50 rounded-lg border border-blue-200 mb-6">
              <div className="flex items-start gap-3">
                <Info className="w-5 h-5 text-blue-600 flex-shrink-0 mt-0.5" />
                <div className="text-sm text-blue-800">
                  <p className="font-medium mb-1">Berechtigungen</p>
                  <ul className="space-y-1 text-xs">
                    {setup.permissions.map((perm, i) => (
                      <li key={i}>• {perm}</li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          )}
          
        </div>
        
        {/* Footer */}
        <div className="flex items-center justify-end gap-3 p-6 border-t border-gray-200 bg-gray-50 rounded-b-2xl">
          <Button
            variant="outline"
            onClick={onClose}
          >
            Abbrechen
          </Button>
          <Button
            onClick={handleSubmit}
            disabled={loading}
            className="bg-violet-600 hover:bg-violet-700 text-white gap-2"
          >
            {loading ? (
              <>
                <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                Verbinden...
              </>
            ) : (
              <>
                <Link2 className="w-4 h-4" />
                Verbinden
              </>
            )}
          </Button>
        </div>
        
      </div>
    </div>
  );
}