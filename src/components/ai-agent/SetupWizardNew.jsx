import React, { useState } from 'react';
import {
  Settings, Truck, RotateCcw, CreditCard, AlertTriangle, Package,
  ChevronDown, Lightbulb, Sparkles, Link, ShoppingBag, ShoppingCart,
  CheckCircle, RefreshCw, Check, AlertCircle, X, Save
} from 'lucide-react';

// Wiederverwendbare Frage-Komponente
const QuestionCard = ({ 
  number, 
  question, 
  hint, 
  placeholder,
  exampleText,
  value, 
  onChange, 
  expanded, 
  onToggle,
  onInsertExample 
}) => (
  <div className="bg-white border border-gray-200 rounded-xl mb-4 overflow-hidden">
    <button
      onClick={onToggle}
      className="w-full flex items-center justify-between p-4 text-left hover:bg-gray-50"
    >
      <div className="flex items-center gap-3">
        <span className="w-6 h-6 rounded-full bg-violet-600 text-white text-sm font-medium flex items-center justify-center">
          {number}
        </span>
        <span className="font-medium text-gray-900">{question}</span>
        {value && value.trim() && (
          <Check className="w-4 h-4 text-green-500" />
        )}
      </div>
      <ChevronDown className={`w-5 h-5 text-gray-400 transition-transform ${expanded ? 'rotate-180' : ''}`} />
    </button>
    
    {expanded && (
      <div className="px-4 pb-4">
        <textarea
          value={value || ''}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          rows={5}
          className="w-full px-4 py-3 border border-gray-200 rounded-xl resize-none outline-none focus:ring-2 focus:ring-violet-500 focus:border-violet-500 mb-3"
        />
        
        <div className="flex items-start gap-2 px-3 py-2 bg-amber-50 rounded-lg text-amber-700 text-sm mb-3">
          <Lightbulb className="w-4 h-4 flex-shrink-0 mt-0.5" />
          <span>{hint}</span>
        </div>
        
        <button
          onClick={() => onInsertExample(exampleText)}
          className="flex items-center gap-2 text-violet-600 text-sm font-medium hover:text-violet-700"
        >
          <Sparkles className="w-4 h-4" />
          Beispiel einfügen
        </button>
      </div>
    )}
  </div>
);

// Tab 1: Allgemein
const AllgemeinTab = ({ answers, onChange, expanded, onToggle, onInsertExample }) => {
  const questions = [
    {
      id: 'firmenname',
      number: 1,
      question: 'Firmenname für den Kundenkontakt',
      hint: 'Wie lautet der Firmenname, der im Kundenkontakt verwendet werden soll? (z.B. in E-Mails, Signaturen, Antworten)',
      placeholder: 'z.B. Bodenquelle, Bodenquelle GmbH, Bodenquelle Support Team...',
      example: `Der Brandname „Bodenquelle" wird in der direkten Kommunikation verwendet.
In E-Mail-Signaturen und rechtlich relevanten Kontexten wird ergänzend „Bodenquelle GmbH" angegeben.`
    },
    {
      id: 'ansprache',
      number: 2,
      question: 'Sprache & Ansprache',
      hint: 'Sollen Kunden geduzt oder gesiezt werden? Beschreibe die gewünschte Ansprache.',
      placeholder: 'z.B. Kunden werden grundsätzlich geduzt, bei formellen Themen gesiezt...',
      example: `Kund:innen werden grundsätzlich geduzt.
Bei formellen oder rechtlich sensiblen Themen (z.B. Rechnungen, rechtliche Hinweise, Eskalationen) wird automatisch zur Sie-Ansprache gewechselt.`
    },
    {
      id: 'kommunikationsstil',
      number: 3,
      question: 'Wie soll der KI-Agent kommunizieren?',
      hint: 'Beschreibe Tonalität, Ansprache und Stil.',
      placeholder: 'z.B. Freundlich, professionell, per Du/Sie...',
      example: `Der Agent kommuniziert freundlich, professionell und lösungsorientiert.
Der Ton ist warmherzig aber sachlich. Emojis werden sparsam verwendet.`
    },
  ];

  return (
    <div>
      <div className="flex items-center gap-3 mb-6">
        <div className="w-10 h-10 rounded-xl bg-violet-100 flex items-center justify-center">
          <Settings className="w-5 h-5 text-violet-600" />
        </div>
        <div>
          <h2 className="font-semibold text-gray-900">Allgemein</h2>
          <p className="text-sm text-gray-500">Grundlegende Einstellungen</p>
        </div>
      </div>
      
      {questions.map(q => (
        <QuestionCard
          key={q.id}
          number={q.number}
          question={q.question}
          hint={q.hint}
          placeholder={q.placeholder}
          exampleText={q.example}
          value={answers[q.id]}
          onChange={(val) => onChange(q.id, val)}
          expanded={expanded[q.id]}
          onToggle={() => onToggle(q.id)}
          onInsertExample={(text) => onChange(q.id, text)}
        />
      ))}
    </div>
  );
};

