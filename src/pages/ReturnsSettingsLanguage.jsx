import React, { useState, useEffect, useRef } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import api from '@/api/apiClient';
import { useWorkspace } from '@/hooks/useWorkspace';
import { toast } from 'sonner';
import {
  Info,
  Undo2,
  Repeat,
  Shuffle,
  Percent,
  CreditCard,
  Gift,
  Banknote,
  Truck,
  PackageCheck,
  MapPin,
  Video,
  Home,
  Boxes,
  MessageSquareText,
  GitBranch,
  ShoppingBag,
  ClipboardCheck,
  CheckCircle,
  CircleAlert,
  LayoutGrid,
} from 'lucide-react';
import SettingsPageShell, {
  SettingsSection,
  SettingsIsland,
  FieldLabel,
  TextInput,
  TextArea,
  T,
  Divider,
} from '@/components/returns-settings/SettingsPageShell';
import FlagIcon from '@/components/returns-settings/FlagIcon';
import {
  PORTAL_LANGUAGES,
  FlagLanguageTabs,
  Collapsible,
  AutoTranslateButton,
  ToggleCheck,
  Badge,
  tryDictionaryTranslate,
} from '@/components/returns-settings/shared';

/* ============================================================
   Storage
   ============================================================ */
const LANG_LOCAL_KEY = 'returns_portal_language_texts';
const LANG_ENABLED_KEY = 'returns_portal_language_enabled';

const loadLocal = (key) => {
  try { const raw = localStorage.getItem(key); return raw ? JSON.parse(raw) : null; }
  catch { return null; }
};
const saveLocal = (key, v) => {
  try { localStorage.setItem(key, JSON.stringify(v)); return true; }
  catch { return false; }
};

/* ============================================================
   PORTAL-ABSCHNITTE.
   Pro Sektion:
   - fields: kurze UI-Labels (Titel, Untertitel, Button-Text …)
   - explainers (optional): Erklär-Texte pro Entscheidungs-Variante
     (jeweils {titel, text})
   - timeline (optional): Nächste-Schritte-Liste mit aktiv-Toggle
   ============================================================ */
