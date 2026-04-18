// Registry of human-readable labels for autopilot settings.
// Used to build smart toast messages when a setting changes.

const PERSONALITY_LABELS = {
  friendly: 'Freundlich & Locker',
  professional: 'Professionell & Höflich',
  empathetic: 'Empathisch & Warm',
  direct: 'Direkt & Effizient',
  custom: 'Benutzerdefiniert',
};

const RESPONSE_DELAY_LABELS = {
  instant: 'Sofort',
  '5min': '5 Minuten',
  '15min': '15 Minuten',
  '30min': '30 Minuten',
  '1h': '1 Stunde',
};

const REFUNDS_POLICY_LABELS = {
  none: 'Keine Erstattungen',
  limited: 'Begrenzte Erstattungen',
  full: 'Volle Erstattungen',
};

const UNCERTAINTY_LABELS = {
  draft: 'Entwurf erstellen',
  escalate: 'An Team eskalieren',
  ask: 'Rückfrage an Kunde',
};

const ANSWER_STYLE_LABELS = {
  freundlich_hilfsbereit: 'Freundlich & Hilfsbereit',
  sachlich_kurz: 'Sachlich & Kurz',
  ausführlich: 'Ausführlich',
};

export const FIELD_REGISTRY = {
  personality:        { label: 'Antwortpersönlichkeit', values: PERSONALITY_LABELS },
  active_personality: { label: 'Antwortpersönlichkeit', values: PERSONALITY_LABELS },
  responseDelay:      { label: 'Antwortzeit-Verzögerung', values: RESPONSE_DELAY_LABELS },
  auto_send:          { label: 'Automatisches Senden', values: { true: 'Aktiv', false: 'Deaktiviert' } },
  confidence_threshold: { label: 'Konfidenz-Schwelle', format: v => `${v}%` },
  refunds_policy:     { label: 'Erstattungsrichtlinie', values: REFUNDS_POLICY_LABELS },
  refunds_max_eur:    { label: 'Max. Erstattungsbetrag', format: v => `${v} €` },
  uncertainty_behavior: { label: 'Bei Unsicherheit', values: UNCERTAINTY_LABELS },
  answer_style:       { label: 'Antwortstil', values: ANSWER_STYLE_LABELS },
  business_hours:     { label: 'Geschäftszeiten' },
  avatar_descriptions:{ label: 'Avatar-Beschreibungen' },
  allowed_answers:    { label: 'Zugelassene Themen' },
  critical_handover:  { label: 'Kritische Fälle' },
};

function formatValue(key, value) {
  const entry = FIELD_REGISTRY[key];
  if (!entry) return null;
  if (entry.format) return entry.format(value);
  if (entry.values) {
    const k = typeof value === 'boolean' ? String(value) : value;
    return entry.values[k] || null;
  }
  return null;
}

// Shallow-diff two config objects; return the first changed field as descriptor.
export function diffSettings(prev = {}, next = {}) {
  const keys = new Set([...Object.keys(prev), ...Object.keys(next)]);
  const changes = [];
  keys.forEach(key => {
    const a = prev[key];
    const b = next[key];
    const sameJson = JSON.stringify(a) === JSON.stringify(b);
    if (sameJson) return;
    const entry = FIELD_REGISTRY[key];
    changes.push({
      key,
      label: entry?.label || key,
      valueLabel: formatValue(key, b),
      rawValue: b,
    });
  });
  return changes;
}

// Build a friendly toast message for a change set.
export function buildChangeMessage(changes) {
  if (!changes || !changes.length) return null;
  if (changes.length === 1) {
    const c = changes[0];
    if (c.valueLabel) {
      return {
        title: `${c.label} aktualisiert`,
        description: `${c.label} ist jetzt „${c.valueLabel}" und wird ab sofort automatisch angewendet.`,
      };
    }
    return {
      title: `${c.label} aktualisiert`,
      description: 'Änderung wurde gespeichert und wird ab sofort automatisch angewendet.',
    };
  }
  return {
    title: 'Einstellungen aktualisiert',
    description: `${changes.length} Einstellungen geändert — wird ab sofort automatisch angewendet.`,
  };
}
