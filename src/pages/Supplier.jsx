import React, { useState } from 'react';
import SupplierSidebar from '../components/supplier/SupplierSidebar';
import SupplierOverviewContent from '../components/supplier/SupplierOverviewContent';
import SupplierPaketeView from '../components/supplier/SupplierPaketeView';
import SupplierPlaceholder from '../components/supplier/SupplierPlaceholder';

export default function Supplier() {
  const [activeTab, setActiveTab] = useState('overview');
  const fullBleed = activeTab === 'pakete';

  return (
    <div style={{ display: 'flex', minHeight: '100vh', background: fullBleed ? '#FFFFFF' : '#F8FAFC' }}>
      <SupplierSidebar activeTab={activeTab} onTabChange={setActiveTab} />
      <div style={{
        flex: 1, minWidth: 0, minHeight: '100vh',
        display: 'flex', flexDirection: 'column',
        padding: fullBleed ? 0 : 28,
        overflowY: fullBleed ? 'hidden' : 'auto',
        background: fullBleed ? '#FFFFFF' : '#F8FAFC',
      }}>
        {activeTab === 'overview' && <SupplierOverviewContent onNavigate={setActiveTab} />}
        {activeTab === 'pakete' && <SupplierPaketeView />}
        {activeTab !== 'overview' && activeTab !== 'pakete' && <SupplierPlaceholder tabKey={activeTab} />}
      </div>
    </div>
  );
}