const SECTIONS = [
  {
    id: 'willkommen',
    icon: Home,
    label: 'Willkommens-Seite',
    hint: 'Start-Screen mit E-Mail- und Bestellnummer-Eingabe.',
    fields: [
      { key: 'titel',              label: 'Titel',                 def: 'Retoure anmelden' },
      { key: 'untertitel',         label: 'Untertitel',            def: 'Gib deine Bestelldaten ein, um zu starten.' },
      { key: 'emailLabel',         label: 'E-Mail-Label',          def: 'E-Mail-Adresse' },
      { key: 'bestellnummerLabel', label: 'Bestellnummer-Label',   def: 'Bestellnummer' },
      { key: 'startButton',        label: 'Start-Button',          def: 'Weiter' },
    ],
  },
  {
    id: 'artikelauswahl',
    icon: Boxes,
    label: 'Artikel-Auswahl',
    hint: 'Welche Artikel werden retourniert?',
    fields: [
      { key: 'titel',          label: 'Titel',          def: 'Welche Artikel möchtest du zurücksenden?' },
      { key: 'untertitel',     label: 'Untertitel',     def: 'Wähle alle Artikel aus, die du zurückgeben willst.' },
      { key: 'alleAuswaehlen', label: 'Alle auswählen', def: 'Alle auswählen' },
      { key: 'mengeLabel',     label: 'Mengen-Label',   def: 'Menge' },
    ],
  },
  {
    id: 'gruende',
    icon: MessageSquareText,
    label: 'Retourengründe',
    hint: 'Warum wird retourniert?',
    fields: [
      { key: 'titel',      label: 'Titel',             def: 'Warum möchtest du retournieren?' },
      { key: 'untertitel', label: 'Untertitel',        def: 'Wähle den passenden Grund je Artikel.' },
      { key: 'notizLabel', label: 'Notiz-Feld-Label',  def: 'Notiz' },
      { key: 'notizPH',    label: 'Notiz-Platzhalter', def: 'Bitte beschreibe kurz den Grund …' },
    ],
  },
  {
    id: 'entscheidung',
    icon: GitBranch,
    label: 'Entscheidung (Erstattungs-Art)',
    hint: 'UI-Labels + Erklär-Texte je Option, die der Kunde wählen kann.',
    fields: [
      { key: 'titel',           label: 'Titel',              def: 'Was möchtest du tun?' },
      { key: 'untertitel',      label: 'Untertitel',         def: 'Wähle pro Artikel eine Option.' },
      { key: 'rueckgabeOption', label: 'Option-Label: Rücksendung',   def: 'Zurücksenden' },
      { key: 'umtauschOption',  label: 'Option-Label: Umtausch',      def: 'Umtausch / Ersatz' },
      { key: 'behaltenOption',  label: 'Option-Label: Behalten',      def: 'Behalten mit Rabatt' },
      { key: 'guthabenBadge',   label: 'Guthaben-Bonus-Badge',        def: '+10 % Bonus' },
    ],
    explainers: [
      { key: 'ruecksendung',       icon: Undo2,   label: 'Rücksendung',          def: 'Verpacke den Artikel sicher und sende ihn innerhalb von 14 Tagen zurück.' },
      { key: 'groessenFarbtausch', icon: Repeat,  label: 'Größen-/Farbtausch',   def: 'Dein neuer Artikel wird nach Eingang der Retoure versendet.' },
      { key: 'produkttausch',      icon: Shuffle, label: 'Produkttausch',        def: 'Dein Ersatzprodukt wird nach Eingang der Retoure versendet.' },
      { key: 'behaltenMitRabatt',  icon: Percent, label: 'Behalten mit Rabatt',  def: 'Du kannst den Artikel behalten. Der Rabatt wird automatisch erstattet.' },
    ],
  },
  {
    id: 'erstattung',
    icon: Banknote,
    label: 'Erstattungs-Methoden',
    hint: 'Wie das Geld zurückkommt — Erklär-Text je Methode.',
    fields: [],
    explainers: [
      { key: 'sofortImShop', icon: CreditCard, label: 'Sofort im Shop einlösen', def: 'Dein Guthaben wurde automatisch auf deinen Warenkorb angerechnet.' },
      { key: 'gutschein',    icon: Gift,       label: 'Gutschein',               def: 'Du erhältst deinen Gutscheincode per E-Mail innerhalb von 24 Stunden.' },
      { key: 'erstattung',   icon: Banknote,   label: 'Erstattung',              def: 'Die Erstattung erfolgt auf dein ursprüngliches Zahlungsmittel innerhalb von 5-7 Werktagen.' },
    ],
  },
  {
    id: 'miniShop',
    icon: ShoppingBag,
    label: 'Mini-Shop (Umtausch)',
    hint: 'Ersatzprodukt auswählen.',
    fields: [
      { key: 'titel',            label: 'Titel',                def: 'Wähle dein Ersatzprodukt' },
      { key: 'warenkorbButton',  label: 'In den Warenkorb',     def: 'In den Warenkorb' },
      { key: 'weiterButton',     label: 'Weiter ohne Umtausch', def: 'Weiter ohne Umtausch' },
      { key: 'leererWarenkorb',  label: 'Leerer-Warenkorb-Text', def: 'Dein Warenkorb ist leer' },
    ],
  },
  {
    id: 'versand',
    icon: Truck,
    label: 'Versand',
    hint: 'UI-Labels + Erklär-Texte je Versandweg.',
    fields: [
      { key: 'titel',                label: 'Titel',                def: 'Wie möchtest du das Paket zurücksenden?' },
      { key: 'labelButton',          label: 'Label-Button',         def: 'Versandlabel herunterladen' },
      { key: 'qrCodeButton',         label: 'QR-Code-Button',       def: 'QR-Code anzeigen' },
      { key: 'selbstversandTitel',   label: 'Selbstversand-Titel',  def: 'Selbst versenden' },
    ],
    explainers: [
      { key: 'dhlLabel',       icon: Truck,         label: 'DHL-Retourenlabel',      def: 'Du erhältst dein Retourenlabel per E-Mail. Bitte bringe das Paket zur nächsten DHL-Filiale.' },
      { key: 'selbstVersand',  icon: PackageCheck,  label: 'Selbst versenden',       def: 'Sende den Artikel an: [Rücksendeadresse einfügen]. Wir empfehlen eine versicherte Sendung.' },
      { key: 'abholung',       icon: MapPin,        label: 'Abholung vor Ort',       def: 'Wir holen dein Paket ab — wähle ein Zeitfenster im nächsten Schritt.' },
    ],
  },
  {
    id: 'zusammenfassung',
    icon: ClipboardCheck,
    label: 'Zusammenfassung',
    hint: 'Übersicht vor dem Absenden.',
    fields: [
      { key: 'titel',              label: 'Titel',              def: 'Deine Retoure auf einen Blick' },
      { key: 'untertitel',         label: 'Untertitel',         def: 'Prüfe alles, bevor du absendest.' },
      { key: 'bestaetigenButton',  label: 'Bestätigen-Button',  def: 'Retoure absenden' },
      { key: 'artikelLabel',       label: 'Artikel-Label',      def: 'Artikel' },
      { key: 'versandLabel',       label: 'Versand-Label',      def: 'Versand' },
    ],
  },
  {
    id: 'bestaetigung',
    icon: CheckCircle,
    label: 'Bestätigung & Nächste Schritte',
    hint: 'Danke-Seite nach erfolgreicher Anmeldung inklusive „So geht\'s weiter".',
    fields: [
      { key: 'titel',        label: 'Titel',          def: 'Retoure eingereicht' },
      { key: 'untertitel',   label: 'Untertitel',     def: 'Du erhältst dein Retourenlabel und alle Infos per E-Mail.' },
      { key: 'trackingLink', label: 'Tracking-Link',  def: 'Retoure verfolgen' },
      { key: 'emailHinweis', label: 'E-Mail-Hinweis', def: 'Eine Bestätigung ist unterwegs' },
    ],
    timeline: [
      { key: 'behalten',   label: 'Behalten',   def: 'Behalten' },
      { key: 'einpacken',  label: 'Einpacken',  def: 'Einpacken' },
      { key: 'versenden',  label: 'Versenden',  def: 'Versenden' },
      { key: 'erstattung', label: 'Erstattung', def: 'Erstattung' },
    ],
  },
  {
    id: 'fehler',
    icon: CircleAlert,
    label: 'Fehlermeldungen',
    hint: 'Validierungs- und System-Fehler.',
    fields: [
      { key: 'emailUngueltig',          label: 'E-Mail ungültig',       def: 'Bitte gib eine gültige E-Mail-Adresse ein.' },
      { key: 'bestellungNichtGefunden', label: 'Bestellung nicht gefunden', def: 'Wir konnten diese Bestellung nicht finden.' },
      { key: 'allgemeinerFehler',       label: 'Allgemeiner Fehler',    def: 'Ein Fehler ist aufgetreten. Bitte erneut versuchen.' },
      { key: 'pflichtfeld',             label: 'Pflichtfeld-Hinweis',   def: 'Dieses Feld ist erforderlich.' },
    ],
  },
  {
    id: 'allgemein',
    icon: LayoutGrid,
    label: 'Allgemein',
    hint: 'Wiederkehrende Buttons und Platzhalter.',
    fields: [
      { key: 'weiter',     label: 'Weiter',       def: 'Weiter' },
      { key: 'zurueck',    label: 'Zurück',       def: 'Zurück' },
      { key: 'abbrechen',  label: 'Abbrechen',    def: 'Abbrechen' },
      { key: 'laden',      label: 'Laden-Text',   def: 'Wird geladen …' },
    ],
  },
];

