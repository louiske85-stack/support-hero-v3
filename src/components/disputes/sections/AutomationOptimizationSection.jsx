import React, { useState, useMemo } from 'react';
import {
  Building2, Scale, ShoppingCart, UserCheck, Image as ImageIcon, Layers,
  ArrowLeft, ArrowRight, Check, Info, ChevronRight,
} from 'lucide-react';
import SectionShell from './SectionShell';
import { Card, ChipGroup, Field, Input, Textarea, UploadZone } from './primitives';
import { T } from '@/components/returns-settings/SettingsPageShell';

/* ============================================================
   Automation-Optimierung — Chargeflow-konform.
   Ein einziger Wizard mit 6 Sub-Sections + Gesamt-Score-Header.
   Ersetzt: EvidenceProfileSection + PolicyMappingSection.
   ============================================================ */

const SUB_SECTIONS = [
  { key: 'profile',       label: 'Business-Profil',    Icon: Building2,   required: true,
    tagline: 'Glaubwürdigkeit & Ruf stärken',
    why: 'Wir binden deine Business-Infos in jeden Rebuttal-Brief ein — das stärkt deine Glaubwürdigkeit beim Issuer.' },
  { key: 'policies',      label: 'Geschäfts-Policies', Icon: Scale,        required: true,
    tagline: 'Policies an passender Stelle zitieren',
    why: 'Bei jedem Chargeback-Grund zitieren wir gezielt deine relevante Policy — das entkräftet unbegründete Claims.' },
  { key: 'checkout',      label: 'Checkout-Prozess',   Icon: ShoppingCart, required: true,
    tagline: 'Informierten Kauf nachweisen',
    why: 'Je transparenter dein Checkout, desto stärker das Argument: "Der Kunde hat den Kauf bewusst getätigt."' },
  { key: 'verifications', label: 'Verifikationen',     Icon: UserCheck,    required: false,
    tagline: 'Fraud-Claims entkräften',
    why: 'Jede dokumentierte Verifikation ist eine Brandmauer gegen unberechtigte "Ich war das nicht"-Claims.' },
  { key: 'visual',        label: 'Visuelle Beweise',   Icon: ImageIcon,    required: false,
    tagline: 'Rebuttal mit Screenshots stärken',
    why: 'Hochgeladene Standard-Screenshots werden in jeden passenden Rebuttal automatisch eingefügt.' },
  { key: 'tools',         label: 'Tools & Tech-Stack', Icon: Layers,       required: false,
    tagline: 'Datenquellen registrieren',
    why: 'Wir erweitern laufend die Integrationen. Trage ein was du nutzt — wir melden uns, sobald verfügbar.' },
];

/* ─── Demo-Completion-State ─────────────────────────────────── */
function useCompletionState() {
  const [data, setData] = useState({
    profile: {
      name:         'ACME Shop GmbH',
      url:          'https://acme-shop.de',
      description:  'Premium-Outdoor-Equipment',
      logo:         null,
      supportEmail: 'support@acme-shop.de',
      supportPhone: '',
      industry:     'outdoor',
      productTypes: ['physical'],
      paymentModels:['single'],
    },
    policies: { types: [], tcUrl: '' },
    checkout: { before: [], after: [], protection: [], tcMoments: [] },
    verifications: { signup: [], first: [], every: [] },
    visual: { order: null, receipt: null, refund: null, account: null },
    tools: {
      processors: [], channels: [], marketing: [],
      customerComms: [], analytics: [], subscriptions: [], fraud: [],
    },
  });

  /* Completion-% pro Section (Heuristik, in Prod datengetrieben) */
  const scores = useMemo(() => ({
    profile: Math.min(100, Math.round(
      ([data.profile.name, data.profile.url, data.profile.description, data.profile.supportEmail, data.profile.industry, data.profile.logo].filter(Boolean).length
       + (data.profile.productTypes.length ? 1 : 0)
       + (data.profile.paymentModels.length ? 1 : 0))
      * 100 / 8
    )),
    policies: Math.round(
      ((data.policies.types.length ? 50 : 0) + (data.policies.tcUrl ? 50 : 0))
    ),
    checkout: Math.round(
      ((data.checkout.before.length ? 25 : 0)
        + (data.checkout.after.length ? 25 : 0)
        + (data.checkout.protection.length ? 25 : 0)
        + (data.checkout.tcMoments.length ? 25 : 0))
    ),
    verifications: Math.round(
      ([data.verifications.signup.length, data.verifications.first.length, data.verifications.every.length].filter(n => n > 0).length * 100 / 3)
    ),
    visual: Math.round(
      ([data.visual.order, data.visual.receipt, data.visual.refund, data.visual.account].filter(Boolean).length * 100 / 4)
    ),
    tools: Math.round(
      (['processors','channels','marketing','customerComms','analytics','subscriptions','fraud']
        .filter(k => (data.tools[k] || []).length > 0).length * 100 / 7)
    ),
  }), [data]);

  /* Gesamt-Score: Required zählt voll, Optional halb */
  const total = useMemo(() => {
    const req = (scores.profile + scores.policies + scores.checkout) / 3;
    const opt = (scores.verifications + scores.visual + scores.tools) / 3;
    return Math.round(req * 0.7 + opt * 0.3);
  }, [scores]);

  return { data, setData, scores, total };
}

