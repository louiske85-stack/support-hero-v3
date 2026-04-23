import React, { useState } from 'react';
import { ShoppingCart, UserCheck, Image as ImageIcon, ArrowUpRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import SectionShell from './SectionShell';
import { Card, Explainer, SectionGroup, ChipGroup, SaveBar, UploadZone } from './primitives';
import { T } from '@/components/returns-settings/SettingsPageShell';

/* ============================================================
   Evidence-Profil — konsolidiert: was die AI fürs Rebuttal braucht,
   das nirgendwo anders in der App existiert.
   Tabs:
     1. Checkout-Signale  (was sah der Kunde beim Kauf?)
     2. Verifikations-Kette (was wurde geprüft?)
     3. Evidence-Vorlagen  (Standard-Screenshots für Reuse)
   ============================================================ */

const TABS = [
  { key: 'checkout',     label: 'Checkout-Signale',     Icon: ShoppingCart,
    hint: 'Welche Infos sah der Kunde beim Kauf? → beweist informierten Kauf.' },
  { key: 'verification', label: 'Verifikations-Kette',  Icon: UserCheck,
    hint: 'Welche Verifikations-Schritte hat der Kunde durchlaufen? → entkräftet Fraud-Claims.' },
  { key: 'templates',    label: 'Evidence-Vorlagen',    Icon: ImageIcon,
    hint: 'Standard-Screenshots, die wir in jedem Rebuttal wiederverwenden.' },
];

function TabBar({ active, onChange }) {
  return (
    <div
      style={{
        display: 'flex', gap: 2,
        borderBottom: `1px solid ${T.lineFaint}`,
        marginBottom: 22,
      }}
    >
      {TABS.map(t => {
        const Icon = t.Icon;
        const is = active === t.key;
        return (
          <button
            key={t.key}
            onClick={() => onChange(t.key)}
            style={{
              display: 'inline-flex', alignItems: 'center', gap: 8,
              padding: '10px 14px',
              fontSize: 13, fontWeight: is ? 600 : 500,
              color: is ? T.accent : T.textMuted,
              background: 'transparent',
              border: 'none',
              borderBottom: `2px solid ${is ? T.accent : 'transparent'}`,
              marginBottom: -1,
              cursor: 'pointer',
              transition: 'color 120ms',
            }}
          >
            <Icon size={14} strokeWidth={1.8} />
            {t.label}
          </button>
        );
      })}
    </div>
  );
}

/* ─── Tab 1: Checkout-Signale (reduziert auf Rebuttal-relevant) ─── */
function CheckoutTab() {
  const [pre, setPre]               = useState(['product_details', 'pricing', 'shipping_details']);
  const [post, setPost]             = useState(['order_confirmation', 'tracking']);
  const [protection, setProtection] = useState([]);
  const [tcMoments, setTcMoments]   = useState(['checkout']);

  const preOpts = [
    { key: 'tc_agreement',     label: 'AGB-Zustimmung' },
    { key: 'product_details',  label: 'Produktdetails' },
    { key: 'pricing',          label: 'Preis-Transparenz' },
    { key: 'shipping_details', label: 'Versandinfos' },
    { key: 'cancellation',     label: 'Widerrufsinfo' },
    { key: 'reviews',          label: 'Bewertungen' },
    { key: 'stock',            label: 'Lagerbestand' },
    { key: 'size_guide',       label: 'Größentabelle' },
    { key: 'support',          label: 'Support-Kanäle' },
  ];
  const postOpts = [
    { key: 'order_confirmation', label: 'Bestellbestätigung' },
    { key: 'tracking',           label: 'Sendungsverfolgung' },
    { key: 'delivery_date',      label: 'Lieferdatum' },
    { key: 'digital_receipt',    label: 'Digitaler Beleg' },
    { key: 'subscription_confirmation', label: 'Abo-Bestätigung' },
  ];
  const protOpts = [
    { key: 'order_protection',  label: 'Order-Protection' },
    { key: 'refund_guarantee',  label: 'Rückerstattungs-Garantie' },
    { key: 'extended_warranty', label: 'Erweiterte Garantie' },
    { key: 'damage',            label: 'Schadens-Schutz' },
  ];
  const tcOpts = [
    { key: 'account_creation', label: 'Account-Anlage' },
    { key: 'checkout',         label: 'Checkout' },
    { key: 'subscription',     label: 'Abo-Signup' },
  ];

  return (
    <Card>
      <Explainer
        title="Informierten Kauf nachweisen"
        body={'Wir zitieren in jedem Rebuttal die Informationen, die der Kunde beim Kauf gesehen hat. Je detaillierter dein Checkout, desto stärker das Argument gegen „Not as described" oder „Unauthorized"-Claims.'}
      />
      <SectionGroup title="Vor dem Kauf sichtbar" sub="Was sieht der Kunde auf Produkt- und Checkout-Seite?">
        <ChipGroup options={preOpts} selected={pre} onChange={setPre} />
      </SectionGroup>
      <SectionGroup title="Nach dem Kauf erhalten" sub="Was sendet das System nach Bestellabschluss?">
        <ChipGroup options={postOpts} selected={post} onChange={setPost} />
      </SectionGroup>
      <SectionGroup title="Schutz & Garantien">
        <ChipGroup options={protOpts} selected={protection} onChange={setProtection} />
      </SectionGroup>
      <SectionGroup title="AGB-Zustimmungs-Moment(e)" sub="Wann bestätigt der Kunde die AGB explizit?">
        <ChipGroup options={tcOpts} selected={tcMoments} onChange={setTcMoments} />
      </SectionGroup>
      <SaveBar savedAt="gerade eben" />
    </Card>
  );
}

/* ─── Tab 2: Verifikations-Kette ─── */
function VerificationTab() {
  const [signup, setSignup]       = useState(['email']);
  const [first, setFirst]         = useState([]);
  const [every, setEvery]         = useState([]);
  const [threeDS, setThreeDS]     = useState('optional');

  const methodOpts = [
    { key: 'email',    label: 'E-Mail-Bestätigung' },
    { key: 'phone',    label: 'Telefon-Verifikation' },
    { key: 'address',  label: 'Adress-Prüfung' },
    { key: 'identity', label: 'Identitäts-Check' },
    { key: 'captcha',  label: 'Captcha / Device-Fingerprint' },
  ];

  return (
    <Card>
      <Explainer
        title="Fraud-Claims entkräften"
        body={'Je mehr Verifikations-Schritte belegt sind, desto schwächer wird jeder „Ich war das nicht"-Claim. Wir listen diese Schritte explizit im Rebuttal auf.'}
      />
      <SectionGroup title="Beim Sign-up">
        <ChipGroup options={methodOpts} selected={signup} onChange={setSignup} />
      </SectionGroup>
      <SectionGroup title="Beim ersten Kauf" optional>
        <ChipGroup options={methodOpts} selected={first} onChange={setFirst} />
      </SectionGroup>
      <SectionGroup title="Bei jedem Kauf" optional>
        <ChipGroup options={methodOpts} selected={every} onChange={setEvery} />
      </SectionGroup>

      <SectionGroup title="3-D Secure / SCA" sub="Dein 3DS-Setup bei kartenbasierten Zahlungen.">
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          {[
            { key: 'off',       label: 'Aus' },
            { key: 'optional',  label: 'Optional (nur riskante)' },
            { key: 'mandatory', label: 'Verpflichtend (jede Zahlung)' },
          ].map(o => {
            const is = threeDS === o.key;
            return (
              <button
                key={o.key}
                onClick={() => setThreeDS(o.key)}
                style={{
                  padding: '7px 14px',
                  fontSize: 13, fontWeight: is ? 600 : 500,
                  color: is ? T.accentDark : T.textBody,
                  background: is ? T.accentSoft : T.surface,
                  border: `1px solid ${is ? T.accent : T.lineStrong}`,
                  borderRadius: 999,
                  cursor: 'pointer',
                  transition: 'all 120ms',
                }}
              >
                {o.label}
              </button>
            );
          })}
        </div>
      </SectionGroup>

      <SaveBar savedAt="gerade eben" />
    </Card>
  );
}

/* ─── Tab 3: Evidence-Vorlagen ─── */
function TemplatesTab() {
  const slots = [
    { key: 'order',   label: 'Bestellbestätigungs-Mail', hint: 'Die Mail, die jeder Kunde direkt nach Checkout erhält.' },
    { key: 'receipt', label: 'Zahlungs-Beleg',            hint: 'Der Receipt mit Betrag, Artikel, Payment-Method.' },
    { key: 'refund',  label: 'Rückerstattungs-Bestätigung', hint: 'Beispiel-Mail nach erfolgter Rückerstattung.' },
  ];
  return (
    <Card>
      <Explainer
        title="Wiederverwendbare Screenshots"
        body="Diese Uploads fließen in jedes Rebuttal ein, das den passenden Claim-Typ betrifft. Kein manuelles Hochladen pro Fall mehr nötig."
      />
      {slots.map(s => (
        <SectionGroup key={s.key} title={s.label} sub={s.hint}>
          <UploadZone onFile={(f) => console.log(s.key, f.name)} />
        </SectionGroup>
      ))}
      <SaveBar savedAt="gerade eben" />
    </Card>
  );
}

/* ─── Main ─── */
export function EvidenceProfileSection() {
  const [tab, setTab] = useState('checkout');

  return (
    <SectionShell
      activeKey="evidence"
      title="Evidence-Profil"
      hint="Alles, was die AI fürs Rebuttal braucht — einmal konfiguriert, gilt für jeden Dispute."
      maxWidth={940}
    >
      {/* Cross-Ref oben: was woanders gepflegt wird */}
      <div
        style={{
          display: 'flex', alignItems: 'center', gap: 10,
          padding: '10px 14px',
          background: T.soft,
          border: `1px solid ${T.lineFaint}`,
          borderRadius: 8,
          marginBottom: 18,
          fontSize: 12.5, color: T.textMuted,
        }}
      >
        <span>Dein Business-Profil, Logo und Shop-Daten kommen automatisch aus den Einstellungen.</span>
        <Link
          to="/Settings"
          style={{
            marginLeft: 'auto',
            color: T.accent, textDecoration: 'none', fontWeight: 500,
            display: 'inline-flex', alignItems: 'center', gap: 4,
            whiteSpace: 'nowrap',
          }}
        >
          Zu den Einstellungen <ArrowUpRight size={12} />
        </Link>
      </div>

      <TabBar active={tab} onChange={setTab} />
      {tab === 'checkout'     && <CheckoutTab />}
      {tab === 'verification' && <VerificationTab />}
      {tab === 'templates'    && <TemplatesTab />}
    </SectionShell>
  );
}
