import React, { useState } from 'react';
import {
  ShieldCheck, TrendingDown, AlertTriangle, Gauge,
  Filter as FilterIcon, CalendarDays, Download, ArrowRight, PlayCircle,
} from 'lucide-react';
import SectionShell from './SectionShell';
import { Card, Explainer } from './primitives';
import { T } from '@/components/returns-settings/SettingsPageShell';

/* ============================================================
   Prevent — High-Risk-Transactions AI-Scan, bevor Chargeback
   entsteht. Analog zu Chargeflow's Prevent-Produkt.
   ============================================================ */

/* Monochrome Stage-Tints: Lila-Opacity-Skala (Hub-konsistent) */
const PREVENT_STAGES = [
  { key: 'pending',      label: 'Ausstehend',      tint: '#CBD5E1' },
  { key: 'open',         label: 'Offen',           tint: '#A5B4FC' },
  { key: 'verification', label: 'In Verifikation', tint: '#818CF8' },
  { key: 'closed',       label: 'Abgeschlossen',   tint: '#6366F1' },
];

const MOCK_TX = [
  { id: 'tx_001', source: 'Shopify', date: 'vor 4 Min',  orderId: '#45821', customer: 'Max Müller',  email: 'max@mail.de',   amount: 189.90, recommendation: 'review',  status: 'pending' },
  { id: 'tx_002', source: 'Shopify', date: 'vor 18 Min', orderId: '#45819', customer: 'Anna Berg',    email: 'anna@mail.de',  amount: 62.00,  recommendation: 'approve', status: 'open' },
  { id: 'tx_003', source: 'Stripe',  date: 'vor 1 Std',  orderId: '#45812', customer: 'Tim Rau',      email: 'tim@mail.de',   amount: 349.00, recommendation: 'refund',  status: 'verification' },
  { id: 'tx_004', source: 'PayPal',  date: 'gestern',    orderId: '#45798', customer: 'Lisa Schmidt', email: 'lisa@mail.de',  amount: 79.00,  recommendation: 'approve', status: 'closed' },
];

/* Recommendation: monochrom über Dot + Text statt farbiger Pill */
const RECO_STYLE = {
  approve: { label: 'Freigeben', dot: T.textFaint,               weight: 400 },
  review:  { label: 'Prüfen',    dot: T.accent,                  weight: 500 },
  refund:  { label: 'Erstatten', dot: T.accent, emphasis: true,  weight: 600 },
};

const STATUS_LABEL = {
  pending: 'Ausstehend', open: 'Offen', verification: 'Verifikation', closed: 'Abgeschlossen',
};

function KpiTile({ icon: Icon, label, value, sub, muted }) {
  return (
    <Card style={{ marginBottom: 0, padding: 18 }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 }}>
        <div
          style={{
            width: 30, height: 30, borderRadius: 8,
            background: T.accentSoft,
            display: 'flex', alignItems: 'center', justifyContent: 'center',
          }}
        >
          <Icon size={15} color={T.accent} strokeWidth={2} />
        </div>
      </div>
      <div style={{ fontSize: 22, fontWeight: 700, color: muted ? T.textMuted : T.text, letterSpacing: '-0.01em' }}>
        {value}
      </div>
      <div style={{ fontSize: 12, color: T.textMuted, marginTop: 2 }}>{label}</div>
      {sub && <div style={{ fontSize: 11, color: T.textFaint, marginTop: 8 }}>{sub}</div>}
    </Card>
  );
}

