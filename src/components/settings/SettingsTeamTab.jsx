import React, { useState } from 'react';
import {
  RefreshCw,
  UserPlus,
  Users,
  UserCheck,
  Clock,
  Search,
  Mail,
  X,
  Shield,
  Trash2,
  LayoutDashboard,
  Inbox,
  RotateCcw,
  BarChart3,
  MessageSquare,
  HelpCircle,
  FolderOpen,
  Settings,
} from 'lucide-react';
import { toast } from 'sonner';

// Mock Data
const MEMBERS_DATA = [
  {
    id: 1,
    name: 'Max Mustermann',
    email: 'max@company.de',
    rolle: 'inhaber',
    anstellung: 'vollzeit',
    bereiche: ['Support', 'Retouren'],
    beigetreten: '2024-01-24',
    status: 'aktiv',
    farbe: 'emerald',
  },
  {
    id: 2,
    name: 'Anna Schmidt',
    email: 'anna@company.de',
    rolle: 'admin',
    anstellung: 'vollzeit',
    bereiche: ['Support'],
    beigetreten: '2024-03-15',
    status: 'aktiv',
    farbe: 'blue',
  },
  {
    id: 3,
    name: 'Tom Weber',
    email: 'tom@company.de',
    rolle: 'mitglied',
    anstellung: 'teilzeit',
    bereiche: ['Retouren'],
    beigetreten: '2024-06-10',
    status: 'aktiv',
    farbe: 'rose',
  },
];

const PENDING_INVITES_DATA = [
  { id: 101, email: 'neu@company.de', rolle: 'mitglied', eingeladen: '2024-12-20' },
];

const FARBEN = ['emerald', 'blue', 'rose', 'amber', 'violet'];

// Stat Card Component
const StatCard = ({ icon: Icon, label, value, color }) => {
  const colors = {
    violet: 'bg-violet-100 text-violet-600',
    emerald: 'bg-emerald-100 text-emerald-600',
    amber: 'bg-amber-100 text-amber-600',
  };

  return (
    <div className="bg-white rounded-2xl border border-gray-200 p-5 flex items-center justify-between">
      <div>
        <p className="text-sm text-gray-500">{label}</p>
        <p className="text-2xl font-bold text-gray-900 mt-1">{value}</p>
      </div>
      <div className={`w-12 h-12 rounded-xl ${colors[color]} flex items-center justify-center`}>
        <Icon className="w-6 h-6" />
      </div>
    </div>
  );
};

