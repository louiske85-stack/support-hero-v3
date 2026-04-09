import React, { useState } from 'react';
import { Search, Plus, ChevronDown, Inbox, AtSign, Users, Tag, Trash2 } from 'lucide-react';
import SearchModal from './SearchModal';
import ComposeModal from './ComposeModal';

// Default tags - initially empty
const DEFAULT_TAGS = [];

const TAG_COLORS = [
  '#ef4444', '#f59e0b', '#10b981', '#3b82f6', 
  '#8b5cf6', '#ec4899', '#6366f1', '#14b8a6',
];

const SidebarSection = ({ title, expanded, onToggle, action, children }) =>
<div className="mb-2">
    <button
    onClick={onToggle}
    className="w-full flex items-center justify-between px-2 py-2 text-xs font-semibold text-gray-400 uppercase tracking-wider hover:text-gray-600 transition-colors">

      <div className="flex items-center gap-1">
        <ChevronDown className={`w-3.5 h-3.5 transition-transform ${expanded ? '' : '-rotate-90'}`} />
        <span>{title}</span>
      </div>
      {action &&
    <div onClick={(e) => e.stopPropagation()}>
          {action}
        </div>
    }
    </button>
    {expanded &&
  <div className="mt-1">
        {children}
      </div>
  }
  </div>;


const SidebarItem = ({ icon: Icon, dot, outline, label, count, active, onClick }) => {
  const dotColors = {
    green: 'bg-green-500',
    yellow: 'bg-yellow-500',
    blue: 'bg-blue-500',
    gray: 'bg-gray-400',
    beige: 'bg-amber-200',
    dark: 'bg-slate-700',
    red: 'bg-red-500'
  };

  return (
    <button
      onClick={onClick}
      className={`w-full flex items-center justify-between px-3 py-2.5 rounded-lg text-sm transition-colors ${
      active ?
      'bg-gray-100 font-medium' :
      'hover:bg-gray-50'}`
      }>

      <div className="flex items-center gap-3">
        {Icon && <Icon className="bg-transparent text-violet-600 lucide lucide-inbox lucide-users w-5 h-5" />}
        {outline &&
        <div className="w-4 h-4 rounded-full border-2 border-gray-300" />
        }
        {dot &&
        <span className={`w-2.5 h-2.5 rounded-full ${dotColors[dot]}`} />
        }
        <span className={active ? 'text-gray-900' : 'text-gray-700'}>{label}</span>
      </div>
      {count !== undefined && count > 0 &&
      <span className={`text-xs font-medium px-2 py-0.5 rounded ${
      active ?
      'bg-gray-700 text-white' :
      'text-gray-500'}`
      }>
          {count}
        </span>
      }
    </button>);

};

