import React from 'react';
import ComingSoonHubPage from '@/components/comments/rules/ComingSoonHubPage';

export default function CommentsTemplates() {
  return (
    <ComingSoonHubPage
      title="Antwort-Vorlagen"
      subtitle="Pflege wiederverwendbare Antwort-Bausteine, die im Composer per /-Shortcut eingefügt werden."
      plannedFeatures={[
        'Vorlagen-Bibliothek mit AI-Klassifikations-Hierarchie (z.B. „Versand → Tracking → fehlt")',
        'Pro Vorlage: zugelassene Kanäle, Sprachen, Variablen ({{username}} etc.)',
        'Geteilt mit Posteingang-Macros — eine Quelle der Wahrheit',
        'Verwendungs-Statistik pro Vorlage',
        'Import/Export als JSON',
      ]}
    />
  );
}