/* ─── Score-Header ──────────────────────────────────────────── */
function ScoreHeader({ total, scores, active, onNavigate }) {
  return (
    <Card style={{ padding: 0, overflow: 'hidden', marginBottom: 20 }}>
      {/* Top — Gesamt-Score */}
      <div style={{ padding: '22px 24px', borderBottom: `1px solid ${T.lineFaint}`, display: 'flex', alignItems: 'center', gap: 24 }}>
        <div
          style={{
            width: 84, height: 84, borderRadius: 999, flexShrink: 0,
            background: `conic-gradient(${T.accent} ${total}%, ${T.softer} ${total}% 100%)`,
            display: 'flex', alignItems: 'center', justifyContent: 'center',
          }}
        >
          <div style={{
            width: 68, height: 68, borderRadius: 999, background: T.surface,
            display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
          }}>
            <span style={{ fontSize: 20, fontWeight: 700, color: T.text, letterSpacing: '-0.01em' }}>{total}%</span>
          </div>
        </div>
        <div style={{ flex: 1 }}>
          <div style={{ fontSize: 11, fontWeight: 600, color: T.textFaint, textTransform: 'uppercase', letterSpacing: '.06em', marginBottom: 4 }}>
            Gesamt-Score
          </div>
          <h2 style={{ fontSize: 18, fontWeight: 600, color: T.text, margin: 0, letterSpacing: '-0.01em' }}>
            {total < 60 ? 'Noch Luft nach oben — jeder %-Punkt verbessert die Win-Rate.'
             : total < 85 ? 'Gute Basis — vervollständige die optionalen Sections für maximale Wirkung.'
             : 'Ausgezeichnet — dein Setup ist ready für jeden Dispute.'}
          </h2>
          <p style={{ fontSize: 13, color: T.textMuted, marginTop: 4, marginBottom: 0 }}>
            Completion zahlt auf jeden Rebuttal ein — je vollständiger, desto stärker das Argument.
          </p>
        </div>
      </div>

      {/* Section-Grid */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)' }}>
        {SUB_SECTIONS.map((s, idx) => {
          const is = active === s.key;
          const score = scores[s.key];
          const Ic = s.Icon;
          const isLast = idx === SUB_SECTIONS.length - 1;
          const rowEnd = idx >= SUB_SECTIONS.length - 3;
          return (
            <button
              key={s.key}
              onClick={() => onNavigate(s.key)}
              style={{
                textAlign: 'left', background: is ? T.softer : 'transparent',
                border: 'none', cursor: 'pointer',
                padding: '14px 18px',
                borderRight: (idx + 1) % 3 === 0 ? 'none' : `1px solid ${T.lineFaint}`,
                borderBottom: rowEnd ? 'none' : `1px solid ${T.lineFaint}`,
                transition: 'background 80ms',
              }}
              onMouseEnter={(e) => { if (!is) e.currentTarget.style.background = T.soft; }}
              onMouseLeave={(e) => { if (!is) e.currentTarget.style.background = 'transparent'; }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 8 }}>
                <div style={{
                  width: 26, height: 26, borderRadius: 7,
                  background: T.accentSoft,
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                }}>
                  <Ic size={13} color={T.accent} strokeWidth={2} />
                </div>
                <span style={{ fontSize: 13, fontWeight: 600, color: T.text, flex: 1, minWidth: 0 }}>
                  {s.label}
                </span>
                {s.required ? (
                  <span style={{ fontSize: 10, fontWeight: 700, color: T.textFaint, letterSpacing: '.04em', textTransform: 'uppercase' }}>
                    Pflicht
                  </span>
                ) : (
                  <span style={{
                    fontSize: 10, fontWeight: 600, color: T.textMuted, letterSpacing: '.04em', textTransform: 'uppercase',
                    padding: '2px 6px', border: `1px solid ${T.lineStrong}`, borderRadius: 4,
                  }}>
                    Optional
                  </span>
                )}
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <div style={{ flex: 1, height: 4, borderRadius: 999, background: T.softer, overflow: 'hidden' }}>
                  <div style={{
                    width: `${score}%`, height: '100%',
                    background: score >= 100 ? T.accent : score >= 50 ? T.accent : '#A5B4FC',
                    borderRadius: 999, transition: 'width 240ms',
                  }} />
                </div>
                <span style={{ fontSize: 12, fontWeight: 600, color: score >= 100 ? T.accent : T.textMuted, minWidth: 36, textAlign: 'right' }}>
                  {score === 100 ? '✓' : `${score}%`}
                </span>
              </div>
            </button>
          );
        })}
      </div>
    </Card>
  );
}

