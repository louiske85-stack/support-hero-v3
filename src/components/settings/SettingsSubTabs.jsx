import React from 'react';
import { cn } from '@/lib/utils';
import { useNavigate } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import { Building2, Users, Link2, CreditCard } from 'lucide-react';

const TABS = [
  { key: 'organisation', label: 'Organisation / Profil', icon: Building2, page: 'Settings' },
  { key: 'team', label: 'Team', icon: Users, page: 'Team' },
  { key: 'integration', label: 'Integrationen / Kanäle', icon: Link2, page: 'Integrations' },
  { key: 'billing', label: 'Abrechnung & Referral-Programm', icon: CreditCard, page: 'Billing' },
];

export default function SettingsSubTabs({ activeKey }) {
  const navigate = useNavigate();
  return (
    <div className="w-full overflow-x-auto">
      <div className="flex min-w-max gap-1 border-b border-slate-200">
        {TABS.map(({ key, label, icon: Icon, page }) => {
          const isActive = key === activeKey;
          return (
            <button
              key={key}
              onClick={() => navigate(createPageUrl(page))}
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