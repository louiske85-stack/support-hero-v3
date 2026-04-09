import React, { useState, useRef, useMemo, useEffect } from 'react';
import ReactDOM from 'react-dom';
import { RefreshCw, Upload, ArrowUpDown, Loader2, Trash2, MessageSquare, ChevronDown, Check, Minus, X } from 'lucide-react';
import ImportModal from './ImportModal';
import TagBadge from './TagBadge';

const getAvatarColor = (name) => {
  // Dezente, professionelle Grautöne mit leichtem Farbakzent
  const colors = ['#6366f1', '#8b5cf6', '#7c3aed', '#6d28d9', '#5b21b6', '#4c1d95'];
  const index = (name || '').charCodeAt(0) % colors.length;
  return colors[index];
};

const getTimeAgo = (date) => {
  if (!date) return '';
  const now = new Date();
  const then = new Date(date);
  const seconds = Math.floor((now - then) / 1000);
  if (seconds < 60) return 'gerade';
  if (seconds < 3600) return `${Math.floor(seconds / 60)}m`;
  if (seconds < 86400) return `${Math.floor(seconds / 3600)}h`;
  const days = Math.floor(seconds / 86400);
  return days > 1 ? `${days}T` : `${days}d`;
};

const statuses = {
  'open': { label: 'Offen', color: '#10b981', bg: '#ecfdf5' },
  'pending': { label: 'Wartend', color: '#f59e0b', bg: '#fffbeb' },
  'escalated': { label: 'Eskaliert', color: '#ef4444', bg: '#fef2f2' },
  'closed': { label: 'Geschlossen', color: '#6b7280', bg: '#f3f4f6' },
};

