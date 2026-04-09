import React, { useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import ReturnsSubTabs from '@/components/returns/ReturnsSubTabs';
import PortalPreviewContent from '@/components/returns-portal/PortalPreviewContent';
import { base44 } from '@/api/base44Client';
import { toast } from 'sonner';
import {
  Save, Upload, FileText, Shield, RotateCcw, Plus, Check, Lightbulb,
  Image as ImageIcon, Eye, RefreshCw, ExternalLink, Maximize2,
  Globe, Home, Palette, Edit2, Leaf, Loader2, ChevronLeft, ChevronRight,
  RotateCw, Lock, Star, MoreVertical, Signal, Wifi, Battery,
  Package, Info, CheckCircle, Download, Ruler, ThumbsDown, Heart, Box, Wrench, HelpCircle
} from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';

const COLOR_PRESETS = [
  { id: 'blue', value: '#3B82F6' },
  { id: 'purple', value: '#8B5CF6' },
  { id: 'green', value: '#10B981' },
  { id: 'orange', value: '#F59E0B' },
  { id: 'red', value: '#EF4444' },
  { id: 'black', value: '#1F2937' },
];

const BACKGROUND_PRESETS = [
  { id: 'minimal', name: 'Minimal', gradient: 'from-gray-50 to-gray-100' },
  { id: 'beach', name: 'Beach', image: 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=800&q=80' },
  { id: 'forest', name: 'Forest', image: 'https://images.unsplash.com/photo-1448375240586-882707db888b?w=800&q=80' },
  { id: 'abstract', name: 'Abstract', image: 'https://images.unsplash.com/photo-1557683316-973673baf926?w=800&q=80' },
];

const PORTAL_SETTINGS_KEY = 'returns_portal_settings';

const loadSettings = () => {
  try {
    const saved = localStorage.getItem(PORTAL_SETTINGS_KEY);
    if (saved) return JSON.parse(saved);
  } catch (e) {
    console.error('Failed to load portal settings:', e);
  }
  return null;
};

const saveSettingsToStorage = (settings) => {
  try {
    localStorage.setItem(PORTAL_SETTINGS_KEY, JSON.stringify(settings));
  } catch (e) {
    console.error('Failed to save portal settings:', e);
  }
};

export default function ReturnsPortalDashboard() {
  const navigate = useNavigate();
  
  // Load saved settings on mount
  const savedSettings = loadSettings();
  
  // Settings State
  const [subdomain, setSubdomain] = useState(savedSettings?.subdomain || 'mein-shop');
  const [logoPreview, setLogoPreview] = useState(savedSettings?.logoPreview || null);
  const [logoFile, setLogoFile] = useState(null);
  const [primaryColor, setPrimaryColor] = useState(savedSettings?.primaryColor || '#3B82F6');
  const [backgroundStyle, setBackgroundStyle] = useState(savedSettings?.backgroundStyle || 'minimal');
  const [customBackground, setCustomBackground] = useState(savedSettings?.customBackground || null);
  const [impressum, setImpressum] = useState(savedSettings?.impressum || '');
  const [datenschutz, setDatenschutz] = useState(savedSettings?.datenschutz || '');
  const [widerruf, setWiderruf] = useState(savedSettings?.widerruf || '');
  
  const [hasChanges, setHasChanges] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [isUploadingLogo, setIsUploadingLogo] = useState(false);
  const [showCustomColor, setShowCustomColor] = useState(false);
  const [previewMode, setPreviewMode] = useState('desktop');
  
  const logoInputRef = useRef(null);
  const bgInputRef = useRef(null);

  const handleTabChange = (key) => {
    const map = {
      overview: 'Returns',
      sheet: 'ReturnsPortalDashboard',
      analytics: 'ReturnsAnalytics',
      settings: 'ReturnsSettings',
    };
    navigate(createPageUrl(map[key]));
  };

  // Logo Upload Handler
  const handleLogoUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    
    // Validate file
    if (!['image/png', 'image/jpeg', 'image/svg+xml'].includes(file.type)) {
      toast.error('Nur PNG, JPG oder SVG erlaubt');
      return;
    }
    if (file.size > 2 * 1024 * 1024) {
      toast.error('Datei zu groß (max. 2MB)');
      return;
    }
    
    setLogoFile(file);
    
    // Create preview
    const reader = new FileReader();
    reader.onloadend = () => {
      setLogoPreview(reader.result);
      setHasChanges(true);
    };
    reader.readAsDataURL(file);
  };

  // Background Upload Handler
  const handleBackgroundUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    
    const reader = new FileReader();
    reader.onloadend = () => {
      setCustomBackground(reader.result);
      setBackgroundStyle('custom');
      setHasChanges(true);
    };
    reader.readAsDataURL(file);
  };

  // Save Handler
  const handleSave = async () => {
    setIsSaving(true);
    
    try {
      let uploadedLogoUrl = logoPreview;
      
      // Upload logo if file exists
      if (logoFile) {
        setIsUploadingLogo(true);
        const { file_url } = await base44.integrations.Core.UploadFile({ file: logoFile });
        uploadedLogoUrl = file_url;
        setIsUploadingLogo(false);
      }
      
      // Save to localStorage
      saveSettingsToStorage({
        subdomain,
        logoPreview: uploadedLogoUrl,
        primaryColor,
        backgroundStyle,
        customBackground,
        impressum,
        datenschutz,
        widerruf,
      });
      
      setLogoPreview(uploadedLogoUrl);
      toast.success('Einstellungen gespeichert');
      setHasChanges(false);
      setLogoFile(null);
    } catch (error) {
      console.error('Save error:', error);
      toast.error('Fehler beim Speichern');
    } finally {
      setIsSaving(false);
      setIsUploadingLogo(false);
    }
  };

  const markChanged = () => setHasChanges(true);

  return (
    <div className="space-y-6">
      {/* Header with Save Button */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Portal</h1>
          <p className="text-sm text-slate-500">Gestalte dein Retourenportal</p>
        </div>
        
        {/* SAVE BUTTON - Prominent */}
        <Button
          onClick={handleSave}
          disabled={!hasChanges || isSaving}
          className={`flex items-center gap-2 px-6 py-3 rounded-lg font-semibold transition-all ${
            hasChanges
              ? 'bg-violet-600 hover:bg-violet-700 text-white shadow-lg hover:shadow-xl'
              : 'bg-gray-200 text-gray-400 cursor-not-allowed'
          }`}
        >
          {isSaving ? (
            <>
              <Loader2 className="w-5 h-5 animate-spin" />
              Speichert...
            </>
          ) : (
            <>
              <Save className="w-5 h-5" />
              Änderungen speichern
            </>
          )}
        </Button>
      </div>

      {/* Tabs */}
      <ReturnsSubTabs activeKey="sheet" onChange={handleTabChange} />

      {/* Main Content - 2 Column Layout */}
      <div className="grid grid-cols-2 gap-6">
        
        {/* Left Column - Settings */}
        <div className="space-y-6">
          
          {/* Shop-Identität */}
          <div className="bg-white rounded-xl border border-gray-200 p-6">
            <div className="flex items-center gap-2 mb-1">
              <Home className="w-5 h-5 text-gray-600" />
              <h3 className="text-base font-bold text-gray-900">Shop-Identität</h3>
            </div>
            <p className="text-sm text-gray-500 mb-6">Logo und Subdomain für dein Portal</p>
            
            {/* Logo Upload */}
            <div className="flex items-start gap-4 mb-4">
              {/* Logo Preview Box - Clickable */}
              <label className="w-24 h-24 rounded-xl border-2 border-dashed border-gray-300 flex items-center justify-center bg-gray-50 relative overflow-hidden cursor-pointer hover:border-violet-400 hover:bg-violet-50 transition-colors">
                {logoPreview ? (
                  <img src={logoPreview} alt="Logo" className="w-full h-full object-contain p-2" />
                ) : (
                  <div className="text-center">
                    <Upload className="w-6 h-6 text-gray-400 mx-auto mb-1" />
                    <span className="text-xs text-gray-500">Logo</span>
                  </div>
                )}
                <input
                  type="file"
                  accept="image/png, image/jpeg, image/svg+xml"
                  onChange={handleLogoUpload}
                  className="hidden"
                />
              </label>
              
              {/* Upload Info - Shows connected Shopify domain */}
              <div className="flex-1">
                <div className="font-semibold text-gray-900 mb-0.5">{subdomain}</div>
                <div className="text-sm text-gray-500">.retoure-anmelden.de</div>
                <div className="text-xs text-gray-400 mt-1">Verbunden mit Shopify</div>
              </div>
            </div>
            
            {/* URL Input Alternative */}
            <div className="flex items-center gap-2 mb-2">
              <span className="text-sm text-gray-500">oder URL:</span>
              <Input
                placeholder="https://dein-shop.de/logo.png"
                className="flex-1 text-sm"
                onChange={(e) => {
                  if (e.target.value) {
                    setLogoPreview(e.target.value);
                    markChanged();
                  }
                }}
              />
            </div>
            <p className="text-xs text-gray-500">PNG, JPG oder SVG. Max. 2MB. Empfohlen: 200x200px</p>
          </div>
          
          {/* Erscheinungsbild */}
          <div className="bg-white rounded-xl border border-gray-200 p-6">
            <div className="flex items-center gap-2 mb-1">
              <Palette className="w-5 h-5 text-gray-600" />
              <h3 className="text-base font-bold text-gray-900">Erscheinungsbild</h3>
            </div>
            <p className="text-sm text-gray-500 mb-6">Farben und Hintergrund anpassen</p>
            
            {/* Farbschema */}
            <div className="mb-6">
              <label className="text-sm font-semibold text-gray-900 mb-3 block">Farbschema</label>
              <div className="flex items-center gap-2 flex-wrap">
                {COLOR_PRESETS.map((color) => (
                  <button
                    key={color.id}
                    onClick={() => {
                      setPrimaryColor(color.value);
                      setShowCustomColor(false);
                      markChanged();
                    }}
                    className={`w-12 h-12 rounded-full transition-all ${
                      primaryColor === color.value
                        ? 'ring-4 ring-violet-600 ring-offset-2 scale-110'
                        : 'hover:scale-105'
                    }`}
                    style={{ backgroundColor: color.value }}
                  />
                ))}
                
                {/* Custom Color */}
                <div className="relative">
                  <button
                    onClick={() => setShowCustomColor(!showCustomColor)}
                    className={`w-12 h-12 rounded-full border-2 border-dashed flex items-center justify-center transition-all ${
                      showCustomColor ? 'border-violet-400 text-violet-500' : 'border-gray-300 text-gray-400 hover:border-gray-400'
                    }`}
                  >
                    <Plus className="w-5 h-5" />
                  </button>
                  {showCustomColor && (
                    <input
                      type="color"
                      value={primaryColor}
                      onChange={(e) => {
                        setPrimaryColor(e.target.value);
                        markChanged();
                      }}
                      className="absolute inset-0 opacity-0 cursor-pointer w-full h-full"
                    />
                  )}
                </div>
              </div>
            </div>
            
            {/* Hintergrundbild */}
            <div>
              <label className="text-sm font-semibold text-gray-900 mb-3 block">Hintergrundbild</label>
              <div className="grid grid-cols-5 gap-2">
                {BACKGROUND_PRESETS.map((bg) => (
                  <button
                    key={bg.id}
                    onClick={() => {
                      setBackgroundStyle(bg.id);
                      markChanged();
                    }}
                    className={`relative aspect-[4/3] rounded-lg border-2 transition-all overflow-hidden ${
                      backgroundStyle === bg.id
                        ? 'border-violet-600 ring-2 ring-violet-200'
                        : 'border-gray-200 hover:border-gray-300'
                    }`}
                  >
                    {bg.image ? (
                      <img src={bg.image} alt={bg.name} className="absolute inset-0 w-full h-full object-cover" />
                    ) : (
                      <div className={`absolute inset-0 bg-gradient-to-br ${bg.gradient}`} />
                    )}
                    {backgroundStyle === bg.id && (
                      <div className="absolute top-1 right-1 w-4 h-4 bg-violet-600 rounded-full flex items-center justify-center">
                        <Check className="w-2.5 h-2.5 text-white" />
                      </div>
                    )}
                    <div className="absolute bottom-0 left-0 right-0 bg-white/90 backdrop-blur-sm p-1 text-center">
                      <span className="text-[10px] font-medium text-gray-900">{bg.name}</span>
                    </div>
                  </button>
                ))}
                
                {/* Custom Background */}
                <button
                  onClick={() => bgInputRef.current?.click()}
                  className={`relative aspect-[4/3] rounded-lg border-2 transition-all overflow-hidden ${
                    backgroundStyle === 'custom'
                      ? 'border-violet-600 ring-2 ring-violet-200'
                      : 'border-dashed border-gray-300 hover:border-gray-400'
                  }`}
                >
                  {customBackground ? (
                    <img src={customBackground} alt="Custom" className="absolute inset-0 w-full h-full object-cover" />
                  ) : (
                    <div className="absolute inset-0 bg-gray-50 flex items-center justify-center">
                      <ImageIcon className="w-5 h-5 text-gray-400" />
                    </div>
                  )}
                  {backgroundStyle === 'custom' && (
                    <div className="absolute top-1 right-1 w-4 h-4 bg-violet-600 rounded-full flex items-center justify-center">
                      <Check className="w-2.5 h-2.5 text-white" />
                    </div>
                  )}
                  <div className="absolute bottom-0 left-0 right-0 bg-white/90 backdrop-blur-sm p-1 text-center">
                    <span className="text-[10px] font-medium text-gray-900">Eigenes</span>
                  </div>
                  <input
                    ref={bgInputRef}
                    type="file"
                    accept="image/*"
                    onChange={handleBackgroundUpload}
                    className="hidden"
                  />
                </button>
              </div>
            </div>
          </div>
          
          {/* Rechtliche Seiten */}
          <div className="bg-white rounded-xl border border-gray-200 p-6">
            <div className="flex items-center gap-2 mb-1">
              <FileText className="w-5 h-5 text-gray-600" />
              <h3 className="text-base font-bold text-gray-900">Rechtliche Seiten</h3>
            </div>
            <p className="text-sm text-gray-500 mb-6">Diese Links erscheinen im Footer des Portals</p>
            
            <div className="space-y-4">
              {/* Impressum */}
              <div>
                <label className="flex items-center gap-2 text-sm font-medium text-gray-700 mb-2">
                  <FileText className="w-4 h-4 text-gray-500" />
                  Impressum
                </label>
                <Input
                  type="url"
                  value={impressum}
                  onChange={(e) => { setImpressum(e.target.value); markChanged(); }}
                  placeholder="https://dein-shop.de/impressum"
                  className="text-sm"
                />
              </div>
              
              {/* Datenschutz */}
              <div>
                <label className="flex items-center gap-2 text-sm font-medium text-gray-700 mb-2">
                  <Shield className="w-4 h-4 text-gray-500" />
                  Datenschutz
                </label>
                <Input
                  type="url"
                  value={datenschutz}
                  onChange={(e) => { setDatenschutz(e.target.value); markChanged(); }}
                  placeholder="https://dein-shop.de/datenschutz"
                  className="text-sm"
                />
              </div>
              
              {/* Widerruf */}
              <div>
                <label className="flex items-center gap-2 text-sm font-medium text-gray-700 mb-2">
                  <RotateCcw className="w-4 h-4 text-gray-500" />
                  Widerrufsrecht
                </label>
                <Input
                  type="url"
                  value={widerruf}
                  onChange={(e) => { setWiderruf(e.target.value); markChanged(); }}
                  placeholder="https://dein-shop.de/widerruf"
                  className="text-sm"
                />
              </div>
            </div>
            
            {/* Info Banner */}
            <div className="mt-6 flex items-start gap-2 p-3 bg-amber-50 rounded-lg border border-amber-200">
              <Lightbulb className="w-4 h-4 text-amber-600 flex-shrink-0 mt-0.5" />
              <p className="text-xs text-amber-800">
                Leere Felder werden im Portal nicht angezeigt.
              </p>
            </div>
          </div>
          
          {/* SAVE BUTTON - Bottom */}
          <Button
            onClick={handleSave}
            disabled={!hasChanges || isSaving}
            className={`w-full flex items-center justify-center gap-2 px-6 py-3 rounded-lg font-semibold transition-all ${
              hasChanges
                ? 'bg-violet-600 hover:bg-violet-700 text-white shadow-lg hover:shadow-xl'
                : 'bg-gray-200 text-gray-400 cursor-not-allowed'
            }`}
          >
            {isSaving ? (
              <>
                <Loader2 className="w-5 h-5 animate-spin" />
                Speichert...
              </>
            ) : (
              <>
                <Save className="w-5 h-5" />
                Änderungen speichern
              </>
            )}
          </Button>
        </div>
        
        {/* Right Column - Live Preview */}
        <div className="sticky top-6">
          <div className="bg-white rounded-xl border border-gray-200 p-6">
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center gap-2">
                <Eye className="w-5 h-5 text-gray-600" />
                <h3 className="text-base font-bold text-gray-900">Live-Vorschau</h3>
              </div>
              
              <div className="flex items-center gap-2">
                {/* Desktop/Mobile Toggle */}
                <div className="flex items-center gap-1 p-1 bg-gray-100 rounded-lg">
                  <button 
                    onClick={() => setPreviewMode('desktop')}
                    className={`px-3 py-1.5 rounded-md text-xs font-semibold transition-colors ${
                      previewMode === 'desktop' 
                        ? 'bg-white text-gray-900 shadow-sm' 
                        : 'text-gray-600 hover:text-gray-900'
                    }`}
                  >
                    Desktop
                  </button>
                  <button 
                    onClick={() => setPreviewMode('mobile')}
                    className={`px-3 py-1.5 rounded-md text-xs font-semibold transition-colors ${
                      previewMode === 'mobile' 
                        ? 'bg-white text-gray-900 shadow-sm' 
                        : 'text-gray-600 hover:text-gray-900'
                    }`}
                  >
                    Mobil
                  </button>
                </div>
                
                <button className="p-2 hover:bg-gray-100 rounded-lg transition-colors" title="Aktualisieren">
                  <RefreshCw className="w-4 h-4 text-gray-600" />
                </button>
                <button className="p-2 hover:bg-gray-100 rounded-lg transition-colors" title="In neuem Tab öffnen">
                  <ExternalLink className="w-4 h-4 text-gray-600" />
                </button>
                <button className="p-2 hover:bg-gray-100 rounded-lg transition-colors" title="Fullscreen">
                  <Maximize2 className="w-4 h-4 text-gray-600" />
                </button>
              </div>
            </div>
            
            {/* Preview Container */}
            <div className="flex items-center justify-center bg-gradient-to-br from-gray-100 to-gray-200 rounded-xl p-6">
              
              {previewMode === 'desktop' ? (
                /* Desktop Browser Mockup */
                <div className="w-full">
                  <div className="bg-white rounded-lg shadow-2xl overflow-hidden border border-gray-300">
                    
                    {/* Browser Header */}
                    <div className="bg-gray-200 px-3 py-2 flex items-center gap-2">
                      {/* Traffic Lights */}
                      <div className="flex items-center gap-1.5">
                        <div className="w-2.5 h-2.5 rounded-full bg-red-500" />
                        <div className="w-2.5 h-2.5 rounded-full bg-yellow-500" />
                        <div className="w-2.5 h-2.5 rounded-full bg-green-500" />
                      </div>
                      
                      {/* URL Bar */}
                      <div className="flex-1 bg-white rounded px-2 py-1 flex items-center gap-2 ml-2">
                        <Lock className="w-3 h-3 text-green-600" />
                        <span className="text-xs text-gray-600 flex-1 truncate">
                          {subdomain}.retoure-anmelden.de
                        </span>
                      </div>
                    </div>
                    
                    {/* Browser Content */}
                    <div className="h-[480px] relative overflow-hidden">
                      <PortalPreviewContent
                        logoPreview={logoPreview}
                        subdomain={subdomain}
                        primaryColor={primaryColor}
                        backgroundStyle={backgroundStyle}
                        customBackground={customBackground}
                        impressum={impressum}
                        datenschutz={datenschutz}
                        widerruf={widerruf}
                        isMobile={false}
                      />
                    </div>
                  </div>
                </div>
              ) : (
                /* Mobile iPhone Mockup */
                <div className="relative">
                  <div className="relative w-[300px] bg-gray-900 rounded-[3rem] p-3 shadow-2xl">
                    {/* Notch */}
                    <div className="absolute top-0 left-1/2 -translate-x-1/2 w-32 h-7 bg-gray-900 rounded-b-3xl z-10" />
                    
                    {/* Screen */}
                    <div className="relative bg-white rounded-[2.5rem] overflow-hidden">
                      {/* Status Bar */}
                      <div className="absolute top-0 left-0 right-0 h-11 bg-white/80 backdrop-blur z-20 flex items-center justify-between px-8 pt-2">
                        <span className="text-xs font-semibold text-gray-900">9:41</span>
                        <div className="flex items-center gap-1">
                          <Signal className="w-3.5 h-3.5 text-gray-900" />
                          <Wifi className="w-3.5 h-3.5 text-gray-900" />
                          <Battery className="w-5 h-3.5 text-gray-900" />
                        </div>
                      </div>
                      
                      {/* Safari Bar */}
                      <div className="absolute top-11 left-0 right-0 bg-gray-100 px-4 py-2 z-20 border-b border-gray-200">
                        <div className="bg-white rounded-full px-3 py-1.5 flex items-center gap-2 shadow-sm">
                          {logoPreview ? (
                            <img src={logoPreview} alt="Favicon" className="w-3 h-3 object-contain" />
                          ) : (
                            <Globe className="w-3 h-3 text-gray-400" />
                          )}
                          <span className="text-xs text-gray-600 flex-1 truncate">{subdomain}.retoure-anmelden.de</span>
                          <RotateCw className="w-3 h-3 text-gray-400" />
                        </div>
                      </div>
                      
                      {/* Content */}
                      <div className="aspect-[9/19.5] pt-[88px] relative overflow-hidden">
                        <PortalPreviewContent
                          logoPreview={logoPreview}
                          subdomain={subdomain}
                          primaryColor={primaryColor}
                          backgroundStyle={backgroundStyle}
                          customBackground={customBackground}
                          impressum={impressum}
                          datenschutz={datenschutz}
                          widerruf={widerruf}
                          isMobile={true}
                        />
                      </div>
                      
                      {/* Home Indicator */}
                      <div className="absolute bottom-2 left-1/2 -translate-x-1/2 w-32 h-1 bg-gray-900 rounded-full" />
                    </div>
                  </div>
                </div>
              )}
              
            </div>
          </div>
        </div>
        
      </div>
    </div>
  );
}