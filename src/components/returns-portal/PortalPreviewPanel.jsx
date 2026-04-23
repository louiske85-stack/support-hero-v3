import React from "react";
import { useQuery } from "@tanstack/react-query";
import api from "@/api/apiClient";
import PortalPreviewHeader from "./PortalPreviewHeader.jsx";
import PortalPreviewMock from "./PortalPreviewMock.jsx";
import { useWorkspace } from "@/hooks/useWorkspace";

export default function PortalPreviewPanel({ optimisticSettings }) {
  const wsQuery = useWorkspace();
  const settings = useQuery({
    queryKey: ['rps', wsQuery.data?.id],
    enabled: !!wsQuery.data?.id,
    queryFn: async () => {
      const rows = await api.entities.ReturnsPortalSettings.filter({ workspace_id: wsQuery.data.id });
      return rows[0] || null;
    }
  });

  const effective = optimisticSettings || settings.data;
  return (
    <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
      <PortalPreviewHeader />
      <div
        className="p-6"
        style={{
          backgroundColor: '#f8fafc',
          backgroundImage: 'radial-gradient(rgba(148,163,184,0.12) 1px, transparent 1px)',
          backgroundSize: '14px 14px',
        }}
      >
        <div className="max-w-xl mx-auto">
          <PortalPreviewMock settings={effective} />
        </div>
      </div>
    </div>
  );
}