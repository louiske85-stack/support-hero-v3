import React, { useState, useMemo } from 'react';
import SupplierSidebar from '../components/supplier/SupplierSidebar';
import SupplierOverviewContent from '../components/supplier/SupplierOverviewContent';
import SupplierPaketeView from '../components/supplier/SupplierPaketeView';
import SupplierBrainBoard from '../components/supplier/SupplierBrainBoard';
import SupplierFlowsView from '../components/supplier/SupplierFlowsView';
import SupplierEinstellungenView from '../components/supplier/SupplierEinstellungenView';
import { SupplierContext } from '../components/supplier/supplierContext';

const FULL_BLEED_TABS = new Set(['pakete', 'actions', 'automate', 'settings']);

export default function Supplier() {
  const [personaSelected, setPersonaSelected] = useState(false);
  const [persona, setPersonaState] = useState(null);
  const [activeTab, setActiveTabState] = useState('settings');
  const [settings, setSettings] = useState({ requirePhotoEvidence: true });

  const setPersona = (p) => { setPersonaState(p); setPersonaSelected(true); };

  // Brain-Board nur im Dropship-Modus → Brand-User auf Pakete umleiten
  const setActiveTab = (tab) => {
    if (tab === 'actions' && persona === 'brand') { setActiveTabState('automate'); return; }
    setActiveTabState(tab);
  };

  const fullBleed = FULL_BLEED_TABS.has(activeTab);

  const ctx = useMemo(() => ({ persona, setPersona, settings, setSettings, personaSelected }), [persona, settings, personaSelected]);

  return (
    <SupplierContext.Provider value={ctx}>
      <div style={{ display: 'flex', minHeight: '100vh', background: fullBleed ? '#FFFFFF' : '#F8FAFC' }}>
        <SupplierSidebar activeTab={activeTab} onTabChange={setActiveTab} />
        <div style={{
          flex: 1, minWidth: 0, minHeight: '100vh',
          display: 'flex', flexDirection: 'column',
          padding: fullBleed ? 0 : 28,
          overflowY: fullBleed ? 'hidden' : 'auto',
          background: fullBleed ? '#FFFFFF' : '#F8FAFC',
        }}>
          {activeTab === 'overview'  && <SupplierOverviewContent onNavigate={setActiveTab} />}
          {activeTab === 'actions'   && <SupplierBrainBoard />}
          {activeTab === 'pakete'    && <SupplierPaketeView />}
          {activeTab === 'automate'  && <SupplierFlowsView />}
          {activeTab === 'settings'  && <SupplierEinstellungenView />}
        </div>
      </div>
    </SupplierContext.Provider>
  );
}