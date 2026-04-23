// Zentraler Store für Team-Members. Wird vom /Team-Hub UND vom Live-Chat-Widget gelesen.
// Support-Members werden im Chat-Widget als Avatare angezeigt (photoUrl oder Initialen).

const KEY = 'sh_team_members_v1';

export const DEPARTMENTS = ['Support', 'Retouren', 'Marketing', 'Operations'];
export const ROLES = ['inhaber', 'admin', 'mitglied'];

// Demo-Portrait-URLs — generische Gesichter aus randomuser.me, stabile IDs für
// konsistente Preview. Werden ersetzt, sobald Team-Mitglieder eigene Fotos hochladen.
export const DEFAULT_TEAM = [
  {
    id: 1,
    name: 'Louis Keßler',
    email: 'louis@company.de',
    rolle: 'inhaber',
    anstellung: 'vollzeit',
    arbeitstage: ['mo', 'di', 'mi', 'do', 'fr'],
    bereiche: ['Support', 'Retouren'],
    beigetreten: '2024-01-24',
    status: 'aktiv',
    farbe: 'emerald',
    photoUrl: 'https://randomuser.me/api/portraits/men/32.jpg',
    showInWidget: true,
  },
  {
    id: 2,
    name: 'Sara Klein',
    email: 'sara@company.de',
    rolle: 'admin',
    anstellung: 'vollzeit',
    arbeitstage: ['mo', 'di', 'mi', 'do', 'fr'],
    bereiche: ['Support'],
    beigetreten: '2024-03-15',
    status: 'aktiv',
    farbe: 'blue',
    photoUrl: 'https://randomuser.me/api/portraits/women/44.jpg',
    showInWidget: true,
  },
  {
    id: 3,
    name: 'Tom Weber',
    email: 'tom@company.de',
    rolle: 'mitglied',
    anstellung: 'teilzeit',
    arbeitstage: ['mo', 'mi', 'fr'],
    bereiche: ['Support'],
    beigetreten: '2024-06-10',
    status: 'aktiv',
    farbe: 'rose',
    photoUrl: 'https://randomuser.me/api/portraits/men/18.jpg',
    showInWidget: true,
  },
];

export function loadTeam() {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return [...DEFAULT_TEAM];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) && parsed.length ? parsed : [...DEFAULT_TEAM];
  } catch (_) {
    return [...DEFAULT_TEAM];
  }
}

export function saveTeam(members) {
  try {
    localStorage.setItem(KEY, JSON.stringify(members));
    window.dispatchEvent(new CustomEvent('sh:team:updated'));
  } catch (_) {}
}

export function updateMember(id, patch) {
  const members = loadTeam();
  const next = members.map(m => m.id === id ? { ...m, ...patch } : m);
  saveTeam(next);
  return next;
}

// Nur die Member die im Chat-Widget erscheinen sollen.
// Filter: Support-Department + showInWidget + aktiv.
export function getWidgetTeam() {
  return loadTeam()
    .filter(m => m.status === 'aktiv')
    .filter(m => m.showInWidget !== false)
    .filter(m => (m.bereiche || []).includes('Support'));
}

// Hilfsfunktion: Initialen aus Name
export function getInitials(name) {
  if (!name) return '?';
  const parts = name.trim().split(/\s+/);
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

// Subscribe für React-Komponenten (cross-tab + same-tab via CustomEvent)
export function subscribeTeam(callback) {
  const handler = () => callback(loadTeam());
  window.addEventListener('sh:team:updated', handler);
  window.addEventListener('storage', handler);
  return () => {
    window.removeEventListener('sh:team:updated', handler);
    window.removeEventListener('storage', handler);
  };
}
