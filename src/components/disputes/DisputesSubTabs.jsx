import React from 'react';
import { LayoutGrid, FileText, BarChart3 } from 'lucide-react';

const tabs = [
  { key: 'overview', label: 'Übersicht', icon: LayoutGrid },
  { key: 'disputes', label: 'Liste', icon: FileText },
  { key: 'analytics', label: 'Analytics', icon: BarChart3 },
];

export default function DisputesSubTabs({ activeKey, onChange }) {
  return (
    <div className="flex items-center gap-6 border-b border-gray-100">
      {tabs.map((tab) => {
        const Icon = tab.icon;
        const isActive = activeKey === tab.key;
        return (
          <button
            key={tab.key}
            onClick={() => onChange(tab.key)}
            className={`flex items-center gap-2 pb-3 text-sm font-medium border-b-2 transition-colors ${
              isActive
                ? 'text-violet-600 border-violet-600'
                : 'text-gray-500 border-transparent hover:text-gray-700'
            }`}
          >
            <Icon className="w-4 h-4" />
            {tab.label}
          </button>
        );
      })}
    </div>
  );
}