/* ─── Navigation Previous/Next ──────────────────────────────── */
function WizardNav({ active, onNavigate }) {
  const idx = SUB_SECTIONS.findIndex(s => s.key === active);
  const prev = idx > 0 ? SUB_SECTIONS[idx - 1] : null;
  const next = idx < SUB_SECTIONS.length - 1 ? SUB_SECTIONS[idx + 1] : null;

  return (
    <div style={{
      display: 'flex', alignItems: 'center', justifyContent: 'space-between',
      padding: '14px 0 0', borderTop: `1px solid ${T.lineFaint}`, marginTop: 20,
    }}>
      {prev ? (
        <button
          onClick={() => onNavigate(prev.key)}
          style={{
            display: 'inline-flex', alignItems: 'center', gap: 6,
            padding: '8px 12px', fontSize: 13, fontWeight: 500,
            color: T.textBody, background: T.surface,
            border: `1px solid ${T.lineStrong}`, borderRadius: 8, cursor: 'pointer',
          }}
        >
          <ArrowLeft size={13} /> {prev.label}
        </button>
      ) : <span />}

      <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 12.5, color: T.textMuted }}>
        <Check size={13} style={{ color: T.accent }} />
        <span>Automatisch gespeichert</span>
      </div>

      {next ? (
        <button
          onClick={() => onNavigate(next.key)}
          style={{
            display: 'inline-flex', alignItems: 'center', gap: 6,
            padding: '8px 14px', fontSize: 13, fontWeight: 600,
            color: '#fff', background: T.accent,
            border: 'none', borderRadius: 8, cursor: 'pointer',
          }}
        >
          {next.label} <ArrowRight size={13} />
        </button>
      ) : <span />}
    </div>
  );
}

/* ─── Section-Intro (Titel + Why) ───────────────────────────── */
function SectionIntro({ sub }) {
  return (
    <div style={{ marginBottom: 20 }}>
      <h3 style={{ fontSize: 17, fontWeight: 600, color: T.text, margin: 0, letterSpacing: '-0.005em' }}>
        {sub.label}
      </h3>
      <p style={{ fontSize: 13.5, color: T.accentDark, margin: '4px 0 0', fontWeight: 500 }}>
        {sub.tagline}
      </p>
      <div style={{
        display: 'flex', alignItems: 'flex-start', gap: 10,
        background: T.accentSoft, border: `1px solid ${T.accentLine}`,
        borderRadius: 8, padding: '12px 14px', marginTop: 14,
      }}>
        <Info size={14} color={T.accent} style={{ marginTop: 2, flexShrink: 0 }} />
        <span style={{ fontSize: 13, color: T.textBody, lineHeight: 1.55 }}>{sub.why}</span>
      </div>
    </div>
  );
}

