import React from 'react';
import ComingSoonHubPage from '@/components/comments/rules/ComingSoonHubPage';

export default function CommentsKI() {
  return (
    <ComingSoonHubPage
      title="KI-Klassifikation"
      subtitle="Konfiguriere wie Kommentare automatisch in Sentiment & Intent eingeordnet werden."
      plannedFeatures={[
        'Sentiment-Modell auswählen (Standard / Eigene Wortliste / Externes Modell)',
        'Intent-Kategorien anpassen (Frage, Beschwerde, Lob, Spam, Lead, Sonstiges)',
        'Schwellenwerte pro Plattform (z.B. „Negativ" ab welchem Score?)',
        'Eigene Beispiele zum Training hinzufügen',
        'Performance-Übersicht: Genauigkeit pro Kategorie & Knowledge-Gaps',
      ]}
    />
  );
}
