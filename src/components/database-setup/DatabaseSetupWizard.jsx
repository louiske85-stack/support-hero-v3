import React, { useState, useEffect } from "react";
import {
  X,
  Check,
  ChevronDown,
  ArrowRight,
  ArrowLeft,
  Lightbulb,
  Sparkles,
  Settings,
  Package,
  Truck,
  CreditCard,
  RotateCcw,
  AlertTriangle,
  Database,
  Search,
  Loader2,
  Plus,
  Image,
  Trash2
} from "lucide-react";
import { Dialog, DialogContent } from "@/components/ui/dialog";

const categoriesData = [
  {
    id: 'general',
    icon: Settings,
    label: 'Allgemein',
    description: 'Grundlegende Einstellungen',
    questions: [
      { 
        text: 'Firmenname für den Kundenkontakt', 
        placeholder: 'z.B. Bodenquelle, Bodenquelle GmbH, Bodenquelle Support Team...',
        tip: 'Wie lautet der Firmenname, der im Kundenkontakt verwendet werden soll? (z.B. in E-Mails, Signaturen, Antworten)',
        example: `Der Brandname „Bodenquelle" wird in der direkten Kommunikation verwendet.
In E-Mail-Signaturen und rechtlich relevanten Kontexten wird ergänzend „Bodenquelle GmbH" angegeben.`,
      },
      { 
        text: 'Sprache & Ansprache', 
        placeholder: 'z.B. Kunden werden grundsätzlich geduzt, bei formellen Themen gesiezt...',
        tip: 'Sollen Kunden geduzt oder gesiezt werden? Beschreibe die gewünschte Ansprache.',
        example: `Kund:innen werden grundsätzlich geduzt.
Bei formellen oder rechtlich sensiblen Themen (z.B. Rechnungen, rechtliche Hinweise, Eskalationen) wird automatisch zur Sie-Ansprache gewechselt.`,
      },
      { 
        text: 'Wie soll der KI-Agent kommunizieren?', 
        placeholder: 'z.B. Freundlich, professionell, per Du/Sie...',
        tip: 'Beschreibe Tonalität, Ansprache und Stil.',
        example: `Der Agent kommuniziert freundlich, professionell und lösungsorientiert.
Der Ton ist warmherzig aber sachlich. Emojis werden sparsam verwendet.`,
      },
    ],
  },
  // NOTE: "Kommunikation" category removed as requested
  {
    id: 'shipping',
    icon: Truck,
    label: 'Versand & Lieferung',
    description: 'Informationen zu Versand, Lieferzeiten und Tracking',
    questions: [
      { 
        text: 'Standard-Lieferzeit', 
        placeholder: 'z.B. 2-4 Werktage, ab 7 Tagen gilt als verspätet...',
        tip: 'Wie lange dauert der Standardversand für eure Bestellungen?',
        example: `Die typische Lieferzeit für Standardbestellungen beträgt 2–4 Werktage ab Versand.
Eine Lieferung gilt als verspätet, wenn sie ab dem 7. Werktag nach Versand noch nicht zugestellt wurde.
Diese Angaben gelten für den Standardversand innerhalb der regulären Versandländer.`,
      },
      { 
        text: 'Versandkosten', 
        placeholder: 'z.B. 4,90€ Versand, ab 49€ kostenlos...',
        tip: 'Welche Versandkosten fallen an? Ab welchem Bestellwert ist der Versand kostenlos?',
        example: `Die Standard-Versandkosten betragen 4,90 € pro Bestellung.
Ab einem Bestellwert von 49 € erfolgt der Versand kostenlos.
Die Versandkosten können sich je nach Lieferland unterscheiden und werden im Checkout transparent angezeigt.`,
      },
      { 
        text: 'Versandländer', 
        placeholder: 'z.B. Deutschland, Österreich, Schweiz...',
        tip: 'In welche Länder liefert ihr aktuell?',
        example: `Aktuell liefern wir nach:
- Deutschland
- Österreich
- Schweiz
Lieferungen in andere Länder oder außerhalb dieser Regionen sind derzeit nicht möglich.`,
      },
      { 
        text: 'Versandursprung', 
        placeholder: 'z.B. Deutschland, EU-Lager...',
        tip: 'Von wo aus werden eure Bestellungen versendet?',
        example: `Alle Bestellungen werden aus Deutschland versendet.
In Ausnahmefällen (z.B. hohe Nachfrage) kann der Versand aus einem EU-Lager erfolgen.
Dies kann die Lieferzeit geringfügig beeinflussen, wird jedoch transparent kommuniziert.`,
      },
      { 
        text: 'Sendungsverfolgung (Tracking)', 
        placeholder: 'z.B. Tracking-Link per E-Mail, im Kundenkonto...',
        tip: 'Wo können Kund:innen ihre Bestellung verfolgen?',
        example: `Nach dem Versand erhalten Kund:innen automatisch eine Versandbestätigung per E-Mail mit einem Tracking-Link.
Die Sendungsverfolgung erfolgt über eine externe Trackingseite.
Zusätzlich ist die Sendungsverfolgung über die Trackingseite im Shop möglich, indem die Bestellnummer eingegeben wird.`,
      },
      { 
        text: 'Lieferverzögerungen', 
        placeholder: 'z.B. Ab wann melden, welche Lösungen...',
        tip: 'Was sollen Kund:innen wissen, wenn es zu Lieferverzögerungen kommt?',
        example: `Bei Lieferverzögerungen werden Kund:innen automatisch per E-Mail informiert, sofern uns entsprechende Informationen vorliegen.
Kund:innen sollen sich ab dem 7. Werktag nach Versand beim Support melden, wenn die Bestellung noch nicht eingetroffen ist.
Je nach Situation können folgende Lösungen angeboten werden:
- erneute Prüfung des Versandstatus
- Ersatzversand
- Gutschein oder alternative kulante Lösung`,
      },
    ],
  },
  {
    id: 'returns',
    icon: RotateCcw,
    label: 'Rückgabe & Erstattung',
    description: 'Retouren, Rückerstattungen und Stornierungen',
    questions: [
      { 
        text: 'Rückgabefrist', 
        placeholder: 'z.B. 30 Tage ab Erhalt...',
        tip: 'Wie lange haben Kund:innen Zeit, um eine Bestellung zurückzugeben?',
        example: `Kund:innen haben 30 Tage Zeit, um ihre Bestellung zurückzugeben.
Die Rückgabefrist beginnt ab dem Tag des Erhalts der Ware.`,
      },
      { 
        text: 'Rücksendekosten', 
        placeholder: 'z.B. Kunde trägt Kosten, außer bei Defekt...',
        tip: 'Wer trägt die Kosten für die Rücksendung?',
        example: `Die Kosten für die Rücksendung trägt grundsätzlich die Kundin oder der Kunde.
Bei bestimmten Fällen, wie:
- defekten Produkten
- falsch gelieferten Artikeln
werden die Rücksendekosten von uns übernommen.`,
      },
      { 
        text: 'Rücksendeadresse', 
        placeholder: 'Firmenname, Straße, PLZ Ort, Land...',
        tip: 'An welche Adresse sollen Rücksendungen geschickt werden?',
        example: `Rücksendungen müssen an folgende Adresse geschickt werden:
Bodenquelle GmbH
Musterstraße 12
12345 Musterstadt
Deutschland

Die Rücksendeadresse kann sich vom Versandlager unterscheiden.
Eine vorherige Anmeldung der Retoure beim Support ist erforderlich, bevor die Ware zurückgesendet wird.`,
      },
      { 
        text: 'Dauer der Rückerstattung', 
        placeholder: 'z.B. 3-5 Werktage nach Prüfung...',
        tip: 'Wie lange dauert die Rückerstattung nach Eingang der Retoure?',
        example: `Nachdem die Retoure bei uns eingegangen ist, erfolgt die Rückerstattung in der Regel innerhalb von 3–5 Werktagen.
Die Rückerstattung wird erst nach Prüfung der Ware durchgeführt.`,
      },
      { 
        text: 'Erstattungsart', 
        placeholder: 'z.B. Ursprüngliche Zahlungsmethode, Gutschein...',
        tip: 'Wie wird eine Rückerstattung durchgeführt?',
        example: `Die Rückerstattung erfolgt grundsätzlich über die ursprünglich verwendete Zahlungsmethode.
In bestimmten Fällen kann alternativ:
- ein Gutschein
- oder eine teilweise Erstattung
angeboten werden, abhängig vom Zustand der Ware und dem Rückgabegrund.`,
      },
      { 
        text: 'Teilrückerstattungen (Partial Refunds)', 
        placeholder: 'z.B. Bei Gebrauchsspuren, fehlender Verpackung...',
        tip: 'In welchen Fällen wird nur ein Teil des Betrags erstattet?',
        example: `Eine Teilrückerstattung kann erfolgen, wenn:
- die Ware sichtbar benutzt wurde
- Originalverpackung fehlt oder beschädigt ist
- eine Wertminderung durch Gebrauch entstanden ist
- ein Nachhaltigkeits- oder Umweltabzug angewendet wird

Die Höhe der Teilrückerstattung richtet sich nach dem Zustand der zurückgesendeten Ware.`,
      },
      { 
        text: 'Ausschlüsse vom Rückgaberecht', 
        placeholder: 'z.B. Hygieneartikel, digitale Produkte...',
        tip: 'Gibt es Produkte oder Fälle, die vom Rückgaberecht ausgeschlossen sind?',
        example: `Vom Rückgaberecht ausgeschlossen sind:
- Hygieneartikel, sofern sie geöffnet oder benutzt wurden
- digitale Produkte nach Beginn der Nutzung oder nach Download
- personalisierte Produkte, da diese individuell angefertigt werden
- stark benutzte oder beschädigte Artikel, die nicht mehr als neu verkauft werden können`,
      },
      { 
        text: 'Stornierungen nach Versand', 
        placeholder: 'z.B. Nicht möglich, aber Retoure nach Erhalt...',
        tip: 'Ist eine Stornierung möglich, wenn die Bestellung bereits versendet wurde?',
        example: `Eine Stornierung nach Versand ist nicht möglich.
Sobald die Bestellung versendet wurde, kann sie jedoch nach Erhalt im Rahmen der Rückgabefrist retourniert werden.
Die dabei entstehenden Rücksendekosten trägt die Kundin oder der Kunde, sofern kein Sonderfall (z.B. Defekt) vorliegt.`,
      },
    ],
  },
  {
    id: 'payments',
    icon: CreditCard,
    label: 'Zahlung & Bestellung',
    description: 'Zahlungsmethoden, Änderungen und Stornierungen',
    questions: [
      { 
        text: 'Zahlungsmethoden', 
        placeholder: 'z.B. Kreditkarte, PayPal, Klarna...',
        tip: 'Welche Zahlungsmethoden akzeptiert ihr aktuell?',
        example: `Aktuell stehen folgende Zahlungsmethoden zur Verfügung:
- Kreditkarte (Visa, Mastercard)
- PayPal
- Klarna
- Apple Pay
- Google Pay
Vorkasse oder klassische Überweisung werden nicht angeboten.`,
      },
      { 
        text: 'Änderungen nach Bestellabschluss', 
        placeholder: 'z.B. Adresse ändern bis 1h nach Bestellung...',
        tip: 'Welche Änderungen sind nach einer Bestellung noch möglich?',
        example: `Solange eine Bestellung noch nicht versendet wurde, sind folgende Änderungen möglich:
- Lieferadresse ändern
- Rechnungsadresse ändern
Änderungen am Produkt oder an der Bestellmenge sind nicht möglich.
Änderungen können bis maximal 1 Stunde nach Bestellabschluss vorgenommen werden.`,
      },
      { 
        text: 'Stornierungen', 
        placeholder: 'z.B. Bis 3h nach Kauf möglich, kostenfrei...',
        tip: 'Kann eine Bestellung storniert werden, solange sie noch nicht versendet wurde?',
        example: `Eine Stornierung ist nur möglich, solange die Bestellung noch nicht versendet wurde.
Stornierungen können bis maximal 3 Stunden nach dem Kauf durchgeführt werden.
Für eine rechtzeitige Stornierung fallen keine Gebühren an.
Nach diesem Zeitpunkt ist keine Stornierung mehr möglich; stattdessen kann die Bestellung nach Erhalt retourniert werden.`,
      },
      { 
        text: 'Zahlungsprobleme', 
        placeholder: 'z.B. Guthaben prüfen, Support kontaktieren...',
        tip: 'Was sollen Kund:innen tun, wenn es Probleme mit der Zahlung gibt?',
        example: `Bei fehlgeschlagener Zahlung sollten Kund:innen zunächst prüfen, ob:
- ausreichend Guthaben vorhanden ist
- die eingegebenen Zahlungsdaten korrekt sind
Bei einer doppelten Abbuchung oder wenn eine Zahlung angezeigt wird, aber keine Bestellung vorliegt, sollen Kund:innen den Support kontaktieren.
Zur Prüfung werden in der Regel benötigt:
- Bestellnummer (falls vorhanden)
- Zahlungsart
- Zahlungsdatum und Betrag`,
      },
      { 
        text: 'Rechnungen & Zahlungsbelege', 
        placeholder: 'z.B. Per E-Mail, im Kundenkonto...',
        tip: 'Wo erhalten Kund:innen ihre Rechnung oder Zahlungsbestätigung?',
        example: `Die Rechnung bzw. Zahlungsbestätigung wird automatisch per E-Mail nach erfolgreichem Bestellabschluss versendet.
Zusätzlich kann die Rechnung im Kundenkonto heruntergeladen werden, sofern ein Kundenkonto vorhanden ist.`,
      },
    ],
  },
  {
    id: 'escalation',
    icon: AlertTriangle,
    label: 'Eskalation',
    description: 'Wann soll ein Mensch übernehmen?',
    questions: [
      { 
        text: 'Rechtliche Themen & kritische Begriffe', 
        placeholder: 'z.B. Anwalt, Klage, Chargeback...',
        tip: 'Bei welchen rechtlichen Themen oder Begriffen soll der Fall sofort an einen Menschen übergeben werden?',
        example: `Der Fall soll sofort an einen Menschen eskaliert werden, sobald Kund:innen Begriffe oder Themen wie die folgenden erwähnen:
- Anwalt oder Rechtsanwalt
- Klage oder rechtliche Schritte
- rechtliche Forderungen oder formelle Beschwerden
- Zahlungsstreitigkeiten oder Chargebacks
- Androhung rechtlicher Konsequenzen
In diesen Fällen antwortet die KI nicht selbstständig, sondern erstellt maximal einen Entwurf oder leitet den Fall direkt weiter.`,
      },
      { 
        text: 'Emotionale Eskalation', 
        placeholder: 'z.B. Bei Beleidigungen, Drohungen...',
        tip: 'Ab wann soll ein Mensch übernehmen, wenn Kund:innen sehr verärgert oder emotional reagieren?',
        example: `Ein Mensch übernimmt, wenn mindestens einer der folgenden Punkte zutrifft:
- Beleidigungen oder respektlose Sprache
- aggressive oder stark emotionale Ausdrucksweise
- wiederholte Beschwerden zum gleichen Thema trotz Antwort
- Drohungen mit negativen Bewertungen oder Social-Media-Beiträgen
Die KI soll in diesen Fällen keine Diskussion führen, sondern den Fall eskalieren.`,
      },
      { 
        text: 'Großkunden & Sonderanfragen', 
        placeholder: 'z.B. B2B-Anfragen, Großbestellungen...',
        tip: 'Welche Anfragen gelten als Sonderfälle oder Großkunden-Anfragen?',
        example: `Als Sonderfälle gelten insbesondere:
- Großbestellungen (z.B. für Unternehmen, Schulen, Kindergärten oder Organisationen)
- Anfragen nach individuellen Angeboten oder Sonderkonditionen
- B2B-Anfragen
- Kooperationen oder langfristige Liefervereinbarungen
Diese Anfragen werden nicht automatisiert beantwortet, sondern an einen Menschen weitergeleitet.`,
      },
      { 
        text: 'Betrugsverdacht & ungewöhnliche Fälle', 
        placeholder: 'z.B. Viele Reklamationen, widersprüchliche Angaben...',
        tip: 'Wann soll ein Fall als verdächtig oder ungewöhnlich eingestuft werden?',
        example: `Ein Fall soll eskaliert werden, wenn:
- eine Person ungewöhnlich viele Reklamationen einreicht
- Angaben widersprüchlich oder unplausibel sind
- ungewöhnlich hohe oder wiederholte Rückerstattungsforderungen gestellt werden
- das Verhalten auf möglichen Missbrauch des Rückgabeprozesses hindeutet
In diesen Fällen darf die KI keine Zusagen machen und leitet den Fall weiter.`,
      },
      { 
        text: 'Unklare oder nicht abgedeckte Fälle', 
        placeholder: 'z.B. Rückfrage stellen, Entwurf erstellen, eskalieren...',
        tip: 'Was soll passieren, wenn eine Anfrage durch vorhandene SOPs nicht eindeutig beantwortet werden kann?',
        example: `Bei unklaren Fällen soll:
- eine Rückfrage an die Kundin oder den Kunden gestellt werden, ODER
- ein Antwortentwurf erstellt und der Fall eskaliert wird, ODER
- der Fall direkt an einen Menschen übergeben wird

Hinweis: Solche Fälle werden intern dokumentiert und im Rahmen der Optimierungen als neue Regel aufgenommen.`,
      },
    ],
  },
  {
    id: 'products',
    icon: Package,
    label: 'Produkte',
    description: 'Produktbeschreibungen für den KI-Agenten',
    isProductCategory: true,
    questions: [],
  },
];

