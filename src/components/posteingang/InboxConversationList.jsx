import React, { useState, useRef, useEffect } from 'react';
import { RefreshCw, Upload, Filter } from 'lucide-react';
import TicketCard from './TicketCard';
import InboxFilterDropdown from './InboxFilterDropdown';

const DEFAULT_FILTERS = { priority: 'Alle', waitTime: 'Alle', channel: 'Alle' };

function ButtonGroupItem({ icon: Icon, title, onClick }) {
  const [hov, setHov] = useState(false);
  return (
    <button
      title={title}
      onClick={onClick}
      onMouseEnter={() => setHov(true)}
      onMouseLeave={() => setHov(false)}
      style={{
        width: 28, height: 28,
        background: hov ? '#F8FAFC' : 'transparent',
        border: 'none', cursor: 'pointer',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        transition: 'background 100ms',
        padding: 0,
      }}
    >
      <Icon size={14} color="#94A3B8" strokeWidth={1.8} />
    </button>
  );
}



export default function InboxConversationList({ conversations, selectedId, onSelect, filterLabel, onClose, onToggleStar, onSnooze, width }) {
  const [activeSort, setActiveSort] = useState('newest');
  const [filters, setFilters] = useState(DEFAULT_FILTERS);
  const [filterOpen, setFilterOpen] = useState(false);
  const filterRef = useRef(null);

  const hasActiveFilter = Object.values(filters).some(v => v !== 'Alle');

  useEffect(() => {
    if (!filterOpen) return;
    const handler = (e) => { if (filterRef.current && !filterRef.current.contains(e.target)) setFilterOpen(false); };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, [filterOpen]);

  return (
    <div style={{
      width: width || 300, borderRight: '1px solid rgba(226,232,240,0.6)',
      display: 'flex', flexDirection: 'column', flexShrink: 0, height: '100%',
      background: '#FFFFFF', minWidth: 250,
    }}>
      {/* Header bar — 52px */}
      <div ref={filterRef} style={{ position: 'relative', flexShrink: 0 }}>
        <div style={{ height: 52, display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0 14px', boxSizing: 'border-box', background: '#FFFFFF', borderBottom: '1px solid rgba(226,232,240,0.7)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            <span style={{ fontSize: 14, fontWeight: 600, color: '#1E293B' }}>
              {filterLabel || 'Alle Offenen'}
            </span>
            <span style={{ fontSize: 12, color: '#94A3B8', fontWeight: 400 }}>
              {conversations.length}
            </span>
          </div>
          <div style={{
            display: 'flex', alignItems: 'center',
            border: '1px solid rgba(226,232,240,0.5)', borderRadius: 6,
            overflow: 'hidden',
          }}>
            <ButtonGroupItem icon={RefreshCw} title="Aktualisieren" />
            <div style={{ width: 1, alignSelf: 'stretch', background: 'rgba(226,232,240,0.5)' }} />
            <ButtonGroupItem icon={Upload} title="Importieren" />
            <div style={{ width: 1, alignSelf: 'stretch', background: 'rgba(226,232,240,0.5)' }} />
            <div style={{ position: 'relative' }}>
              <button
                onClick={() => setFilterOpen(p => !p)}
                style={{
                  width: 28, height: 28,
                  background: filterOpen ? '#F1F5F9' : 'transparent',
                  border: 'none', cursor: 'pointer',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  transition: 'background 100ms', padding: 0,
                }}
                onMouseEnter={e => { if (!filterOpen) e.currentTarget.style.background = '#F8FAFC'; }}
                onMouseLeave={e => { if (!filterOpen) e.currentTarget.style.background = 'transparent'; }}
              >
                <Filter size={14} color="#94A3B8" strokeWidth={1.8} />
              </button>
              {hasActiveFilter && (
                <div style={{
                  position: 'absolute', top: 4, right: 4,
                  width: 6, height: 6, borderRadius: '50%',
                  background: '#7C3AED',
                }} />
              )}
            </div>
          </div>
        </div>

        {filterOpen && (
          <InboxFilterDropdown
            sort={activeSort}
            onSortChange={setActiveSort}
            filters={filters}
            onFilterChange={(key, val) => setFilters(prev => ({ ...prev, [key]: val }))}
            onReset={() => setFilters(DEFAULT_FILTERS)}
          />
        )}
      </div>

      {/* Ticket list */}
      <div style={{ flex: 1, overflowY: 'auto', background: '#F8FAFC', padding: '6px 8px' }}>
        {conversations.length === 0 && (
          <div style={{ padding: 40, textAlign: 'center', color: '#94A3B8', fontSize: 13 }}>
            Keine Konversationen
          </div>
        )}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          {conversations.map(conv => (
            <TicketCard
              key={conv.id}
              conv={conv}
              selected={conv.id === selectedId}
              onClick={() => onSelect(conv.id)}
              onClose={onClose}
              onToggleStar={onToggleStar}
              onSnooze={onSnooze}
            />
          ))}
        </div>
      </div>
    </div>
  );
}