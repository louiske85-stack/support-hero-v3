// Widget-Registry für die Customer-Sidebar im Posteingang.
// User kann Widgets ein-/ausblenden und Reihenfolge ändern; persistiert in localStorage.

import SectionKundendaten from './SectionKundendaten';
import TagsSection from './TagsSection';
import SectionBestellungen from './SectionBestellungen';
import SectionOrderTimeline from './SectionOrderTimeline';
import SectionSchnellaktionen from './SectionSchnellaktionen';
import SectionNotizen from './SectionNotizen';
import SectionRetouren from './SectionRetouren';

// Registry: Jedes Widget hat key, title (für Edit-Mode), Component, locked (nicht entfernbar)
export const WIDGET_REGISTRY = [
  { key: 'kundendaten',   title: 'Kundendaten',       Component: SectionKundendaten,       locked: true  },
  { key: 'tags',          title: 'Tags',               Component: TagsSection,             locked: false },
  { key: 'bestellungen',  title: 'Bestellungen',       Component: SectionBestellungen,     locked: false },
  { key: 'timeline',      title: 'Bestell-Timeline',   Component: SectionOrderTimeline,    locked: false },
  { key: 'schnellaktionen', title: 'Schnellaktionen', Component: SectionSchnellaktionen,   locked: false },
  { key: 'notizen',       title: 'Notizen',            Component: SectionNotizen,          locked: false },
  { key: 'retouren',      title: 'Retouren',           Component: SectionRetouren,         locked: false },
];

// Default-Reihenfolge (sichtbare Widgets)
export const DEFAULT_VISIBLE = [
  'kundendaten',
  'tags',
  'bestellungen',
  'timeline',
  'schnellaktionen',
  'notizen',
  'retouren',
];

const STORAGE_KEY = 'sh_posteingang_widgets_v1';

export function loadWidgetOrder() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return { visible: [...DEFAULT_VISIBLE], hidden: [] };
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed.visible)) return { visible: [...DEFAULT_VISIBLE], hidden: [] };
    // Validiere gegen Registry — unbekannte Keys rausfiltern, neue Keys ans Ende packen
    const registryKeys = WIDGET_REGISTRY.map(w => w.key);
    const visible = parsed.visible.filter(k => registryKeys.includes(k));
    const hidden = (parsed.hidden || []).filter(k => registryKeys.includes(k));
    // Neue Keys in Registry, die noch nicht in visible oder hidden sind → ans Ende von visible
    registryKeys.forEach(k => {
      if (!visible.includes(k) && !hidden.includes(k)) visible.push(k);
    });
    // Locked widgets sind immer visible und immer ganz oben
    WIDGET_REGISTRY.filter(w => w.locked).forEach(w => {
      if (!visible.includes(w.key)) visible.unshift(w.key);
    });
    return { visible, hidden };
  } catch (_) {
    return { visible: [...DEFAULT_VISIBLE], hidden: [] };
  }
}

export function saveWidgetOrder(state) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch (_) { /* ignore */ }
}

export function getWidgetByKey(key) {
  return WIDGET_REGISTRY.find(w => w.key === key);
}
