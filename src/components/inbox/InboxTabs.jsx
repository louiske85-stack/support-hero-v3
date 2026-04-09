import React from 'react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Mail, AlertCircle, Clock, Send, CheckCircle2, FileQuestion, UserX } from 'lucide-react';
import { Badge } from '@/components/ui/badge';

export default function InboxTabs({ activeTab, onTabChange, counts, showTrash }) {
  if (showTrash) return null;

  const tabs = [
    { value: 'all', label: 'Alle', icon: Mail },
    { value: 'Unassigned', label: 'Unzugewiesen', icon: AlertCircle },
    { value: 'Draft', label: 'Entwürfe', icon: Clock },
    { value: 'AutoSendQueued', label: 'Bereit', icon: Send },
    { value: 'Sent', label: 'Gesendet', icon: CheckCircle2 },
    { value: 'NeedsSOP', label: 'SOP nötig', icon: FileQuestion },
    { value: 'NeedsHuman', label: 'Mensch nötig', icon: UserX },
  ];

  return (
    <div className="flex gap-2 overflow-x-auto pb-2">
      {tabs.map(({ value, label, icon: Icon }) => {
        const count = value === 'all' ? Object.values(counts).reduce((a, b) => a + b, 0) : counts[value] || 0;
        const isActive = activeTab === value;
        return (
          <button
            key={value}
            onClick={() => onTabChange(value)}
            className={`flex items-center gap-2 px-3 py-2 rounded-lg font-medium text-sm transition-all whitespace-nowrap ${
              isActive
                ? 'bg-slate-900 text-white shadow-sm'
                : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
            }`}
          >
            <Icon className="w-4 h-4" />
            <span>{label}</span>
            {count > 0 && (
              <Badge variant={isActive ? 'secondary' : 'outline'} className="ml-1 text-xs px-2">
                {count}
              </Badge>
            )}
          </button>
        );
      })}
    </div>
  );
}