const TicketCard = ({ ticket, caseNumber, isSelected, isActive, onSelect, onClick, onStatusChange }) => {
  const [statusOpen, setStatusOpen] = useState(false);
  const dropdownRef = useRef(null);

  const name = ticket.from_name || ticket.from_email || 'Unbekannt';
  const initials = name.split(' ').map(n => n[0]).join('').substring(0, 2).toUpperCase();
  const avatarColor = getAvatarColor(name);
  const status = ticket.status || 'open';
  const currentStatus = statuses[status] || statuses['open'];
  const messageCount = ticket.message_count || 1;

  useEffect(() => {
    const handler = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setStatusOpen(false);
      }
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  return (
    <div 
      onClick={onClick}
      style={{
        display: 'flex',
        gap: '12px',
        padding: '16px',
        margin: '8px 12px',
        background: isSelected || isActive ? '#faf5ff' : 'white',
        border: isActive ? '2px solid #8b5cf6' : isSelected ? '2px solid #c4b5fd' : '1px solid #e5e7eb',
        borderRadius: '12px',
        cursor: 'pointer',
        transition: 'all 0.15s ease',
      }}
    >
      {/* Checkbox */}
      <div onClick={(e) => e.stopPropagation()} style={{ paddingTop: '4px', flexShrink: 0 }}>
        <button
          onClick={onSelect}
          style={{
            width: '20px',
            height: '20px',
            borderRadius: '50%',
            border: isSelected ? 'none' : '2px solid #d1d5db',
            background: isSelected ? '#8b5cf6' : 'white',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            cursor: 'pointer',
            padding: 0,
          }}
        >
          {isSelected && <Check size={10} color="white" strokeWidth={3} />}
        </button>
      </div>
      
      {/* Content */}
      <div style={{ flex: 1, minWidth: 0 }}>
        
        {/* Row 1: Avatar + Name + Time */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '8px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <div style={{
              width: '32px',
              height: '32px',
              borderRadius: '8px',
              background: avatarColor,
              color: 'white',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: '12px',
              fontWeight: 600,
              flexShrink: 0,
            }}>
              {initials}
            </div>
            <span style={{ fontSize: '14px', fontWeight: 600, color: '#111827' }}>
              {name}
            </span>
          </div>
          <span style={{ fontSize: '12px', color: '#9ca3af' }}>
            {getTimeAgo(ticket.received_at)}
          </span>
        </div>
        
        {/* Row 2: Subject */}
        <p style={{ fontSize: '14px', color: '#374151', margin: '0 0 12px', lineHeight: 1.4 }}>
          {ticket.subject || 'Kein Betreff'}
        </p>
        
        {/* Row 3: Status */}
        <div style={{ marginBottom: '14px', position: 'relative' }} ref={dropdownRef} onClick={(e) => e.stopPropagation()}>
          <button
            onClick={() => setStatusOpen(!statusOpen)}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '6px',
              padding: '6px 12px',
              fontSize: '12px',
              fontWeight: 500,
              color: currentStatus.color,
              background: currentStatus.bg,
              border: `1px solid ${currentStatus.color}30`,
              borderRadius: '6px',
              cursor: 'pointer',
            }}
          >
            <span style={{
              width: '6px',
              height: '6px',
              borderRadius: '50%',
              background: currentStatus.color,
              flexShrink: 0,
            }} />
            <span>{currentStatus.label}</span>
            <ChevronDown size={12} style={{ opacity: 0.7, transition: 'transform 0.2s', transform: statusOpen ? 'rotate(180deg)' : 'none' }} />
          </button>
          
          {/* Dropdown */}
          {statusOpen && (
            <div style={{
              position: 'absolute',
              bottom: 'calc(100% + 2px)',
              left: 0,
              background: 'white',
              borderRadius: '6px',
              boxShadow: '0 2px 8px rgba(0,0,0,0.12)',
              zIndex: 9999,
              padding: '4px 0',
            }}>
              {Object.entries(statuses).map(([key, s]) => (
                <button
                  key={key}
                  onClick={() => {
                    onStatusChange(key);
                    setStatusOpen(false);
                  }}
                  style={{
                    width: '100%',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '6px',
                    padding: '6px 10px',
                    fontSize: '12px',
                    color: '#374151',
                    background: 'transparent',
                    border: 'none',
                    cursor: 'pointer',
                    textAlign: 'left',
                    whiteSpace: 'nowrap',
                  }}
                >
                  <span style={{
                    width: '5px',
                    height: '5px',
                    borderRadius: '50%',
                    background: s.color,
                    flexShrink: 0,
                  }} />
                  <span>{s.label}</span>
                  {status === key && <Check size={10} color="#8b5cf6" style={{ marginLeft: '4px' }} />}
                </button>
              ))}
            </div>
          )}
        </div>
        
        {/* Row 4: Tags + Footer */}
        <div style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          paddingTop: '12px',
          borderTop: '1px solid #f3f4f6',
        }}>
          {/* Links: Tags */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
            {ticket.tags?.slice(0, 2).map((tag) => (
              <TagBadge key={tag.id} tag={tag} size="sm" />
            ))}
            {ticket.tags?.length > 2 && (
              <span style={{ fontSize: '11px', color: '#9ca3af' }}>+{ticket.tags.length - 2}</span>
            )}
          </div>
          
          {/* Rechts: Meta */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            {/* Case Number */}
            <span style={{ fontSize: '11px', fontFamily: 'monospace', color: '#9ca3af' }} title="Fallnummer">
              #{caseNumber}
            </span>
            
            {/* Message Count */}
            <span style={{ display: 'flex', alignItems: 'center', gap: '3px', fontSize: '11px', color: '#9ca3af' }} title={`${messageCount} Nachrichten`}>
              <MessageSquare size={11} style={{ opacity: 0.7 }} />
              <span>{messageCount}</span>
            </span>
            
            {/* Assignee Avatar */}
            {ticket.zugewiesenAn ? (
              <div 
                className={ticket.zugewiesenAn.farbe}
                style={{
                  width: '20px',
                  height: '20px',
                  borderRadius: '50%',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: 'white',
                  fontSize: '9px',
                  fontWeight: 600,
                }}
                title={ticket.zugewiesenAn.name}
              >
                {ticket.zugewiesenAn.name.split(' ').map(n => n[0]).join('')}
              </div>
            ) : (
              <span style={{
                width: '20px',
                height: '20px',
                borderRadius: '50%',
                background: '#e5e7eb',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: '9px',
                color: '#9ca3af',
              }}>
                ?
              </span>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default function TicketList({ tickets, selectedId, onSelect, isLoading, onRefresh, onImport, onDelete, onStatusChange }) {
  const [sortOrder, setSortOrder] = useState('newest');
  const [showSortDropdown, setShowSortDropdown] = useState(false);
  const [showImportModal, setShowImportModal] = useState(false);
  
  
  const [selectedIds, setSelectedIds] = useState([]);
  const sortDropdownRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (sortDropdownRef.current && !sortDropdownRef.current.contains(e.target)) {
        setShowSortDropdown(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const sortedTickets = useMemo(() => {
    return [...tickets].sort((a, b) => {
      const dateA = new Date(a.received_at || a.created_date);
      const dateB = new Date(b.received_at || b.created_date);
      return sortOrder === 'newest' ? dateB - dateA : dateA - dateB;
    });
  }, [tickets, sortOrder]);

  // Fallnummer berechnen (chronologisch nach Erstellung)
  const getCaseNumber = (ticketId) => {
    const sortedByCreation = [...tickets].sort((a, b) => 
      new Date(a.created_date) - new Date(b.created_date)
    );
    const index = sortedByCreation.findIndex(t => t.id === ticketId);
    return index + 1;
  };

  const toggleSelect = (id) => {
    setSelectedIds(prev => prev.includes(id) ? prev.filter(i => i !== id) : [...prev, id]);
  };

  const selectAll = () => {
    setSelectedIds(selectedIds.length === tickets.length ? [] : tickets.map(t => t.id));
  };

  const clearSelection = () => setSelectedIds([]);

  const handleDeleteSelected = () => {
    const count = selectedIds.length;
    if (!window.confirm(`Möchtest du ${count} Ticket${count !== 1 ? 's' : ''} wirklich löschen?`)) return;
    selectedIds.forEach(id => {
      const ticket = tickets.find(t => t.id === id);
      if (ticket) onDelete?.(ticket);
    });
    setSelectedIds([]);
  };

  const hasSelection = selectedIds.length > 0;
  const allSelected = selectedIds.length === tickets.length && tickets.length > 0;
  const someSelected = selectedIds.length > 0 && selectedIds.length < tickets.length;

  return (
    <React.Fragment>
      <div className="w-full border-r border-gray-200 flex flex-col overflow-hidden bg-white h-full">
        
        {/* Header */}
        <div className="flex items-center justify-between px-4 py-3 border-b border-gray-200">
          <h2 className="text-base font-semibold text-gray-900">Offen</h2>
          <div className="flex gap-1">
            <button
              onClick={onRefresh}
              disabled={isLoading}
              className="w-9 h-9 flex items-center justify-center border border-gray-200 rounded-lg hover:bg-gray-50 disabled:opacity-50 text-gray-500"
              title="Aktualisieren"
            >
              <RefreshCw size={16} className={isLoading ? 'animate-spin' : ''} />
            </button>
            <button
                onClick={() => setShowImportModal(true)}
                className="w-9 h-9 flex items-center justify-center border border-gray-200 rounded-lg hover:bg-gray-50 text-gray-500"
                title="Importieren"
              >
                <Upload size={16} />
              </button>
            <div className="relative" ref={sortDropdownRef}>
              <button
                onClick={() => setShowSortDropdown(!showSortDropdown)}
                className={`w-9 h-9 flex items-center justify-center border border-gray-200 rounded-lg hover:bg-gray-50 text-gray-500 ${showSortDropdown ? 'bg-gray-100' : ''}`}
                title="Sortieren"
              >
                <ArrowUpDown size={16} />
              </button>
              {showSortDropdown && (
                <div className="absolute right-0 top-full mt-1 w-40 bg-white border border-gray-200 rounded-lg shadow-lg z-20 overflow-hidden">
                  <button
                    onClick={() => { setSortOrder('newest'); setShowSortDropdown(false); }}
                    className={`w-full flex items-center justify-between px-3 py-2.5 text-sm hover:bg-gray-50 ${sortOrder === 'newest' ? 'text-violet-600 font-medium' : 'text-gray-700'}`}
                  >
                    Neueste zuerst
                    {sortOrder === 'newest' && <Check size={14} />}
                  </button>
                  <button
                    onClick={() => { setSortOrder('oldest'); setShowSortDropdown(false); }}
                    className={`w-full flex items-center justify-between px-3 py-2.5 text-sm hover:bg-gray-50 ${sortOrder === 'oldest' ? 'text-violet-600 font-medium' : 'text-gray-700'}`}
                  >
                    Älteste zuerst
                    {sortOrder === 'oldest' && <Check size={14} />}
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Selection Bar */}
        {hasSelection && (
          <div className="flex items-center justify-between px-4 py-3 bg-gray-50 border-b border-gray-200">
            <div className="flex items-center gap-3">
              <button
                onClick={selectAll}
                className={`w-5 h-5 rounded flex items-center justify-center border-2 text-white ${
                  allSelected ? 'bg-green-500 border-green-500' : someSelected ? 'bg-orange-500 border-orange-500' : 'border-gray-300'
                }`}
              >
                {allSelected ? <Check size={12} /> : someSelected ? <Minus size={12} /> : null}
              </button>
              <span className="text-sm font-medium text-gray-700">{selectedIds.length} ausgewählt</span>
            </div>
            <div className="flex gap-1">

              <button onClick={handleDeleteSelected} className="w-8 h-8 flex items-center justify-center rounded-md hover:bg-red-100 text-gray-500 hover:text-red-600" title="Löschen">
                <Trash2 size={16} />
              </button>
              <button onClick={clearSelection} className="w-8 h-8 flex items-center justify-center rounded-md hover:bg-gray-200 text-gray-500" title="Auswahl aufheben">
                <X size={16} />
              </button>
            </div>
          </div>
        )}

        {/* Ticket Count */}
        <div className="px-4 py-2 bg-gray-50 text-xs text-gray-500">
          {tickets.length} Tickets
        </div>

        {/* Ticket List */}
        <div className="flex-1 overflow-y-auto py-2">
          {isLoading ? (
            <div className="flex items-center justify-center py-12">
              <Loader2 className="w-6 h-6 text-violet-500 animate-spin" />
            </div>
          ) : tickets.length === 0 ? (
            <div className="p-6 text-center text-gray-500 text-sm">Keine Tickets gefunden</div>
          ) : (
            sortedTickets.map((ticket) => (
              <TicketCard
                key={ticket.id}
                ticket={ticket}
                caseNumber={getCaseNumber(ticket.id)}
                isSelected={selectedIds.includes(ticket.id)}
                isActive={selectedId === ticket.id}
                onSelect={() => toggleSelect(ticket.id)}
                onClick={() => onSelect(ticket)}
                onStatusChange={(status) => onStatusChange?.(ticket, status)}
              />
            ))
          )}
        </div>
      </div>

      <ImportModal isOpen={showImportModal} onClose={() => setShowImportModal(false)} onImport={onImport} />


    </React.Fragment>
  );
}