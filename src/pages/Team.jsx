import React, { useState, useEffect, useRef } from 'react';
import {
  RefreshCw, UserPlus, Users, UserCheck, Clock, Search, MoreHorizontal,
  Mail, Calendar, Shield, Trash2, X, Upload, MessageCircle,
  LayoutDashboard, Inbox, RotateCcw, BarChart3, MessageSquare,
  HelpCircle, FolderOpen, Settings,
} from 'lucide-react';
import { loadTeam, saveTeam, updateMember as updateTeamMember, subscribeTeam } from '../components/team/teamStore';

const PENDING_INVITES = [
  { id: 101, email: 'neu@company.de', rolle: 'mitglied', eingeladen: '2024-12-20' },
];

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
  const hasPhoto = !!member.photoUrl;

  const rolleStyles = {
    inhaber: { bg: 'bg-blue-50', text: 'text-blue-700', border: 'border-blue-200' },
    admin: { bg: 'bg-violet-50', text: 'text-violet-700', border: 'border-violet-200' },
    mitglied: { bg: 'bg-gray-50', text: 'text-gray-600', border: 'border-gray-200' },
  };

  const rolle = rolleStyles[member.rolle] || rolleStyles.mitglied;
  const tage = ['mo', 'di', 'mi', 'do', 'fr', 'sa', 'so'];
  const tageLabels = ['M', 'D', 'M', 'D', 'F', 'S', 'S'];

  return (
    <button
      onClick={onClick}
      className="w-full flex items-center gap-4 px-5 py-4 hover:bg-gray-50 transition-colors text-left group"
    >
      {/* Avatar */}
      <div className={`w-11 h-11 rounded-xl ${hasPhoto ? 'bg-gray-100' : avatarColors[member.farbe]} flex items-center justify-center flex-shrink-0 overflow-hidden`}>
        {hasPhoto
          ? <img src={member.photoUrl} alt="" className="w-full h-full object-cover" />
          : <span className="text-white font-semibold text-sm">{initials}</span>
        }
      </div>

      {/* Name & Email */}
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2">
          <p className="text-sm font-semibold text-gray-900">{member.name}</p>
          <span className={`px-2 py-0.5 rounded-md text-xs font-medium border ${rolle.bg} ${rolle.text} ${rolle.border}`}>
            {member.rolle.charAt(0).toUpperCase() + member.rolle.slice(1)}
          </span>
          <span className="px-2 py-0.5 bg-emerald-50 text-emerald-700 border border-emerald-200 rounded-md text-xs font-medium">
            {member.anstellung === 'vollzeit' ? 'Vollzeit' : 'Teilzeit'}
          </span>
        </div>
        <p className="text-sm text-gray-500 mt-0.5">{member.email}</p>
      </div>

      {/* Arbeitstage */}
      <div className="flex items-center gap-1">
        {tage.map((tag, i) => (
          <div
            key={tag}
            className={`w-7 h-7 rounded-lg flex items-center justify-center text-xs font-medium ${
              member.arbeitstage.includes(tag)
                ? 'bg-violet-500 text-white'
                : 'bg-gray-100 text-gray-400'
            }`}
          >
            {tageLabels[i]}
          </div>
        ))}
      </div>

      {/* Bereiche */}
      <div className="flex items-center gap-1 w-36">
        {member.bereiche.slice(0, 2).map(b => (
          <span key={b} className="px-2 py-1 bg-gray-100 text-gray-600 rounded-lg text-xs">
            {b}
          </span>
        ))}
        {member.bereiche.length > 2 && (
          <span className="text-xs text-gray-400">+{member.bereiche.length - 2}</span>
        )}
      </div>

      {/* Beigetreten */}
      <div className="text-right w-24">
        <p className="text-sm text-gray-500">
          {new Date(member.beigetreten).toLocaleDateString('de-DE')}
        </p>
      </div>

      {/* Actions */}
      <div className="opacity-0 group-hover:opacity-100 transition-opacity">
        <MoreHorizontal className="w-5 h-5 text-gray-400" />
      </div>
    </button>
  );
};

