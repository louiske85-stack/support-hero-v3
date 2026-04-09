import React from 'react';
import { Zap, RefreshCw, Bell, HelpCircle } from 'lucide-react';

export default function InboxHeader({ user }) {
  const initials = user?.full_name?.split(' ').map(n => n[0]).join('').substring(0, 2) || 'SH';
  
  return (
    <div className="h-14 px-4 flex items-center justify-between border-b border-gray-200 flex-shrink-0 bg-white">
      
      {/* Left: Logo */}
      <div className="flex items-center gap-3">
        <div className="w-8 h-8 bg-gradient-to-br from-violet-500 to-purple-600 rounded-lg flex items-center justify-center">
          <Zap className="w-5 h-5 text-white" />
        </div>
        <span className="font-bold text-gray-900">Support-Hero Inbox</span>
      </div>
      
      {/* Right: Actions */}
      <div className="flex items-center gap-2">
        
        {/* Restart Tour */}
        <button className="flex items-center gap-2 px-3 py-1.5 border border-violet-200 text-violet-600 rounded-lg text-sm font-medium hover:bg-violet-50 transition-colors">
          <RefreshCw className="w-4 h-4" />
          Restart Tour
        </button>
        
        {/* Notifications */}
        <button className="w-9 h-9 flex items-center justify-center hover:bg-gray-100 rounded-lg relative transition-colors">
          <Bell className="w-5 h-5 text-gray-600" />
          <span className="absolute top-1 right-1 w-2 h-2 bg-red-500 rounded-full" />
        </button>
        
        {/* Help */}
        <button className="w-9 h-9 flex items-center justify-center hover:bg-gray-100 rounded-lg transition-colors">
          <HelpCircle className="w-5 h-5 text-gray-600" />
        </button>
        
        {/* Profile */}
        <button className="flex items-center gap-2 px-2 py-1.5 hover:bg-gray-100 rounded-lg transition-colors">
          <div className="w-8 h-8 bg-green-500 rounded-full flex items-center justify-center">
            <span className="text-white font-bold text-sm">{initials}</span>
          </div>
          <span className="text-sm font-medium text-gray-700">{user?.full_name || 'Supporthero'}</span>
        </button>
        
      </div>
      
    </div>
  );
}