// Tab 2: Versand & Lieferung
const VersandTab = ({ answers, onChange, expanded, onToggle, onInsertExample }) => {
  const questions = [
    {
      id: 'lieferzeit',
      number: 1,
      question: 'Standard-Lieferzeit',
      hint: 'Wie lange dauert der Standardversand für eure Bestellungen?',
      placeholder: 'z.B. 2-4 Werktage, ab 7 Tagen gilt als verspätet...',
      example: `Die typische Lieferzeit für Standardbestellungen beträgt 2–4 Werktage ab Versand.
Eine Lieferung gilt als verspätet, wenn sie ab dem 7. Werktag nach Versand noch nicht zugestellt wurde.
Diese Angaben gelten für den Standardversand innerhalb der regulären Versandländer.`
    },
    {
      id: 'versandkosten',
      number: 2,
      question: 'Versandkosten',
      hint: 'Welche Versandkosten fallen an? Ab welchem Bestellwert ist der Versand kostenlos?',
      placeholder: 'z.B. 4,90€ Versand, ab 49€ kostenlos...',
      example: `Die Standard-Versandkosten betragen 4,90 € pro Bestellung.
Ab einem Bestellwert von 49 € erfolgt der Versand kostenlos.
Die Versandkosten können sich je nach Lieferland unterscheiden und werden im Checkout transparent angezeigt.`
    },
    {
      id: 'versandlaender',
      number: 3,
      question: 'Versandländer',
      hint: 'In welche Länder liefert ihr aktuell?',
      placeholder: 'z.B. Deutschland, Österreich, Schweiz...',
      example: `Aktuell liefern wir nach:
- Deutschland
- Österreich
- Schweiz
Lieferungen in andere Länder oder außerhalb dieser Regionen sind derzeit nicht möglich.`
    },
    {
      id: 'versandursprung',
      number: 4,
      question: 'Versandursprung',
      hint: 'Von wo aus werden eure Bestellungen versendet?',
      placeholder: 'z.B. Deutschland, EU-Lager...',
      example: `Alle Bestellungen werden aus Deutschland versendet.
In Ausnahmefällen (z.B. hohe Nachfrage) kann der Versand aus einem EU-Lager erfolgen.
Dies kann die Lieferzeit geringfügig beeinflussen, wird jedoch transparent kommuniziert.`
    },
    {
      id: 'tracking',
      number: 5,
      question: 'Sendungsverfolgung (Tracking)',
      hint: 'Wo können Kund:innen ihre Bestellung verfolgen?',
      placeholder: 'z.B. Tracking-Link per E-Mail, im Kundenkonto...',
      example: `Nach dem Versand erhalten Kund:innen automatisch eine Versandbestätigung per E-Mail mit einem Tracking-Link.
Die Sendungsverfolgung erfolgt über eine externe Trackingseite.
Zusätzlich ist die Sendungsverfolgung über die Trackingseite im Shop möglich, indem die Bestellnummer eingegeben wird.`
    },
    {
      id: 'lieferverzoegerung',
      number: 6,
      question: 'Lieferverzögerungen',
      hint: 'Was sollen Kund:innen wissen, wenn es zu Lieferverzögerungen kommt?',
      placeholder: 'z.B. Ab wann melden, welche Lösungen...',
      example: `Bei Lieferverzögerungen werden Kund:innen automatisch per E-Mail informiert, sofern uns entsprechende Informationen vorliegen.
Kund:innen sollen sich ab dem 7. Werktag nach Versand beim Support melden, wenn die Bestellung noch nicht eingetroffen ist.
Je nach Situation können folgende Lösungen angeboten werden:
- erneute Prüfung des Versandstatus
- Ersatzversand
- Gutschein oder alternative kulante Lösung`
    },
  ];

  return (
    <div>
      <div className="flex items-center gap-3 mb-6">
        <div className="w-10 h-10 rounded-xl bg-blue-100 flex items-center justify-center">
          <Truck className="w-5 h-5 text-blue-600" />
        </div>
        <div>
          <h2 className="font-semibold text-gray-900">Versand & Lieferung</h2>
          <p className="text-sm text-gray-500">Informationen zu Versand, Lieferzeiten und Tracking</p>
        </div>
      </div>
      
      {questions.map(q => (
        <QuestionCard
          key={q.id}
          number={q.number}
          question={q.question}
          hint={q.hint}
          placeholder={q.placeholder}
          exampleText={q.example}
          value={answers[q.id]}
          onChange={(val) => onChange(q.id, val)}
          expanded={expanded[q.id]}
          onToggle={() => onToggle(q.id)}
          onInsertExample={(text) => onChange(q.id, text)}
        />
      ))}
    </div>
  );
};

