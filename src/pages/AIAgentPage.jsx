import React, { useState } from 'react';
import AgentHubSidebar from '../components/ai-agent/AgentHubSidebar';
import HubOverviewContent from '../components/ai-agent/HubOverviewContent';
import HubPlaceholderContent from '../components/ai-agent/HubPlaceholderContent';
import WissenPageContent from '../components/ai-agent/wissen/WissenPageContent';
import AgentSettingsContent from '../components/ai-agent/agent-settings/AgentSettingsContent';
import TestTabNew from '../components/ai-agent/test/TestTabNew';

export default function AIAgentPage() {
  const urlParams = new URLSearchParams(window.location.search);
  const wissenTab = urlParams.get('wissenTab');
  const [activeTab, setActiveTab] = useState(wissenTab ? 'knowledge' : 'overview');

  return (
    <div style={{ display: 'flex', minHeight: '100vh', background: '#FFFFFF' }}>
      <AgentHubSidebar
        activeTab={activeTab}
        onTabChange={setActiveTab}
      />
      <div style={{ flex: 1, padding: 28, minWidth: 0, overflowY: 'auto', background: '#FFFFFF' }}>
        {activeTab === 'overview' && <HubOverviewContent onNavigate={setActiveTab} />}
        {activeTab === 'knowledge' && <WissenPageContent initialTab={wissenTab || undefined} />}
        {activeTab === 'settings' && <AgentSettingsContent />}
        {activeTab === 'test' && <TestTabNew />}
        {!['overview', 'knowledge', 'settings', 'test'].includes(activeTab) && <HubPlaceholderContent tabKey={activeTab} />}
      </div>
    </div>
  );
}