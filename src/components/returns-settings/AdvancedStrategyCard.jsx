import React, { useState } from 'react';
import { Zap, ChevronRight, Sparkles } from 'lucide-react';
import { createPageUrl } from '@/utils';

export default function AdvancedStrategyCard() {
  const [isEnabled] = useState(false);
  const [selectedStrategy] = useState('classic');
  
  return (
    <button
      onClick={() => window.location.href = createPageUrl('ReturnsSettingsStrategy')}
      className="group relative rounded-xl border-2 border-violet-400 p-5 text-left transition-all hover:border-violet-500 hover:shadow-xl bg-gradient-to-br from-violet-50 via-purple-50 to-white shadow-lg"
    >
      {/* Glow Effect */}
      <div className="absolute inset-0 rounded-xl bg-gradient-to-br from-violet-400/20 to-purple-400/20 blur-xl opacity-50 group-hover:opacity-75 transition-opacity" />
      
      {/* Header */}
      <div className="relative flex items-start justify-between mb-3">
        <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-violet-500 to-purple-600 flex items-center justify-center shadow-md">
          <Zap className="w-5 h-5 text-white" />
        </div>
        
        {/* Status Indicator */}
        {isEnabled ? (
          <div className="flex items-center gap-1.5 text-xs font-medium text-green-600">
            <div className="w-1.5 h-1.5 rounded-full bg-green-500" />
            {selectedStrategy === 'partial-refund' ? 'Partial Refund aktiv' : 'Klassisch aktiv'}
          </div>
        ) : (
          <div className="flex items-center gap-1.5 text-xs font-medium text-gray-400">
            <div className="w-1.5 h-1.5 rounded-full bg-gray-300" />
            Nicht eingerichtet
          </div>
        )}
      </div>
      
      {/* Title */}
      <h3 className="font-semibold text-gray-900 mb-1 group-hover:text-violet-700 transition-colors">
        Erweiterte Retouren-Strategien
      </h3>
      
      {/* Description */}
      <p className="text-sm text-gray-500 mb-4 line-clamp-2">
        Wähle zwischen klassischen Retouren oder intelligenten Partial-Refund Angeboten.
      </p>
      
      {/* Tags + Arrow */}
      <div className="relative flex items-center justify-between">
        <div className="flex flex-wrap gap-1.5">
          <span className="px-2 py-0.5 rounded-md bg-white/80 border border-violet-200 text-xs text-violet-700 font-medium">
            Klassisch
          </span>
          <span className="px-2 py-0.5 rounded-md bg-white/80 border border-violet-200 text-xs text-violet-700 font-medium">
            Partial Refund
          </span>
        </div>
        <ChevronRight className="w-4 h-4 text-violet-500 group-hover:translate-x-0.5 transition-all" />
      </div>
    </button>
  );
}