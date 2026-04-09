import React, { useState } from 'react';
import { Eye, RefreshCw, Monitor, Smartphone } from 'lucide-react';
import PortalPreviewCard from './PortalPreviewCard';

export default function PortalLivePreview() {
  const [viewMode, setViewMode] = useState('desktop');

  return (
    <div className="bg-gray-50 rounded-xl border border-gray-200 p-6">
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <Eye className="w-4 h-4 text-gray-400" />
          <span className="text-sm font-medium text-gray-700">Live-Vorschau</span>
        </div>
        <div className="flex items-center gap-1">
          <button className="p-2 hover:bg-gray-200 rounded-lg transition-colors">
            <RefreshCw className="w-4 h-4 text-gray-400" />
          </button>
          <button
            onClick={() => setViewMode('desktop')}
            className={`p-2 rounded-lg transition-colors ${
              viewMode === 'desktop' ? 'bg-gray-200' : 'hover:bg-gray-200'
            }`}
          >
            <Monitor className={`w-4 h-4 ${viewMode === 'desktop' ? 'text-gray-700' : 'text-gray-400'}`} />
          </button>
          <button
            onClick={() => setViewMode('mobile')}
            className={`p-2 rounded-lg transition-colors ${
              viewMode === 'mobile' ? 'bg-gray-200' : 'hover:bg-gray-200'
            }`}
          >
            <Smartphone className={`w-4 h-4 ${viewMode === 'mobile' ? 'text-gray-700' : 'text-gray-400'}`} />
          </button>
        </div>
      </div>

      {/* Browser Frame */}
      <div
        className={`bg-white rounded-xl border border-gray-200 overflow-hidden transition-all duration-300 mx-auto ${
          viewMode === 'mobile' ? 'max-w-[375px]' : 'w-full'
        }`}
      >
        {/* Browser Chrome */}
        <div className="h-8 bg-gray-100 border-b border-gray-200 flex items-center px-3 gap-1.5">
          <div className="w-3 h-3 rounded-full bg-red-400" />
          <div className="w-3 h-3 rounded-full bg-yellow-400" />
          <div className="w-3 h-3 rounded-full bg-green-400" />
          <div className="flex-1 ml-4">
            <div className="bg-white rounded h-5 px-3 flex items-center max-w-xs">
              <span className="text-[10px] text-gray-400 truncate">airwell-technology.retoure-anmelden.de</span>
            </div>
          </div>
        </div>

        {/* Portal Content */}
        <div
          className="relative bg-cover bg-center"
          style={{
            backgroundImage: 'url(https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=1200)',
            height: viewMode === 'mobile' ? '600px' : '520px',
          }}
        >
          {/* Gradient Overlay */}
          <div className="absolute inset-0 bg-gradient-to-br from-black/20 to-black/5" />

          {/* Portal Card */}
          <div className="absolute inset-0 flex items-center justify-center p-6">
            <PortalPreviewCard />
          </div>
        </div>
      </div>
    </div>
  );
}