/* ==========================================================
   SUB-SECTION PANELS — Chargeflow 1:1
   ========================================================== */

/* 1 — Business-Profil */
function BusinessProfilePanel({ data, setData }) {
  const p = data.profile;
  const upd = (k, v) => setData(d => ({ ...d, profile: { ...d.profile, [k]: v } }));

  const industryOpts = [
    { key: 'outdoor',   label: 'Outdoor & Sport' },
    { key: 'fashion',   label: 'Fashion' },
    { key: 'home',      label: 'Home & Living' },
    { key: 'beauty',    label: 'Beauty & Kosmetik' },
    { key: 'tech',      label: 'Tech & Elektronik' },
    { key: 'saas',      label: 'SaaS' },
    { key: 'health',    label: 'Health & Wellness' },
    { key: 'food',      label: 'Food & Beverage' },
    { key: 'other',     label: 'Sonstiges' },
  ];
  const productOpts = [
    { key: 'physical',     label: 'Physische Waren' },
    { key: 'digital',      label: 'Digitale Waren' },
    { key: 'physService',  label: 'Physische Dienstleistung' },
    { key: 'digService',   label: 'Digitale Dienstleistung' },
    { key: 'other',        label: 'Sonstiges' },
  ];
  const paymentOpts = [
    { key: 'single',    label: 'Einmalzahlung' },
    { key: 'sub',       label: 'Abo' },
    { key: 'trial',     label: 'Trial-Phase' },
    { key: 'topup',     label: 'Top-Ups' },
    { key: 'other',     label: 'Sonstiges' },
  ];

  return (
    <Card>
      <div style={{ fontSize: 13, fontWeight: 600, color: T.textBody, marginBottom: 12 }}>Allgemein</div>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16, marginBottom: 16 }}>
        <Field label="Unternehmensname" required><Input value={p.name} onChange={v => upd('name', v)} placeholder="z. B. ACME GmbH" /></Field>
        <Field label="Website-URL" required><Input value={p.url} onChange={v => upd('url', v)} placeholder="https://deinshop.de" /></Field>
      </div>
      <Field label="Beschreibung" hint="Kurzbeschreibung für den Rebuttal-Brief." required>
        <Textarea value={p.description} onChange={v => upd('description', v)} placeholder="z. B. Premium-Outdoor-Equipment seit 2019" maxLength={1000} rows={3} />
      </Field>
      <Field label="Logo hochladen" hint="PNG, JPEG, JPG · max. 1 MB — wird im Rebuttal-Brief-Header verwendet.">
        <UploadZone onFile={(f) => upd('logo', f.name)} />
      </Field>

      <div style={{ fontSize: 13, fontWeight: 600, color: T.textBody, margin: '20px 0 12px' }}>Kontakt</div>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16, marginBottom: 16 }}>
        <Field label="Support-E-Mail" required><Input value={p.supportEmail} onChange={v => upd('supportEmail', v)} placeholder="support@deinshop.de" /></Field>
        <Field label="Support-Telefon" hint="Optional — stärkt Glaubwürdigkeit"><Input value={p.supportPhone} onChange={v => upd('supportPhone', v)} placeholder="+49 30 00000000" /></Field>
      </div>

      <div style={{ fontSize: 13, fontWeight: 600, color: T.textBody, margin: '20px 0 8px' }}>In welcher Branche bist du?</div>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
        {industryOpts.map(o => {
          const is = p.industry === o.key;
          return (
            <button key={o.key} onClick={() => upd('industry', o.key)}
              style={{
                padding: '7px 13px', borderRadius: 999, fontSize: 13, fontWeight: is ? 600 : 500,
                color: is ? T.accentDark : T.textBody,
                background: is ? T.accentSoft : T.surface,
                border: `1px solid ${is ? T.accent : T.lineStrong}`, cursor: 'pointer',
                transition: 'all 120ms',
              }}>{o.label}</button>
          );
        })}
      </div>

      <div style={{ fontSize: 13, fontWeight: 600, color: T.textBody, margin: '20px 0 8px' }}>Was verkaufst du?</div>
      <ChipGroup options={productOpts} selected={p.productTypes} onChange={v => upd('productTypes', v)} />

      <div style={{ fontSize: 13, fontWeight: 600, color: T.textBody, margin: '20px 0 8px' }}>Zahlungsmodelle</div>
      <ChipGroup options={paymentOpts} selected={p.paymentModels} onChange={v => upd('paymentModels', v)} />
    </Card>
  );
}

