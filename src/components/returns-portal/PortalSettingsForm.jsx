import React, { useState } from 'react';
import { Upload, FileText, Shield, RotateCcw, Plus, Check, Lightbulb, Image as ImageIcon, Save } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';

const COLOR_PRESETS = [
  { name: 'Blau', value: '#3B82F6' },
  { name: 'Lila', value: '#8B5CF6' },
  { name: 'Grün', value: '#10B981' },
  { name: 'Orange', value: '#F59E0B' },
  { name: 'Rot', value: '#EF4444' },
  { name: 'Schwarz', value: '#1F2937' },
];

const BACKGROUND_PRESETS = [
  { name: 'Minimal', thumb: '⬜', url: '' },
  { name: 'Gradient', thumb: '🎨', url: 'https://images.unsplash.com/photo-1557682250-33bd709cbe85?w=1200' },
  { name: 'Nature', thumb: '🌿', url: 'https://images.unsplash.com/photo-1518531933037-91b2f5f229cc?w=1200' },
];

export default function PortalSettingsForm({ settings = {}, onChange, onSave }) {
  const [localSettings, setLocalSettings] = useState({
    subdomain: settings.subdomain || 'mein-shop',
    logo_url: settings.logo_url || '',
    primary_color: settings.primary_color || '#3B82F6',
    background_image_url: settings.background_image_url || '',
    footer_links: settings.footer_links || {
      imprint: '',
      privacy: '',
      cancellation: '',
    },
  });
  const [showCustomColor, setShowCustomColor] = useState(false);
  const [showCustomBg, setShowCustomBg] = useState(false);

  const updateSetting = (key, value) => {
    const updated = { ...localSettings, [key]: value };
    setLocalSettings(updated);
    onChange?.(updated);
  };

  const updateFooterLink = (key, value) => {
    const updated = {
      ...localSettings,
      footer_links: { ...localSettings.footer_links, [key]: value },
    };
    setLocalSettings(updated);
    onChange?.(updated);
  };

  return (
    <div className="h-full flex flex-col bg-white rounded-xl border border-gray-200 overflow-hidden">
      {/* Scrollable Content */}
      <div className="flex-1 overflow-y-auto p-5 space-y-8">
        
        {/* Section: Shop-Identität */}
        <div className="space-y-4">
          <div>
            <h3 className="text-base font-semibold text-gray-900 mb-1">🏠 Shop-Identität</h3>
            <p className="text-sm text-gray-500">Logo und Subdomain für dein Portal</p>
          </div>

          <div className="bg-gray-50 rounded-xl p-5 space-y-5">
            {/* Logo Upload Area */}
            <div className="flex items-start gap-4">
              <div className="relative">
                {localSettings.logo_url ? (
                  <div className="w-20 h-20 rounded-xl border-2 border-gray-200 overflow-hidden bg-white flex items-center justify-center">
                    <img
                      src={localSettings.logo_url}
                      alt="Logo"
                      className="w-full h-full object-contain p-2"
                    />
                  </div>
                ) : (
                  <div className="w-20 h-20 rounded-xl border-2 border-dashed border-gray-300 bg-white flex flex-col items-center justify-center text-gray-400 hover:border-violet-400 hover:text-violet-500 transition-colors cursor-pointer">
                    <Upload className="w-5 h-5 mb-1" />
                    <span className="text-xs">Logo</span>
                  </div>
                )}
              </div>
              <div className="flex-1 pt-1">
                <div className="font-medium text-gray-900">{localSettings.subdomain}</div>
                <div className="text-sm text-gray-500">.retoure-anmelden.de</div>
                <button className="mt-2 text-xs text-violet-600 hover:text-violet-700 font-medium">
                  ✏️ Subdomain ändern
                </button>
              </div>
            </div>

            {/* Logo Input */}
            <div className="space-y-2">
              <div className="flex gap-2">
                <Button variant="outline" size="sm" className="text-xs gap-1.5">
                  <Upload className="w-3.5 h-3.5" />
                  Logo hochladen
                </Button>
                <span className="text-gray-400 text-sm self-center">oder</span>
              </div>
              <Input
                placeholder="https://dein-shop.de/logo.png"
                value={localSettings.logo_url}
                onChange={(e) => updateSetting('logo_url', e.target.value)}
                className="text-sm"
              />
            </div>
          </div>
        </div>

        {/* Section: Erscheinungsbild */}
        <div className="space-y-4">
          <div>
            <h3 className="text-base font-semibold text-gray-900 mb-1">🎨 Erscheinungsbild</h3>
            <p className="text-sm text-gray-500">Farben und Hintergrund anpassen</p>
          </div>

          {/* Color Scheme */}
          <div className="space-y-3">
            <label className="text-sm font-medium text-gray-700">Farbschema</label>
            <div className="bg-gray-50 rounded-xl p-4">
              <div className="flex flex-wrap gap-3 mb-3">
                {COLOR_PRESETS.map((color) => (
                  <button
                    key={color.value}
                    onClick={() => {
                      updateSetting('primary_color', color.value);
                      setShowCustomColor(false);
                    }}
                    className={`w-10 h-10 rounded-full transition-all ${
                      localSettings.primary_color === color.value
                        ? 'ring-2 ring-violet-500 ring-offset-2 scale-110'
                        : 'hover:scale-110'
                    }`}
                    style={{ backgroundColor: color.value }}
                    title={color.name}
                  />
                ))}
                <button
                  onClick={() => setShowCustomColor(!showCustomColor)}
                  className={`w-10 h-10 rounded-full border-2 border-dashed flex items-center justify-center transition-all ${
                    showCustomColor
                      ? 'border-violet-400 text-violet-500'
                      : 'border-gray-300 text-gray-400 hover:border-gray-400'
                  }`}
                >
                  <Plus className="w-4 h-4" />
                </button>
              </div>
              {showCustomColor && (
                <div className="flex items-center gap-2 pt-2 border-t border-gray-200">
                  <span className="text-xs text-gray-500">Eigene Farbe:</span>
                  <Input
                    value={localSettings.primary_color}
                    onChange={(e) => updateSetting('primary_color', e.target.value)}
                    className="w-28 text-sm font-mono"
                    placeholder="#3B82F6"
                  />
                  <div
                    className="w-8 h-8 rounded-lg border border-gray-200"
                    style={{ backgroundColor: localSettings.primary_color }}
                  />
                </div>
              )}
            </div>
          </div>

          {/* Background Image */}
          <div className="space-y-3">
            <label className="text-sm font-medium text-gray-700">Hintergrundbild</label>
            <div className="bg-gray-50 rounded-xl p-4">
              <div className="grid grid-cols-4 gap-3 mb-3">
                {BACKGROUND_PRESETS.map((bg) => (
                  <button
                    key={bg.name}
                    onClick={() => {
                      updateSetting('background_image_url', bg.url);
                      setShowCustomBg(false);
                    }}
                    className={`relative aspect-square rounded-xl border-2 overflow-hidden transition-all ${
                      localSettings.background_image_url === bg.url
                        ? 'border-violet-500 ring-2 ring-violet-200'
                        : 'border-gray-200 hover:border-gray-300'
                    }`}
                  >
                    <div className="w-full h-full bg-white flex items-center justify-center text-2xl">
                      {bg.thumb}
                    </div>
                    <span className="absolute bottom-1 left-1 right-1 text-[10px] text-gray-600 truncate">
                      {bg.name}
                    </span>
                    {localSettings.background_image_url === bg.url && (
                      <div className="absolute top-1 right-1 w-5 h-5 bg-violet-500 rounded-full flex items-center justify-center">
                        <Check className="w-3 h-3 text-white" />
                      </div>
                    )}
                  </button>
                ))}
                <button
                  onClick={() => setShowCustomBg(!showCustomBg)}
                  className={`aspect-square rounded-xl border-2 border-dashed flex flex-col items-center justify-center gap-1 transition-all ${
                    showCustomBg
                      ? 'border-violet-400 text-violet-500'
                      : 'border-gray-300 text-gray-400 hover:border-gray-400 hover:text-gray-500'
                  }`}
                >
                  <ImageIcon className="w-5 h-5" />
                  <span className="text-[10px]">Eigenes</span>
                </button>
              </div>
              {showCustomBg && (
                <div className="pt-3 border-t border-gray-200">
                  <Input
                    placeholder="https://images.unsplash.com/..."
                    value={localSettings.background_image_url}
                    onChange={(e) => updateSetting('background_image_url', e.target.value)}
                    className="text-sm"
                  />
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Section: Rechtliche Seiten */}
        <div className="space-y-4">
          <div>
            <h3 className="text-base font-semibold text-gray-900 mb-1">🔗 Rechtliche Seiten</h3>
            <p className="text-sm text-gray-500">Diese Links erscheinen im Footer des Portals</p>
          </div>

          <div className="space-y-4">
            {/* Impressum */}
            <div className="space-y-2">
              <div className="flex items-center gap-2 text-sm font-medium text-gray-700">
                <FileText className="w-4 h-4 text-gray-400" />
                Impressum
              </div>
              <Input
                placeholder="https://dein-shop.de/impressum"
                value={localSettings.footer_links.imprint}
                onChange={(e) => updateFooterLink('imprint', e.target.value)}
                className="text-sm"
              />
            </div>

            {/* Datenschutz */}
            <div className="space-y-2">
              <div className="flex items-center gap-2 text-sm font-medium text-gray-700">
                <Shield className="w-4 h-4 text-gray-400" />
                Datenschutz
              </div>
              <Input
                placeholder="https://dein-shop.de/datenschutz"
                value={localSettings.footer_links.privacy}
                onChange={(e) => updateFooterLink('privacy', e.target.value)}
                className="text-sm"
              />
            </div>

            {/* Widerruf */}
            <div className="space-y-2">
              <div className="flex items-center gap-2 text-sm font-medium text-gray-700">
                <RotateCcw className="w-4 h-4 text-gray-400" />
                Widerrufsrecht
              </div>
              <Input
                placeholder="https://dein-shop.de/widerruf"
                value={localSettings.footer_links.cancellation}
                onChange={(e) => updateFooterLink('cancellation', e.target.value)}
                className="text-sm"
              />
            </div>
          </div>

          {/* Hint */}
          <div className="flex items-start gap-2 text-sm text-gray-500 bg-amber-50 rounded-lg p-3">
            <Lightbulb className="w-4 h-4 text-amber-500 mt-0.5 shrink-0" />
            <span>Leere Felder werden im Portal nicht angezeigt.</span>
          </div>
        </div>
      </div>

      {/* Save Button - Fixed at bottom */}
      <div className="p-4 border-t border-gray-200 bg-gray-50 flex justify-end">
        <button
          type="button"
          onClick={onSave}
          style={{
            display: 'inline-flex', alignItems: 'center', gap: 6,
            height: 32, padding: '0 12px',
            fontSize: 12, fontWeight: 500,
            color: '#FFFFFF',
            background: '#6366F1',
            border: 'none', borderRadius: 6,
            cursor: 'pointer',
            boxShadow: '0 1px 2px rgba(99,102,241,0.25)',
            transition: 'background 120ms ease',
          }}
          onMouseEnter={(e) => (e.currentTarget.style.background = '#4F46E5')}
          onMouseLeave={(e) => (e.currentTarget.style.background = '#6366F1')}
        >
          <Save size={14} strokeWidth={1.8} />
          Speichern
        </button>
      </div>
    </div>
  );
}