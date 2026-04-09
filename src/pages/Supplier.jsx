import React, { useState } from 'react';
import SupplierSidebar from '../components/supplier/SupplierSidebar';
import SupplierOverviewContent from '../components/supplier/SupplierOverviewContent';
import SupplierPlaceholder from '../components/supplier/SupplierPlaceholder';

export default function Supplier() {
  const [activeTab, setActiveTab] = useState('overview');
  const [supplierActive, setSupplierActive] = useState(true);

  return (
    <div style={{ display: 'flex', minHeight: '100vh', background: '#F8FAFC' }}>
      <SupplierSidebar
        activeTab={activeTab}
        onTabChange={setActiveTab}
        supplierActive={supplierActive}
        onToggle={() => setSupplierActive(p => !p)}
      />
      <div style={{ flex: 1, padding: 28, minWidth: 0, overflowY: 'auto', background: '#F8FAFC' }}>
        {activeTab === 'overview' && <SupplierOverviewContent onNavigate={setActiveTab} />}
        {activeTab !== 'overview' && <SupplierPlaceholder tabKey={activeTab} />}
      </div>
    </div>
  );
}