/* 2 — Policies */
function PoliciesPanel({ data, setData }) {
  const p = data.policies;
  const upd = (k, v) => setData(d => ({ ...d, policies: { ...d.policies, [k]: v } }));

  const policyOpts = [
    { key: 'shipping',     label: 'Versand' },
    { key: 'cancellation', label: 'Stornierung' },
    { key: 'refund',       label: 'Rückerstattung' },
    { key: 'return',       label: 'Rückgabe' },
    { key: 'subscription', label: 'Abo' },
    { key: 'gaming',       label: 'Gaming' },
    { key: 'other',        label: 'Sonstiges' },
  ];

  return (
    <Card>
      <div style={{ fontSize: 13, fontWeight: 600, color: T.textBody, marginBottom: 8 }}>
        Welche Policies sind auf deiner Website verfügbar?
      </div>
      <ChipGroup options={policyOpts} selected={p.types} onChange={v => upd('types', v)} />

      <div style={{ fontSize: 13, fontWeight: 600, color: T.textBody, margin: '22px 0 8px' }}>AGB-URL</div>
      <Field label="Allgemeine Geschäftsbedingungen (T&C)" hint="Wird im Rebuttal als Beleg zitiert." required>
        <Input value={p.tcUrl} onChange={v => upd('tcUrl', v)} placeholder="https://deinshop.de/agb" />
      </Field>
    </Card>
  );
}

/* 3 — Checkout */
function CheckoutPanel({ data, setData }) {
  const c = data.checkout;
  const upd = (k, v) => setData(d => ({ ...d, checkout: { ...d.checkout, [k]: v } }));

  const beforeOpts = [
    { key: 'tc',          label: 'AGB-Zustimmung' },
    { key: 'product',     label: 'Produktdetails' },
    { key: 'pricing',     label: 'Preis-Transparenz' },
    { key: 'shipping',    label: 'Versandinfos' },
    { key: 'cancellation',label: 'Widerrufsinfo' },
    { key: 'reviews',     label: 'Bewertungen' },
    { key: 'protection',  label: 'Order-Protection' },
    { key: 'stock',       label: 'Lagerbestand' },
    { key: 'faq',         label: 'FAQ' },
    { key: 'size',        label: 'Größentabelle' },
    { key: 'support',     label: 'Support-Kanäle' },
    { key: 'other',       label: 'Sonstiges' },
  ];
  const afterOpts = [
    { key: 'orderConf',  label: 'Bestellbestätigung' },
    { key: 'receipt',    label: 'Digitaler Beleg' },
    { key: 'careInfo',   label: 'Pflegehinweise' },
    { key: 'modify',     label: 'Bestelländerung' },
    { key: 'subConf',    label: 'Abo-Bestätigung' },
    { key: 'support',    label: 'Support-Kanäle' },
    { key: 'tracking',   label: 'Tracking-Info' },
    { key: 'delivery',   label: 'Lieferdatum' },
    { key: 'refund',     label: 'Refund-Policy' },
    { key: 'return',     label: 'Return-Policy' },
    { key: 'email',      label: 'Bestätigungs-E-Mail' },
    { key: 'other',      label: 'Sonstiges' },
  ];
  const protectionOpts = [
    { key: 'orderProt', label: 'Order-Protection' },
    { key: 'refundGuarantee', label: 'Rückerstattungs-Garantie' },
    { key: 'extWarranty', label: 'Erweiterte Garantie' },
    { key: 'damage',    label: 'Schadens-Schutz' },
    { key: 'subFreeze', label: 'Abo-Pausieren' },
    { key: 'subTransfer',label: 'Abo-Übertragung' },
    { key: 'lifetimeRepair', label: 'Lifetime-Repair' },
    { key: 'lifetimeReplace',label: 'Lifetime-Replacement' },
    { key: 'other',      label: 'Sonstiges' },
  ];
  const tcMomentsOpts = [
    { key: 'account',  label: 'Account-Anlage' },
    { key: 'checkout', label: 'Checkout' },
    { key: 'sub',      label: 'Abo-Signup' },
    { key: 'other',    label: 'Sonstiges' },
  ];

  return (
    <Card>
      <div style={{ fontSize: 13, fontWeight: 600, color: T.textBody, marginBottom: 8 }}>
        Welche Elemente sind VOR dem Checkout auf deiner Seite sichtbar?
      </div>
      <ChipGroup options={beforeOpts} selected={c.before} onChange={v => upd('before', v)} />

      <div style={{ fontSize: 13, fontWeight: 600, color: T.textBody, margin: '22px 0 8px' }}>
        Was bekommt der Kunde NACH dem Checkout?
      </div>
      <ChipGroup options={afterOpts} selected={c.after} onChange={v => upd('after', v)} />

      <div style={{ fontSize: 13, fontWeight: 600, color: T.textBody, margin: '22px 0 8px' }}>
        Welche Schutz- oder Garantie-Optionen bietest du an?
      </div>
      <ChipGroup options={protectionOpts} selected={c.protection} onChange={v => upd('protection', v)} />

      <div style={{ fontSize: 13, fontWeight: 600, color: T.textBody, margin: '22px 0 8px' }}>
        Wann bestätigt der Kunde explizit die AGB?
      </div>
      <ChipGroup options={tcMomentsOpts} selected={c.tcMoments} onChange={v => upd('tcMoments', v)} />
    </Card>
  );
}