export default function InboxSidebar({ activeFilter, onFilterChange, counts = {}, tickets = [], onSelectTicket, activeTag, onTagChange }) {
  const [expandedSections, setExpandedSections] = useState({
    ansichten: true,
    status: true,
    lesestatus: true,
    labels: true,
    tags: true
  });

  const [searchOpen, setSearchOpen] = useState(false);
  const [composeOpen, setComposeOpen] = useState(false);
  
  // Tags state
  const [tags, setTags] = useState(DEFAULT_TAGS);
  const [showCreateTag, setShowCreateTag] = useState(false);
  const [newTagName, setNewTagName] = useState('');
  const [newTagColor, setNewTagColor] = useState('#8b5cf6');
  const [tagToDelete, setTagToDelete] = useState(null);

  const toggleSection = (section) => {
    setExpandedSections((prev) => ({ ...prev, [section]: !prev[section] }));
  };
  
  const handleCreateTag = () => {
    if (!newTagName.trim()) return;
    const newTag = { 
      id: Date.now(), 
      name: newTagName.trim(), 
      farbe: newTagColor,
      count: 0 
    };
    setTags([...tags, newTag]);
    setNewTagName('');
    setNewTagColor('#8b5cf6');
    setShowCreateTag(false);
  };
  
  const handleDeleteTag = () => {
    if (!tagToDelete) return;
    setTags(prev => prev.filter(t => t.id !== tagToDelete.id));
    if (activeTag?.id === tagToDelete.id) {
      onTagChange?.(null);
      onFilterChange('alle');
    }
    setTagToDelete(null);
  };

  return (
    <>
      <div className="w-60 border-r border-gray-200 flex flex-col overflow-hidden flex-shrink-0 bg-white">
        
        {/* Header */}
        <div className="px-4 py-5 flex-shrink-0">
          <div className="flex items-center justify-between">
            <span className="font-bold text-lg text-gray-900">Posteingang</span>
            <div className="flex items-center gap-1">
              <button
                onClick={() => setSearchOpen(true)}
                className="w-8 h-8 flex items-center justify-center hover:bg-gray-100 rounded-lg transition-colors">

                <Search className="w-5 h-5 text-gray-400" />
              </button>
              <button
                onClick={() => setComposeOpen(true)}
                className="w-8 h-8 flex items-center justify-center bg-violet-600 hover:bg-violet-700 rounded-lg transition-colors">

                <Plus className="w-4 h-4 text-white" />
              </button>
            </div>
          </div>
        </div>
        
        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto px-3 pb-4">
          
          {/* ANSICHTEN */}
          <SidebarSection
            title="ANSICHTEN"
            expanded={expandedSections.ansichten}
            onToggle={() => toggleSection('ansichten')}>

            <SidebarItem
              icon={Inbox}
              label="Alle Tickets"
              count={counts.alle || 35}
              active={activeFilter === 'alle'}
              onClick={() => onFilterChange('alle')} />

            <SidebarItem
              icon={AtSign}
              label="Meine Tickets"
              count={counts.meine || 9}
              active={activeFilter === 'meine'}
              onClick={() => onFilterChange('meine')} />

            <SidebarItem
              icon={Users}
              label="Nicht zugewiesen"
              count={counts.unassigned || 26}
              active={activeFilter === 'unassigned'}
              onClick={() => onFilterChange('unassigned')} />

          </SidebarSection>
          
          {/* STATUS */}
          <SidebarSection
            title="STATUS"
            expanded={expandedSections.status}
            onToggle={() => toggleSection('status')}>

            <SidebarItem
              outline
              label="Alle"
              active={activeFilter === 'status-alle'}
              onClick={() => onFilterChange('status-alle')} />

            <SidebarItem
              dot="green"
              label="Offen"
              count={counts.offen || 34}
              active={activeFilter === 'offen'}
              onClick={() => onFilterChange('offen')} />

            <SidebarItem
              dot="yellow"
              label="Wartend"
              count={counts.wartend || 0}
              active={activeFilter === 'wartend'}
              onClick={() => onFilterChange('wartend')} />

            <SidebarItem
              dot="red"
              label="Eskaliert"
              count={counts.eskaliert || 0}
              active={activeFilter === 'eskaliert'}
              onClick={() => onFilterChange('eskaliert')} />

            <SidebarItem
              dot="gray"
              label="Geschlossen"
              count={counts.geschlossen || 1}
              active={activeFilter === 'geschlossen'}
              onClick={() => onFilterChange('geschlossen')} />

          </SidebarSection>
          
          {/* LESESTATUS */}
          <SidebarSection
            title="LESESTATUS"
            expanded={expandedSections.lesestatus}
            onToggle={() => toggleSection('lesestatus')}>

            <SidebarItem
              outline
              label="Alle"
              active={activeFilter === 'lese-alle'}
              onClick={() => onFilterChange('lese-alle')} />

            <SidebarItem
              dot="blue"
              label="Ungelesen"
              count={counts.ungelesen || 0}
              active={activeFilter === 'ungelesen'}
              onClick={() => onFilterChange('ungelesen')} />

            <SidebarItem
              dot="beige"
              label="Gelesen"
              count={counts.gelesen || 0}
              active={activeFilter === 'gelesen'}
              onClick={() => onFilterChange('gelesen')} />

          </SidebarSection>
          
          {/* LABELS - DUNKLE DOTS */}
          <SidebarSection
            title="LABELS"
            expanded={expandedSections.labels}
            onToggle={() => toggleSection('labels')}>

            <SidebarItem
              icon={Inbox}
              label="Alle Labels"
              active={activeFilter === 'alle-labels'}
              onClick={() => onFilterChange('alle-labels')} />

            <SidebarItem
              dot="dark"
              label="Retoure/Umtausch"
              active={activeFilter === 'retoure'}
              onClick={() => onFilterChange('retoure')} />

            <SidebarItem
              dot="dark"
              label="Bestellstatus"
              active={activeFilter === 'bestellstatus'}
              onClick={() => onFilterChange('bestellstatus')} />

            <SidebarItem
              dot="dark"
              label="Lieferausnahme"
              active={activeFilter === 'lieferausnahme'}
              onClick={() => onFilterChange('lieferausnahme')} />

            <SidebarItem
              dot="dark"
              label="Rechtliches"
              active={activeFilter === 'rechtliches'}
              onClick={() => onFilterChange('rechtliches')} />

            <SidebarItem
              dot="dark"
              label="Werbung"
              active={activeFilter === 'werbung'}
              onClick={() => onFilterChange('werbung')} />

            <SidebarItem
              dot="dark"
              label="System"
              active={activeFilter === 'system'}
              onClick={() => onFilterChange('system')} />

            <SidebarItem
              dot="dark"
              label="Geschäftsführung"
              active={activeFilter === 'geschaeftsfuehrung'}
              onClick={() => onFilterChange('geschaeftsfuehrung')} />

            <SidebarItem
              dot="dark"
              label="Allgemein"
              active={activeFilter === 'allgemein'}
              onClick={() => onFilterChange('allgemein')} />

          </SidebarSection>
          
          {/* TAGS */}
          <SidebarSection
            title="TAGS"
            expanded={expandedSections.tags}
            onToggle={() => toggleSection('tags')}
            action={
            <button
              className="p-1 hover:bg-gray-100 rounded transition-colors"
              onClick={(e) => { e.stopPropagation(); setShowCreateTag(!showCreateTag); }}
              title="Tag erstellen">
                <Plus className="w-3.5 h-3.5 text-gray-400" />
              </button>
            }>
            
            {/* Inline Create Tag Form */}
            {showCreateTag && (
              <div className="mx-2 mb-2 p-3 bg-gray-50 rounded-xl">
                <input
                  type="text"
                  value={newTagName}
                  onChange={(e) => setNewTagName(e.target.value)}
                  placeholder="Tag Name..."
                  className="w-full px-3 py-2 bg-white border border-gray-200 rounded-lg text-sm focus:border-violet-500 outline-none mb-2"
                  autoFocus
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') handleCreateTag();
                    if (e.key === 'Escape') setShowCreateTag(false);
                  }}
                />
                
                {/* Farbauswahl */}
                <div className="flex items-center gap-1.5 mb-3">
                  {TAG_COLORS.map((farbe) => (
                    <button
                      key={farbe}
                      onClick={() => setNewTagColor(farbe)}
                      className={`w-5 h-5 rounded-full transition-transform ${
                        newTagColor === farbe ? 'ring-2 ring-offset-1 ring-violet-500 scale-110' : 'hover:scale-110'
                      }`}
                      style={{ backgroundColor: farbe }}
                    />
                  ))}
                </div>
                
                {/* Buttons */}
                <div className="flex gap-2">
                  <button
                    onClick={() => setShowCreateTag(false)}
                    className="flex-1 px-3 py-1.5 text-xs text-gray-600 hover:bg-gray-200 rounded-lg transition-colors"
                  >
                    Abbrechen
                  </button>
                  <button
                    onClick={handleCreateTag}
                    disabled={!newTagName.trim()}
                    className="flex-1 px-3 py-1.5 bg-violet-600 hover:bg-violet-700 disabled:bg-violet-300 text-white text-xs rounded-lg transition-colors"
                  >
                    Erstellen
                  </button>
                </div>
              </div>
            )}

            {/* Tags Liste */}
            {tags.length > 0 ? (
              <>
                {tags.map((tag) => (
                  <div
                    key={tag.id}
                    className={`group flex items-center justify-between px-3 py-2 rounded-lg text-sm transition-colors ${
                      activeTag?.id === tag.id
                        ? 'bg-violet-50'
                        : 'hover:bg-gray-50'
                    }`}
                  >
                    <button
                      onClick={() => {
                        onTagChange?.(tag);
                        onFilterChange('tag-' + tag.id);
                      }}
                      className="flex items-center gap-2.5 flex-1 min-w-0"
                    >
                      <span 
                        className="w-2 h-2 rounded-full flex-shrink-0"
                        style={{ backgroundColor: tag.farbe }}
                      />
                      <span className={`truncate ${activeTag?.id === tag.id ? 'text-violet-700 font-medium' : 'text-gray-600'}`}>
                        {tag.name}
                      </span>
                    </button>
                    <div className="flex items-center gap-1.5">
                      {tag.count > 0 && (
                        <span className={`text-xs px-1.5 py-0.5 rounded ${
                          activeTag?.id === tag.id
                            ? 'bg-violet-100 text-violet-700'
                            : 'bg-gray-100 text-gray-500'
                        }`}>
                          {tag.count}
                        </span>
                      )}
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          setTagToDelete(tag);
                        }}
                        className="p-1 opacity-0 group-hover:opacity-100 hover:bg-red-50 rounded transition-all"
                        title="Tag löschen"
                      >
                        <Trash2 className="w-3.5 h-3.5 text-gray-400 hover:text-red-500" />
                      </button>
                    </div>
                  </div>
                ))}
              </>
            ) : (
              <div className="px-3 py-4 text-center">
                <Tag className="w-6 h-6 text-gray-300 mx-auto mb-2" />
                <p className="text-xs text-gray-400">Keine Tags</p>
                <button 
                  onClick={() => setShowCreateTag(true)}
                  className="text-xs text-violet-600 hover:underline mt-1"
                >
                  Ersten Tag erstellen
                </button>
              </div>
            )}
          </SidebarSection>
          
        </div>
        
      </div>
      
      {/* Search Modal */}
      <SearchModal
        isOpen={searchOpen}
        onClose={() => setSearchOpen(false)}
        tickets={tickets}
        onSelectTicket={onSelectTicket} />

      
      {/* Compose Modal */}
      <ComposeModal
        isOpen={composeOpen}
        onClose={() => setComposeOpen(false)} />
      
      {/* Delete Tag Confirmation Modal */}
      {tagToDelete && (
        <div className="fixed inset-0 z-50 flex items-center justify-center">
          <div className="absolute inset-0 bg-black/30 backdrop-blur-sm" onClick={() => setTagToDelete(null)} />
          <div className="relative bg-white rounded-2xl shadow-2xl w-full max-w-xs mx-4 overflow-hidden border border-gray-100">
            <div className="pt-5 pb-4 px-5 text-center">
              <div className="w-12 h-12 bg-red-50 rounded-xl flex items-center justify-center mx-auto mb-3">
                <Trash2 className="w-6 h-6 text-red-500" />
              </div>
              <h3 className="text-base font-semibold text-gray-900 mb-1.5">Tag löschen?</h3>
              <p className="text-sm text-gray-500">
                <span 
                  className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-xs font-medium mx-1"
                  style={{ 
                    backgroundColor: `${tagToDelete.farbe}12`, 
                    color: tagToDelete.farbe
                  }}
                >
                  <span 
                    className="w-1.5 h-1.5 rounded-full" 
                    style={{ backgroundColor: tagToDelete.farbe }}
                  />
                  {tagToDelete.name}
                </span>
                wird dauerhaft entfernt.
              </p>
              {tagToDelete.count > 0 && (
                <p className="text-xs text-amber-600 mt-2.5 p-2 bg-amber-50 rounded-lg">
                  {tagToDelete.count} Ticket(s) betroffen
                </p>
              )}
            </div>
            <div className="px-5 pb-5 flex gap-2">
              <button
                onClick={() => setTagToDelete(null)}
                className="flex-1 px-3 py-2 border border-gray-200 rounded-lg text-sm font-medium text-gray-600 hover:bg-gray-50 transition-colors"
              >
                Abbrechen
              </button>
              <button
                onClick={handleDeleteTag}
                className="flex-1 px-3 py-2 bg-red-500 hover:bg-red-600 text-white rounded-lg text-sm font-medium transition-colors"
              >
                Löschen
              </button>
            </div>
          </div>
        </div>
      )}

    </>);

}