// Pending Invite Row
const PendingInviteRow = ({ invite }) => (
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
    <p className="text-sm text-gray-400 w-24 text-right">
      {new Date(invite.eingeladen).toLocaleDateString('de-DE')}
    </p>

    {/* Actions */}
    <div className="flex items-center gap-2">
      <button className="px-3 py-1.5 text-sm text-violet-600 hover:bg-violet-50 rounded-lg transition-colors">
        Erneut senden
      </button>
      <button className="px-3 py-1.5 text-sm text-red-600 hover:bg-red-50 rounded-lg transition-colors">
        Abbrechen
      </button>
    </div>
  </div>
);

// Member Slideout
const MemberSlideout = ({ member, onClose, onSave }) => {
  const [formData, setFormData] = useState({
    rolle: member.rolle,
    anstellung: member.anstellung,
    arbeitstage: member.arbeitstage,
    bereiche: member.bereiche,
    photoUrl: member.photoUrl || '',
    showInWidget: member.showInWidget !== false,
    berechtigungen: ['dashboard', 'inbox', 'retouren', 'analytics'],
  });
  const fileRef = useRef(null);

  const handlePhotoFile = (file) => {
    if (!file || !file.type.startsWith('image/')) return;
    const reader = new FileReader();
    reader.onload = (e) => setFormData(prev => ({ ...prev, photoUrl: e.target.result }));
    reader.readAsDataURL(file);
  };

  const tage = ['mo', 'di', 'mi', 'do', 'fr', 'sa', 'so'];
  const tageLabels = ['Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa', 'So'];

  const toggleTag = (tag) => {
    setFormData(prev => ({
      ...prev,
      arbeitstage: prev.arbeitstage.includes(tag)
        ? prev.arbeitstage.filter(t => t !== tag)
        : [...prev.arbeitstage, tag]
    }));
  };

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

  const initials = member.name.split(' ').map(n => n[0]).join('').toUpperCase();
  const avatarColors = {
    emerald: 'bg-emerald-500',
    blue: 'bg-blue-500',
    rose: 'bg-rose-500',
    amber: 'bg-amber-500',
    violet: 'bg-violet-500',
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      {/* Backdrop */}
      <div className="absolute inset-0 bg-black/20" onClick={onClose} />

      {/* Slideout */}
      <div className="relative bg-white w-full max-w-md h-full shadow-xl flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
          <h2 className="text-base font-semibold text-gray-900">Mitglied bearbeiten</h2>
          <div className="flex items-center gap-2">
            <button
              onClick={onClose}
              className="px-4 py-2 text-sm font-medium text-gray-600 hover:bg-gray-100 rounded-xl transition-colors"
            >
              Abbrechen
            </button>
            <button
              onClick={() => { onSave?.(formData); onClose(); }}
              className="px-4 py-2 bg-violet-600 hover:bg-violet-700 text-white text-sm font-medium rounded-xl transition-colors"
            >
              Speichern
            </button>
          </div>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          {/* Profile */}
          <div className="flex items-center gap-4">
            <div
              onClick={() => fileRef.current?.click()}
              className={`w-14 h-14 rounded-xl ${formData.photoUrl ? 'bg-gray-100' : avatarColors[member.farbe]} flex items-center justify-center cursor-pointer overflow-hidden relative group`}
              title="Foto hochladen"
            >
              {formData.photoUrl
                ? <img src={formData.photoUrl} alt="" className="w-full h-full object-cover" />
                : <span className="text-white font-bold text-lg">{initials}</span>
              }
              <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center rounded-xl">
                <Upload className="w-4 h-4 text-white" />
              </div>
            </div>
            <input
              ref={fileRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={(e) => { handlePhotoFile(e.target.files?.[0]); e.target.value = ''; }}
            />
            <div className="flex-1">
              <h3 className="text-lg font-semibold text-gray-900">{member.name}</h3>
              <p className="text-sm text-gray-500">{member.email}</p>
            </div>
            {formData.photoUrl && (
              <button
                onClick={() => setFormData(prev => ({ ...prev, photoUrl: '' }))}
                className="text-xs text-gray-400 hover:text-red-500 transition-colors"
                title="Foto entfernen"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          {/* Chat-Widget Sichtbarkeit */}
          <div className="flex items-start gap-3 p-4 bg-violet-50/50 border border-violet-100 rounded-xl">
            <div className="w-9 h-9 rounded-lg bg-violet-100 flex items-center justify-center flex-shrink-0">
              <MessageCircle className="w-4 h-4 text-violet-600" />
            </div>
            <div className="flex-1">
              <div className="flex items-center justify-between gap-2">
                <div>
                  <p className="text-sm font-semibold text-gray-900">Im Live-Chat anzeigen</p>
                  <p className="text-xs text-gray-500 mt-0.5">
                    Foto & Name erscheinen im Chat-Widget als Support-Agent.
                  </p>
                </div>
                <button
                  onClick={() => setFormData(prev => ({ ...prev, showInWidget: !prev.showInWidget }))}
                  className={`w-9 h-5 rounded-full relative flex-shrink-0 transition-colors ${formData.showInWidget ? 'bg-violet-600' : 'bg-gray-300'}`}
                >
                  <span className={`absolute top-0.5 w-4 h-4 bg-white rounded-full shadow-sm transition-all ${formData.showInWidget ? 'left-4' : 'left-0.5'}`} />
                </button>
              </div>
              {formData.showInWidget && !formData.bereiche?.includes('Support') && (
                <p className="text-xs text-amber-600 mt-2">
                  Mitglied erscheint nur im Widget wenn der Bereich „Support" zugewiesen ist.
                </p>
              )}
            </div>
          </div>

          {/* Rolle & Anstellung */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Rolle</label>
              <select
                value={formData.rolle}
                onChange={(e) => setFormData({ ...formData, rolle: e.target.value })}
                className="w-full px-4 py-2.5 bg-white border border-gray-200 rounded-xl text-sm focus:border-violet-500 focus:ring-1 focus:ring-violet-500 outline-none"
              >
                <option value="mitglied">Mitglied</option>
                <option value="admin">Admin</option>
                <option value="inhaber">Inhaber</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Anstellung</label>
              <select
                value={formData.anstellung}
                onChange={(e) => setFormData({ ...formData, anstellung: e.target.value })}
                className="w-full px-4 py-2.5 bg-white border border-gray-200 rounded-xl text-sm focus:border-violet-500 focus:ring-1 focus:ring-violet-500 outline-none"
              >
                <option value="vollzeit">Vollzeit</option>
                <option value="teilzeit">Teilzeit</option>
                <option value="freelancer">Freelancer</option>
              </select>
            </div>
          </div>

          {/* Divider */}
          <div className="border-t border-dashed border-gray-200" />

          {/* Arbeitstage */}
          <div>
            <div className="flex items-center gap-2 mb-4">
              <Calendar className="w-4 h-4 text-gray-400" />
              <span className="text-xs font-semibold text-gray-500 uppercase tracking-wide">Arbeitstage</span>
            </div>
            <div className="flex items-center gap-2">
              {tage.map((tag, i) => (
                <button
                  key={tag}
                  onClick={() => toggleTag(tag)}
                  className={`w-11 h-11 rounded-xl flex items-center justify-center text-sm font-semibold transition-all ${
                    formData.arbeitstage.includes(tag)
                      ? 'bg-violet-500 text-white shadow-sm'
                      : 'bg-gray-100 text-gray-400 hover:bg-gray-200'
                  }`}
                >
                  {tageLabels[i]}
                </button>
              ))}
            </div>
          </div>

          {/* Divider */}
          <div className="border-t border-dashed border-gray-200" />

          {/* Berechtigungen */}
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
              {['Admin', 'Support', 'Mitglied'].map(preset => (
                <button
                  key={preset}
                  className="px-3 py-1.5 border border-gray-200 rounded-lg text-sm font-medium text-gray-600 hover:border-violet-500 hover:text-violet-600 transition-colors"
                >
                  {preset}
                </button>
              ))}
            </div>

            {/* Berechtigungs-Grid */}
            <div className="grid grid-cols-2 gap-2">
              {berechtigungen.map(b => {
                const Icon = b.icon;
                const isActive = formData.berechtigungen.includes(b.id);

                return (
                  <button
                    key={b.id}
                    onClick={() => {
                      setFormData(prev => ({
                        ...prev,
                        berechtigungen: isActive
                          ? prev.berechtigungen.filter(x => x !== b.id)
                          : [...prev.berechtigungen, b.id]
                      }));
                    }}
                    className={`flex items-center gap-3 p-3 rounded-xl border-2 transition-all ${
                      isActive
                        ? 'border-violet-500 bg-violet-50'
                        : 'border-gray-200 hover:border-gray-300'
                    }`}
                  >
                    <div className={`w-9 h-9 rounded-lg ${b.color} flex items-center justify-center`}>
                      <Icon className="w-4 h-4 text-white" />
                    </div>
                    <span className={`text-sm font-medium ${isActive ? 'text-violet-700' : 'text-gray-700'}`}>
                      {b.label}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Divider */}
          <div className="border-t border-dashed border-gray-200" />

          {/* Danger Zone */}
          <div>
            <button className="w-full flex items-center justify-center gap-2 px-4 py-2.5 border border-red-200 text-red-600 rounded-xl text-sm font-medium hover:bg-red-50 transition-colors">
              <Trash2 className="w-4 h-4" />
              Mitglied entfernen
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

// Invite Modal
const InviteModal = ({ onClose }) => {
  const [email, setEmail] = useState('');
  const [rolle, setRolle] = useState('mitglied');

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      {/* Backdrop */}
      <div className="absolute inset-0 bg-black/20" onClick={onClose} />

      {/* Modal */}
      <div className="relative bg-white rounded-2xl shadow-xl w-full max-w-md mx-4">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
          <h2 className="text-base font-semibold text-gray-900">Mitglied einladen</h2>
          <button onClick={onClose} className="p-2 hover:bg-gray-100 rounded-lg">
            <X className="w-5 h-5 text-gray-400" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 space-y-5">
          {/* Email */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">E-Mail-Adresse</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="name@company.de"
              className="w-full px-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:border-violet-500 focus:ring-1 focus:ring-violet-500 outline-none"
            />
          </div>

          {/* Rolle */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Rolle</label>
            <div className="grid grid-cols-3 gap-2">
              {[
                { id: 'mitglied', label: 'Mitglied' },
                { id: 'admin', label: 'Admin' },
                { id: 'inhaber', label: 'Inhaber' },
              ].map(r => (
                <button
                  key={r.id}
                  onClick={() => setRolle(r.id)}
                  className={`py-3 rounded-xl border-2 text-sm font-medium transition-all ${
                    rolle === r.id
                      ? 'border-violet-500 bg-violet-50 text-violet-700'
                      : 'border-gray-200 text-gray-600 hover:border-gray-300'
                  }`}
                >
                  {r.label}
                </button>
              ))}
            </div>
          </div>

          {/* Actions */}
          <div className="flex gap-3 pt-2">
            <button
              onClick={onClose}
              className="flex-1 py-2.5 border border-gray-200 rounded-xl text-sm font-medium text-gray-700 hover:bg-gray-50 transition-colors"
            >
              Abbrechen
            </button>
            <button className="flex-1 py-2.5 bg-violet-600 hover:bg-violet-700 text-white rounded-xl text-sm font-medium transition-colors">
              Einladung senden
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

// Main Page Component
export default function TeamPage() {
  const [searchQuery, setSearchQuery] = useState('');
  const [activeFilter, setActiveFilter] = useState('alle');
  const [showInviteModal, setShowInviteModal] = useState(false);
  const [selectedMember, setSelectedMember] = useState(null);
  const [members, setMembers] = useState(() => loadTeam());

  // Sync: wenn der Store aktualisiert wird (z.B. von einem anderen Tab), re-rendern
  useEffect(() => {
    const unsub = subscribeTeam(setMembers);
    return unsub;
  }, []);

  const handleSaveMember = (patch) => {
    if (!selectedMember) return;
    const next = updateTeamMember(selectedMember.id, patch);
    setMembers(next);
  };

  const stats = {
    mitglieder: members.length,
    aktiv: members.filter(m => m.status === 'aktiv').length,
    ausstehend: PENDING_INVITES.length,
  };

  const filteredMembers = members.filter(m => {
    if (activeFilter === 'inhaber') return m.rolle === 'inhaber';
    if (searchQuery) {
      return m.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
             m.email.toLowerCase().includes(searchQuery.toLowerCase());
    }
    return true;
  });

  return (
    <div className="min-h-screen">
      {/* Header */}
      <div className="bg-white border-b border-gray-200 -mx-4 md:-mx-8 -mt-4 md:-mt-8 px-4 md:px-8">
        <div className="max-w-5xl mx-auto py-5">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-xl font-bold text-gray-900">Team</h1>
              <p className="text-sm text-gray-500 mt-0.5">Verwalte dein Team und Zugriffsrechte</p>
            </div>
            <div className="flex items-center gap-3">
              <button className="flex items-center gap-2 px-4 py-2.5 bg-white border border-gray-200 rounded-xl text-sm font-medium text-gray-700 hover:bg-gray-50 transition-colors">
                <RefreshCw className="w-4 h-4" />
                Aktualisieren
              </button>
              <button
                onClick={() => setShowInviteModal(true)}
                className="flex items-center gap-2 px-4 py-2.5 bg-violet-600 hover:bg-violet-700 text-white rounded-xl text-sm font-medium transition-colors"
              >
                <UserPlus className="w-4 h-4" />
                Mitglied einladen
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="max-w-5xl mx-auto py-6 space-y-6">
        {/* Stats Cards */}
        <div className="grid grid-cols-3 gap-4">
          <StatCard icon={Users} label="Mitglieder" value={stats.mitglieder} color="violet" />
          <StatCard icon={UserCheck} label="Aktiv" value={stats.aktiv} color="emerald" />
          <StatCard icon={Clock} label="Ausstehend" value={stats.ausstehend} color="amber" />
        </div>

        {/* Main Card */}
        <div className="bg-white rounded-2xl border border-gray-200">
          {/* Toolbar */}
          <div className="px-5 py-4 border-b border-gray-100 flex items-center justify-between">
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
                count={1}
                active={activeFilter === 'inhaber'}
                onClick={() => setActiveFilter('inhaber')}
              />
            </div>
          </div>

          {/* Members List */}
          <div className="divide-y divide-gray-100">
            {activeFilter === 'ausstehend' ? (
              PENDING_INVITES.length > 0 ? (
                PENDING_INVITES.map(invite => (
                  <PendingInviteRow key={invite.id} invite={invite} />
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
      </div>

      {/* Modals */}
      {showInviteModal && <InviteModal onClose={() => setShowInviteModal(false)} />}
      {selectedMember && (
        <MemberSlideout
          member={selectedMember}
          onClose={() => setSelectedMember(null)}
          onSave={handleSaveMember}
        />
      )}
    </div>
  );
}