import React, { useState } from 'react';
import DisputesSubTabs from '@/components/disputes/DisputesSubTabs';
import DisputesListTab from '@/components/disputes/DisputesListTab';
import DisputesAnalyticsTab from '@/components/disputes/DisputesAnalyticsTab';

export default function DisputesPage() {
  const [activeTab, setActiveTab] = useState('disputes');

  return (
    <div className="space-y-6 pb-12">
      
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Disputes</h1>
        <p className="text-sm text-slate-500 mt-0.5">Verwalte und bearbeite Chargebacks</p>
      </div>
      
      {/* Tabs */}
      <DisputesSubTabs activeKey={activeTab} onChange={setActiveTab} />
      
      {/* Content */}
      {activeTab === 'disputes' && <DisputesListTab />}
      {activeTab === 'analytics' && <DisputesAnalyticsTab />}
      
    </div>
  );
}