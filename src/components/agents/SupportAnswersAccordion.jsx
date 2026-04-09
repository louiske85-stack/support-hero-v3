import React from "react";
import { Textarea } from "@/components/ui/textarea";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Package, Timer, XCircle, RefreshCcw, Banknote, AlertTriangle, MapPin, CreditCard, HelpCircle, FileText } from "lucide-react";

const SectionHeader = ({ Icon, title, description, optional }) => (
  <div className="flex items-start gap-3 w-full">
    <div className="h-7 w-7 rounded-full bg-white border border-slate-200 flex items-center justify-center shrink-0">
      <Icon className="w-4 h-4 text-slate-600" />
    </div>
    <div className="flex-1 min-w-0">
      <div className="flex items-center gap-2">
        <div className="text-sm font-semibold text-slate-900">{title}</div>
        {optional && (
          <span className="text-[11px] px-2 py-0.5 rounded-full bg-slate-100 text-slate-600 border border-slate-200">Optional</span>
        )}
      </div>
      {description && (
        <div className="text-xs text-slate-600 mt-0.5">{description}</div>
      )}
    </div>
  </div>
);

export default function SupportAnswersAccordion({ value, onChange }) {
  const items = [
    {
      id: "bestellstatus",
      title: "Bestellstatus",
      description: "Wenn Kunden fragen, wo ihre Bestellung ist oder wie der Status lautet.",
      Icon: Package,
      placeholder: "z.B. Danke für deine Nachricht! Deine Bestellung [Bestellnummer] ist aktuell in Bearbeitung/Versand. Du kannst den Status hier einsehen: [Tracking-Link]."
    },
    {
      id: "lieferverzoegerung",
      title: "Lieferverzögerung",
      description: "Wenn eine Lieferung ungewöhnlich lange dauert.",
      Icon: Timer,
      placeholder: "z.B. Es tut uns leid für die Verzögerung. Dein Paket ist unterwegs, voraussichtliche Zustellung bis [Datum]. Wir behalten es im Blick und informieren dich bei Änderungen."
    },
    {
      id: "stornierung",
      title: "Stornierung",
      description: "Wenn Kunden ihre Bestellung stornieren möchten.",
      Icon: XCircle,
      placeholder: "z.B. Wir prüfen gern die Stornierung deiner Bestellung [Bestellnummer]. Wenn der Versand noch nicht erfolgt ist, können wir sie direkt stornieren und erstatten."
    },
    {
      id: "retouren_umtausch",
      title: "Retouren / Umtausch",
      description: "Wenn Kunden etwas zurücksenden oder umtauschen möchten.",
      Icon: RefreshCcw,
      placeholder: "z.B. Natürlich, du kannst innerhalb von [Frist] retournieren/umtauschen. Hier findest du die Schritte: [Retouren-Link]. Bitte füge die Bestellnummer bei."
    },
    {
      id: "rueckerstattung",
      title: "Rückerstattung",
      description: "Wenn Kunden eine (Teil-)Rückerstattung verlangen.",
      Icon: Banknote,
      placeholder: "z.B. Wir prüfen deine Rückerstattung umgehend. Je nach Zahlungsart kann die Gutschrift bis zu [x] Werktage dauern."
    },
    {
      id: "beschaedigt_defekt",
      title: "Beschädigt / Defekt",
      description: "Wenn Ware beschädigt ankommt oder defekt ist.",
      Icon: AlertTriangle,
      placeholder: "z.B. Das tut uns sehr leid. Bitte sende uns Fotos des Defekts und deine Bestellnummer. Wir schicken umgehend Ersatz oder erstatten dir den Betrag."
    },
    {
      id: "falscher_artikel",
      title: "Falscher Artikel",
      description: "Wenn Kunden den falschen Artikel erhalten haben.",
      Icon: Package,
      placeholder: "z.B. Entschuldige bitte den Fehler. Bitte teile uns Fotos und die Bestellnummer mit. Wir senden sofort den richtigen Artikel und organisieren die Rücksendung."
    },
    {
      id: "adressaenderung",
      title: "Adressänderung",
      description: "Wenn Kunden nachträglich die Lieferadresse ändern wollen.",
      Icon: MapPin,
      placeholder: "z.B. Wir passen die Adresse gern an, sofern die Bestellung noch nicht versendet wurde. Bitte nenne uns die neue vollständige Adresse."
    },
    {
      id: "zahlung_rechnung",
      title: "Zahlung / Rechnung",
      description: "Bei Fragen zu Zahlung, Rechnung, Klarna/PayPal etc.",
      Icon: CreditCard,
      placeholder: "z.B. Gern senden wir dir die Rechnung erneut. Für Zahlungsfragen bei Klarna/PayPal wende dich alternativ direkt an den Anbieter – wir unterstützen bei Bedarf."
    },
    {
      id: "allgemein",
      title: "Allgemein",
      description: "Für alles, was nicht durch die anderen Fälle abgedeckt ist.",
      Icon: HelpCircle,
      placeholder: "z.B. Danke für deine Nachricht! Wir prüfen dein Anliegen und melden uns mit einer Lösung."
    },
    {
      id: "globaler_leitfaden",
      title: "Globaler Leitfaden (Alles auf einmal)",
      description: "Wenn du lieber alles gesammelt definierst: Schreibe hier deinen kompletten Support-Leitfaden. Der Agent berücksichtigt diesen Text zusätzlich zu den Einzelfällen.",
      Icon: FileText,
      optional: true,
      placeholder: "z.B. Tonality, Begrüßung, Kulanzregeln, Rückgaberichtlinien, Ausnahmefälle …"
    }
  ];

  const handleChange = (key, v) => {
    onChange({ ...value, [key]: v });
  };

  return (
    <div className="rounded-lg border border-slate-200 bg-white p-4">
      <div className="mb-3">
        <h3 className="text-sm font-semibold text-slate-900">Support-Antworten</h3>
        <p className="text-xs text-slate-600 mt-1">„Beantworte die wichtigsten Standardfragen einmal – der Agent nutzt diese Antworten als Grundlage.“</p>
      </div>

      <Accordion type="multiple" className="space-y-3">
        {items.map(({ id, title, description, Icon, optional, placeholder }) => (
          <AccordionItem key={id} value={id} className="rounded-lg border border-slate-200 bg-slate-50/60">
            <AccordionTrigger className="px-3 py-3 hover:no-underline">
              <SectionHeader Icon={Icon} title={title} description={description} optional={optional} />
            </AccordionTrigger>
            <AccordionContent className="px-3 pb-4 pt-0">
              <Textarea
                value={value?.[id] ?? ""}
                onChange={(e) => handleChange(id, e.target.value)}
                rows={6}
                placeholder={placeholder}
                className="w-full rounded-xl border border-slate-200 bg-white text-[13px] leading-relaxed placeholder:text-slate-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-100 focus-visible:border-blue-400 p-3"
              />
            </AccordionContent>
          </AccordionItem>
        ))}
      </Accordion>
    </div>
  );
}