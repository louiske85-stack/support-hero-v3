export const CATEGORIES = [
  {
    key: "allgemein",
    label: "Allgemein",
    questions: [
      {
        id: "stil_sprache",
        title: "Wie soll dein KI-Agent grundsätzlich mit Kund:innen kommunizieren? Beschreibe Tonalität, Ansprache, Stil und Wortwahl möglichst konkret.",
        example: "Unser Agent kommuniziert freundlich, professionell und ruhig.\nDie Ansprache erfolgt per Du.\nDie Sprache ist klar, sachlich und lösungsorientiert.\nEmojis werden nicht verwendet."
      },
      {
        id: "erreichbarkeit",
        title: "Zu welchen Zeiten ist euer Kundenservice erreichbar und wann soll der Agent auf Anfragen antworten?",
        example: "Unser Kundenservice ist Montag bis Freitag von 9:00 bis 17:00 Uhr erreichbar.\nE-Mails werden innerhalb von 24 Stunden an Werktagen beantwortet."
      },
      {
        id: "unsicherheit",
        title: "Wie soll der Agent reagieren, wenn Informationen fehlen oder ein Fall unklar ist?",
        example: "Bei Unsicherheiten soll der Agent keine verbindlichen Zusagen machen\nund den Fall an einen menschlichen Mitarbeitenden weiterleiten."
      },
      {
        id: "tabus",
        title: "Welche Handlungen oder Aussagen sind für den Agenten strikt verboten?",
        example: "Keine Rabatte ohne Freigabe,\nkeine rechtlichen Aussagen,\nkeine eigenständigen Entscheidungen bei Eskalationen."
      }
    ]
  },
  {
    key: "retouren",
    label: "Retouren & Erstattungen",
    questions: [
      {
        id: "voraussetzungen",
        title: "Unter welchen Voraussetzungen können Kund:innen Produkte zurückgeben?",
        example: "Rückgaben sind innerhalb von 14 Tagen nach Lieferung möglich,\nsofern die Ware unbenutzt und unbeschädigt ist."
      },
      {
        id: "kosten",
        title: "Wer trägt die Kosten für Rücksendungen und in welchen Fällen gibt es Ausnahmen?",
        example: "Die Rücksendekosten trägt grundsätzlich der Kunde.\nBei Defekten oder Falschlieferungen übernehmen wir die Kosten."
      },
      {
        id: "prozess",
        title: "Wie läuft der Erstattungsprozess ab und wie lange dauert er?",
        example: "Nach Wareneingang und Prüfung erfolgt die Rückerstattung\ninnerhalb von 5 bis 7 Werktagen auf die ursprüngliche Zahlungsart."
      },
      {
        id: "frist_ausserhalb",
        title: "Wie soll der Agent reagieren, wenn eine Retoure außerhalb der Frist angefragt wird?",
        example: "Der Agent weist höflich auf die Frist hin\nund prüft, ob eine Kulanzlösung möglich ist."
      }
    ]
  },
  {
    key: "versand",
    label: "Versand & Lieferung",
    questions: [
      {
        id: "lieferzeiten",
        title: "Welche Lieferzeiten gelten und in welche Länder wird versendet?",
        example: "Innerhalb Deutschlands beträgt die Lieferzeit 2 bis 4 Werktage.\nDer Versand erfolgt aktuell nur innerhalb der EU."
      },
      {
        id: "status_info",
        title: "Wie werden Kund:innen über den Versandstatus informiert?",
        example: "Kund:innen erhalten automatisch eine Versandbestätigung\nmit Tracking-Link per E-Mail."
      },
      {
        id: "verzoegerungen",
        title: "Wie soll der Agent bei Lieferverzögerungen reagieren?",
        example: "Ab einer Verzögerung von mehr als 5 Werktagen informiert der Agent aktiv,\nentschuldigt sich und prüft den Status."
      },
      {
        id: "zugestellt_nicht_da",
        title: "Was soll der Agent tun, wenn ein Paket als zugestellt gilt, aber nicht angekommen ist?",
        example: "Verständnis zeigen, Nachforschung einleiten\nund ggf. den Versanddienstleister kontaktieren."
      }
    ]
  },
  {
    key: "zahlungen",
    label: "Zahlungen & Bestellungen",
    questions: [
      {
        id: "methoden",
        title: "Welche Zahlungsmethoden bietet ihr an?",
        example: "Kreditkarte, PayPal, Klarna und Vorkasse."
      },
      {
        id: "doppelt_fehlgeschlagen",
        title: "Wie soll der Agent mit fehlgeschlagenen oder doppelten Zahlungen umgehen?",
        example: "Bei fehlgeschlagenen Zahlungen alternative Zahlungsmethoden anbieten.\nBei doppelten Zahlungen den Mehrbetrag erstatten."
      },
      {
        id: "storno",
        title: "Bis wann können Bestellungen geändert oder storniert werden?",
        example: "Änderungen oder Stornierungen sind möglich,\nsolange die Bestellung noch nicht versandt wurde."
      }
    ]
  },
  {
    key: "produkte",
    label: "Produkte & Nutzung",
    questions: [
      {
        id: "produktfragen",
        title: "Wie beantwortet der Agent Fragen zu Produkten vor dem Kauf?",
        example: "Antworten basieren auf Produktbeschreibung, technischen Daten und FAQs."
      },
      {
        id: "defekte",
        title: "Wie soll der Agent bei Produktproblemen oder Defekten vorgehen?",
        example: "Problem erfragen, ggf. Fotos anfordern\nund Ersatz oder Erstattung prüfen."
      }
    ]
  },
  {
    key: "kommunikation",
    label: "Kommunikation & E-Mails",
    questions: [
      {
        id: "antwortzeit",
        title: "Welche Antwortzeiten erwartet ihr im Kundenkontakt?",
        example: "Antworten erfolgen innerhalb von 24 Stunden an Werktagen."
      },
      {
        id: "emotional",
        title: "Wie soll der Agent mit verärgerten oder emotionalen Kund:innen umgehen?",
        example: "Empathisch, ruhig, entschuldigend\nund konsequent lösungsorientiert."
      },
      {
        id: "abschluss",
        title: "Wie sollen Nachrichten abgeschlossen werden?",
        example: "Mit freundlichen Grüßen\nSupport-Team [Unternehmensname]"
      }
    ]
  },
  {
    key: "eskalation",
    label: "Eskalation & Spezialfälle",
    questions: [
      {
        id: "wann",
        title: "In welchen Fällen muss der Agent einen Fall eskalieren?",
        example: "Bei rechtlichen Drohungen, Zahlungsdisputen, Betrugsverdacht\noder extrem unzufriedenen Kund:innen."
      },
      {
        id: "prozess",
        title: "Wie soll der Eskalationsprozess ablaufen?",
        example: "Der Agent informiert die Kund:innen transparent\nund leitet den Fall intern weiter."
      },
      {
        id: "tabus",
        title: "Was darf der Agent in Eskalationsfällen auf keinen Fall tun?",
        example: "Keine Schuldzuweisungen,\nkeine rechtlichen Aussagen,\nkeine eigenständigen Zusagen."
      }
    ]
  }
];