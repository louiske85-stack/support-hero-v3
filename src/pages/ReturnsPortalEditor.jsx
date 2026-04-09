import React from 'react';
import PortalEditorTabs from '@/components/returns-portal/PortalEditorTabs.jsx';
import PortalEditorHeader from '@/components/returns-portal/PortalEditorHeader.jsx';
import PortalStatusRow from '@/components/returns-portal/PortalStatusRow.jsx';
import PortalSettingsPanel from '@/components/returns-portal/PortalSettingsPanel.jsx';
import PortalPreviewPanel from '@/components/returns-portal/PortalPreviewPanel.jsx';

export default function ReturnsPortalEditor() {
  return (
    <div className="max-w-7xl mx-auto px-4 md:px-6">
      <PortalEditorTabs />
      <PortalEditorHeader />
      <PortalStatusRow />

      <div className="grid gap-4 mt-4 [grid-template-columns:380px_1fr]">
        <PortalSettingsPanel />
        <PortalPreviewPanel />
      </div>
    </div>
  );
}