// Tab 3: Rückgabe & Erstattung
const RueckgabeTab = ({ answers, onChange, expanded, onToggle, onInsertExample }) => {
  const questions = [
    {
      id: 'rueckgabefrist',
      number: 1,
      question: 'Rückgabefrist',
      hint: 'Wie lange haben Kund:innen Zeit, um eine Bestellung zurückzugeben?',
      placeholder: 'z.B. 30 Tage ab Erhalt...',
      example: `Kund:innen haben 30 Tage Zeit, um ihre Bestellung zurückzugeben.
Die Rückgabefrist beginnt ab dem Tag des Erhalts der Ware.`
    },
    {
      id: 'ruecksendekosten',
      number: 2,
      question: 'Rücksendekosten',
      hint: 'Wer trägt die Kosten für die Rücksendung?',
      placeholder: 'z.B. Kunde trägt Kosten, außer bei Defekt...',
      example: `Die Kosten für die Rücksendung trägt grundsätzlich die Kundin oder der Kunde.
Bei bestimmten Fällen, wie:
- defekten Produkten
- falsch gelieferten Artikeln
werden die Rücksendekosten von uns übernommen.`
    },
    {
      id: 'ruecksendeadresse',
      number: 3,
      question: 'Rücksendeadresse',
      hint: 'An welche Adresse sollen Rücksendungen geschickt werden?',
      placeholder: 'Firmenname, Straße, PLZ Ort, Land...',
      example: `Rücksendungen müssen an folgende Adresse geschickt werden:
Bodenquelle GmbH
Musterstraße 12
12345 Musterstadt
Deutschland

Die Rücksendeadresse kann sich vom Versandlager unterscheiden.
Eine vorherige Anmeldung der Retoure beim Support ist erforderlich, bevor die Ware zurückgesendet wird.`
    },
    {
      id: 'erstattungsdauer',
      number: 4,
      question: 'Dauer der Rückerstattung',
      hint: 'Wie lange dauert die Rückerstattung nach Eingang der Retoure?',
      placeholder: 'z.B. 3-5 Werktage nach Prüfung...',
      example: `Nachdem die Retoure bei uns eingegangen ist, erfolgt die Rückerstattung in der Regel innerhalb von 3–5 Werktagen.
Die Rückerstattung wird erst nach Prüfung der Ware durchgeführt.`
    },
    {
      id: 'erstattungsart',
      number: 5,
      question: 'Erstattungsart',
      hint: 'Wie wird eine Rückerstattung durchgeführt?',
      placeholder: 'z.B. Ursprüngliche Zahlungsmethode, Gutschein...',
      example: `Die Rückerstattung erfolgt grundsätzlich über die ursprünglich verwendete Zahlungsmethode.
In bestimmten Fällen kann alternativ:
- ein Gutschein
- oder eine teilweise Erstattung
angeboten werden, abhängig vom Zustand der Ware und dem Rückgabegrund.`
    },
    {
      id: 'teilerstattung',
      number: 6,
      question: 'Teilrückerstattungen (Partial Refunds)',
      hint: 'In welchen Fällen wird nur ein Teil des Betrags erstattet?',
      placeholder: 'z.B. Bei Gebrauchsspuren, fehlender Verpackung...',
      example: `Eine Teilrückerstattung kann erfolgen, wenn:
- die Ware sichtbar benutzt wurde
- Originalverpackung fehlt oder beschädigt ist
- eine Wertminderung durch Gebrauch entstanden ist
- ein Nachhaltigkeits- oder Umweltabzug angewendet wird

Die Höhe der Teilrückerstattung richtet sich nach dem Zustand der zurückgesendeten Ware.`
    },
    {
      id: 'rueckgabe_ausschluesse',
      number: 7,
      question: 'Ausschlüsse vom Rückgaberecht',
      hint: 'Gibt es Produkte oder Fälle, die vom Rückgaberecht ausgeschlossen sind?',
      placeholder: 'z.B. Hygieneartikel, digitale Produkte...',
      example: `Vom Rückgaberecht ausgeschlossen sind:
- Hygieneartikel, sofern sie geöffnet oder benutzt wurden
- digitale Produkte nach Beginn der Nutzung oder nach Download
- personalisierte Produkte, da diese individuell angefertigt werden
- stark benutzte oder beschädigte Artikel, die nicht mehr als neu verkauft werden können`
    },
    {
      id: 'storno_nach_versand',
      number: 8,
      question: 'Stornierungen nach Versand',
      hint: 'Ist eine Stornierung möglich, wenn die Bestellung bereits versendet wurde?',
      placeholder: 'z.B. Nicht möglich, aber Retoure nach Erhalt...',
      example: `Eine Stornierung nach Versand ist nicht möglich.
Sobald die Bestellung versendet wurde, kann sie jedoch nach Erhalt im Rahmen der Rückgabefrist retourniert werden.
Die dabei entstehenden Rücksendekosten trägt die Kundin oder der Kunde, sofern kein Sonderfall (z.B. Defekt) vorliegt.`
    },
  ];

  return (
    <div>
      <div className="flex items-center gap-3 mb-6">
        <div className="w-10 h-10 rounded-xl bg-green-100 flex items-center justify-center">
          <RotateCcw className="w-5 h-5 text-green-600" />
        </div>
        <div>
          <h2 className="font-semibold text-gray-900">Rückgabe & Erstattung</h2>
          <p className="text-sm text-gray-500">Retouren, Rückerstattungen und Stornierungen</p>
        </div>
      </div>
      
      {questions.map(q => (
        <QuestionCard
          key={q.id}
          number={q.number}
          question={q.question}
          hint={q.hint}
          placeholder={q.placeholder}
          exampleText={q.example}
          value={answers[q.id]}
          onChange={(val) => onChange(q.id, val)}
          expanded={expanded[q.id]}
          onToggle={() => onToggle(q.id)}
          onInsertExample={(text) => onChange(q.id, text)}
        />
      ))}
    </div>
  );
};

