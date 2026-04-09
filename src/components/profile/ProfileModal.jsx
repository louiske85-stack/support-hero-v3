import React, { useState, useEffect } from "react";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { base44 } from "@/api/base44Client";
import { 
  User, LogOut, Upload, UserCircle, Loader2, X
} from "lucide-react";

// Input Field Component
const InputField = ({ 
  label, 
  name, 
  value, 
  onChange, 
  placeholder, 
  type = 'text',
  disabled = false 
}) => (
  <div>
    <label className="block text-sm font-medium text-gray-700 mb-2">
      {label}
    </label>
    <input
      type={type}
      name={name}
      value={value}
      onChange={onChange}
      placeholder={placeholder}
      disabled={disabled}
      className={`w-full px-4 py-2.5 border border-gray-200 rounded-xl text-sm outline-none transition-all ${
        disabled 
          ? 'bg-gray-50 text-gray-500 cursor-not-allowed' 
          : 'bg-white focus:border-violet-500 focus:ring-2 focus:ring-violet-500/20'
      }`}
    />
  </div>
);

export default function ProfileModal({ open, onOpenChange, user }) {
  const [formData, setFormData] = useState({
    name: '',
    anzeigename: '',
    position: '',
    telefon: '',
  });
  const [avatarUrl, setAvatarUrl] = useState('');
  const [avatarPreview, setAvatarPreview] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [activeTab, setActiveTab] = useState('profil');

  const initials = (formData.name || user?.full_name || 'U')
    .split(' ')
    .map(n => n[0])
    .join('')
    .toUpperCase()
    .slice(0, 2);

  const memberSince = user?.created_date
    ? new Date(user.created_date).toLocaleDateString('de-DE', {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
      })
    : '-';

  useEffect(() => {
    if (!open) return;
    const load = async () => {
      try {
        const me = await base44.auth.me();
        setFormData({
          name: me?.full_name || '',
          anzeigename: me?.display_name || '',
          position: me?.position || '',
          telefon: me?.phone || '',
        });
        setAvatarUrl(me?.avatar_url || '');
        setAvatarPreview(me?.avatar_url || null);
      } catch (e) {
        // ignore
      }
    };
    load();
  }, [open]);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleAvatarChange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    
    // Preview
    const reader = new FileReader();
    reader.onload = (ev) => setAvatarPreview(ev.target.result);
    reader.readAsDataURL(file);
    
    // Upload
    try {
      const { file_url } = await base44.integrations.Core.UploadFile({ file });
      setAvatarUrl(file_url);
      setAvatarPreview(file_url);
    } catch (e) {
      console.error('Upload failed', e);
    }
  };

  const handleRemoveAvatar = () => {
    setAvatarPreview(null);
    setAvatarUrl('');
  };

  const handleSave = async () => {
    setIsLoading(true);
    try {
      await base44.auth.updateMe({
        full_name: formData.name,
        display_name: formData.anzeigename,
        position: formData.position,
        phone: formData.telefon,
        avatar_url: avatarUrl,
      });
      onOpenChange(false);
    } finally {
      setIsLoading(false);
    }
  };

  const handleLogout = () => {
    base44.auth.logout();
  };

  const navItems = [
    { id: 'profil', label: 'Mein Profil', icon: User },
  ];

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl p-0 overflow-hidden rounded-2xl border-0 gap-0">
        <div className="flex max-h-[85vh]">
          
          {/* === SIDEBAR === */}
          <div className="w-56 bg-gray-50 border-r border-gray-100 p-5 flex flex-col">
            
            {/* User Info */}
            <div className="text-center mb-6">
              <div className="w-16 h-16 bg-violet-500 rounded-2xl flex items-center justify-center mx-auto mb-3 shadow-lg shadow-violet-500/20 overflow-hidden">
                {avatarPreview ? (
                  <img src={avatarPreview} className="w-full h-full object-cover" alt="Avatar" />
                ) : (
                  <span className="text-white text-xl font-bold">{initials}</span>
                )}
              </div>
              <h3 className="font-semibold text-gray-900">{formData.name || user?.full_name || 'Benutzer'}</h3>
              <p className="text-xs text-gray-500 mt-0.5 truncate">{user?.email}</p>
            </div>
            
            {/* Navigation */}
            <nav className="space-y-1 flex-1">
              {navItems.map((item) => {
                const Icon = item.icon;
                const isActive = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    onClick={() => setActiveTab(item.id)}
                    className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all ${
                      isActive
                        ? 'bg-white text-violet-700 shadow-sm border border-violet-100'
                        : 'text-gray-600 hover:bg-white hover:shadow-sm'
                    }`}
                  >
                    <Icon className="w-4 h-4" />
                    {item.label}
                  </button>
                );
              })}
            </nav>
            
            {/* Abmelden */}
            <button 
              onClick={handleLogout}
              className="flex items-center gap-2 px-3 py-2 text-sm text-red-600 hover:bg-red-50 rounded-xl transition-colors mt-4"
            >
              <LogOut className="w-4 h-4" />
              Abmelden
            </button>
            
          </div>
          
          {/* === MAIN CONTENT === */}
          <div className="flex-1 flex flex-col">
            
            {/* Header */}
            <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
              <h2 className="text-lg font-bold text-gray-900">Mein Profil</h2>
              <button 
                onClick={() => onOpenChange(false)}
                className="p-2 hover:bg-gray-100 rounded-xl transition-colors"
              >
                <X className="w-5 h-5 text-gray-400" />
              </button>
            </div>
            
            {/* Content */}
            <div className="flex-1 overflow-y-auto p-6 space-y-6">
              
              {/* === PROFILBILD === */}
              <div className="bg-gray-50 rounded-2xl p-5">
                <div className="flex items-center gap-5">
                  
                  {/* Avatar Preview */}
                  <div className="relative">
                    <div className="w-20 h-20 bg-violet-500 rounded-2xl flex items-center justify-center shadow-lg shadow-violet-500/20 overflow-hidden">
                      {avatarPreview ? (
                        <img src={avatarPreview} className="w-full h-full object-cover" alt="Avatar" />
                      ) : (
                        <span className="text-white text-2xl font-bold">{initials}</span>
                      )}
                    </div>

                  </div>
                  
                  {/* Upload Options */}
                  <div className="flex-1">
                    <h3 className="text-sm font-semibold text-gray-900 mb-2">Profilbild</h3>
                    <div className="flex items-center gap-2">
                      <label className="flex items-center gap-2 px-4 py-2 bg-white border border-gray-200 rounded-xl text-sm font-medium text-gray-700 hover:bg-gray-50 cursor-pointer transition-colors">
                        <Upload className="w-4 h-4" />
                        Hochladen
                        <input 
                          type="file" 
                          accept="image/*" 
                          onChange={handleAvatarChange}
                          className="hidden" 
                        />
                      </label>
                      {avatarPreview && (
                        <button 
                          onClick={handleRemoveAvatar}
                          className="px-4 py-2 text-sm text-gray-500 hover:text-gray-700 hover:bg-white rounded-xl transition-colors"
                        >
                          Entfernen
                        </button>
                      )}
                    </div>
                    <p className="text-xs text-gray-400 mt-2">PNG, JPG, GIF oder WebP • Max. 2MB</p>
                  </div>
                  
                </div>
              </div>
              
              {/* === PERSÖNLICHE INFORMATIONEN === */}
              <div>
                <h3 className="text-sm font-semibold text-gray-900 mb-4 flex items-center gap-2">
                  <UserCircle className="w-4 h-4 text-violet-500" />
                  Persönliche Informationen
                </h3>
                
                <div className="space-y-4">
                  
                  {/* Row 1: Name & Anzeigename */}
                  <div className="grid grid-cols-2 gap-4">
                    <InputField 
                      label="Name"
                      name="name"
                      value={formData.name}
                      onChange={handleChange}
                    />
                    <InputField 
                      label="Anzeigename"
                      name="anzeigename"
                      value={formData.anzeigename}
                      onChange={handleChange}
                      placeholder="z. B. Teamname"
                    />
                  </div>
                  
                  {/* Row 2: Telefon & E-Mail */}
                  <div className="grid grid-cols-2 gap-4">
                    <InputField 
                      label="Telefon"
                      name="telefon"
                      value={formData.telefon}
                      onChange={handleChange}
                      placeholder="+49 123 456789"
                    />
                    <InputField 
                      label="E-Mail"
                      name="email"
                      value={user?.email || ''}
                      onChange={() => {}}
                      type="email"
                      disabled
                    />
                  </div>
                  
                </div>
              </div>
              
            </div>
            
            {/* Footer */}
            <div className="px-6 py-4 border-t border-gray-100 bg-gray-50/50 flex items-center justify-end gap-3">
              <button 
                onClick={() => onOpenChange(false)}
                className="px-5 py-2.5 border border-gray-200 rounded-xl text-sm font-medium text-gray-700 hover:bg-white transition-colors"
              >
                Abbrechen
              </button>
              <button 
                onClick={handleSave}
                disabled={isLoading}
                className="flex items-center gap-2 px-5 py-2.5 bg-violet-600 hover:bg-violet-700 disabled:bg-violet-400 text-white rounded-xl text-sm font-medium transition-colors"
              >
                {isLoading && <Loader2 className="w-4 h-4 animate-spin" />}
                Speichern
              </button>
            </div>
            
          </div>
          
        </div>
      </DialogContent>
    </Dialog>
  );
}