export const TOPICS = [
  {
    key: "allgemein",
    label: "Allgemein",
    questions: [
      { id: "stil_sprache", title: "Stil & Sprache", helper: "Wie soll dein Agent kommunizieren?", example: "Verwende einen freundlichen, professionellen Ton. Duze die Kund:innen. Keine Emojis. Kurze, klare Saetze." },
      { id: "support_zeiten", title: "Support-Zeiten", helper: "Wann antwortet ihr normalerweise?", example: "Mo-Fr 9-17 Uhr. Am Wochenende eingeschraenkt. Antwortzeit: innerhalb 24h an Werktagen." },
      { id: "grenzen_tabus", title: "Grenzen & Tabus (optional)", helper: "Was darf der Agent niemals tun?", example: "Keine Rabatte ohne Freigabe. Keine Rechtsberatung. Bei Drohungen/Anwalt/Anzeige immer eskalieren." },
    ],
  },
  {
    key: "retouren",
    label: "Retouren & Erstattungen",
    questions: [
      { id: "rueckgabefrist", title: "Rueckgabefrist", example: "Rueckgaben innerhalb von 14 Tagen nach Lieferung moeglich." },
      { id: "ruecksendekosten", title: "Ruecksendekosten", example: "Ruecksendekosten traegt grundsaetzlich der Kunde, ausser bei Defekt oder Falschlieferung." },
      { id: "erstattungsdauer", title: "Erstattungsdauer", example: "Erstattung nach Wareneingang innerhalb von 5-7 Werktagen auf die urspruengliche Zahlungsart." },
    ],
  },
  {
    key: "versand",
    label: "Versand & Lieferung",
    questions: [
      { id: "lieferzeiten", title: "Lieferzeiten", example: "Standardlieferung 2-4 Werktage innerhalb DE." },
      { id: "tracking", title: "Tracking", example: "Kund:innen erhalten Versandbestaetigung mit Tracking-Link automatisch per E-Mail." },
      { id: "lieferverzoegerungen", title: "Lieferverzoegerungen", example: "Bei Verzoegerung ueber 5 Werktage entschuldigen, Status pruefen und proaktiv informieren." },
    ],
  },
  {
    key: "zahlungen",
    label: "Zahlungen & Bestellungen",
    questions: [
      { id: "zahlungsarten", title: "Zahlungsarten", example: "Kreditkarte, PayPal, Klarna, Vorkasse." },
      { id: "storno_aenderungen", title: "Storno/Aenderungen", example: "Aenderungen sind moeglich solange die Bestellung nicht versandt wurde. Danach nur Retoure." },
      { id: "doppelte_zahlung", title: "Doppelte Zahlung / Zahlungsfehler", example: "Bei doppelter Zahlung pruefen wir und erstatten den Mehrbetrag." },
    ],
  },
  {
    key: "produkte",
    label: "Produkte & Nutzung",
    questions: [
      { id: "produktfragen", title: "Produktfragen vor Kauf", example: "Antworten basieren auf Produktbeschreibung/FAQ. Bei Unsicherheit nach Einsatzzweck fragen." },
      { id: "defekt_qualitaet", title: "Defekt / Qualitaetsproblem", example: "Bei Defekt Foto erfragen, Ersatz oder Erstattung je nach Fall anbieten." },
    ],
  },
  {
    key: "kommunikation",
    label: "Kommunikation & E-Mails",
    questions: [
      { id: "antwortzeit", title: "Antwortzeit", example: "Antwort innerhalb 24h (Werktage). Bei hohem Aufkommen kurze Info." },
      { id: "ton_beschwerden", title: "Ton bei Beschwerden", example: "Empathisch, entschuldigend, loesungsorientiert. Keine Schuldzuweisungen." },
      { id: "signatur_abschluss", title: "Signatur / Abschluss", example: "Mit freundlichen Gruessen, Support-Team [Brandname]" },
    ],
  },
  {
    key: "eskalation",
    label: "Eskalation & Spezialfaelle",
    questions: [
      { id: "wann_eskalieren", title: "Wann eskalieren?", example: "Bei rechtlichen Drohungen, Disputes, Zahlungsstreit, Betrugsverdacht." },
      { id: "wie_eskalieren", title: "Wie eskalieren?", example: "Transparente Info an Kund:in, Fall intern weiterleiten, Ticket markieren." },
    ],
  },
];

export const SOP_TITLES = {
  allgemein: "Allgemein - Grundlagen",
  retouren: "Retouren - Basisregeln",
  versand: "Versand - Basisregeln",
  zahlungen: "Zahlungen - Basisregeln",
  produkte: "Produkte - Basisregeln",
  kommunikation: "Kommunikation - Basisregeln",
  eskalation: "Eskalation - Basisregeln",
};