// Tab 4: Zahlung & Bestellung
const ZahlungTab = ({ answers, onChange, expanded, onToggle, onInsertExample }) => {
  const questions = [
    {
      id: 'zahlungsmethoden',
      number: 1,
      question: 'Zahlungsmethoden',
      hint: 'Welche Zahlungsmethoden akzeptiert ihr aktuell?',
      placeholder: 'z.B. Kreditkarte, PayPal, Klarna...',
      example: `Aktuell stehen folgende Zahlungsmethoden zur Verfügung:
- Kreditkarte (Visa, Mastercard)
- PayPal
- Klarna
- Apple Pay
- Google Pay
Vorkasse oder klassische Überweisung werden nicht angeboten.`
    },
    {
      id: 'aenderungen',
      number: 2,
      question: 'Änderungen nach Bestellabschluss',
      hint: 'Welche Änderungen sind nach einer Bestellung noch möglich?',
      placeholder: 'z.B. Adresse ändern bis 1h nach Bestellung...',
      example: `Solange eine Bestellung noch nicht versendet wurde, sind folgende Änderungen möglich:
- Lieferadresse ändern
- Rechnungsadresse ändern
Änderungen am Produkt oder an der Bestellmenge sind nicht möglich.
Änderungen können bis maximal 1 Stunde nach Bestellabschluss vorgenommen werden.`
    },
    {
      id: 'stornierungen',
      number: 3,
      question: 'Stornierungen',
      hint: 'Kann eine Bestellung storniert werden, solange sie noch nicht versendet wurde?',
      placeholder: 'z.B. Bis 3h nach Kauf möglich, kostenfrei...',
      example: `Eine Stornierung ist nur möglich, solange die Bestellung noch nicht versendet wurde.
Stornierungen können bis maximal 3 Stunden nach dem Kauf durchgeführt werden.
Für eine rechtzeitige Stornierung fallen keine Gebühren an.
Nach diesem Zeitpunkt ist keine Stornierung mehr möglich; stattdessen kann die Bestellung nach Erhalt retourniert werden.`
    },
    {
      id: 'zahlungsprobleme',
      number: 4,
      question: 'Zahlungsprobleme',
      hint: 'Was sollen Kund:innen tun, wenn es Probleme mit der Zahlung gibt?',
      placeholder: 'z.B. Guthaben prüfen, Support kontaktieren...',
      example: `Bei fehlgeschlagener Zahlung sollten Kund:innen zunächst prüfen, ob:
- ausreichend Guthaben vorhanden ist
- die eingegebenen Zahlungsdaten korrekt sind
Bei einer doppelten Abbuchung oder wenn eine Zahlung angezeigt wird, aber keine Bestellung vorliegt, sollen Kund:innen den Support kontaktieren.
Zur Prüfung werden in der Regel benötigt:
- Bestellnummer (falls vorhanden)
- Zahlungsart
- Zahlungsdatum und Betrag`
    },
    {
      id: 'rechnungen',
      number: 5,
      question: 'Rechnungen & Zahlungsbelege',
      hint: 'Wo erhalten Kund:innen ihre Rechnung oder Zahlungsbestätigung?',
      placeholder: 'z.B. Per E-Mail, im Kundenkonto...',
      example: `Die Rechnung bzw. Zahlungsbestätigung wird automatisch per E-Mail nach erfolgreichem Bestellabschluss versendet.
Zusätzlich kann die Rechnung im Kundenkonto heruntergeladen werden, sofern ein Kundenkonto vorhanden ist.`
    },
  ];

  return (
    <div>
      <div className="flex items-center gap-3 mb-6">
        <div className="w-10 h-10 rounded-xl bg-amber-100 flex items-center justify-center">
          <CreditCard className="w-5 h-5 text-amber-600" />
        </div>
        <div>
          <h2 className="font-semibold text-gray-900">Zahlung & Bestellung</h2>
          <p className="text-sm text-gray-500">Zahlungsmethoden, Änderungen und Stornierungen</p>
        </div>
      </div>
      
      {questions.map(q => (
        <QuestionCard
          key={q.id}
          number={q.number}
          question={q.question}
          hint={q.hint}
          placeholder={q.placeholder}
          exampleText={q.example}
          value={answers[q.id]}
          onChange={(val) => onChange(q.id, val)}
          expanded={expanded[q.id]}
          onToggle={() => onToggle(q.id)}
          onInsertExample={(text) => onChange(q.id, text)}
        />
      ))}
    </div>
  );
};

