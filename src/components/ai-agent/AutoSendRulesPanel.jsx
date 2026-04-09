import React from "react";
import { Zap, Settings, Send, Target, Info } from "lucide-react";

const Toggle = ({ checked, onChange }) => (
  <label className="relative inline-flex items-center cursor-pointer">
    <input 
      type="checkbox" 
      checked={checked}
      onChange={(e) => onChange(e.target.checked)}
      className="sr-only peer"
    />
    <div className="w-11 h-6 bg-gray-300 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-violet-100 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-gradient-to-r peer-checked:from-violet-600 peer-checked:to-purple-600" />
  </label>
);

export default function AutoSendRulesPanel({ 
  useCustomRules, 
  setUseCustomRules,
  sopAutoSendEnabled,
  setSopAutoSendEnabled,
  sopConfidenceThreshold,
  setSopConfidenceThreshold,
  globalAutoSend = true,
  globalThreshold = 90,
}) {
  return (
    <div className="p-5 bg-gradient-to-br from-violet-50 to-purple-50 rounded-xl border-2 border-violet-200">
      
      {/* Header */}
      <div className="flex items-center gap-3 mb-4">
        <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-violet-600 to-purple-600 flex items-center justify-center shadow-lg">
          <Zap className="w-5 h-5 text-white" />
        </div>
        <div className="flex-1">
          <h4 className="font-semibold text-gray-900">Auto-Send Regeln</h4>
          <p className="text-xs text-gray-600">Für dieses SOP</p>
        </div>
      </div>
      
      {/* Global vs Custom Toggle */}
      <div className="mb-4">
        <div className="flex items-center justify-between p-3 bg-white rounded-lg border border-violet-200">
          <div className="flex items-center gap-2">
            <Settings className="w-4 h-4 text-gray-400" />
            <div>
              <div className="text-sm font-medium text-gray-900">
                {useCustomRules ? 'Custom Regeln' : 'Globale Regeln'}
              </div>
              <div className="text-xs text-gray-500">
                {useCustomRules ? 'Eigene Einstellungen für dieses SOP' : 'Nutzt Regeln aus "Regeln"-Tab'}
              </div>
            </div>
          </div>
          
          <Toggle checked={useCustomRules} onChange={setUseCustomRules} />
        </div>
      </div>
      
      {/* Custom Rules Section (nur wenn aktiviert) */}
      {useCustomRules && (
        <div className="space-y-4 animate-in slide-in-from-top-2 duration-200">
          
          {/* Auto-Send Toggle für dieses SOP */}
          <div className="p-4 bg-white rounded-lg border border-violet-200">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <Send className="w-4 h-4 text-violet-600" />
                <span className="text-sm font-medium text-gray-900">Auto-Send</span>
              </div>
              
              <Toggle checked={sopAutoSendEnabled} onChange={setSopAutoSendEnabled} />
            </div>
            
            <p className="text-xs text-gray-600">
              {sopAutoSendEnabled 
                ? 'Agent darf Antworten selbst senden' 
                : 'Agent erstellt nur Entwürfe'}
            </p>
          </div>
          
          {/* Confidence Threshold für dieses SOP */}
          {sopAutoSendEnabled && (
            <div className="p-4 bg-white rounded-lg border border-violet-200 animate-in slide-in-from-top-2 duration-200">
              
              <div className="flex items-center gap-2 mb-3">
                <Target className="w-4 h-4 text-violet-600" />
                <span className="text-sm font-medium text-gray-900">Confidence-Schwelle</span>
              </div>
              
              {/* Big Value */}
              <div className="text-center mb-3">
                <div className="text-4xl font-bold bg-gradient-to-r from-violet-600 to-purple-600 bg-clip-text text-transparent">
                  {sopConfidenceThreshold}%
                </div>
              </div>
              
              {/* Slider */}
              <input
                type="range"
                min="50"
                max="100"
                step="5"
                value={sopConfidenceThreshold}
                onChange={(e) => setSopConfidenceThreshold(parseInt(e.target.value))}
                className="w-full h-2 rounded-full appearance-none cursor-pointer mb-2"
                style={{
                  background: `linear-gradient(to right, 
                    rgb(139, 92, 246) 0%, 
                    rgb(139, 92, 246) ${((sopConfidenceThreshold - 50) / 50) * 100}%, 
                    rgb(229, 231, 235) ${((sopConfidenceThreshold - 50) / 50) * 100}%, 
                    rgb(229, 231, 235) 100%)`
                }}
              />
              
              <div className="flex justify-between text-xs text-gray-500">
                <span>50%</span>
                <span>100%</span>
              </div>
              
              <div className="mt-3 text-xs text-gray-600">
                Auto-Send nur bei Konfidenz ab {sopConfidenceThreshold}%
              </div>
            </div>
          )}
          
          {/* Info Box */}
          <div className="flex items-start gap-2 p-3 bg-blue-50 rounded-lg border border-blue-200">
            <Info className="w-4 h-4 text-blue-600 flex-shrink-0 mt-0.5" />
            <p className="text-xs text-blue-800">
              Diese Einstellungen gelten <strong>nur für dieses SOP</strong> und überschreiben die globalen Regeln.
            </p>
          </div>
          
        </div>
      )}
      
      {/* Global Rules Info (wenn nicht custom) */}
      {!useCustomRules && (
        <div className="flex items-start gap-2 p-3 bg-white rounded-lg border border-violet-200">
          <Info className="w-4 h-4 text-violet-600 flex-shrink-0 mt-0.5" />
          <div className="text-xs text-violet-800">
            <p className="mb-1">Nutzt globale Regeln aus dem <strong>"Regeln"</strong>-Tab:</p>
            <ul className="space-y-1">
              <li>Auto-Send: <strong>{globalAutoSend ? 'Aktiviert' : 'Deaktiviert'}</strong></li>
              <li>Schwelle: <strong>{globalThreshold}%</strong></li>
            </ul>
          </div>
        </div>
      )}
      
    </div>
  );
}