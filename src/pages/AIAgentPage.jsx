import React, { useState, useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import AgentHubSidebar from '../components/ai-agent/AgentHubSidebar';
import HubOverviewContent from '../components/ai-agent/HubOverviewContent';
import HubPlaceholderContent from '../components/ai-agent/HubPlaceholderContent';
import WissenPageContent from '../components/ai-agent/wissen/WissenPageContent';
import AgentSettingsContent from '../components/ai-agent/agent-settings/AgentSettingsContent';
import TestTabNew from '../components/ai-agent/test/TestTabNew';

export default function AIAgentPage() {
  const location = useLocation();
  const initialParams = new URLSearchParams(location.search);
  const [activeTab, setActiveTab] = useState(initialParams.get('wissenTab') ? 'knowledge' : 'overview');
  const [wissenTab, setWissenTab] = useState(initialParams.get('wissenTab') || undefined);
  const [wissenSourceId, setWissenSourceId] = useState(initialParams.get('source') || null);
  const [wissenQaIndex, setWissenQaIndex] = useState(() => {
    const raw = initialParams.get('qa');
    return raw != null && raw !== '' ? Number(raw) : null;
  });

  // React auf URL-Änderungen (z. B. Navigation von /AIAgentPage → /AIAgentPage?wissenTab=sources&source=…&qa=…)
  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const nextWissenTab = params.get('wissenTab') || undefined;
    if (nextWissenTab) {
      setActiveTab('knowledge');
      setWissenTab(nextWissenTab);
      setWissenSourceId(params.get('source') || null);
      const rawQa = params.get('qa');
      setWissenQaIndex(rawQa != null && rawQa !== '' ? Number(rawQa) : null);
    }
  }, [location.search]);

  return (
    <div style={{ display: 'flex', minHeight: '100vh', background: '#FFFFFF' }}>
      <AgentHubSidebar
        activeTab={activeTab}
        onTabChange={setActiveTab}
      />
      <div style={{ flex: 1, padding: 28, minWidth: 0, overflowY: 'auto', background: '#FFFFFF' }}>
        {activeTab === 'overview' && <HubOverviewContent onNavigate={setActiveTab} />}
        {activeTab === 'knowledge' && (
          <WissenPageContent
            initialTab={wissenTab}
            initialSourceId={wissenSourceId}
            initialQaIndex={wissenQaIndex}
          />
        )}
        {activeTab === 'settings' && <AgentSettingsContent />}
        {activeTab === 'test' && <TestTabNew />}
        {!['overview', 'knowledge', 'settings', 'test'].includes(activeTab) && <HubPlaceholderContent tabKey={activeTab} />}
      </div>
    </div>
  );
}