// Tab 5: Eskalation
const EskalationTab = ({ answers, onChange, expanded, onToggle, onInsertExample }) => {
  const questions = [
    {
      id: 'rechtliche_themen',
      number: 1,
      question: 'Rechtliche Themen & kritische Begriffe',
      hint: 'Bei welchen rechtlichen Themen oder Begriffen soll der Fall sofort an einen Menschen übergeben werden?',
      placeholder: 'z.B. Anwalt, Klage, Chargeback...',
      example: `Der Fall soll sofort an einen Menschen eskaliert werden, sobald Kund:innen Begriffe oder Themen wie die folgenden erwähnen:
- Anwalt oder Rechtsanwalt
- Klage oder rechtliche Schritte
- rechtliche Forderungen oder formelle Beschwerden
- Zahlungsstreitigkeiten oder Chargebacks
- Androhung rechtlicher Konsequenzen
In diesen Fällen antwortet die KI nicht selbstständig, sondern erstellt maximal einen Entwurf oder leitet den Fall direkt weiter.`
    },
    {
      id: 'emotionale_eskalation',
      number: 2,
      question: 'Emotionale Eskalation',
      hint: 'Ab wann soll ein Mensch übernehmen, wenn Kund:innen sehr verärgert oder emotional reagieren?',
      placeholder: 'z.B. Bei Beleidigungen, Drohungen...',
      example: `Ein Mensch übernimmt, wenn mindestens einer der folgenden Punkte zutrifft:
- Beleidigungen oder respektlose Sprache
- aggressive oder stark emotionale Ausdrucksweise
- wiederholte Beschwerden zum gleichen Thema trotz Antwort
- Drohungen mit negativen Bewertungen oder Social-Media-Beiträgen
Die KI soll in diesen Fällen keine Diskussion führen, sondern den Fall eskalieren.`
    },
    {
      id: 'grosskunden',
      number: 3,
      question: 'Großkunden & Sonderanfragen',
      hint: 'Welche Anfragen gelten als Sonderfälle oder Großkunden-Anfragen?',
      placeholder: 'z.B. B2B-Anfragen, Großbestellungen...',
      example: `Als Sonderfälle gelten insbesondere:
- Großbestellungen (z.B. für Unternehmen, Schulen, Kindergärten oder Organisationen)
- Anfragen nach individuellen Angeboten oder Sonderkonditionen
- B2B-Anfragen
- Kooperationen oder langfristige Liefervereinbarungen
Diese Anfragen werden nicht automatisiert beantwortet, sondern an einen Menschen weitergeleitet.`
    },
    {
      id: 'betrugsverdacht',
      number: 4,
      question: 'Betrugsverdacht & ungewöhnliche Fälle',
      hint: 'Wann soll ein Fall als verdächtig oder ungewöhnlich eingestuft werden?',
      placeholder: 'z.B. Viele Reklamationen, widersprüchliche Angaben...',
      example: `Ein Fall soll eskaliert werden, wenn:
- eine Person ungewöhnlich viele Reklamationen einreicht
- Angaben widersprüchlich oder unplausibel sind
- ungewöhnlich hohe oder wiederholte Rückerstattungsforderungen gestellt werden
- das Verhalten auf möglichen Missbrauch des Rückgabeprozesses hindeutet
In diesen Fällen darf die KI keine Zusagen machen und leitet den Fall weiter.`
    },
    {
      id: 'unklare_faelle',
      number: 5,
      question: 'Unklare oder nicht abgedeckte Fälle',
      hint: 'Was soll passieren, wenn eine Anfrage durch vorhandene SOPs nicht eindeutig beantwortet werden kann?',
      placeholder: 'z.B. Rückfrage stellen, Entwurf erstellen, eskalieren...',
      example: `Bei unklaren Fällen soll:
- eine Rückfrage an die Kundin oder den Kunden gestellt werden, ODER
- ein Antwortentwurf erstellt und der Fall eskaliert wird, ODER
- der Fall direkt an einen Menschen übergeben wird

Hinweis: Solche Fälle werden intern dokumentiert und im Rahmen der Optimierungen als neue Regel aufgenommen.`
    },
  ];

  return (
    <div>
      <div className="flex items-center gap-3 mb-6">
        <div className="w-10 h-10 rounded-xl bg-red-100 flex items-center justify-center">
          <AlertTriangle className="w-5 h-5 text-red-600" />
        </div>
        <div>
          <h2 className="font-semibold text-gray-900">Eskalation</h2>
          <p className="text-sm text-gray-500">Wann soll ein Mensch übernehmen?</p>
        </div>
      </div>
      
      {questions.map(q => (
        <QuestionCard
          key={q.id}
          number={q.number}
          question={q.question}
          hint={q.hint}
          placeholder={q.placeholder}
          exampleText={q.example}
          value={answers[q.id]}
          onChange={(val) => onChange(q.id, val)}
          expanded={expanded[q.id]}
          onToggle={() => onToggle(q.id)}
          onInsertExample={(text) => onChange(q.id, text)}
        />
      ))}
    </div>
  );
};

