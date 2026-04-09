import React from 'react';
import { useNavigate } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import ReturnsSubTabs from '@/components/returns/ReturnsSubTabs';
import PortalSettingsForm from '@/components/returns-portal/PortalSettingsForm';
import PortalLivePreview from '@/components/returns-portal/PortalLivePreview';
import { Copy, Check } from 'lucide-react';

export default function ReturnsPortal() {
  const navigate = useNavigate();
  const [copied, setCopied] = React.useState(false);

  const handleTabChange = (key) => {
    const map = {
      overview: 'Returns',
      sheet: 'ReturnsPortalDashboard',
      analytics: 'ReturnsAnalytics',
      settings: 'ReturnsSettings',
    };
    navigate(createPageUrl(map[key]));
  };

  const subdomain = 'airwell-technology';
  const fullUrl = `${subdomain}.retoure-anmelden.de`;

  const handleCopy = () => {
    navigator.clipboard.writeText(`https://${fullUrl}`);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2 text-sm">
          <span className="text-gray-500">Retourenportal</span>
          <span className="text-gray-400">›</span>
          <span className="font-medium text-gray-900">Retoure airwell-technology</span>
        </div>
        <div className="flex items-center gap-2">
          <a 
            href={`https://${fullUrl}`} 
            target="_blank" 
            rel="noopener noreferrer"
            className="text-sm text-violet-600 hover:text-violet-700 font-medium"
          >
            {fullUrl}
          </a>
          <button
            onClick={handleCopy}
            className="p-1.5 hover:bg-gray-100 rounded-lg transition-colors"
          >
            {copied ? (
              <Check className="w-4 h-4 text-green-500" />
            ) : (
              <Copy className="w-4 h-4 text-gray-400" />
            )}
          </button>
        </div>
      </div>

      {/* Tabs */}
      <ReturnsSubTabs activeKey="sheet" onChange={handleTabChange} />

      {/* Main Content - 2 Column Layout */}
      <div className="flex gap-6 items-start">
        {/* Settings Form - Left */}
        <div className="w-[45%] min-w-[400px]">
          <PortalSettingsForm />
        </div>

        {/* Live Preview - Right (Sticky) */}
        <div className="flex-1 sticky top-6">
          <PortalLivePreview />
        </div>
      </div>
    </div>
  );
}