/* Flat-Keys für Completeness-Tracking */
const ALL_KEYS = (() => {
  const keys = [];
  SECTIONS.forEach((s) => {
    s.fields?.forEach((f) => keys.push(`${s.id}.${f.key}`));
    s.explainers?.forEach((e) => {
      keys.push(`${s.id}.explainer.${e.key}.titel`);
      keys.push(`${s.id}.explainer.${e.key}.text`);
    });
    s.timeline?.forEach((t) => {
      keys.push(`${s.id}.timeline.${t.key}.text`);
    });
  });
  return keys;
})();

const buildDefaults = () => {
  const de = {};
  SECTIONS.forEach((s) => {
    s.fields?.forEach((f) => { de[`${s.id}.${f.key}`] = f.def; });
    s.explainers?.forEach((e) => {
      de[`${s.id}.explainer.${e.key}.titel`] = e.label;
      de[`${s.id}.explainer.${e.key}.text`] = e.def;
    });
    s.timeline?.forEach((t) => {
      de[`${s.id}.timeline.${t.key}.text`] = t.def;
    });
  });
  return de;
};

const LANG_NAMES = {
  de: 'Deutsch', en: 'English', fr: 'Französisch',
  es: 'Spanisch', it: 'Italienisch', nl: 'Niederländisch',
};

/* ============================================================
   SprachManager
   ============================================================ */
