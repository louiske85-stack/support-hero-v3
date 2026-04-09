import React from 'react';
import {
  Building2,
  Mail,
  Globe,
  MapPin,
  Upload,
  Languages,
  Clock,
  Info,
  Sunrise,
  Sunset,
  Moon,
  ChevronDown,
} from 'lucide-react';
import { base44 } from '@/api/base44Client';

// Enhanced Input Field with Icon
const InputField = ({ label, value, onChange, placeholder, icon: Icon, type = 'text' }) => (
  <div>
    <label className="block text-sm font-medium text-gray-700 mb-2">
      {label}
    </label>
    <div className="relative">
      {Icon && (
        <div className="absolute left-3 top-1/2 -translate-y-1/2">
          <Icon className="w-5 h-5 text-gray-400" />
        </div>
      )}
      <input
        type={type}
        value={value || ''}
        onChange={onChange}
        placeholder={placeholder}
        className={`w-full ${Icon ? 'pl-11' : 'pl-4'} pr-4 py-3 border border-gray-300 rounded-xl text-sm text-gray-900 placeholder-gray-400 focus:ring-2 focus:ring-violet-500 focus:border-violet-500 transition-all hover:border-gray-400`}
      />
    </div>
  </div>
);

// Enhanced Select Field with Icon
const SelectField = ({ label, value, onChange, icon: Icon, options }) => (
  <div>
    <label className="block text-sm font-medium text-gray-700 mb-2">
      {label}
    </label>
    <div className="relative">
      {Icon && (
        <div className="absolute left-3 top-1/2 -translate-y-1/2 z-10">
          <Icon className="w-5 h-5 text-gray-400" />
        </div>
      )}
      <select
        value={value || ''}
        onChange={onChange}
        className={`w-full ${Icon ? 'pl-11' : 'pl-4'} pr-10 py-3 border border-gray-300 rounded-xl text-sm text-gray-900 focus:ring-2 focus:ring-violet-500 focus:border-violet-500 transition-all hover:border-gray-400 appearance-none bg-white cursor-pointer`}
      >
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
      <div className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none">
        <ChevronDown className="w-5 h-5 text-gray-400" />
      </div>
    </div>
  </div>
);

// Time Visual Bar Component
const TimeVisualBar = ({ start, end }) => {
  const parseTime = (t) => {
    const [h, m] = (t || '09:00').split(':').map(Number);
    return h + m / 60;
  };
  const startHours = parseTime(start);
  const endHours = parseTime(end);
  const leftPct = (startHours / 24) * 100;
  const rightPct = 100 - (endHours / 24) * 100;
  const duration = endHours - startHours;

  return (
    <div className="mb-8 p-6 bg-gradient-to-br from-gray-50 to-gray-100 rounded-2xl border border-gray-200">
      <div className="mb-6">
        <div className="flex items-center justify-between text-xs text-gray-500 mb-2">
          <span>00:00</span>
          <span>06:00</span>
          <span>12:00</span>
          <span>18:00</span>
          <span>24:00</span>
        </div>
        
        <div className="h-10 bg-gray-200 rounded-full overflow-hidden relative">
          <div 
            className="absolute top-0 bottom-0 bg-gradient-to-r from-green-400 to-emerald-500 rounded-full shadow-md transition-all duration-300"
            style={{ 
              left: `${leftPct}%`,
              right: `${rightPct}%`
            }}
          />
          <div 
            className="absolute top-1/2 -translate-y-1/2 w-4 h-4 bg-white rounded-full border-2 border-green-600 shadow-lg"
            style={{ left: `calc(${leftPct}% - 8px)` }}
          />
          <div 
            className="absolute top-1/2 -translate-y-1/2 w-4 h-4 bg-white rounded-full border-2 border-green-600 shadow-lg"
            style={{ left: `calc(${100 - rightPct}% - 8px)` }}
          />
        </div>
        
        <div className="flex items-center justify-center gap-2 mt-4">
          <span className="px-3 py-1.5 bg-green-100 text-green-700 rounded-lg text-sm font-semibold">
            {start || '09:00'} – {end || '18:00'}
          </span>
          <span className="text-sm text-gray-500">
            ({Math.round(duration)} Stunden aktiv)
          </span>
        </div>
      </div>
    </div>
  );
};

