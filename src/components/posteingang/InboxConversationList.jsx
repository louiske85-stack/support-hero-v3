import React, { useState, useRef, useEffect, useMemo } from 'react';
import { RefreshCw, Upload, Filter } from 'lucide-react';
import TicketCard from './TicketCard';
import InboxFilterDropdown from './InboxFilterDropdown';

const DEFAULT_FILTERS = { priority: 'Alle', waitTime: 'Alle' };

function ButtonGroupItem({ icon: Icon, title, onClick }) {
  const [hov, setHov] = useState(false);
  return (
    <button
      title={title}
      aria-label={title}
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

export default function InboxConversationList({
  conversations, selectedId, onSelect, filterLabel,
  onClose, onToggleStar, onSnooze, onUnsnooze, onAssign,
  onRefresh, onImport, width,
  listFilters, onListFiltersChange, listSort, onListSortChange,
}) {
  const filters = listFilters || DEFAULT_FILTERS;
  const activeSort = listSort || 'newest';
  const [filterOpen, setFilterOpen] = useState(false);
  const filterRef = useRef(null);

  const hasActiveFilter = useMemo(() =>
    Object.values(filters).some(v => v !== 'Alle'),
    [filters]
  );

  // Ungelesene (gefiltert) — Info im Header.
  const unreadCount = useMemo(() => conversations.filter(c => c.unread).length, [conversations]);

  useEffect(() => {
    if (!filterOpen) return;
    const handler = (e) => { if (filterRef.current && !filterRef.current.contains(e.target)) setFilterOpen(false); };
    const onKey = (e) => { if (e.key === 'Escape') setFilterOpen(false); };
    document.addEventListener('mousedown', handler);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', handler);
      document.removeEventListener('keydown', onKey);
    };
  }, [filterOpen]);

  return (
    <div style={{
      width: width || 300, borderRight: '1px solid rgba(226,232,240,0.6)',
      display: 'flex', flexDirection: 'column', flexShrink: 0, height: '100%',
      background: '#FFFFFF', minWidth: 250,
    }}>
      <div ref={filterRef} style={{ position: 'relative', flexShrink: 0 }}>
        <div style={{ height: 52, display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0 14px', boxSizing: 'border-box', background: '#FFFFFF', borderBottom: '1px solid rgba(226,232,240,0.7)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 6, minWidth: 0 }}>
            <span style={{ fontSize: 14, fontWeight: 600, color: '#1E293B', letterSpacing: '-0.005em', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
              {filterLabel || 'Alle Offenen'}
            </span>
            <span style={{ fontSize: 12, color: '#94A3B8', fontWeight: 400, flexShrink: 0 }}>
              {conversations.length}
              {unreadCount > 0 && (
                <span style={{ color: '#6366F1', fontWeight: 500, marginLeft: 4 }}>· {unreadCount} neu</span>
              )}
            </span>
          </div>
          <div style={{
            display: 'flex', alignItems: 'center',
            border: '1px solid rgba(226,232,240,0.5)', borderRadius: 6,
            overflow: 'hidden', flexShrink: 0,
          }}>
            <ButtonGroupItem icon={RefreshCw} title="Aktualisieren" onClick={onRefresh} />
            <div style={{ width: 1, alignSelf: 'stretch', background: 'rgba(226,232,240,0.5)' }} />
            <ButtonGroupItem icon={Upload} title="Importieren" onClick={onImport} />
            <div style={{ width: 1, alignSelf: 'stretch', background: 'rgba(226,232,240,0.5)' }} />
            <div style={{ position: 'relative' }}>
              <button
                onClick={() => setFilterOpen(p => !p)}
                aria-label="Filter & Sortierung"
                aria-expanded={filterOpen}
                aria-haspopup="true"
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
                <div aria-hidden="true" style={{
                  position: 'absolute', top: 4, right: 4,
                  width: 6, height: 6, borderRadius: '50%',
                  background: '#6366F1',
                }} />
              )}
            </div>
          </div>
        </div>

        {filterOpen && (
          <InboxFilterDropdown
            sort={activeSort}
            onSortChange={(v) => { onListSortChange?.(v); }}
            filters={filters}
            onFilterChange={(key, val) => onListFiltersChange?.({ ...filters, [key]: val })}
            onReset={() => onListFiltersChange?.(DEFAULT_FILTERS)}
          />
        )}
      </div>

      {/* Ticket list */}
      <div style={{ flex: 1, overflowY: 'auto', background: '#F8FAFC', padding: '6px 8px' }}>
        {conversations.length === 0 && (
          <div style={{ padding: '32px 16px', textAlign: 'center', color: '#94A3B8', fontSize: 13, lineHeight: 1.5 }}>
            Keine Konversationen
            <div style={{ fontSize: 11, color: '#CBD5E1', marginTop: 4 }}>
              {hasActiveFilter ? 'Filter zurücksetzen um mehr zu sehen' : 'Zur Zeit nichts zu tun — gut gemacht!'}
            </div>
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
              onUnsnooze={onUnsnooze}
              onAssign={onAssign}
            />
          ))}
        </div>
      </div>
    </div>
  );
}
