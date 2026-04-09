import React from 'react';
import { Rocket, ArrowLeft } from 'lucide-react';

export default function ComingSoon() {
  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center p-6">
      <div className="max-w-md w-full text-center">
        
        {/* Icon */}
        <div className="w-20 h-20 bg-violet-100 rounded-2xl flex items-center justify-center mx-auto mb-6">
          <Rocket className="w-10 h-10 text-violet-600" />
        </div>
        
        {/* Titel */}
        <h1 className="text-2xl font-bold text-gray-900 mb-3">
          Coming Soon
        </h1>
        
        {/* Beschreibung */}
        <p className="text-gray-500 mb-8">
          Dieses Feature ist noch in Entwicklung und wird bald verfügbar sein.
        </p>
        
        {/* Zurück Button */}
        <button
          onClick={() => window.history.back()}
          className="inline-flex items-center gap-2 px-5 py-2.5 bg-violet-600 hover:bg-violet-700 text-white rounded-xl text-sm font-medium transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          Zurück
        </button>
        
      </div>
    </div>
  );
}