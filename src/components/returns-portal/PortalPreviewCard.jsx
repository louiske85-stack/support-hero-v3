import React from 'react';

export default function PortalPreviewCard() {
  return (
    <div className="bg-white rounded-2xl shadow-2xl p-8 w-full max-w-sm">
      {/* Shop Name */}
      <h1 className="text-center font-semibold text-gray-900 mb-1">
        airwell-technology
      </h1>

      {/* Title */}
      <h2 className="text-center text-lg font-medium text-gray-900 mb-1">
        Retoure anmelden
      </h2>
      <p className="text-center text-xs text-gray-500 mb-6">
        Gib deine E-Mail und Bestellnummer ein
      </p>

      {/* Form */}
      <div className="space-y-4">
        <div>
          <label className="text-xs font-medium text-gray-600">E-Mail-Adresse *</label>
          <input
            type="text"
            placeholder="ihre@email.de"
            className="mt-1 w-full h-9 rounded-lg border border-gray-300 px-3 text-sm bg-gray-50"
            readOnly
          />
        </div>

        <div>
          <label className="text-xs font-medium text-gray-600">Bestellnummer *</label>
          <input
            type="text"
            placeholder="#1001"
            className="mt-1 w-full h-9 rounded-lg border border-gray-300 px-3 text-sm bg-gray-50"
            readOnly
          />
        </div>

        {/* Captcha */}
        <div className="text-center">
          <p className="text-[10px] text-gray-400 mb-2">security check</p>
          <div className="inline-flex items-center gap-2 border border-gray-200 rounded-lg px-4 py-2.5 bg-gray-50">
            <div className="w-4 h-4 border-2 border-gray-300 rounded" />
            <span className="text-xs text-gray-600">Ich bin kein Roboter</span>
            <div className="ml-2 w-8 h-8 flex items-center justify-center">
              <svg viewBox="0 0 64 64" className="w-6 h-6">
                <path fill="#1C3AA9" d="M64 32c0-17.7-14.3-32-32-32S0 14.3 0 32s14.3 32 32 32 32-14.3 32-32z"/>
                <path fill="#BBDEFB" d="M32 14c-9.9 0-18 8.1-18 18s8.1 18 18 18 18-8.1 18-18-8.1-18-18-18z"/>
                <circle fill="#1C3AA9" cx="32" cy="32" r="8"/>
              </svg>
            </div>
          </div>
          <p className="text-[10px] text-gray-400 mt-1.5">captcha_required</p>
        </div>

        {/* Submit Button */}
        <button className="w-full h-10 bg-blue-500 hover:bg-blue-600 text-white rounded-lg text-sm font-medium transition-colors">
          Starten
        </button>
      </div>

      {/* Footer Links */}
      <div className="mt-6 flex justify-center gap-4 text-xs">
        <a href="#" className="text-blue-500 hover:text-blue-600">Impressum</a>
        <a href="#" className="text-blue-500 hover:text-blue-600">Datenschutz</a>
        <a href="#" className="text-blue-500 hover:text-blue-600">Widerruf</a>
      </div>
    </div>
  );
}