function SprachManager({
  enabled, onToggleEnabled,
  active, onChangeActive,
  texts, onAutoTranslateAll, isTranslating,
}) {
  const deTexts = texts.de || {};
  return (
    <SettingsSection
      title="Sprachen"
      description="Welche Sprachen werden im Portal angeboten? Zur Bearbeitung eine Sprache auswählen."
      action={
        <AutoTranslateButton
          isTranslating={isTranslating}
          disabled={Object.keys(deTexts).length === 0}
          onClick={onAutoTranslateAll}
          label="Alle leeren Felder übersetzen"
        />
      }
    >
      <SettingsIsland padding={14}>
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
          gap: 8,
        }}>
          {PORTAL_LANGUAGES.map((lang) => {
            const isEnabled = !!enabled[lang.code] || lang.code === 'de';
            const isDe = lang.code === 'de';
            const isActive = active === lang.code;
            const tr = texts[lang.code] || {};
            const filled = ALL_KEYS.filter((k) => String(tr[k] || '').trim()).length;
            const pct = Math.round((filled / ALL_KEYS.length) * 100);
            return (
              <div
                key={lang.code}
                onClick={() => isEnabled && onChangeActive(lang.code)}
                style={{
                  display: 'flex', alignItems: 'center', gap: 10,
                  padding: '10px 12px',
                  background: isActive ? '#EEF2FF' : isEnabled ? '#FFFFFF' : T.soft,
                  border: `1px solid ${isActive ? 'rgba(99,102,241,0.35)' : T.lineFaint}`,
                  borderRadius: 9,
                  cursor: isEnabled ? 'pointer' : 'default',
                  opacity: isEnabled ? 1 : 0.65,
                  transition: 'background 120ms ease, border-color 120ms ease',
                }}
              >
                <FlagIcon code={lang.ccode} size={16} />
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{
                    display: 'flex', alignItems: 'center', gap: 6,
                    fontSize: 12.5, fontWeight: 500,
                    color: T.text,
                  }}>
                    {lang.label}
                    {isDe && <Badge tone="accent">Basis</Badge>}
                  </div>
                  {isEnabled && !isDe && (
                    <div style={{
                      marginTop: 4,
                      display: 'flex', alignItems: 'center', gap: 6,
                    }}>
                      <div style={{
                        flex: 1, height: 3,
                        background: T.lineFaint,
                        borderRadius: 2, overflow: 'hidden',
                      }}>
                        <div style={{
                          width: `${pct}%`, height: '100%',
                          background: pct === 100 ? '#10B981' : pct >= 50 ? T.accent : T.textSoft,
                          transition: 'width 200ms ease',
                        }} />
                      </div>
                      <span style={{
                        fontSize: 10.5, fontWeight: 600,
                        color: T.textMuted,
                        fontVariantNumeric: 'tabular-nums',
                        minWidth: 28, textAlign: 'right',
                      }}>
                        {pct} %
                      </span>
                    </div>
                  )}
                  {isDe && (
                    <div style={{
                      marginTop: 4, fontSize: 10.5, color: T.textFaint,
                    }}>
                      Quelle aller Übersetzungen
                    </div>
                  )}
                  {!isEnabled && (
                    <div style={{
                      marginTop: 4, fontSize: 10.5, color: T.textFaint,
                    }}>
                      Im Portal deaktiviert
                    </div>
                  )}
                </div>
                <div onClick={(e) => e.stopPropagation()}>
                  <ToggleCheck
                    checked={isEnabled}
                    onChange={(v) => !isDe && onToggleEnabled(lang.code, v)}
                    disabled={isDe}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </SettingsIsland>
    </SettingsSection>
  );
}

/* ============================================================
   ExplainerRow — pro Entscheidungs-Variante: Icon + Überschrift + Text
   ============================================================ */
function ExplainerRow({ sectionId, variant, activeLang, texts, onChange }) {
  const titelKey = `${sectionId}.explainer.${variant.key}.titel`;
  const textKey  = `${sectionId}.explainer.${variant.key}.text`;
  const curT = texts[activeLang] || {};
  const deT = texts.de || {};
  const title = curT[titelKey] || '';
  const text = curT[textKey] || '';
  const deTitle = deT[titelKey] || variant.label;
  const deText = deT[textKey] || variant.def;
  const Icon = variant.icon;

  return (
    <div style={{
      padding: '12px 14px',
      background: T.soft,
      border: `1px solid ${T.lineFaint}`,
      borderRadius: 9,
    }}>
      <div style={{
        display: 'flex', alignItems: 'center', gap: 10,
        marginBottom: 10,
      }}>
        <span style={{
          width: 26, height: 26, borderRadius: 6,
          background: '#FFFFFF',
          border: `1px solid ${T.lineFaint}`,
          display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
          flexShrink: 0,
        }}>
          <Icon size={13} color={T.textMuted} strokeWidth={2} />
        </span>
        <div style={{
          fontSize: 12.5, fontWeight: 600, color: T.text,
          letterSpacing: '-0.005em',
        }}>
          {variant.label}
        </div>
      </div>
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'minmax(0, 260px) minmax(0, 1fr)',
        gap: 10,
      }}>
        <div>
          <FieldLabel hint={activeLang !== 'de' && !title ? `DE: ${deTitle}` : undefined}>
            Überschrift
          </FieldLabel>
          <TextInput
            value={title}
            onChange={(v) => onChange(titelKey, v)}
            placeholder={activeLang === 'de' ? variant.label : deTitle}
          />
        </div>
        <div>
          <FieldLabel hint={activeLang !== 'de' && !text ? 'Fällt zurück auf Deutsch' : undefined}>
            Erklär-Text
          </FieldLabel>
          <TextArea
            value={text}
            onChange={(v) => onChange(textKey, v)}
            placeholder={activeLang === 'de' ? variant.def : deText}
            rows={2}
          />
        </div>
      </div>
    </div>
  );
}

/* ============================================================
   TimelineRow — „Nächste Schritte"-Eintrag mit aktiv + Text
   ============================================================ */
