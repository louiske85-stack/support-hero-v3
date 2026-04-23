// Zentrale Team-Mitglieder-Definition — eine Quelle der Wahrheit für den Posteingang.
// Später durch eine /api/team-Integration ersetzbar; die ID-Struktur ist kompatibel.

export const ME = {
  id: 'me',
  name: 'Louis Keßler',
  initials: 'LK',
  role: 'Admin · du',
};

export const DEMO_AGENTS = [
  ME,
  { id: 'marie', name: 'Marie Schmidt',  initials: 'MS', role: 'Support' },
  { id: 'jonas', name: 'Jonas Weber',    initials: 'JW', role: 'Support' },
];

// Kleiner Helper: Label/Initials aus einer Conversation ableiten.
// Unterstützt die drei historischen Shapes: assignee-Objekt, assignedTo-ID, 'me'-String.
export function assigneeDisplay(conv) {
  if (!conv) return null;
  if (conv.assignee?.initials) return conv.assignee;
  if (conv.assignee?.name) {
    const parts = conv.assignee.name.split(' ').filter(Boolean);
    const initials = parts.length === 1 ? parts[0][0] : (parts[0][0] + parts[parts.length - 1][0]);
    return { ...conv.assignee, initials: initials.toUpperCase() };
  }
  if (conv.assignedTo) {
    const a = DEMO_AGENTS.find(x => x.id === conv.assignedTo);
    if (a) return a;
  }
  return null;
}
