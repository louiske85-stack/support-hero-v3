import React, { useState } from 'react';
import AgentHubSidebar from '../components/ai-agent/AgentHubSidebar';
import HubOverviewContent from '../components/ai-agent/HubOverviewContent';
import HubPlaceholderContent from '../components/ai-agent/HubPlaceholderContent';

export default function AIAgentPage() {
  const [activeTab, setActiveTab] = useState('overview');
  const [agentActive, setAgentActive] = useState(true);

  return (
    <div style={{ display: 'flex', minHeight: '100vh', background: '#F8FAFC' }}>
      <AgentHubSidebar
        activeTab={activeTab}
        onTabChange={setActiveTab}
        agentActive={agentActive}
        onToggleAgent={() => setAgentActive(p => !p)}
      />
      <div style={{ flex: 1, padding: 28, minWidth: 0, overflowY: 'auto', background: '#F8FAFC' }}>
        {activeTab === 'overview' && <HubOverviewContent onNavigate={setActiveTab} />}
        {activeTab !== 'overview' && <HubPlaceholderContent tabKey={activeTab} />}
      </div>
    </div>
  );
}