function TimelineRow({ sectionId, step, index, activeLang, texts, timelineActive, onChange, onToggleActive }) {
  const textKey = `${sectionId}.timeline.${step.key}.text`;
  const curT = texts[activeLang] || {};
  const deT = texts.de || {};
  const text = curT[textKey] || '';
  const deText = deT[textKey] || step.def;
  const active = !!timelineActive[step.key];

  return (
    <div style={{
      display: 'flex', alignItems: 'center', gap: 10,
      padding: '8px 12px',
      background: active ? '#FFFFFF' : T.soft,
      border: `1px solid ${active ? T.line : T.lineFaint}`,
      borderRadius: 8,
      opacity: active ? 1 : 0.7,
    }}>
      <span style={{
        width: 24, height: 24, borderRadius: 6,
        background: active ? '#EEF2FF' : T.soft,
        color: active ? T.accent : T.textFaint,
        display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
        fontSize: 11, fontWeight: 700,
        flexShrink: 0,
        border: `1px solid ${active ? 'rgba(99,102,241,0.2)' : T.lineFaint}`,
        fontVariantNumeric: 'tabular-nums',
      }}>
        {index + 1}
      </span>
      <input
        type="text"
        value={text}
        onChange={(e) => onChange(textKey, e.target.value)}
        placeholder={activeLang === 'de' ? step.def : deText}
        style={{
          flex: 1, minWidth: 0,
          height: 28, padding: '0 10px',
          background: 'transparent',
          border: `1px solid ${T.lineFaint}`,
          borderRadius: 6,
          fontSize: 12.5, color: T.text,
          outline: 'none',
          fontFamily: 'inherit',
        }}
      />
      <ToggleCheck checked={active} onChange={onToggleActive} />
    </div>
  );
}

/* ============================================================
   SectionEditor — Collapsible mit Fields + Erklärer + Timeline
   ============================================================ */
function SectionEditor({
  section, open, onToggle,
  activeLang, texts, onChange,
  timelineActive, onToggleTimelineActive,
  timelineMode, onChangeTimelineMode,
}) {
  // Completeness über alle Felder + Explainer-Keys + Timeline-Keys
  const keys = [];
  section.fields?.forEach((f) => keys.push(`${section.id}.${f.key}`));
  section.explainers?.forEach((e) => {
    keys.push(`${section.id}.explainer.${e.key}.titel`);
    keys.push(`${section.id}.explainer.${e.key}.text`);
  });
  section.timeline?.forEach((t) => {
    keys.push(`${section.id}.timeline.${t.key}.text`);
  });
  const flat = texts[activeLang] || {};
  const filled = keys.filter((k) => String(flat[k] || '').trim()).length;
  const total = keys.length;
  const pct = total ? Math.round((filled / total) * 100) : 100;
  const Icon = section.icon;

  return (
    <Collapsible
      title={
        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>
          {Icon && <Icon size={13} color={T.textMuted} strokeWidth={2} />}
          {section.label}
        </span>
      }
      hint={section.hint}
      open={open}
      onToggle={onToggle}
      action={
        <Badge tone={pct === 100 ? 'green' : pct > 0 ? 'accent' : 'neutral'}>
          {filled}/{total}
        </Badge>
      }
    >
      <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
        {/* UI-Labels */}
        {section.fields && section.fields.length > 0 && (
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))',
            gap: 14,
          }}>
            {section.fields.map((f) => {
              const key = `${section.id}.${f.key}`;
              const value = flat[key] || '';
              const deValue = (texts.de || {})[key] || f.def;
              const fallbackShown = activeLang !== 'de' && !value.trim();
              return (
                <div key={f.key}>
                  <FieldLabel hint={fallbackShown ? `DE: ${deValue}` : undefined}>
                    {f.label}
                  </FieldLabel>
                  <TextInput
                    value={value}
                    onChange={(v) => onChange(key, v)}
                    placeholder={activeLang === 'de' ? f.def : deValue}
                  />
                </div>
              );
            })}
          </div>
        )}

        {/* Explainer-Texte */}
        {section.explainers && section.explainers.length > 0 && (
          <>
            {section.fields?.length > 0 && <Divider spacing={0} />}
            <SubHeader
              title="Erklär-Texte"
              hint="Was der Kunde je nach Entscheidung als Anleitungstext sieht."
            />
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              {section.explainers.map((v) => (
                <ExplainerRow
                  key={v.key}
                  sectionId={section.id}
                  variant={v}
                  activeLang={activeLang}
                  texts={texts}
                  onChange={onChange}
                />
              ))}
            </div>
          </>
        )}

        {/* Nächste-Schritte-Timeline */}
        {section.timeline && section.timeline.length > 0 && (
          <>
            <Divider spacing={0} />
            <div style={{
              display: 'flex', alignItems: 'center', justifyContent: 'space-between',
              gap: 10, flexWrap: 'wrap',
            }}>
              <SubHeader
                title="Nächste Schritte"
                hint={`Timeline, die dem Kunden als „So geht's weiter" angezeigt wird.`}
                inline
              />
              <div style={{
                display: 'inline-flex',
                padding: 2,
                background: T.soft,
                border: `1px solid ${T.line}`,
                borderRadius: 7,
                gap: 1,
              }}>
                {['timeline', 'statisch'].map((m) => (
                  <button
                    key={m}
                    type="button"
                    onClick={() => onChangeTimelineMode(m)}
                    style={{
                      height: 26, padding: '0 12px',
                      background: timelineMode === m ? '#FFFFFF' : 'transparent',
                      color: timelineMode === m ? T.text : T.textMuted,
                      border: 'none', borderRadius: 5,
                      fontSize: 11.5, fontWeight: timelineMode === m ? 600 : 500,
                      cursor: 'pointer', fontFamily: 'inherit',
                      boxShadow: timelineMode === m ? '0 1px 2px rgba(15,23,42,0.06)' : 'none',
                    }}
                  >
                    {m === 'timeline' ? 'Timeline' : 'Statisch'}
                  </button>
                ))}
              </div>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
              {section.timeline.map((step, i) => (
                <TimelineRow
                  key={step.key}
                  sectionId={section.id}
                  step={step}
                  index={i}
                  activeLang={activeLang}
                  texts={texts}
                  timelineActive={timelineActive}
                  onChange={onChange}
                  onToggleActive={(v) => onToggleTimelineActive(step.key, v)}
                />
              ))}
            </div>
            <div style={{
              display: 'inline-flex', alignItems: 'center', gap: 6,
              fontSize: 11, color: T.textFaint, lineHeight: 1.5,
            }}>
              <Info size={11} color={T.textFaint} strokeWidth={2} />
              {`„Aktiv" gilt für alle Sprachen — nur aktive Schritte erscheinen im Portal.`}
            </div>
          </>
        )}
      </div>
    </Collapsible>
  );
}