/* 4 — Verifications */
function VerificationsPanel({ data, setData }) {
  const v = data.verifications;
  const upd = (k, val) => setData(d => ({ ...d, verifications: { ...d.verifications, [k]: val } }));
  const methodOpts = [
    { key: 'email',    label: 'E-Mail-Verifikation' },
    { key: 'phone',    label: 'Telefon-Verifikation' },
    { key: 'call',     label: 'Bestätigungs-Anruf' },
    { key: 'address',  label: 'Adress-Prüfung' },
    { key: 'identity', label: 'Identitäts-Check' },
    { key: 'other',    label: 'Sonstiges' },
  ];
  return (
    <Card>
      <div style={{ fontSize: 13, fontWeight: 600, color: T.textBody, marginBottom: 8 }}>
        Beim Sign-up
      </div>
      <ChipGroup options={methodOpts} selected={v.signup} onChange={val => upd('signup', val)} />

      <div style={{ fontSize: 13, fontWeight: 600, color: T.textBody, margin: '22px 0 8px' }}>
        Nach dem ersten Kauf
      </div>
      <ChipGroup options={methodOpts} selected={v.first} onChange={val => upd('first', val)} />

      <div style={{ fontSize: 13, fontWeight: 600, color: T.textBody, margin: '22px 0 8px' }}>
        Bei jedem Kauf
      </div>
      <ChipGroup options={methodOpts} selected={v.every} onChange={val => upd('every', val)} />
    </Card>
  );
}