const CategoryProgress = ({ categories, activeCategory, onSelect, answers, products }) => {
  const getCompletedCount = (categoryId) => {
    const cat = categories.find(c => c.id === categoryId);
    if (!cat) return 0;
    if (cat.isProductCategory) {
      return products?.filter(p => p.description?.length > 0).length || 0;
    }
    return cat.questions.filter((_, i) => answers[categoryId]?.[i]?.length > 0).length;
  };
  
  const getTotalCount = (categoryId) => {
    const cat = categories.find(c => c.id === categoryId);
    if (!cat) return 0;
    if (cat.isProductCategory) {
      return Math.max(1, products?.length || 0);
    }
    return cat.questions.length;
  };

  return (
    <div className="mb-6 p-4 bg-slate-50 rounded-xl">
      <div className="space-y-1">
        {categories.map((category) => {
          const completed = getCompletedCount(category.id);
          const total = getTotalCount(category.id);
          const isComplete = completed === total && total > 0;
          const isActive = activeCategory === category.id;
          const hasProgress = completed > 0;
          const Icon = category.icon;

          return (
            <button
              key={category.id}
              onClick={() => onSelect(category.id)}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-left transition-all ${
                isActive 
                  ? 'bg-white shadow-sm border border-slate-200' 
                  : 'hover:bg-slate-100'
              }`}
            >
              {/* Status Icon */}
              <div className={`w-6 h-6 rounded-full flex items-center justify-center flex-shrink-0 ${
                isComplete 
                  ? 'bg-green-100 text-green-600' 
                  : hasProgress 
                    ? 'bg-violet-100 text-violet-600' 
                    : 'bg-slate-200 text-slate-400'
              }`}>
                {isComplete ? (
                  <Check className="w-3.5 h-3.5" />
                ) : hasProgress ? (
                  <div className="w-2 h-2 bg-violet-500 rounded-full" />
                ) : (
                  <div className="w-2 h-2 bg-slate-400 rounded-full" />
                )}
              </div>
              
              {/* Category Icon */}
              <div className={`w-7 h-7 rounded-lg flex items-center justify-center flex-shrink-0 ${
                isActive 
                  ? 'bg-violet-100 text-violet-600' 
                  : 'bg-slate-100 text-slate-500'
              }`}>
                <Icon className="w-4 h-4" />
              </div>
              
              {/* Label */}
              <span className={`flex-1 text-sm ${
                isActive ? 'font-medium text-slate-900' : 'text-slate-600'
              }`}>
                {category.label}
              </span>
              
              {/* Progress */}
              <span className={`text-xs font-medium ${
                isComplete 
                  ? 'text-green-600' 
                  : hasProgress
                    ? 'text-violet-600'
                    : 'text-slate-400'
              }`}>
                {completed}/{total}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
};

const QuestionItem = ({ index, question, answer, isActive, onToggle, onChange, onInsertExample }) => (
  <div className={`px-5 py-4 ${isActive ? 'bg-violet-50/50' : ''}`}>
    {/* Question Header */}
    <button 
      onClick={onToggle}
      className="w-full flex items-start gap-3 text-left"
    >
      {/* Number Badge */}
      <div className={`w-6 h-6 rounded-full flex items-center justify-center flex-shrink-0 text-xs font-medium transition-all ${
        answer?.length > 0 
          ? 'bg-green-100 text-green-600' 
          : isActive 
            ? 'bg-violet-600 text-white' 
            : 'bg-slate-100 text-slate-500'
      }`}>
        {answer?.length > 0 ? <Check className="w-3.5 h-3.5" /> : index + 1}
      </div>
      
      {/* Question Text */}
      <span className={`flex-1 text-sm ${
        isActive ? 'text-slate-900 font-medium' : 'text-slate-600'
      }`}>
        {question.text}
      </span>
      
      {/* Chevron */}
      <ChevronDown className={`w-4 h-4 text-slate-400 transition-transform ${
        isActive ? 'rotate-180' : ''
      }`} />
    </button>
    
    {/* Answer (Expanded) */}
    {isActive && (
      <div className="mt-4 ml-9 space-y-3">
        {/* Example Button - direkt unter der Frage */}
        {question.example && (
          <button 
            onClick={() => onInsertExample(question.example)}
            className="flex items-center gap-1.5 text-sm text-violet-600 hover:text-violet-700 font-medium"
          >
            <Sparkles className="w-4 h-4" />
            Beispiel einfügen
          </button>
        )}

        <textarea
          className="w-full h-28 p-4 rounded-xl border border-slate-200 text-sm resize-none focus:ring-2 focus:ring-violet-500 focus:border-violet-500 transition-all"
          placeholder={question.placeholder}
          value={answer || ''}
          onChange={(e) => onChange(e.target.value)}
        />

        {/* Tip */}
        {question.tip && (
          <div className="flex items-start gap-2 text-sm text-amber-700 bg-amber-50 rounded-lg px-3 py-2">
            <Lightbulb className="w-4 h-4 mt-0.5 flex-shrink-0" />
            <span>{question.tip}</span>
          </div>
        )}
      </div>
    )}
  </div>
);

// Product Card Component - styled like a question card
const ProductCard = ({ product, index, isActive, onToggle, onRemove, onUpdateDescription }) => (
  <div className={`px-5 py-4 ${isActive ? 'bg-violet-50/50' : ''}`}>
    {/* Product Header */}
    <button 
      onClick={onToggle}
      className="w-full flex items-start gap-3 text-left"
    >
      {/* Product Image */}
      <div className="w-12 h-12 rounded-lg overflow-hidden flex-shrink-0 bg-slate-100">
        {product.image ? (
          <img src={product.image} alt={product.name} className="w-full h-full object-cover" />
        ) : (
          <div className="w-full h-full flex items-center justify-center">
            <Image className="w-5 h-5 text-slate-400" />
          </div>
        )}
      </div>
      
      {/* Status Badge */}
      <div className={`w-6 h-6 rounded-full flex items-center justify-center flex-shrink-0 text-xs font-medium transition-all ${
        product.description?.length > 0 
          ? 'bg-green-100 text-green-600' 
          : isActive 
            ? 'bg-violet-600 text-white' 
            : 'bg-slate-100 text-slate-500'
      }`}>
        {product.description?.length > 0 ? <Check className="w-3.5 h-3.5" /> : index + 1}
      </div>
      
      {/* Product Name */}
      <span className={`flex-1 text-sm ${
        isActive ? 'text-slate-900 font-medium' : 'text-slate-600'
      }`}>
        {product.name}
      </span>
      
      {/* Chevron */}
      <ChevronDown className={`w-4 h-4 text-slate-400 transition-transform ${
        isActive ? 'rotate-180' : ''
      }`} />
    </button>
    
    {/* Description (Expanded) */}
    {isActive && (
      <div className="mt-4 ml-[60px] space-y-3">
        {/* Product Info */}
        <div className="flex items-center gap-3 p-3 bg-white rounded-lg border border-slate-200">
          <div className="w-16 h-16 rounded-lg overflow-hidden flex-shrink-0 bg-slate-100">
            {product.image ? (
              <img src={product.image} alt={product.name} className="w-full h-full object-cover" />
            ) : (
              <div className="w-full h-full flex items-center justify-center">
                <Image className="w-6 h-6 text-slate-400" />
              </div>
            )}
          </div>
          <div className="flex-1 min-w-0">
            <h4 className="font-medium text-slate-900">{product.name}</h4>
            {product.price && <p className="text-sm text-slate-500">{product.price}</p>}
          </div>
          <button 
            onClick={(e) => { e.stopPropagation(); onRemove(); }}
            className="p-2 hover:bg-red-50 rounded-lg text-slate-400 hover:text-red-500 transition-colors"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>

        <textarea
          className="w-full h-28 p-4 rounded-xl border border-slate-200 text-sm resize-none focus:ring-2 focus:ring-violet-500 focus:border-violet-500 transition-all"
          placeholder="Beschreibe das Produkt für den KI-Agenten: Materialien, Besonderheiten, Pflegehinweise, häufige Fragen..."
          value={product.description || ''}
          onChange={(e) => onUpdateDescription(e.target.value)}
          onClick={(e) => e.stopPropagation()}
        />

        {/* Tip */}
        <div className="flex items-start gap-2 text-sm text-amber-700 bg-amber-50 rounded-lg px-3 py-2">
          <Lightbulb className="w-4 h-4 mt-0.5 flex-shrink-0" />
          <span>Beschreibe wichtige Details zum Produkt, die der KI-Agent bei Kundenanfragen kennen sollte.</span>
        </div>
      </div>
    )}
  </div>
);

// Products Category Component
const ProductsCategory = ({ products, setProducts }) => {
  const [activeProduct, setActiveProduct] = useState(0);

  const handleUpdateDescription = (productId, description) => {
    setProducts(products.map(p => p.id === productId ? { ...p, description } : p));
  };

  const describedCount = products.filter(p => p.description?.length > 0).length;

  return (
    <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
      {/* Header */}
      <div className="px-5 py-4 border-b border-slate-100 bg-slate-50 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-violet-100 flex items-center justify-center">
            <Package className="w-5 h-5 text-violet-600" />
          </div>
          <div>
            <h3 className="font-semibold text-slate-900">Produkte</h3>
            <p className="text-sm text-slate-500">Produktbeschreibungen für den KI-Agenten</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-sm text-slate-500">{describedCount}/{products.length} beschrieben</span>
          <div className="w-24 h-2 bg-slate-200 rounded-full overflow-hidden">
            <div 
              className="h-full bg-violet-500 rounded-full transition-all"
              style={{ width: `${products.length > 0 ? (describedCount / products.length) * 100 : 0}%` }}
            />
          </div>
        </div>
      </div>

      {/* Products List */}
      <div className="divide-y divide-slate-100 max-h-[400px] overflow-y-auto">
        {products.map((product, index) => (
          <ProductCard
            key={product.id}
            product={product}
            index={index}
            isActive={activeProduct === index}
            onToggle={() => setActiveProduct(activeProduct === index ? -1 : index)}
            onRemove={() => {}}
            onUpdateDescription={(desc) => handleUpdateDescription(product.id, desc)}
          />
        ))}
      </div>
    </div>
  );
};

const CategoryQuestions = ({ category, activeQuestion, onQuestionChange, answers, onAnswerChange, onInsertExample, products, setProducts }) => {
  const Icon = category.icon;
  
  // Special handling for products category
  if (category.isProductCategory) {
    return <ProductsCategory products={products || []} setProducts={setProducts} />;
  }
  
  return (
    <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
      {/* Category Header */}
      <div className="px-5 py-4 border-b border-slate-100 bg-slate-50">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-violet-100 flex items-center justify-center">
            <Icon className="w-5 h-5 text-violet-600" />
          </div>
          <div>
            <h3 className="font-semibold text-slate-900">{category.label}</h3>
            <p className="text-sm text-slate-500">{category.description}</p>
          </div>
        </div>
      </div>
      
      {/* Questions List */}
      <div className="divide-y divide-slate-100">
        {category.questions.map((question, index) => (
          <QuestionItem 
            key={index}
            index={index}
            question={question}
            answer={answers?.[index]}
            isActive={activeQuestion === index}
            onToggle={() => onQuestionChange(activeQuestion === index ? -1 : index)}
            onChange={(value) => onAnswerChange(index, value)}
            onInsertExample={onInsertExample}
          />
        ))}
      </div>
    </div>
  );
};

const SETUP_ANSWERS_KEY = 'database_setup_answers';

// Load answers from localStorage
const loadSavedAnswers = () => {
  try {
    const saved = localStorage.getItem(SETUP_ANSWERS_KEY);
    if (saved) {
      return JSON.parse(saved);
    }
  } catch (e) {
    console.error('Failed to load setup answers:', e);
  }
  return {};
};

// Save answers to localStorage
const saveAnswers = (answers) => {
  try {
    localStorage.setItem(SETUP_ANSWERS_KEY, JSON.stringify(answers));
  } catch (e) {
    console.error('Failed to save setup answers:', e);
  }
};

const PRODUCTS_STORAGE_KEY = 'database_setup_products';

// Mock products (later from Shopify)
const MOCK_PRODUCTS = [
  { id: 'prod-1', name: 'Premium Hautcreme', image: 'https://images.unsplash.com/photo-1556228720-195a672e8a03?w=200&h=200&fit=crop', price: '34.99€', description: '' },
  { id: 'prod-2', name: 'Bio Gesichtsserum', image: 'https://images.unsplash.com/photo-1620916566398-39f1143ab7be?w=200&h=200&fit=crop', price: '49.99€', description: '' },
  { id: 'prod-3', name: 'Naturseife Lavendel', image: 'https://images.unsplash.com/photo-1600857062241-98e5dba7f214?w=200&h=200&fit=crop', price: '12.99€', description: '' },
  { id: 'prod-4', name: 'Vitamin C Booster', image: 'https://images.unsplash.com/photo-1608571423902-eed4a5ad8108?w=200&h=200&fit=crop', price: '28.99€', description: '' },
];

const loadSavedProducts = () => {
  try {
    const saved = localStorage.getItem(PRODUCTS_STORAGE_KEY);
    if (saved) {
      const parsed = JSON.parse(saved);
      if (parsed && parsed.length > 0) return parsed;
    }
  } catch (e) {
    console.error('Failed to load products:', e);
  }
  return MOCK_PRODUCTS;
};

const saveProducts = (products) => {
  try {
    localStorage.setItem(PRODUCTS_STORAGE_KEY, JSON.stringify(products));
  } catch (e) {
    console.error('Failed to save products:', e);
  }
};

export default function DatabaseSetupWizard({ open, onOpenChange, onComplete, workspaceId }) {
  const [activeCategory, setActiveCategory] = useState('general');
  const [activeQuestion, setActiveQuestion] = useState(0);
  const [answers, setAnswers] = useState(() => loadSavedAnswers());
  const [products, setProducts] = useState(() => loadSavedProducts());

  // Save products when they change
  useEffect(() => {
    saveProducts(products);
  }, [products]);

  const categories = categoriesData;
  const currentCategory = categories.find(c => c.id === activeCategory);

  const handleAnswerChange = (questionIndex, value) => {
    setAnswers(prev => {
      const newAnswers = {
        ...prev,
        [activeCategory]: {
          ...prev[activeCategory],
          [questionIndex]: value
        }
      };
      // Persist to localStorage
      saveAnswers(newAnswers);
      return newAnswers;
    });
  };

  const handleInsertExample = (example) => {
    handleAnswerChange(activeQuestion, example);
  };

  const getTotalProgress = () => {
    let completed = 0;
    let total = 0;
    categories.forEach(cat => {
      if (cat.isProductCategory) {
        // Products: count products with descriptions
        total += Math.max(1, products.length);
        completed += products.filter(p => p.description?.length > 0).length;
      } else {
        total += cat.questions.length;
        cat.questions.forEach((_, i) => {
          if (answers[cat.id]?.[i]?.length > 0) completed++;
        });
      }
    });
    return { completed, total };
  };

  const progress = getTotalProgress();
  const progressPercent = Math.round((progress.completed / progress.total) * 100);

  const handleComplete = () => {
    console.log('handleComplete called');
    console.log('Current answers:', answers);
    console.log('Current products:', products);
    
    // Transform answers into SOP format
    const sops = [];
    categories.forEach(cat => {
      console.log('Processing category:', cat.id);
      if (cat.isProductCategory) {
        // Add products as SOPs
        products.forEach((product, i) => {
          if (product.description?.length > 0) {
            console.log('Adding product SOP:', product.name);
            sops.push({
              id: `products_${product.id}`,
              title: product.name,
              content: product.description,
              categoryKey: 'products',
              source: 'DatabaseSetup',
              productImage: product.image,
            });
          }
        });
      } else {
        cat.questions.forEach((q, i) => {
          const answerValue = answers[cat.id]?.[i];
          if (answerValue?.length > 0) {
            console.log('Adding SOP:', q.text, 'with answer length:', answerValue.length);
            sops.push({
              id: `${cat.id}_${i}`,
              title: q.text,
              content: answerValue,
              categoryKey: cat.id,
              source: 'DatabaseSetup'
            });
          }
        });
      }
    });
    
    console.log('Final SOPs count:', sops.length);
    console.log('SOPs:', sops);
    
    onComplete?.(sops);
    onOpenChange?.(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-4xl max-h-[90vh] p-0 overflow-hidden flex flex-col">
        
        {/* Header */}
        <div className="px-6 py-5 border-b border-slate-200 flex-shrink-0">
          <div className="flex items-start justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-violet-500 to-purple-600 flex items-center justify-center shadow-lg">
                <Database className="w-5 h-5 text-white" />
              </div>
              <div>
                <h2 className="text-xl font-semibold text-slate-900">Datenbank-Setup</h2>
                <p className="text-sm text-slate-500">
                  Trainiere deinen KI-Agent mit den wichtigsten Informationen.
                </p>
              </div>
            </div>
          </div>
        </div>
        
        {/* Content */}
        <div className="flex-1 overflow-y-auto p-6">
          {/* Category Progress */}
          <CategoryProgress 
            categories={categories} 
            activeCategory={activeCategory}
            onSelect={(id) => {
              setActiveCategory(id);
              setActiveQuestion(0);
            }}
            answers={answers}
            products={products}
          />
          
          {/* Active Category Questions */}
          {currentCategory && (
            <CategoryQuestions 
              category={currentCategory}
              activeQuestion={activeQuestion}
              onQuestionChange={setActiveQuestion}
              answers={answers[activeCategory] || {}}
              onAnswerChange={handleAnswerChange}
              onInsertExample={handleInsertExample}
              products={products}
              setProducts={setProducts}
            />
          )}
        </div>
        
        {/* Footer */}
        <div className="px-6 py-4 border-t border-slate-200 bg-slate-50 flex-shrink-0">
          {/* Progress Bar */}
          <div className="flex items-center gap-3 mb-4">
            <div className="flex-1 h-2 bg-slate-200 rounded-full overflow-hidden">
              <div 
                className="h-full bg-gradient-to-r from-violet-500 to-violet-400 rounded-full transition-all duration-500"
                style={{ width: `${progressPercent}%` }}
              />
            </div>
            <span className="text-sm text-slate-500 whitespace-nowrap font-medium">
              {progress.completed} von {progress.total}
            </span>
          </div>
          
          {/* Buttons */}
          <div className="flex items-center justify-between">
            <button 
              onClick={() => onOpenChange?.(false)}
              className="px-4 py-2 text-sm text-slate-600 hover:text-slate-800 font-medium"
            >
              Abbrechen
            </button>
            <button 
              onClick={handleComplete}
              className="flex items-center gap-2 px-5 py-2.5 bg-violet-600 hover:bg-violet-700 text-white rounded-xl text-sm font-medium transition-colors shadow-sm"
            >
              Setup abschließen
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
        
      </DialogContent>
    </Dialog>
  );
}