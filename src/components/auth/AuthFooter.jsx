import React from 'react';

export default function AuthFooter() {
  return (
    <div className="fixed bottom-0 left-0 right-0 py-4 px-6 bg-white/80 backdrop-blur-sm border-t border-gray-100">
      <div className="flex items-center justify-center gap-4 text-xs text-gray-400">
        <span>© SupportHero</span>
        <a href="/datenschutz" className="hover:text-gray-600">Datenschutz</a>
        <a href="/agb" className="hover:text-gray-600">AGB</a>
      </div>
    </div>
  );
}