/* 5 — Visual Evidence */
function VisualPanel({ data, setData }) {
  const v = data.visual;
  const upd = (k, val) => setData(d => ({ ...d, visual: { ...d.visual, [k]: val } }));
  const slots = [
    { key: 'order',   label: 'Bestellbestätigung', hint: 'Die E-Mail direkt nach Checkout.' },
    { key: 'receipt', label: 'Zahlungs-Beleg',     hint: 'Receipt mit Betrag, Artikel, Payment-Method.' },
    { key: 'refund',  label: 'Rückerstattungs-Bestätigung', hint: 'Beispiel-Mail nach erfolgter Rückerstattung.' },
    { key: 'account', label: 'Account-Erstellungs-Bestätigung', hint: 'Welcome-E-Mail nach Registrierung.' },
  ];
  return (
    <Card>
      {slots.map((s) => (
        <div key={s.key} style={{ marginBottom: 18 }}>
          <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between', marginBottom: 6 }}>
            <span style={{ fontSize: 13.5, fontWeight: 600, color: T.text }}>{s.label}</span>
            {v[s.key] && (
              <span style={{ fontSize: 11.5, color: T.accent, display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                <Check size={12} /> hochgeladen
              </span>
            )}
          </div>
          <div style={{ fontSize: 12, color: T.textMuted, marginBottom: 8 }}>{s.hint}</div>
          <UploadZone onFile={(f) => upd(s.key, f.name)} />
        </div>
      ))}
    </Card>
  );
}

/* 6 — Tools */
function ToolsPanel({ data, setData }) {
  const t = data.tools;
  const upd = (k, val) => setData(d => ({ ...d, tools: { ...d.tools, [k]: val } }));

  const groups = [
    { key: 'processors', label: 'Payment-Processors', opts: ['Stripe','PayPal','Klarna','Afterpay','Nuvei','Braintree','Affirm','Adyen','Sezzle','Shopify Payments','WooPayments','Wix Payments','Airwallex','Maverick','Other'] },
    { key: 'channels',   label: 'Sales-Kanäle',        opts: ['Shopify','Wix','WooCommerce','BigCommerce','Magento','eBay','Amazon','Walmart','TikTok','Other'] },
    { key: 'marketing',  label: 'Marketing-Plattformen', opts: ['Google','Facebook','Instagram','TikTok','Taboola','Outbrain','Other'] },
    { key: 'customerComms', label: 'Customer-Communication', opts: ['Gmail','Gorgias','Zendesk','Intercom','HelpScout','Reamaze','Kustomer','Other'] },
    { key: 'analytics',  label: 'User-Activity-Logs', opts: ['Amplitude','Mixpanel','FullStory','Hotjar','LogRocket','Other'] },
    { key: 'subscriptions', label: 'Subscription-Plattformen', opts: ['Recharge','Chargebee','Recurly','Stripe Billing','Other'] },
    { key: 'fraud',      label: 'Fraud-Prevention', opts: ['Forter','Riskified','Signifyd','Kount','SEON','Other'] },
  ];

  return (
    <Card>
      {groups.map((g, i) => (
        <div key={g.key} style={{ marginBottom: i === groups.length - 1 ? 0 : 22 }}>
          <div style={{ fontSize: 13, fontWeight: 600, color: T.textBody, marginBottom: 8 }}>{g.label}</div>
          <ChipGroup
            options={g.opts.map(o => ({ key: o.toLowerCase().replace(/\s+/g, '_'), label: o }))}
            selected={t[g.key] || []}
            onChange={val => upd(g.key, val)}
          />
        </div>
      ))}
    </Card>
  );
}

/* ============================================================
   MAIN — Automation-Optimization Section
   ============================================================ */
export function AutomationOptimizationSection() {
  const [active, setActive] = useState('profile');
  const { data, setData, scores, total } = useCompletionState();
  const sub = SUB_SECTIONS.find(s => s.key === active) || SUB_SECTIONS[0];

  return (
    <SectionShell
      activeKey="automation"
      title="Automation-Optimierung"
      hint="Alles an einem Ort. Jede ausgefüllte Section verbessert dein Win-Rate-Score."
      maxWidth={1100}
    >
      <ScoreHeader total={total} scores={scores} active={active} onNavigate={setActive} />

      <SectionIntro sub={sub} />

      {active === 'profile'       && <BusinessProfilePanel data={data} setData={setData} />}
      {active === 'policies'      && <PoliciesPanel data={data} setData={setData} />}
      {active === 'checkout'      && <CheckoutPanel data={data} setData={setData} />}
      {active === 'verifications' && <VerificationsPanel data={data} setData={setData} />}
      {active === 'visual'        && <VisualPanel data={data} setData={setData} />}
      {active === 'tools'         && <ToolsPanel data={data} setData={setData} />}

      <WizardNav active={active} onNavigate={setActive} />
    </SectionShell>
  );
}
