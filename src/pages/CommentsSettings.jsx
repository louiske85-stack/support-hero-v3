import React from 'react';
import ComingSoonHubPage from '@/components/comments/rules/ComingSoonHubPage';

export default function CommentsSettings() {
  return (
    <ComingSoonHubPage
      title="Allgemeine Einstellungen"
      subtitle="Übergreifende Konfiguration für den Kommentar-Hub."
      plannedFeatures={[
        'Standard-Zuweisung neuer Kommentare (Round-Robin / per Plattform / per Tag)',
        'SLA: Reaktionszeit pro Channel-Typ',
        'Eskalations-Regeln (welche Kommentare → menschlicher Agent)',
        'Benachrichtigungen: E-Mail / Slack / Push pro Event-Typ',
        'Geschäftszeiten & Sprachregeln',
        'Datenschutz: Anonymisierung gelöschter User',
      ]}
    />
  );
}