const LANGUAGES = [
  { value: 'de', label: 'Deutsch' },
  { value: 'en', label: 'English' },
  { value: 'fr', label: 'Français' },
  { value: 'es', label: 'Español' },
  { value: 'it', label: 'Italiano' },
  { value: 'pt', label: 'Português' },
  { value: 'nl', label: 'Nederlands' },
  { value: 'pl', label: 'Polski' },
];

const TIMEZONES = [
  { value: "America/New_York", label: "Eastern (New York)" },
  { value: "America/Chicago", label: "Central (Chicago)" },
  { value: "America/Denver", label: "Mountain (Denver)" },
  { value: "America/Los_Angeles", label: "Pacific (Los Angeles)" },
  { value: "America/Anchorage", label: "Alaska" },
  { value: "Pacific/Honolulu", label: "Hawaii" },
  { value: "Europe/London", label: "Westeuropa (London)" },
  { value: "Europe/Berlin", label: "Mitteleuropa (Berlin)" },
  { value: "Europe/Helsinki", label: "Osteuropa (Helsinki)" },
  { value: "Asia/Shanghai", label: "China (Peking)" },
];

export default function SettingsOrganisationTab({ formData, setFormData }) {
  const handleLogoUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const { file_url } = await base44.integrations.Core.UploadFile({ file });
    setFormData(prev => ({ ...prev, company_logo_url: file_url }));
    window.dispatchEvent(new CustomEvent('company-logo-updated', { detail: { url: file_url } }));
  };

  return (
    <div className="space-y-6 max-w-4xl">
      {/* Organisation Card */}
      <div className="bg-white rounded-xl border border-gray-200 p-8 hover:shadow-lg transition-shadow">
        <div className="flex items-center gap-4 mb-8">
          <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-violet-500 to-purple-600 flex items-center justify-center shadow-lg">
            <Building2 className="w-7 h-7 text-white" />
          </div>
          <div>
            <h3 className="text-xl font-semibold text-gray-900">Organisation</h3>
            <p className="text-sm text-gray-500">Grundlegende Informationen über dein Unternehmen</p>
          </div>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
          <InputField 
            label="Markenname"
            value={formData.company_name}
            onChange={(e) => setFormData({ ...formData, company_name: e.target.value })}
            placeholder="Dein Firmenname"
            icon={Building2}
          />
          <InputField 
            label="Support-E-Mail"
            value={formData.support_email}
            onChange={(e) => setFormData({ ...formData, support_email: e.target.value })}
            placeholder="support@example.com"
            icon={Mail}
            type="email"
          />
          <InputField 
            label="Website"
            value={formData.company_website}
            onChange={(e) => setFormData({ ...formData, company_website: e.target.value })}
            placeholder="www.example.com"
            icon={Globe}
          />
          <InputField 
            label="Adresse"
            value={formData.company_address}
            onChange={(e) => setFormData({ ...formData, company_address: e.target.value })}
            placeholder="Straße, PLZ, Stadt"
            icon={MapPin}
          />
        </div>
        
        {/* Logo Upload Section */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-3">Logo</label>
          <div className="flex items-start gap-6">
            <div className="w-24 h-24 rounded-2xl bg-gradient-to-br from-violet-100 to-purple-100 border-2 border-violet-200 flex items-center justify-center shadow-lg overflow-hidden">
              {formData.company_logo_url ? (
                <img src={formData.company_logo_url} alt="Logo" className="w-full h-full object-contain p-2" />
              ) : (
                <Building2 className="w-10 h-10 text-violet-300" />
              )}
            </div>
            
            <div className="flex-1">
              <label 
                htmlFor="logo-upload-premium"
                className="block border-2 border-dashed border-gray-300 hover:border-violet-400 rounded-xl p-6 text-center transition-colors cursor-pointer bg-gray-50 hover:bg-violet-50"
              >
                <div className="w-12 h-12 rounded-xl bg-violet-100 flex items-center justify-center mx-auto mb-3">
                  <Upload className="w-6 h-6 text-violet-600" />
                </div>
                <p className="text-sm font-medium text-gray-700 mb-1">Logo hochladen</p>
                <p className="text-xs text-gray-500">PNG, JPG oder SVG – Max. 2MB – Empfohlen: 512x512px</p>
              </label>
              <input
                id="logo-upload-premium"
                type="file"
                accept="image/*"
                className="hidden"
                onChange={handleLogoUpload}
              />
            </div>
          </div>
        </div>
      </div>


    </div>
  );
}