// Tab 6: Produkte (Mockup)
const ProdukteTab = () => {
  const [connected, setConnected] = useState(false);

  const mockProducts = [
    { id: 1, name: 'Premium Eichenparkett', sku: 'EP-001', hasDescription: false },
    { id: 2, name: 'Vinyl Klickboden Grau', sku: 'VK-002', hasDescription: true },
    { id: 3, name: 'Laminat Classic Oak', sku: 'LC-003', hasDescription: false },
    { id: 4, name: 'Sockelleisten Weiß', sku: 'SL-004', hasDescription: true },
  ];

  return (
    <div>
      <div className="flex items-center gap-3 mb-6">
        <div className="w-10 h-10 rounded-xl bg-purple-100 flex items-center justify-center">
          <Package className="w-5 h-5 text-purple-600" />
        </div>
        <div>
          <h2 className="font-semibold text-gray-900">Produkte</h2>
          <p className="text-sm text-gray-500">Produktbeschreibungen für den KI-Agenten</p>
        </div>
      </div>
      
      {!connected ? (
        <div className="bg-white border border-gray-200 rounded-xl p-8 text-center">
          <div className="w-16 h-16 rounded-full bg-purple-100 flex items-center justify-center mx-auto mb-4">
            <Link className="w-8 h-8 text-purple-600" />
          </div>
          <h3 className="text-lg font-semibold text-gray-900 mb-2">Shop verbinden</h3>
          <p className="text-gray-500 mb-6">
            Verbinde deinen Shop, um Produkte automatisch zu importieren und Beschreibungen für den KI-Agenten zu erstellen.
          </p>
          <div className="flex items-center justify-center gap-4">
            <button 
              onClick={() => setConnected(true)}
              className="flex items-center gap-2 px-4 py-2 bg-green-600 hover:bg-green-700 text-white rounded-lg font-medium"
            >
              <ShoppingBag className="w-4 h-4" />
              Shopify verbinden
            </button>
            <button className="flex items-center gap-2 px-4 py-2 bg-purple-600 hover:bg-purple-700 text-white rounded-lg font-medium">
              <ShoppingCart className="w-4 h-4" />
              WooCommerce verbinden
            </button>
          </div>
          <p className="text-xs text-gray-400 mt-4">Weitere Integrationen: Magento, PrestaShop, Custom API</p>
        </div>
      ) : (
        <div className="space-y-4">
          <div className="flex items-center justify-between bg-white border border-gray-200 rounded-xl p-4">
            <div className="flex items-center gap-3">
              <CheckCircle className="w-5 h-5 text-green-600" />
              <span className="font-medium text-gray-900">4 Produkte importiert</span>
            </div>
            <button className="flex items-center gap-2 px-3 py-1.5 bg-gray-100 hover:bg-gray-200 rounded-lg text-sm">
              <RefreshCw className="w-4 h-4" />
              Aktualisieren
            </button>
          </div>
          
          <div className="bg-amber-50 border border-amber-200 rounded-xl p-4">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm font-medium text-amber-800">2 von 4 Produkten beschrieben</span>
              <span className="text-sm text-amber-600">50%</span>
            </div>
            <div className="h-2 bg-amber-200 rounded-full">
              <div className="h-full w-1/2 bg-amber-500 rounded-full" />
            </div>
          </div>
          
          {mockProducts.map(product => (
            <div key={product.id} className="bg-white border border-gray-200 rounded-xl p-4">
              <div className="flex items-start gap-4">
                <div className="w-16 h-16 rounded-lg bg-gray-100 flex items-center justify-center flex-shrink-0">
                  <Package className="w-6 h-6 text-gray-400" />
                </div>
                
                <div className="flex-1">
                  <div className="flex items-center justify-between mb-1">
                    <h4 className="font-medium text-gray-900">{product.name}</h4>
                    {product.hasDescription ? (
                      <span className="flex items-center gap-1 px-2 py-0.5 bg-green-100 text-green-700 rounded text-xs">
                        <Check className="w-3 h-3" />
                        Beschrieben
                      </span>
                    ) : (
                      <span className="flex items-center gap-1 px-2 py-0.5 bg-amber-100 text-amber-700 rounded text-xs">
                        <AlertCircle className="w-3 h-3" />
                        Beschreibung fehlt
                      </span>
                    )}
                  </div>
                  <p className="text-sm text-gray-500 mb-3">SKU: {product.sku}</p>
                  
                  {!product.hasDescription && (
                    <button className="flex items-center gap-2 px-3 py-1.5 bg-violet-100 hover:bg-violet-200 text-violet-700 rounded-lg text-sm font-medium">
                      <Sparkles className="w-4 h-4" />
                      Beschreibung erstellen
                    </button>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

// Haupt-Komponente
export default function SetupWizardNew({ open, onOpenChange, onComplete }) {
  const [activeTab, setActiveTab] = useState('allgemein');
  const [answers, setAnswers] = useState({});
  const [expandedQuestions, setExpandedQuestions] = useState({});

  const tabs = [
    { id: 'allgemein', label: 'Allgemein', icon: Settings },
    { id: 'versand', label: 'Versand & Lieferung', icon: Truck },
    { id: 'rueckgabe', label: 'Rückgabe & Erstattung', icon: RotateCcw },
    { id: 'zahlung', label: 'Zahlung & Bestellung', icon: CreditCard },
    { id: 'eskalation', label: 'Eskalation', icon: AlertTriangle },
    { id: 'produkte', label: 'Produkte', icon: Package },
  ];

  const handleAnswerChange = (questionId, value) => {
    setAnswers(prev => ({ ...prev, [questionId]: value }));
  };

  const toggleQuestion = (questionId) => {
    setExpandedQuestions(prev => ({
      ...prev,
      [questionId]: !prev[questionId]
    }));
  };

  // Berechne Fortschritt
  const totalQuestions = 27; // 3+6+8+5+5
  const answeredQuestions = Object.values(answers).filter(a => a && a.trim()).length;
  const progress = Math.round((answeredQuestions / totalQuestions) * 100);

  if (!open) return null;

  return (
    <div 
      className="fixed inset-0 bg-black/50 flex items-center justify-center z-[100] p-4"
      onClick={() => onOpenChange(false)}
    >
      <div 
        className="bg-gray-50 rounded-2xl w-full max-w-5xl max-h-[90vh] flex flex-col shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between p-6 bg-white border-b border-gray-200">
          <div>
            <h1 className="text-xl font-semibold text-gray-900">KI-Agent einrichten</h1>
            <p className="text-sm text-gray-500">Beantworte die Fragen, um deinen Agenten zu trainieren</p>
          </div>
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2">
              <div className="w-32 h-2 bg-gray-200 rounded-full overflow-hidden">
                <div 
                  className="h-full bg-violet-600 rounded-full transition-all duration-300" 
                  style={{ width: `${progress}%` }} 
                />
              </div>
              <span className="text-sm font-medium text-gray-700">{progress}%</span>
            </div>
            <button 
              onClick={() => onOpenChange(false)}
              className="p-2 hover:bg-gray-100 rounded-lg"
            >
              <X className="w-5 h-5 text-gray-500" />
            </button>
          </div>
        </div>
        
        {/* Tab Navigation */}
        <div className="flex items-center gap-1 px-6 py-3 bg-white border-b border-gray-200 overflow-x-auto">
          {tabs.map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all whitespace-nowrap ${
                activeTab === tab.id
                  ? 'bg-violet-100 text-violet-700'
                  : 'text-gray-500 hover:bg-gray-100'
              }`}
            >
              <tab.icon className="w-4 h-4" />
              {tab.label}
            </button>
          ))}
        </div>
        
        {/* Content */}
        <div className="flex-1 overflow-y-auto p-6">
          <div className="max-w-3xl">
            {activeTab === 'allgemein' && (
              <AllgemeinTab 
                answers={answers} 
                onChange={handleAnswerChange} 
                expanded={expandedQuestions} 
                onToggle={toggleQuestion} 
                onInsertExample={(id, text) => handleAnswerChange(id, text)} 
              />
            )}
            {activeTab === 'versand' && (
              <VersandTab 
                answers={answers} 
                onChange={handleAnswerChange} 
                expanded={expandedQuestions} 
                onToggle={toggleQuestion} 
                onInsertExample={(id, text) => handleAnswerChange(id, text)} 
              />
            )}
            {activeTab === 'rueckgabe' && (
              <RueckgabeTab 
                answers={answers} 
                onChange={handleAnswerChange} 
                expanded={expandedQuestions} 
                onToggle={toggleQuestion} 
                onInsertExample={(id, text) => handleAnswerChange(id, text)} 
              />
            )}
            {activeTab === 'zahlung' && (
              <ZahlungTab 
                answers={answers} 
                onChange={handleAnswerChange} 
                expanded={expandedQuestions} 
                onToggle={toggleQuestion} 
                onInsertExample={(id, text) => handleAnswerChange(id, text)} 
              />
            )}
            {activeTab === 'eskalation' && (
              <EskalationTab 
                answers={answers} 
                onChange={handleAnswerChange} 
                expanded={expandedQuestions} 
                onToggle={toggleQuestion} 
                onInsertExample={(id, text) => handleAnswerChange(id, text)} 
              />
            )}
            {activeTab === 'produkte' && <ProdukteTab />}
          </div>
        </div>
        
        {/* Footer */}
        <div className="flex items-center justify-between p-6 bg-white border-t border-gray-200">
          <button 
            onClick={() => onOpenChange(false)}
            className="px-4 py-2 text-gray-600 hover:bg-gray-100 rounded-lg font-medium"
          >
            Später fortsetzen
          </button>
          <button
            type="button"
            onClick={() => {
              if (onComplete) onComplete(answers);
              onOpenChange(false);
            }}
            style={{
              display: 'inline-flex', alignItems: 'center', gap: 6,
              height: 32, padding: '0 12px',
              fontSize: 12, fontWeight: 500,
              color: '#FFFFFF',
              background: '#6366F1',
              border: 'none', borderRadius: 6,
              cursor: 'pointer',
              boxShadow: '0 1px 2px rgba(99,102,241,0.25)',
              transition: 'background 120ms ease',
            }}
            onMouseEnter={(e) => (e.currentTarget.style.background = '#4F46E5')}
            onMouseLeave={(e) => (e.currentTarget.style.background = '#6366F1')}
          >
            <Save size={14} strokeWidth={1.8} />
            Speichern
          </button>
        </div>
      </div>
    </div>
  );
}