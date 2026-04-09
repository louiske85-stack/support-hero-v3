import React, { useState } from 'react';
import {
  Plus, Search, ChevronDown, ChevronRight, Mail,
  TrendingUp, Zap, RefreshCw, FileText,
} from 'lucide-react';
import CreateFlowModal from '@/components/returns/CreateFlowModal';
import FlowStatCards from '@/components/returns/FlowStatCards';
import FlowCard from '@/components/returns/FlowCard';
import FlowFilters from '@/components/returns/FlowFilters';

const ACCENT = '#7c3aed';
const ACCENT_HOVER = '#6d28d9';
const GRAY_200 = '#e5e7eb';
const GRAY_400 = '#9ca3af';
const GRAY_500 = '#6b7280';
const GRAY_900 = '#111827';

const INITIAL_FLOWS = [
  {
    id: 'flow-1',
    name: 'Standard Partial Refund',
    beschreibung: 'Für alle Retouren unter €100',
    status: 'live',
    emailCount: 3,
    lastUpdated: '2026-01-28T14:30:00',
    stats: { eingespart: 892, annahmerate: 34, gesendet: 156 },
  },
  {
    id: 'flow-2',
    name: 'Premium Kunden Flow',
    beschreibung: 'Höhere Angebote für VIP Kunden',
    status: 'paused',
    emailCount: 2,
    lastUpdated: '2026-01-25T10:15:00',
    stats: { eingespart: 1240, annahmerate: 48, gesendet: 89 },
  },
  {
    id: 'flow-3',
    name: 'Test Flow - Neue Prozente',
    beschreibung: 'A/B Test mit 25/35/45%',
    status: 'draft',
    emailCount: 3,
    lastUpdated: '2026-01-30T09:00:00',
    stats: { eingespart: 0, annahmerate: 0, gesendet: 0 },
  },
];

export default function PartialRefundFlowsOverview({ onSelectFlow }) {
  const [flows, setFlows] = useState(INITIAL_FLOWS);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [showCreateModal, setShowCreateModal] = useState(false);

  const filteredFlows = flows.filter(f => {
    const matchSearch = f.name.toLowerCase().includes(searchQuery.toLowerCase());
    const matchStatus = statusFilter === 'all' || f.status === statusFilter;
    return matchSearch && matchStatus;
  });

  const totalStats = {
    eingespart: flows.reduce((s, f) => s + f.stats.eingespart, 0),
    liveFlows: flows.filter(f => f.status === 'live').length,
    draftFlows: flows.filter(f => f.status === 'draft').length,
    gesendet: flows.reduce((s, f) => s + f.stats.gesendet, 0),
  };

  const handleCreateFlow = (newFlow) => {
    setFlows(prev => [...prev, newFlow]);
    setShowCreateModal(false);
  };

  const handleToggleStatus = (flowId) => {
    const target = flows.find(f => f.id === flowId);
    if (!target) return;
    if (target.status !== 'live') {
      setFlows(flows.map(f => ({
        ...f,
        status: f.id === flowId ? 'live' : (f.status === 'live' ? 'paused' : f.status),
        lastUpdated: f.id === flowId || f.status === 'live' ? new Date().toISOString() : f.lastUpdated,
      })));
    } else {
      setFlows(flows.map(f => f.id === flowId ? { ...f, status: 'paused', lastUpdated: new Date().toISOString() } : f));
    }
  };

  const handleDelete = (flowId) => {
    setFlows(flows.filter(f => f.id !== flowId));
  };

  return (
    <div className="space-y-8">


      {/* ═══ STATS ═══ */}
      <FlowStatCards stats={totalStats} />

      {/* ═══ FILTERS ═══ */}
      <FlowFilters
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        statusFilter={statusFilter}
        onStatusChange={setStatusFilter}
        onCreateFlow={() => setShowCreateModal(true)}
      />

      {/* ═══ FLOW CARDS ═══ */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {filteredFlows.map(flow => (
          <FlowCard
            key={flow.id}
            flow={flow}
            onSelect={() => onSelectFlow(flow)}
            onToggle={() => handleToggleStatus(flow.id)}
          />
        ))}
      </div>

      {/* Empty */}
      {filteredFlows.length === 0 && (
        <div className="text-center py-16">
          <div className="flex justify-center mb-4">
            <div style={{ width: 56, height: 56, borderRadius: '50%', backgroundColor: '#f3f4f6', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <FileText size={24} style={{ color: GRAY_400 }} />
            </div>
          </div>
          <p style={{ fontWeight: 600, color: GRAY_900, fontSize: 15 }}>Keine Flows gefunden</p>
          <p style={{ fontSize: 13, color: GRAY_500, marginTop: 4 }}>Passe deine Filter an oder erstelle einen neuen Flow</p>
        </div>
      )}

      {/* ═══ FOOTER ═══ */}
      <div className="flex items-center justify-between" style={{ paddingTop: 8 }}>
        <span style={{ fontSize: 13, color: GRAY_400 }}>{filteredFlows.length} von {flows.length} Flows</span>
      </div>

      {/* ═══ CREATE MODAL ═══ */}
      <CreateFlowModal
        open={showCreateModal}
        onClose={() => setShowCreateModal(false)}
        onCreate={handleCreateFlow}
      />
    </div>
  );
}