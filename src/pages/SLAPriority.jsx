import React, { useState } from 'react';
import SlaPoliciesTab from '@/components/settings/sla/SlaPoliciesTab';
import PriorityRulesTab from '@/components/settings/sla/PriorityRulesTab';
import BusinessHoursTab from '@/components/settings/sla/BusinessHoursTab';

const TABS = [
  { key: 'policies', label: 'SLA Policies' },
  { key: 'rules', label: 'Prioritätsregeln' },
  { key: 'hours', label: 'Geschäftszeiten' },
];

export default function SLAPriority() {
  const [activeTab, setActiveTab] = useState('policies');

  return (
    <div className="max-w-[960px] mx-auto">
      <div className="mb-5">
        <h1 className="text-[17px] font-semibold text-foreground">SLA & Priorität</h1>
        <p className="text-[13px] text-muted-foreground mt-0.5">Konfiguriere SLA-Ziele, Prioritätsregeln und Geschäftszeiten</p>
      </div>

      <div className="flex border-b border-border mb-5">
        {TABS.map(tab => (
          <button
            key={tab.key}
            onClick={() => setActiveTab(tab.key)}
            className="relative px-4 pb-2.5 text-[13px] transition-colors bg-transparent border-0 cursor-pointer"
            style={{
              fontWeight: activeTab === tab.key ? 600 : 400,
              color: activeTab === tab.key ? '#0F172A' : '#94A3B8',
            }}
          >
            {tab.label}
            {activeTab === tab.key && (
              <span className="absolute bottom-0 left-4 right-4 h-[2px] bg-primary rounded-full" />
            )}
          </button>
        ))}
      </div>

      {activeTab === 'policies' && <SlaPoliciesTab />}
      {activeTab === 'rules' && <PriorityRulesTab />}
      {activeTab === 'hours' && <BusinessHoursTab />}
    </div>
  );
}