function SubHeader({ title, hint, inline }) {
  return (
    <div style={inline ? undefined : { marginBottom: 4 }}>
      <div style={{
        fontSize: 12.5, fontWeight: 600, color: T.text,
        letterSpacing: '-0.005em',
      }}>
        {title}
      </div>
      {hint && (
        <div style={{
          fontSize: 11.5, color: T.textMuted,
          marginTop: 2, lineHeight: 1.5,
        }}>
          {hint}
        </div>
      )}
    </div>
  );
}

/* ============================================================
   MAIN
   ============================================================ */
export default function ReturnsSettingsLanguage() {
  const qc = useQueryClient();
  const ws = useWorkspace();

  const data = useQuery({
    queryKey: ['rps', ws.data?.id],
    enabled: !!ws.data?.id,
    queryFn: async () => (await api.entities.ReturnsPortalSettings.filter({ workspace_id: ws.data.id }))[0],
  });

  const [active, setActive] = useState('de');
  const [texts, setTexts] = useState(() => ({
    de: buildDefaults(),
    en: {}, fr: {}, es: {}, it: {}, nl: {},
  }));
  const [enabled, setEnabled] = useState({
    de: true, en: true, fr: true, es: false, it: false, nl: false,
  });
  const [openIds, setOpenIds] = useState(['willkommen']);
  const [isTranslating, setIsTranslating] = useState(false);

  // Timeline-Status (global, sprach-unabhängig)
  const [timelineActive, setTimelineActive] = useState({
    behalten: true, einpacken: true, versenden: true, erstattung: true,
  });
  const [timelineMode, setTimelineMode] = useState('timeline');

  useEffect(() => {
    const localTexts = loadLocal(LANG_LOCAL_KEY);
    if (localTexts) {
      setTexts((t) => ({
        ...t,
        ...localTexts,
        de: { ...t.de, ...(localTexts.de || {}) },
      }));
    }
    const localEnabled = loadLocal(LANG_ENABLED_KEY);
    if (localEnabled) setEnabled(localEnabled);
    const localTimeline = loadLocal('returns_portal_timeline');
    if (localTimeline) {
      if (localTimeline.active) setTimelineActive(localTimeline.active);
      if (localTimeline.mode) setTimelineMode(localTimeline.mode);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (data.data?.portalTexts) setTexts((t) => ({ ...t, ...data.data.portalTexts }));
    if (data.data?.languagesEnabled) setEnabled(data.data.languagesEnabled);
    if (data.data?.timeline) {
      if (data.data.timeline.active) setTimelineActive(data.data.timeline.active);
      if (data.data.timeline.mode) setTimelineMode(data.data.timeline.mode);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [data.data?.id]);

  const updateField = (key, value) => {
    setTexts((t) => ({ ...t, [active]: { ...(t[active] || {}), [key]: value } }));
  };
  const toggleOpen = (id) => setOpenIds((ids) => ids.includes(id) ? ids.filter((x) => x !== id) : [...ids, id]);
  const toggleEnabled = (code, v) => setEnabled((e) => ({ ...e, [code]: v }));
  const toggleTimelineActive = (key, v) => setTimelineActive((s) => ({ ...s, [key]: v }));

  const runAutoTranslateAll = async () => {
    const deTexts = texts.de || {};
    const targetLangs = PORTAL_LANGUAGES
      .filter((l) => l.code !== 'de' && enabled[l.code])
      .map((l) => l.code);
    if (targetLangs.length === 0) { toast.info('Keine Zielsprachen aktiviert.'); return; }

    const plan = {};
    targetLangs.forEach((code) => {
      const current = texts[code] || {};
      const missing = ALL_KEYS.filter((k) => !String(current[k] || '').trim() && String(deTexts[k] || '').trim());
      if (missing.length) plan[code] = missing;
    });
    const totalMissing = Object.values(plan).reduce((sum, m) => sum + m.length, 0);
    if (totalMissing === 0) { toast.success('Alles schon übersetzt.'); return; }

    setIsTranslating(true);
    try {
      const result = {};
      targetLangs.forEach((code) => { result[code] = {}; });

      // Dictionary
      Object.entries(plan).forEach(([code, keys]) => {
        keys.forEach((k) => {
          const dictHit = tryDictionaryTranslate(deTexts[k], [code]);
          if (dictHit?.[code]) result[code][k] = dictHit[code];
        });
      });

      // LLM für den Rest
      const stillMissing = {};
      Object.entries(plan).forEach(([code, keys]) => {
        const left = keys.filter((k) => !result[code][k]);
        if (left.length) stillMissing[code] = left;
      });

      if (Object.values(stillMissing).reduce((s, a) => s + a.length, 0) > 0) {
        const langBlocks = Object.entries(stillMissing).map(([code, keys]) => {
          const lines = keys.map((k) => `  ${k}: "${deTexts[k]}"`).join('\n');
          return `${code} (${LANG_NAMES[code]}):\n${lines}`;
        }).join('\n\n');

        const prompt = `Du bist Lokalisierungs-Übersetzer für ein E-Commerce-Retourenportal.
Übersetze die folgenden Texte pro Zielsprache. Gib nur JSON zurück.

Regeln:
- Natürlich, alltagssprachlich, kundenfreundlich.
- Gleicher Stil und Länge wie das Deutsch.
- Button-Texte bleiben kurz.

Vorlagen (Schlüssel in Deutsch):
${langBlocks}

Antwort-Format: JSON { "lang": { "key.path": "übersetzt", ... }, ... }`;

        const properties = {};
        Object.entries(stillMissing).forEach(([code, keys]) => {
          const fieldProps = {};
          keys.forEach((k) => { fieldProps[k] = { type: 'string' }; });
          properties[code] = { type: 'object', properties: fieldProps };
        });

        try {
          const res = await api.integrations.Core.InvokeLLM({
            prompt,
            response_json_schema: { type: 'object', properties },
          });
          const parsed = typeof res === 'string' ? JSON.parse(res) : res;
          Object.entries(stillMissing).forEach(([code, keys]) => {
            keys.forEach((k) => {
              const v = parsed?.[code]?.[k];
              if (v && String(v).trim()) result[code][k] = String(v).trim();
            });
          });
        } catch (err) {
          console.warn('[lang auto-translate] LLM offline', err?.message || err);
          toast.error('KI-Übersetzung offline — nur Wörterbuch-Treffer übernommen.');
        }
      }

      let appliedCount = 0;
      setTexts((t) => {
        const next = { ...t };
        targetLangs.forEach((code) => {
          next[code] = { ...(next[code] || {}) };
          Object.entries(result[code]).forEach(([k, v]) => {
            next[code][k] = v;
            appliedCount += 1;
          });
        });
        return next;
      });
      if (appliedCount > 0) toast.success(`${appliedCount} Texte übersetzt`);
      else toast.info('Keine neuen Übersetzungen verfügbar.');
    } finally {
      setIsTranslating(false);
    }
  };

  const save = useMutation({
    mutationFn: async () => {
      saveLocal(LANG_LOCAL_KEY, texts);
      saveLocal(LANG_ENABLED_KEY, enabled);
      saveLocal('returns_portal_timeline', { active: timelineActive, mode: timelineMode });
      try {
        window.dispatchEvent(new CustomEvent('returns-portal:settings-updated', {
          detail: { portalTexts: texts, languagesEnabled: enabled, timeline: { active: timelineActive, mode: timelineMode } },
        }));
      } catch {}
      let wid = ws.data?.id;
      if (!wid) return { local: true };
      try {
        const payload = {
          portalTexts: texts,
          languagesEnabled: enabled,
          timeline: { active: timelineActive, mode: timelineMode },
        };
        if (data.data) await api.entities.ReturnsPortalSettings.update(data.data.id, payload);
        else await api.entities.ReturnsPortalSettings.create({ ...payload, workspace_id: wid });
        return { local: true, remote: true };
      } catch {
        return { local: true, remote: false };
      }
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['rps', ws.data?.id] });
      baselineRef.current = JSON.stringify({ texts, enabled, timelineActive, timelineMode });
      toast.success('Einstellungen gespeichert');
    },
    onError: (err) => toast.error(err?.message || 'Speichern fehlgeschlagen'),
  });

  const baselineRef = useRef(null);
  if (baselineRef.current === null) {
    baselineRef.current = JSON.stringify({ texts, enabled, timelineActive, timelineMode });
  }
  const hasChanges = JSON.stringify({ texts, enabled, timelineActive, timelineMode }) !== baselineRef.current;

  // Aktive Sprachen (für Flag-Tabs in den Portal-Texten)
  const activeLanguages = PORTAL_LANGUAGES.filter((l) => enabled[l.code] || l.code === 'de');
  const translationsHint = {};
  activeLanguages.forEach((l) => {
    if (Object.values(texts[l.code] || {}).some((v) => String(v || '').trim())) translationsHint[l.code] = true;
  });

  return (
    <SettingsPageShell
      eyebrow="Einstellungen · Kommunikation"
      title="Portal-Texte"
      description="Alle Texte, die der Kunde im Retouren-Portal sieht — UI-Labels, Erklär-Texte und Nächste Schritte, in sechs Sprachen."
      onSave={() => save.mutate()}
      isSaving={save.isPending}
      hasChanges={hasChanges}
    >
      <div style={{ display: 'flex', flexDirection: 'column', gap: 22 }}>
        <SprachManager
          enabled={enabled}
          onToggleEnabled={toggleEnabled}
          active={active}
          onChangeActive={setActive}
          texts={texts}
          onAutoTranslateAll={runAutoTranslateAll}
          isTranslating={isTranslating}
        />

        <SettingsSection
          title={
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
              Portal-Abschnitte
              <FilteredFlagTabs
                activeLang={active}
                onChange={setActive}
                enabled={enabled}
                translations={translationsHint}
              />
            </span>
          }
          description="Pro Abschnitt die Texte für die aktuell gewählte Sprache pflegen."
        >
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {SECTIONS.map((section) => (
              <SectionEditor
                key={section.id}
                section={section}
                open={openIds.includes(section.id)}
                onToggle={() => toggleOpen(section.id)}
                activeLang={active}
                texts={texts}
                onChange={updateField}
                timelineActive={timelineActive}
                onToggleTimelineActive={toggleTimelineActive}
                timelineMode={timelineMode}
                onChangeTimelineMode={setTimelineMode}
              />
            ))}
          </div>
        </SettingsSection>
      </div>
    </SettingsPageShell>
  );
}

/* Flag-Tabs, die nur die aktivierten Sprachen zeigen */
function FilteredFlagTabs({ activeLang, onChange, enabled, translations }) {
  const langs = PORTAL_LANGUAGES.filter((l) => enabled[l.code] || l.code === 'de');
  return (
    <div style={{
      display: 'inline-flex',
      padding: 2,
      background: T.soft,
      border: `1px solid ${T.line}`,
      borderRadius: 8,
      gap: 1,
      flexWrap: 'nowrap',
      flexShrink: 0,
    }}>
      {langs.map((lang) => {
        const isActive = activeLang === lang.code;
        const hasContent = !!translations[lang.code];
        return (
          <button
            key={lang.code}
            type="button"
            onClick={() => onChange(lang.code)}
            title={lang.label}
            style={{
              position: 'relative',
              display: 'inline-flex', alignItems: 'center', gap: 7,
              height: 24, padding: '0 10px',
              fontSize: 11.5, fontWeight: isActive ? 600 : 500,
              lineHeight: 1,
              color: isActive ? T.text : T.textMuted,
              background: isActive ? '#FFFFFF' : 'transparent',
              border: 'none', borderRadius: 6,
              cursor: 'pointer',
              boxShadow: isActive ? '0 1px 2px rgba(15,23,42,0.06)' : 'none',
              fontFamily: 'inherit',
            }}
          >
            <span style={{
              display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
              width: 14, height: 14, flexShrink: 0,
            }}>
              <FlagIcon code={lang.ccode} size={14} />
            </span>
            <span style={{ lineHeight: 1 }}>
              {lang.code.toUpperCase()}
            </span>
            {hasContent && !isActive && (
              <span style={{
                position: 'absolute',
                top: 5, right: 6,
                width: 5, height: 5, borderRadius: '50%',
                background: T.accent,
              }} />
            )}
          </button>
        );
      })}
    </div>
  );
}