// Filter Tab Component
const FilterTab = ({ label, count, active, onClick }) => (
  <button
    onClick={onClick}
    className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
      active
        ? 'bg-white shadow-sm text-gray-900'
        : 'text-gray-500 hover:text-gray-700'
    }`}
  >
    {label}
    <span className={`ml-2 px-1.5 py-0.5 rounded text-xs ${
      active ? 'bg-violet-100 text-violet-700' : 'bg-gray-200 text-gray-600'
    }`}>
      {count}
    </span>
  </button>
);

// Member Row Component
const MemberRow = ({ member, onClick }) => {
  const initials = member.name.split(' ').map(n => n[0]).join('').toUpperCase();

  const avatarColors = {
    emerald: 'bg-emerald-500',
    blue: 'bg-blue-500',
    rose: 'bg-rose-500',
    amber: 'bg-amber-500',
    violet: 'bg-violet-500',
  };

  const rolleStyles = {
    inhaber: { bg: 'bg-blue-50', text: 'text-blue-700', border: 'border-blue-200' },
    admin: { bg: 'bg-violet-50', text: 'text-violet-700', border: 'border-violet-200' },
    mitglied: { bg: 'bg-gray-50', text: 'text-gray-600', border: 'border-gray-200' },
  };

  const rolle = rolleStyles[member.rolle] || rolleStyles.mitglied;

  return (
    <button
      onClick={onClick}
      className="w-full flex items-center gap-4 px-5 py-4 hover:bg-gray-50 transition-colors text-left group"
    >
      {/* Avatar */}
      <div className={`w-11 h-11 rounded-xl ${avatarColors[member.farbe] || 'bg-violet-500'} flex items-center justify-center flex-shrink-0`}>
        <span className="text-white font-semibold text-sm">{initials}</span>
      </div>

      {/* Name & Email */}
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2 flex-wrap">
          <p className="text-sm font-semibold text-gray-900">{member.name}</p>
          <span className={`px-2 py-0.5 rounded-md text-xs font-medium border ${rolle.bg} ${rolle.text} ${rolle.border}`}>
            {member.rolle.charAt(0).toUpperCase() + member.rolle.slice(1)}
          </span>
        </div>
        <p className="text-sm text-gray-500 mt-0.5">{member.email}</p>
      </div>

      {/* Bereiche */}
      <div className="hidden md:flex items-center gap-1 w-32">
        {member.bereiche && member.bereiche.slice(0, 2).map(b => (
          <span key={b} className="px-2 py-1 bg-gray-100 text-gray-600 rounded-lg text-xs">
            {b}
          </span>
        ))}
        {member.bereiche && member.bereiche.length > 2 && (
          <span className="text-xs text-gray-400">+{member.bereiche.length - 2}</span>
        )}
      </div>

      {/* Beigetreten */}
      <div className="hidden sm:block text-right w-24">
        <p className="text-sm text-gray-500">
          {new Date(member.beigetreten).toLocaleDateString('de-DE')}
        </p>
      </div>

    </button>
  );
};

// Pending Invite Row
const PendingInviteRow = ({ invite, onResend, onCancel }) => (
  <div className="flex items-center gap-4 px-5 py-4 hover:bg-gray-50 transition-colors">
    {/* Icon */}
    <div className="w-11 h-11 rounded-xl bg-amber-100 flex items-center justify-center flex-shrink-0">
      <Mail className="w-5 h-5 text-amber-600" />
    </div>

    {/* Email */}
    <div className="flex-1">
      <p className="text-sm font-medium text-gray-900">{invite.email}</p>
      <p className="text-xs text-gray-500">Einladung ausstehend</p>
    </div>

    {/* Rolle */}
    <span className="px-2 py-0.5 bg-gray-50 text-gray-600 border border-gray-200 rounded-md text-xs font-medium">
      {invite.rolle.charAt(0).toUpperCase() + invite.rolle.slice(1)}
    </span>

    {/* Datum */}
    <p className="text-sm text-gray-400 w-24 text-right hidden sm:block">
      {new Date(invite.eingeladen).toLocaleDateString('de-DE')}
    </p>

    {/* Actions */}
    <div className="flex items-center gap-2">
      <button 
        onClick={() => onResend(invite.id)}
        className="px-3 py-1.5 text-sm text-violet-600 hover:bg-violet-50 rounded-lg transition-colors"
      >
        Erneut senden
      </button>
      <button 
        onClick={() => onCancel(invite.id)}
        className="px-3 py-1.5 text-sm text-red-600 hover:bg-red-50 rounded-lg transition-colors"
      >
        Abbrechen
      </button>
    </div>
  </div>
);

// Member Slideout (für Bearbeiten UND Hinzufügen)
const MemberSlideout = ({ member, onClose, onSave, onDelete, isNew }) => {
  const [formData, setFormData] = useState({
    name: member?.name || '',
    email: member?.email || '',
    rolle: member?.rolle || 'mitglied',
    bereiche: member?.bereiche ? [...member.bereiche] : [],
    berechtigungen: ['dashboard', 'inbox', 'retouren', 'analytics'],
  });

  const berechtigungen = [
    { id: 'dashboard', icon: LayoutDashboard, label: 'Dashboard', color: 'bg-rose-500' },
    { id: 'inbox', icon: Inbox, label: 'Inbox & Tickets', color: 'bg-blue-500' },
    { id: 'retouren', icon: RotateCcw, label: 'Retouren', color: 'bg-emerald-500' },
    { id: 'analytics', icon: BarChart3, label: 'Analytics', color: 'bg-violet-500' },
    { id: 'channels', icon: MessageSquare, label: 'Channels', color: 'bg-red-500' },
    { id: 'helpcenter', icon: HelpCircle, label: 'Help Center', color: 'bg-teal-500' },
    { id: 'verwaltung', icon: FolderOpen, label: 'Verwaltung', color: 'bg-amber-500' },
    { id: 'einstellungen', icon: Settings, label: 'Einstellungen', color: 'bg-gray-500' },
  ];

  const initials = formData.name ? formData.name.split(' ').map(n => n[0]).join('').toUpperCase() : '?';
  const avatarColors = {
    emerald: 'bg-emerald-500',
    blue: 'bg-blue-500',
    rose: 'bg-rose-500',
    amber: 'bg-amber-500',
    violet: 'bg-violet-500',
  };

  const handleSave = () => {
    if (isNew) {
      if (!formData.name || !formData.email) {
        toast.error('Name und E-Mail sind erforderlich');
        return;
      }
      onSave({
        name: formData.name,
        email: formData.email,
        rolle: formData.rolle,
        bereiche: formData.bereiche,
        berechtigungen: formData.berechtigungen,
      });
      toast.success('Mitglied hinzugefügt');
    } else {
      onSave({
        ...member,
        rolle: formData.rolle,
        bereiche: formData.bereiche,
        berechtigungen: formData.berechtigungen,
      });
      toast.success('Änderungen gespeichert');
    }
    onClose();
  };

  const applyPreset = (perms) => {
    setFormData(prev => ({ ...prev, berechtigungen: [...perms] }));
  };

  const togglePermission = (permId) => {
    setFormData(prev => ({
      ...prev,
      berechtigungen: prev.berechtigungen.includes(permId)
        ? prev.berechtigungen.filter(x => x !== permId)
        : [...prev.berechtigungen, permId]
    }));
  };

  return (
    <div className="fixed inset-0 z-[100] flex justify-end">
      {/* Backdrop */}
      <div 
        className="absolute inset-0 bg-black/30" 
        onClick={onClose} 
      />

      {/* Slideout Panel */}
      <div 
        className="relative bg-white w-full max-w-md h-full shadow-2xl flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex-shrink-0 flex items-center justify-between px-6 py-4 border-b border-gray-100 bg-white">
          <h2 className="text-base font-semibold text-gray-900">
            {isNew ? 'Mitglied hinzufügen' : 'Mitglied bearbeiten'}
          </h2>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-sm font-medium text-gray-600 hover:bg-gray-100 rounded-xl transition-colors"
            >
              Abbrechen
            </button>
            <button 
              type="button"
              onClick={handleSave}
              className="px-4 py-2 bg-violet-600 hover:bg-violet-700 text-white text-sm font-medium rounded-xl transition-colors"
            >
              {isNew ? 'Hinzufügen' : 'Speichern'}
            </button>
          </div>
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto">
          <div className="p-6 space-y-6">
            {/* Profile / Input Fields */}
            {isNew ? (
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Name</label>
                  <input
                    type="text"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    placeholder="Max Mustermann"
                    className="w-full px-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:border-violet-500 focus:ring-1 focus:ring-violet-500 outline-none"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">E-Mail-Adresse</label>
                  <input
                    type="email"
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    placeholder="name@company.de"
                    className="w-full px-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:border-violet-500 focus:ring-1 focus:ring-violet-500 outline-none"
                  />
                </div>
              </div>
            ) : (
              <div className="flex items-center gap-4">
                <div className={`w-14 h-14 rounded-xl ${avatarColors[member?.farbe] || 'bg-violet-500'} flex items-center justify-center`}>
                  <span className="text-white font-bold text-lg">{initials}</span>
                </div>
                <div>
                  <h3 className="text-lg font-semibold text-gray-900">{member?.name}</h3>
                  <p className="text-sm text-gray-500">{member?.email}</p>
                </div>
              </div>
            )}

            {/* Rolle */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Rolle</label>
              <select
                value={formData.rolle}
                onChange={(e) => setFormData({ ...formData, rolle: e.target.value })}
                className="w-full px-4 py-2.5 bg-white border border-gray-200 rounded-xl text-sm focus:border-violet-500 focus:ring-1 focus:ring-violet-500 outline-none cursor-pointer"
              >
                <option value="mitglied">Mitglied</option>
                <option value="admin">Admin</option>
                <option value="inhaber">Inhaber</option>
              </select>
            </div>

            {/* Divider */}
            <div className="border-t border-dashed border-gray-200" />

            {/* Berechtigungen Section */}
            <div>
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2">
                  <Shield className="w-4 h-4 text-gray-400" />
                  <span className="text-xs font-semibold text-gray-500 uppercase tracking-wide">Berechtigungen</span>
                </div>
                <span className="px-2 py-0.5 bg-amber-100 text-amber-700 rounded text-xs font-medium">
                  Angepasst
                </span>
              </div>

              <p className="text-xs text-gray-500 mb-4">Bereiche, auf die dieses Mitglied zugreifen kann</p>

              {/* Preset Buttons */}
              <div className="flex items-center gap-2 mb-4">
                <button
                  type="button"
                  onClick={() => applyPreset(['dashboard', 'inbox', 'retouren', 'analytics', 'channels', 'helpcenter', 'verwaltung', 'einstellungen'])}
                  className="px-3 py-1.5 border border-gray-200 rounded-lg text-sm font-medium text-gray-600 hover:border-violet-500 hover:text-violet-600 hover:bg-violet-50 transition-colors cursor-pointer"
                >
                  Admin
                </button>
                <button
                  type="button"
                  onClick={() => applyPreset(['dashboard', 'inbox', 'retouren'])}
                  className="px-3 py-1.5 border border-gray-200 rounded-lg text-sm font-medium text-gray-600 hover:border-violet-500 hover:text-violet-600 hover:bg-violet-50 transition-colors cursor-pointer"
                >
                  Support
                </button>
                <button
                  type="button"
                  onClick={() => applyPreset(['dashboard', 'inbox'])}
                  className="px-3 py-1.5 border border-gray-200 rounded-lg text-sm font-medium text-gray-600 hover:border-violet-500 hover:text-violet-600 hover:bg-violet-50 transition-colors cursor-pointer"
                >
                  Mitglied
                </button>
              </div>

              {/* Berechtigungs-Grid */}
              <div className="grid grid-cols-2 gap-2">
                {berechtigungen.map(b => {
                  const Icon = b.icon;
                  const isActive = formData.berechtigungen.includes(b.id);

                  return (
                    <div
                      key={b.id}
                      onClick={() => togglePermission(b.id)}
                      className={`flex items-center gap-3 p-3 rounded-xl border-2 transition-all cursor-pointer select-none ${
                        isActive
                          ? 'border-violet-500 bg-violet-50'
                          : 'border-gray-200 hover:border-gray-300 hover:bg-gray-50'
                      }`}
                    >
                      <div className={`w-9 h-9 rounded-lg ${b.color} flex items-center justify-center flex-shrink-0`}>
                        <Icon className="w-4 h-4 text-white" />
                      </div>
                      <span className={`text-sm font-medium ${isActive ? 'text-violet-700' : 'text-gray-700'}`}>
                        {b.label}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Divider */}
            <div className="border-t border-dashed border-gray-200" />

            {/* Danger Zone - nur beim Bearbeiten */}
            {!isNew && (
              <div className="pb-4">
                <button 
                  type="button"
                  onClick={() => {
                    onDelete(member.id);
                    onClose();
                  }}
                  className="w-full flex items-center justify-center gap-2 px-4 py-2.5 border border-red-200 text-red-600 rounded-xl text-sm font-medium hover:bg-red-50 transition-colors cursor-pointer"
                >
                  <Trash2 className="w-4 h-4" />
                  Mitglied entfernen
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};



// Main Component
export default function SettingsTeamTab() {
  const [searchQuery, setSearchQuery] = useState('');
  const [activeFilter, setActiveFilter] = useState('alle');
  const [selectedMember, setSelectedMember] = useState(null);
  const [showAddSlideout, setShowAddSlideout] = useState(false);
  const [isRefreshing, setIsRefreshing] = useState(false);

  const [members, setMembers] = useState(MEMBERS_DATA);
  const [pendingInvites, setPendingInvites] = useState(PENDING_INVITES_DATA);

  const stats = {
    mitglieder: members.length,
    aktiv: members.filter(m => m.status === 'aktiv').length,
    ausstehend: pendingInvites.length,
  };

  const filteredMembers = members.filter(m => {
    if (activeFilter === 'inhaber') return m.rolle === 'inhaber';
    if (searchQuery) {
      return m.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
             m.email.toLowerCase().includes(searchQuery.toLowerCase());
    }
    return true;
  });

  const handleRefresh = () => {
    setIsRefreshing(true);
    setTimeout(() => setIsRefreshing(false), 1000);
  };

  const handleAddMember = (newMemberData) => {
    const newMember = {
      id: Date.now(),
      name: newMemberData.name,
      email: newMemberData.email,
      rolle: newMemberData.rolle,
      anstellung: 'vollzeit',
      bereiche: newMemberData.bereiche || [],
      beigetreten: new Date().toISOString().split('T')[0],
      status: 'aktiv',
      farbe: FARBEN[members.length % FARBEN.length],
    };
    setMembers(prev => [...prev, newMember]);
  };

  const handleSaveMember = (updatedMember) => {
    setMembers(prev => prev.map(m => m.id === updatedMember.id ? updatedMember : m));
  };

  const handleDeleteMember = (id) => {
    setMembers(prev => prev.filter(m => m.id !== id));
    toast.success('Mitglied entfernt');
  };

  return (
    <div className="space-y-6">
      {/* Header Actions */}
      <div className="flex items-center justify-end gap-3">
        <button
          onClick={handleRefresh}
          className="flex items-center gap-2 px-4 py-2.5 bg-white border border-gray-200 rounded-xl text-sm font-medium text-gray-700 hover:bg-gray-50 transition-colors"
        >
          <RefreshCw className={`w-4 h-4 ${isRefreshing ? 'animate-spin' : ''}`} />
          Aktualisieren
        </button>
        <button
          onClick={() => setShowAddSlideout(true)}
          className="flex items-center gap-2 px-4 py-2.5 bg-violet-600 hover:bg-violet-700 text-white rounded-xl text-sm font-medium transition-colors"
        >
          <UserPlus className="w-4 h-4" />
          Mitglied hinzufügen
        </button>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-3 gap-4">
        <StatCard icon={Users} label="Mitglieder" value={stats.mitglieder} color="violet" />
        <StatCard icon={UserCheck} label="Aktiv" value={stats.aktiv} color="emerald" />
        <StatCard icon={Clock} label="Ausstehend" value={stats.ausstehend} color="amber" />
      </div>

      {/* Main Card */}
      <div className="bg-white rounded-2xl border border-gray-200">
        {/* Toolbar */}
        <div className="px-5 py-4 border-b border-gray-100 flex items-center justify-between flex-wrap gap-4">
          {/* Search */}
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Mitglied suchen..."
              className="pl-10 pr-4 py-2 bg-gray-50 border border-gray-200 rounded-xl text-sm w-72 focus:bg-white focus:border-violet-500 focus:ring-1 focus:ring-violet-500 outline-none transition-all"
            />
          </div>

          {/* Filter Tabs */}
          <div className="flex items-center gap-1 bg-gray-100 p-1 rounded-xl">
            <FilterTab
              label="Alle"
              count={stats.mitglieder}
              active={activeFilter === 'alle'}
              onClick={() => setActiveFilter('alle')}
            />
            <FilterTab
              label="Ausstehend"
              count={stats.ausstehend}
              active={activeFilter === 'ausstehend'}
              onClick={() => setActiveFilter('ausstehend')}
            />
            <FilterTab
              label="Inhaber"
              count={members.filter(m => m.rolle === 'inhaber').length}
              active={activeFilter === 'inhaber'}
              onClick={() => setActiveFilter('inhaber')}
            />
          </div>
        </div>

        {/* Members List */}
        <div className="divide-y divide-gray-100">
          {activeFilter === 'ausstehend' ? (
            pendingInvites.length > 0 ? (
              pendingInvites.map(invite => (
                <PendingInviteRow
                  key={invite.id}
                  invite={invite}
                  onResend={(id) => toast.success('Einladung erneut gesendet')}
                  onCancel={(id) => {
                    setPendingInvites(prev => prev.filter(i => i.id !== id));
                    toast.success('Einladung abgebrochen');
                  }}
                />
              ))
            ) : (
              <div className="px-5 py-12 text-center">
                <Mail className="w-10 h-10 text-gray-300 mx-auto mb-3" />
                <p className="text-sm text-gray-500">Keine ausstehenden Einladungen</p>
              </div>
            )
          ) : filteredMembers.length > 0 ? (
            filteredMembers.map(member => (
              <MemberRow
                key={member.id}
                member={member}
                onClick={() => setSelectedMember(member)}
              />
            ))
          ) : (
            <div className="px-5 py-12 text-center">
              <Users className="w-10 h-10 text-gray-300 mx-auto mb-3" />
              <p className="text-sm text-gray-500">Keine Mitglieder gefunden</p>
            </div>
          )}
        </div>
      </div>

      {/* Slideouts */}
      {showAddSlideout && (
        <MemberSlideout
          member={null}
          isNew={true}
          onClose={() => setShowAddSlideout(false)}
          onSave={handleAddMember}
          onDelete={() => {}}
        />
      )}
      {selectedMember && (
        <MemberSlideout
          member={selectedMember}
          isNew={false}
          onClose={() => setSelectedMember(null)}
          onSave={handleSaveMember}
          onDelete={handleDeleteMember}
        />
      )}
    </div>
  );
}