export const CATEGORIES = [
  {
    key: "allgemein",
    label: "Allgemein",
    title: "Allgemein",
    questions: [
      {
        id: "stil_sprache",
        label: "Frage 1 – Stil & Sprache",
        prompt: "Wie soll dein Agent kommunizieren?",
        example: "Verwende einen freundlichen, professionellen Ton.\nDuze die Kund:innen. Bleibe ruhig, empathisch und lösungsorientiert.\nKeine Emojis. Kurze, klare Sätze.",
      },
      {
        id: "grundhaltung",
        label: "Frage 2 – Grundhaltung im Support",
        prompt: "Wie kulant soll dein Support sein?",
        example: "Handle grundsätzlich kundenorientiert und lösungsfokussiert.\nKleine Ausnahmen sind erlaubt, solange sie nachvollziehbar sind.\nBei Unsicherheiten lieber Rücksprache halten.",
      },
      {
        id: "grenzen_tabus",
        label: "Frage 3 – Grenzen & Tabus (optional)",
        prompt: "Was darf der Agent nicht tun oder sagen?",
        example: "Gib niemals Rabatte ohne Freigabe.\nMache keine rechtlichen Aussagen.\nLeite bei Drohungen, Eskalationen oder rechtlichen Schritten an einen Menschen weiter.",
      },
    ],
  },
  {
    key: "retouren",
    label: "Retouren & Erstattungen",
    title: "Retouren & Erstattungen",
    questions: [
      { id: "rueckgabefrist", label: "Frage 1 – Rückgabefrist", prompt: "", example: "Kund:innen können Bestellungen innerhalb von 14 Tagen zurückgeben." },
      { id: "ruecksendekosten", label: "Frage 2 – Rücksendekosten", prompt: "", example: "Die Rücksendekosten trägt grundsätzlich der Kunde, außer bei Defekten oder Falschlieferungen." },
      { id: "rueckerstattungen", label: "Frage 3 – Rückerstattungen", prompt: "", example: "Rückerstattungen erfolgen nach Wareneingang innerhalb von 5–7 Werktagen auf die ursprüngliche Zahlungsmethode." },
    ],
  },
  {
    key: "versand",
    label: "Versand & Lieferung",
    title: "Versand & Lieferung",
    questions: [
      { id: "lieferzeiten", label: "Frage 1 – Lieferzeiten", prompt: "", example: "Die Lieferzeit beträgt in der Regel 2–4 Werktage innerhalb Deutschlands." },
      { id: "versandstatus", label: "Frage 2 – Versandstatus", prompt: "", example: "Kund:innen erhalten automatisch eine Versandbestätigung mit Tracking-Link." },
      { id: "verzoegerungen", label: "Frage 3 – Verzögerungen", prompt: "", example: "Bei Lieferverzögerungen über 5 Werktage informieren wir proaktiv und entschuldigen uns." },
    ],
  },
  {
    key: "zahlungen",
    label: "Zahlungen & Bestellungen",
    title: "Zahlungen & Bestellungen",
    questions: [
      { id: "zahlungsarten", label: "Frage 1 – Zahlungsarten", prompt: "", example: "Wir akzeptieren Kreditkarte, PayPal, Klarna und Vorkasse." },
      { id: "fehlgeschlagen", label: "Frage 2 – Fehlgeschlagene Zahlungen", prompt: "", example: "Bei fehlgeschlagenen Zahlungen bitte freundlich um erneuten Versuch oder alternative Zahlungsart bitten." },
    ],
  },
  {
    key: "produkte",
    label: "Produkte & Nutzung",
    title: "Produkte & Nutzung",
    questions: [
      { id: "produktfragen", label: "Frage 1 – Produktfragen", prompt: "", example: "Beantworte Fragen auf Basis der Produktbeschreibung und FAQ." },
      { id: "produktprobleme", label: "Frage 2 – Probleme mit Produkten", prompt: "", example: "Bei Defekten oder Funktionsproblemen Lösungsvorschläge anbieten oder Ersatz prüfen." },
    ],
  },
  {
    key: "kommunikation",
    label: "Kommunikation & E-Mails",
    title: "Kommunikation & E-Mails",
    questions: [
      { id: "antwortzeit", label: "Frage 1 – Antwortzeit", prompt: "", example: "Antworte in der Regel innerhalb von 24 Stunden an Werktagen." },
      { id: "ton_beschwerden", label: "Frage 2 – Ton bei Beschwerden", prompt: "", example: "Bleibe ruhig, verständnisvoll und entschuldigend, auch bei emotionalen Nachrichten." },
    ],
  },
  {
    key: "eskalation",
    label: "Eskalation & Spezialfälle",
    title: "Eskalation & Spezialfälle",
    questions: [
      { id: "wann_eskalieren", label: "Frage 1 – Wann eskalieren?", prompt: "", example: "Eskalieren bei rechtlichen Drohungen, Zahlungsstreitigkeiten oder extrem unzufriedenen Kund:innen." },
      { id: "wie_eskalieren", label: "Frage 2 – Wie eskalieren?", prompt: "", example: "Informiere den Kunden transparent und leite den Fall intern weiter." },
    ],
  },
];

export const CATEGORY_TITLES = {
  allgemein: "Allgemein – Grundlagen & Tonalität",
  retouren: "Retouren – Basisregeln",
  versand: "Versand – Basisregeln",
  zahlungen: "Zahlungen – Basisregeln",
  produkte: "Produkte – Basisregeln",
  kommunikation: "Kommunikation – Basisregeln",
  eskalation: "Eskalation – Basisregeln",
};