function ActivationBanner() {
  return (
    <div
      style={{
        position: 'relative',
        background: `linear-gradient(135deg, ${T.accentSoft} 0%, ${T.surface} 60%)`,
        border: `1px solid ${T.accentLine}`,
        borderRadius: 14,
        padding: 22,
        marginBottom: 20,
        overflow: 'hidden',
      }}
    >
      <div style={{ position: 'relative', display: 'flex', alignItems: 'flex-start', gap: 14 }}>
        <div
          style={{
            width: 38, height: 38, borderRadius: 10,
            background: T.accent,
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            flexShrink: 0,
          }}
        >
          <ShieldCheck size={18} color="#fff" strokeWidth={2} />
        </div>
        <div style={{ flex: 1 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4 }}>
            <span
              style={{
                fontSize: 10, fontWeight: 700, letterSpacing: '.06em',
                color: T.accentDark, background: T.accentTint,
                padding: '2px 7px', borderRadius: 4, textTransform: 'uppercase',
              }}
            >
              Beta
            </span>
            <span style={{ fontSize: 11, color: T.textFaint }}>Beschränkte Plätze</span>
          </div>
          <h2 style={{ fontSize: 17, fontWeight: 600, color: T.text, margin: 0 }}>
            Prevent aktivieren — stoppe Betrug bevor er entsteht
          </h2>
          <p style={{ fontSize: 13, color: T.textMuted, marginTop: 6, lineHeight: 1.55, maxWidth: 640 }}>
            Unsere AI analysiert jede eingehende Transaktion gegen deine historischen Chargeback-Muster und empfiehlt
            Freigabe, Prüfung oder sofortigen Refund — bevor aus dem Kauf ein Streit wird.
          </p>
          <div style={{ display: 'flex', gap: 10, marginTop: 14, alignItems: 'center' }}>
            <button
              style={{
                padding: '9px 16px',
                fontSize: 13, fontWeight: 600,
                color: '#fff', background: T.accent,
                border: 'none', borderRadius: 8, cursor: 'pointer',
                display: 'inline-flex', alignItems: 'center', gap: 6,
              }}
            >
              Jetzt aktivieren <ArrowRight size={14} />
            </button>
            <button
              style={{
                padding: '9px 14px',
                fontSize: 13, fontWeight: 500,
                color: T.textBody, background: T.surface,
                border: `1px solid ${T.lineStrong}`, borderRadius: 8, cursor: 'pointer',
                display: 'inline-flex', alignItems: 'center', gap: 6,
              }}
            >
              <PlayCircle size={14} /> Demo-Video ansehen
            </button>
            <span style={{ fontSize: 12, color: T.textMuted, marginLeft: 4 }}>
              {'0,20 € pro analysierter Transaktion · erste 1.000 frei'}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}

export function PreventSection() {
  const [statusTab, setStatusTab] = useState('all');

  const tabs = [
    { key: 'all',          label: 'Alle'         },
    { key: 'flagged',      label: 'Flagged'      },
    { key: 'pending',      label: 'Ausstehend'   },
    { key: 'open',         label: 'Offen'        },
    { key: 'verification', label: 'Verifikation' },
    { key: 'closed',       label: 'Abgeschlossen'},
  ];

  const filtered = MOCK_TX.filter(t => {
    if (statusTab === 'all') return true;
    if (statusTab === 'flagged') return t.recommendation !== 'approve';
    return t.status === statusTab;
  });

  return (
    <SectionShell
      activeKey="prevent"
      title="Prevent"
      hint="AI-basierte Betrugserkennung, bevor die Transaktion zum Chargeback wird. Freigeben, prüfen oder proaktiv refunden."
      maxWidth={1400}
    >
      <ActivationBanner />

      {/* KPI-Overview — monochrom */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 12, marginBottom: 20 }}>
        <KpiTile icon={Gauge}         label="Analysierte Transaktionen" value="0"       sub="Count · Σ 0,00 €"       muted />
        <KpiTile icon={ShieldCheck}   label="Verluste verhindert"       value="0"       sub="Count · Σ 0,00 €"       muted />
        <KpiTile icon={TrendingDown}  label="Verpasste Einsparungen"    value="0"       sub="Count · Σ 0,00 €"       muted />
        <KpiTile icon={AlertTriangle} label="Risiko-Exposure"           value="Niedrig" sub="basierend auf Pipeline"        />
      </div>

      {/* Transactions Pipeline — horizontale Progress-Bar */}
      <Card>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 14 }}>
          <div style={{ fontSize: 14, fontWeight: 600, color: T.text }}>Transaktions-Pipeline</div>
          <span style={{ fontSize: 11.5, color: T.textFaint }}>Letztes Update: gerade eben</span>
        </div>
        <div style={{ display: 'flex', gap: 3, height: 6, borderRadius: 999, overflow: 'hidden', background: T.softer, marginBottom: 16 }}>
          {PREVENT_STAGES.map((s, i) => (
            <div key={s.key} style={{ flex: i === 1 ? 2 : 1, background: s.tint, borderRadius: 999 }} />
          ))}
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 12 }}>
          {PREVENT_STAGES.map((s) => (
            <div key={s.key} style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                <span style={{ width: 6, height: 6, borderRadius: 999, background: s.tint }} />
                <span style={{ fontSize: 12, color: T.textMuted }}>{s.label}</span>
              </div>
              <span style={{ fontSize: 22, fontWeight: 700, color: T.text, letterSpacing: '-0.01em' }}>0</span>
            </div>
          ))}
        </div>
      </Card>

      {/* Transaktions-Tabelle */}
      <Card style={{ padding: 0 }}>
        {/* Tabs */}
        <div style={{ display: 'flex', gap: 2, padding: '4px 16px 0', borderBottom: `1px solid ${T.lineFaint}` }}>
          {tabs.map(t => {
            const is = statusTab === t.key;
            return (
              <button
                key={t.key}
                onClick={() => setStatusTab(t.key)}
                style={{
                  padding: '11px 14px 13px',
                  fontSize: 13, fontWeight: is ? 600 : 500,
                  color: is ? T.accent : T.textMuted,
                  background: 'transparent',
                  border: 'none',
                  borderBottom: `2px solid ${is ? T.accent : 'transparent'}`,
                  marginBottom: -1,
                  cursor: 'pointer',
                }}
              >
                {t.label}
              </button>
            );
          })}
        </div>

        {/* Toolbar */}
        <div
          style={{
            display: 'flex', alignItems: 'center', gap: 10,
            padding: '12px 20px',
            borderBottom: `1px solid ${T.lineFaint}`,
            background: T.soft,
          }}
        >
          <button style={{ display: 'inline-flex', alignItems: 'center', gap: 6, padding: '6px 10px', fontSize: 12.5, color: T.textBody, background: T.surface, border: `1px solid ${T.lineStrong}`, borderRadius: 6, cursor: 'pointer' }}>
            <FilterIcon size={13} /> Filter
          </button>
          <button style={{ display: 'inline-flex', alignItems: 'center', gap: 6, padding: '6px 10px', fontSize: 12.5, color: T.textBody, background: T.surface, border: `1px solid ${T.lineStrong}`, borderRadius: 6, cursor: 'pointer' }}>
            <CalendarDays size={13} /> Gesamter Zeitraum
          </button>
          <div style={{ marginLeft: 'auto', display: 'flex', gap: 8 }}>
            <button style={{ display: 'inline-flex', alignItems: 'center', gap: 6, padding: '6px 10px', fontSize: 12.5, color: T.textBody, background: T.surface, border: `1px solid ${T.lineStrong}`, borderRadius: 6, cursor: 'pointer' }}>
              <Download size={13} /> Export
            </button>
          </div>
        </div>

        {/* Header */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: '110px 110px 100px 1fr 180px 100px 130px 120px',
            padding: '10px 20px',
            fontSize: 11, fontWeight: 600, color: T.textFaint,
            textTransform: 'uppercase', letterSpacing: '.04em',
            borderBottom: `1px solid ${T.lineFaint}`,
          }}
        >
          <span>Quelle</span>
          <span>Datum</span>
          <span>Order-ID</span>
          <span>Kunde</span>
          <span>E-Mail</span>
          <span style={{ textAlign: 'right' }}>Betrag</span>
          <span>Empfehlung</span>
          <span>Status</span>
        </div>

        {filtered.length === 0 ? (
          <div style={{ padding: '48px 24px', textAlign: 'center' }}>
            <AlertTriangle size={28} color={T.textFaint} style={{ margin: '0 auto 10px', opacity: 0.7 }} />
            <div style={{ fontSize: 13, fontWeight: 500, color: T.text }}>Keine Transaktionen gefunden</div>
            <div style={{ fontSize: 12, color: T.textMuted, marginTop: 2 }}>
              Passe deine Filter an oder starte die Prevent-Analyse.
            </div>
          </div>
        ) : (
          filtered.map((tx, i) => {
            const reco = RECO_STYLE[tx.recommendation];
            return (
              <div
                key={tx.id}
                style={{
                  display: 'grid',
                  gridTemplateColumns: '110px 110px 100px 1fr 180px 100px 130px 120px',
                  alignItems: 'center',
                  padding: '12px 20px', fontSize: 13,
                  borderBottom: i === filtered.length - 1 ? 'none' : `1px solid ${T.lineFaint}`,
                }}
              >
                <span style={{ color: T.textMuted }}>{tx.source}</span>
                <span style={{ color: T.textFaint, fontSize: 11.5 }}>{tx.date}</span>
                <code style={{ fontSize: 11.5, color: T.textMuted, fontFamily: 'ui-monospace, monospace' }}>{tx.orderId}</code>
                <span style={{ color: T.text, fontWeight: 500 }}>{tx.customer}</span>
                <span style={{ color: T.textMuted, fontSize: 12.5, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{tx.email}</span>
                <span style={{ color: T.text, fontWeight: 600, textAlign: 'right' }}>
                  {tx.amount.toLocaleString('de-DE', { style: 'currency', currency: 'EUR' })}
                </span>
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                  <span style={{ width: 6, height: 6, borderRadius: 999, background: reco.dot, flexShrink: 0 }} />
                  <span style={{
                    fontSize: 12.5,
                    fontWeight: reco.weight,
                    color: reco.emphasis ? T.text : T.textBody,
                  }}>
                    {reco.label}
                  </span>
                </span>
                <span style={{ color: T.textMuted, fontSize: 12.5 }}>{STATUS_LABEL[tx.status]}</span>
              </div>
            );
          })
        )}
      </Card>
    </SectionShell>
  );
}
