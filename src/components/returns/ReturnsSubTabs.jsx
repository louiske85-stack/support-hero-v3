import React from 'react';
import { cn } from '@/lib/utils';
import { Package, FileText, BarChart3, Settings as SettingsIcon, Globe } from 'lucide-react';

const TABS = [
  { key: 'overview', label: 'Retouren', icon: Package },
  { key: 'sheet', label: 'Portal', icon: Globe },
  { key: 'analytics', label: 'Analytics', icon: BarChart3 },
  { key: 'settings', label: 'Einstellungen', icon: SettingsIcon },
];

export default function ReturnsSubTabs({ activeKey, onChange }) {
  return (
    <div className="w-full overflow-x-auto">
      <div className="flex min-w-max gap-1 border-b border-slate-200">
        {TABS.map(({ key, label, icon: Icon }) => {
          const isActive = key === activeKey;
          return (
            <button
              key={key}
              onClick={() => onChange(key)}
              className={cn(
                'flex items-center gap-2 px-4 py-3 text-sm font-medium transition-colors border-b-2',
                isActive
                  ? 'text-violet-600 border-violet-600'
                  : 'text-slate-600 border-transparent hover:text-slate-900'
              )}
              aria-current={isActive ? 'page' : undefined}
            >
              <Icon className="w-4 h-4" />
              {label}
            </button>
          );
        })}
      </div>
    </div>
  );
}