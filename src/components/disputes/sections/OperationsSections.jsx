import React, { useState } from 'react';
import { Clock, Zap, ShieldCheck, TrendingUp, ArrowRight, MoreHorizontal, PlayCircle, Sparkles } from 'lucide-react';
import {
  AreaChart, Area, BarChart, Bar,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
} from 'recharts';
import SectionShell from './SectionShell';
import { Card, Explainer, SectionGroup } from './primitives';
import { T } from '@/components/returns-settings/SettingsPageShell';

/* ============================================================
   Pipeline — 4-Spalten-Kanban
   ============================================================ */
const MOCK_DISPUTES = [
  { id: 'dp_001', stage: 'processing', customer: 'J. Becker',   amount: 89.90,  reason: 'Not Received',      processor: 'Stripe', dueDays: 6 },
  { id: 'dp_002', stage: 'processing', customer: 'S. Meyer',    amount: 129.00, reason: 'Fraudulent',        processor: 'Stripe', dueDays: 3 },
  { id: 'dp_003', stage: 'bank',       customer: 'A. Klein',    amount: 349.00, reason: 'Not As Described',  processor: 'PayPal', dueDays: 14 },
  { id: 'dp_004', stage: 'buyer',      customer: 'M. Weber',    amount: 59.00,  reason: 'Duplicate Charge',  processor: 'Klarna', dueDays: 2 },
  { id: 'dp_005', stage: 'optimize',   customer: 'L. Schmidt',  amount: 199.00, reason: 'Unauthorized',      processor: 'Stripe', dueDays: 1 },
];

/* Stages monochromiert: Dispute-Stage als Lila-Intensität (Hub-Stil) */
const STAGES = [
  { key: 'optimize',   label: 'In Optimierung', tint: '#6366F1', intensity: 1.0 }, // voll lila = aktion erforderlich
  { key: 'processing', label: 'In Bearbeitung', tint: '#818CF8', intensity: 0.7 },
  { key: 'bank',       label: 'Bank Review',    tint: '#A5B4FC', intensity: 0.5 },
  { key: 'buyer',      label: 'Käufer-Review',  tint: '#CBD5E1', intensity: 0.4 },
];

function DisputeCard({ d }) {
  const [hov, setHov] = useState(false);
  const stage = STAGES.find(s => s.key === d.stage);
  const urgent = d.dueDays <= 2;
  return (
    <div
      onMouseEnter={() => setHov(true)}
      onMouseLeave={() => setHov(false)}
      style={{
        background: T.surface,
        border: `1px solid ${T.lineStrong}`,
        borderRadius: 10,
        padding: 12,
        marginBottom: 8,
        boxShadow: hov ? T.shadowCardHover : T.shadowCard,
        transform: hov ? 'translateY(-1px)' : 'translateY(0)',
        transition: 'all 180ms cubic-bezier(.2,.8,.2,1)',
        cursor: 'pointer',
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 6 }}>
        <span style={{ fontSize: 11, fontWeight: 600, color: T.textFaint, letterSpacing: '.04em', textTransform: 'uppercase' }}>
          #{d.id.slice(-4).toUpperCase()}
        </span>
        {urgent && (
          <span
            style={{
              fontSize: 10, fontWeight: 700, letterSpacing: '.03em',
              color: T.text, background: T.softer,
              padding: '2px 6px', borderRadius: 999,
              display: 'inline-flex', alignItems: 'center', gap: 4,
            }}
          >
            <span style={{ width: 4, height: 4, borderRadius: 999, background: T.accent }} />
            {d.dueDays}T
          </span>
        )}
      </div>
      <div style={{ fontSize: 14, fontWeight: 600, color: T.text }}>{d.customer}</div>
      <div style={{ fontSize: 12, color: T.textMuted, marginTop: 2 }}>{d.reason}</div>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginTop: 10 }}>
        <span style={{ fontSize: 13, fontWeight: 600, color: T.text }}>
          {d.amount.toLocaleString('de-DE', { style: 'currency', currency: 'EUR' })}
        </span>
        <span style={{ fontSize: 11, color: T.textFaint }}>{d.processor}</span>
      </div>
    </div>
  );
}

function PipelineColumn({ stage, disputes }) {
  const items = disputes.filter(d => d.stage === stage.key);
  const total = items.reduce((s, d) => s + d.amount, 0);
  return (
    <div
      style={{
        background: T.soft,
        border: `1px solid ${T.lineFaint}`,
        borderRadius: 12,
        padding: 12,
        display: 'flex', flexDirection: 'column',
        minHeight: 340,
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 10, padding: '2px 4px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <span style={{ width: 6, height: 6, borderRadius: 999, background: stage.tint }} />
          <span style={{ fontSize: 12.5, fontWeight: 600, color: T.text }}>{stage.label}</span>
          <span
            style={{
              fontSize: 11, fontWeight: 600, color: T.textFaint,
              background: T.surface,
              padding: '1px 6px', borderRadius: 999,
              border: `1px solid ${T.lineStrong}`,
            }}
          >
            {items.length}
          </span>
        </div>
        <MoreHorizontal size={14} color={T.textFaint} style={{ cursor: 'pointer' }} />
      </div>
      <div style={{ fontSize: 11, color: T.textMuted, padding: '0 4px 10px', borderBottom: `1px dashed ${T.lineFaint}`, marginBottom: 10 }}>
        Σ {total.toLocaleString('de-DE', { style: 'currency', currency: 'EUR' })}
      </div>
      <div style={{ flex: 1 }}>
        {items.length === 0 ? (
          <div style={{ fontSize: 12, color: T.textFaint, textAlign: 'center', padding: '24px 0' }}>
            Keine Disputes
          </div>
        ) : (
          items.map(d => <DisputeCard key={d.id} d={d} />)
        )}
      </div>
    </div>
  );
}

/* Horizontal Stage-Progress-Bar (Chargeflow-Style) */
function StageProgressBar({ disputes }) {
  const counts = STAGES.map(s => ({
    ...s,
    count: disputes.filter(d => d.stage === s.key).length,
  }));
  const total = counts.reduce((s, c) => s + c.count, 0) || 1;

  return (
    <div
      style={{
        background: T.surface,
        border: `1px solid ${T.lineStrong}`,
        borderRadius: 12,
        padding: '22px 24px',
        marginBottom: 16,
        boxShadow: T.shadowCard,
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 14 }}>
        <h3 style={{ fontSize: 15, fontWeight: 600, color: T.text, margin: 0 }}>Disputes Pipeline</h3>
        <span style={{ fontSize: 12, color: T.textFaint }}>
          {total} {total === 1 ? 'offener Fall' : 'offene Fälle'}
        </span>
      </div>

      <div style={{ display: 'flex', gap: 3, height: 6, borderRadius: 999, overflow: 'hidden', background: T.softer, marginBottom: 18 }}>
        {counts.map((c) => (
          <div
            key={c.key}
            style={{
              flex: c.count > 0 ? c.count : 0.15,
              minWidth: c.count > 0 ? 6 : 3,
              background: c.count > 0 ? c.tint : T.softer,
              borderRadius: 999,
              transition: 'flex 240ms ease',
            }}
            title={`${c.label}: ${c.count}`}
          />
        ))}
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 12 }}>
        {counts.map((c) => (
          <div key={c.key} style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
              <span style={{ width: 6, height: 6, borderRadius: 999, background: c.tint }} />
              <span style={{ fontSize: 12, color: T.textMuted }}>{c.label}</span>
            </div>
            <span style={{ fontSize: 22, fontWeight: 700, color: T.text, letterSpacing: '-0.01em' }}>{c.count}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

export function PipelineSection() {
  const [view, setView] = useState('kanban');

  return (
    <SectionShell
      activeKey="pipeline"
      title="Pipeline"
      hint="Alle offenen Disputes auf einen Blick. Jede Karte zeigt Fälligkeit, Betrag und Grund."
      maxWidth={1400}
    >
      <StageProgressBar disputes={MOCK_DISPUTES} />

      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 }}>
        <div style={{ fontSize: 13, fontWeight: 600, color: T.text }}>Board-Ansicht</div>
        <div style={{ display: 'flex', gap: 4, padding: 3, background: T.softer, borderRadius: 8 }}>
          {[
            { key: 'kanban', label: 'Kanban' },
            { key: 'list',   label: 'Liste' },
          ].map((v) => {
            const active = view === v.key;
            return (
              <button
                key={v.key}
                onClick={() => setView(v.key)}
                style={{
                  padding: '5px 12px', fontSize: 12, fontWeight: active ? 600 : 500,
                  background: active ? T.surface : 'transparent',
                  color: active ? T.text : T.textMuted,
                  border: 'none', borderRadius: 6, cursor: 'pointer',
                  boxShadow: active ? '0 1px 2px rgba(15,23,42,0.05)' : 'none',
                }}
              >
                {v.label}
              </button>
            );
          })}
        </div>
      </div>

      {view === 'kanban' && (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 12 }}>
          {STAGES.map(s => (
            <PipelineColumn key={s.key} stage={s} disputes={MOCK_DISPUTES} />
          ))}
        </div>
      )}

      {view === 'list' && (
        <Card style={{ padding: 0 }}>
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: '80px 1fr 120px 140px 120px 80px',
              padding: '12px 20px',
              fontSize: 11, fontWeight: 600, color: T.textFaint,
              textTransform: 'uppercase', letterSpacing: '.04em',
              borderBottom: `1px solid ${T.lineFaint}`,
              background: T.soft,
            }}
          >
            <span>ID</span>
            <span>Kunde</span>
            <span>Grund</span>
            <span>Stage</span>
            <span>Processor</span>
            <span style={{ textAlign: 'right' }}>Betrag</span>
          </div>
          {MOCK_DISPUTES.map((d, i) => {
            const stage = STAGES.find(s => s.key === d.stage);
            return (
              <div
                key={d.id}
                style={{
                  display: 'grid',
                  gridTemplateColumns: '80px 1fr 120px 140px 120px 80px',
                  alignItems: 'center',
                  padding: '12px 20px', fontSize: 13,
                  borderBottom: i === MOCK_DISPUTES.length - 1 ? 'none' : `1px solid ${T.lineFaint}`,
                }}
              >
                <code style={{ fontSize: 11.5, color: T.textMuted, fontFamily: 'ui-monospace, monospace' }}>
                  #{d.id.slice(-4).toUpperCase()}
                </code>
                <span style={{ color: T.text, fontWeight: 500 }}>{d.customer}</span>
                <span style={{ color: T.textMuted }}>{d.reason}</span>
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                  <span style={{ width: 6, height: 6, borderRadius: 999, background: stage?.tint }} />
                  <span style={{ color: T.textBody, fontSize: 12.5 }}>{stage?.label}</span>
                </span>
                <span style={{ color: T.textMuted, fontSize: 12.5 }}>{d.processor}</span>
                <span style={{ color: T.text, fontWeight: 600, textAlign: 'right' }}>
                  {d.amount.toLocaleString('de-DE', { style: 'currency', currency: 'EUR' })}
                </span>
              </div>
            );
          })}
        </Card>
      )}
    </SectionShell>
  );
}

/* ============================================================
   Pre-Chargeback-Alerts
   ============================================================ */
export function AlertsSection() {
  const stats = [
    { label: 'Alerts diesen Monat',    value: '42',      sub: '+8 vs. Vormonat', icon: Zap         },
    { label: 'Chargebacks verhindert', value: '38',      sub: '90,4 % Quote',    icon: ShieldCheck },
    { label: 'Gesparte Gebühren',      value: '1.842 €', sub: 'letzte 30 Tage',  icon: TrendingUp  },
    { label: 'Ø Reaktionszeit',        value: '6 Min',   sub: 'auto-refund',     icon: Clock       },
  ];

  const mockAlerts = [
    { id: 'al_001', time: 'vor 12 Min', customer: 'anne.h@gmail.com', amount: 89.90, processor: 'Stripe', descriptor: 'ACME*SHOP',  status: 'refunded' },
    { id: 'al_002', time: 'vor 1 Std',  customer: 'mathias.k@web.de', amount: 129.00, processor: 'Stripe', descriptor: 'ACME*SHOP',  status: 'pending' },
    { id: 'al_003', time: 'vor 3 Std',  customer: 'laura.s@gmx.de',   amount: 59.00,  processor: 'Klarna', descriptor: 'ACME*KLARNA', status: 'refunded' },
    { id: 'al_004', time: 'gestern',    customer: 'tim.r@outlook.de', amount: 349.00, processor: 'PayPal', descriptor: 'ACME*PAYPAL', status: 'prevented' },
  ];

  /* Status monochromiert: Accent-Füllung kommt aus Dot, nicht aus Pill */
  const statusColor = {
    refunded:  { label: 'Rückerstattet', dot: T.accent    },
    pending:   { label: 'Ausstehend',    dot: T.textFaint },
    prevented: { label: 'Verhindert',    dot: T.accent    },
  };

  /* Prevention-Trend (Chargeflow-inspired: Count + EUR per Tag) */
  const trendData = [
    { d: '24. Mär', prevented: 3, losses: 1 },
    { d: '28. Mär', prevented: 5, losses: 0 },
    { d: '02. Apr', prevented: 2, losses: 1 },
    { d: '06. Apr', prevented: 7, losses: 0 },
    { d: '10. Apr', prevented: 6, losses: 1 },
    { d: '14. Apr', prevented: 9, losses: 0 },
    { d: '18. Apr', prevented: 6, losses: 1 },
    { d: '22. Apr', prevented: 5, losses: 0 },
  ];
  const reasonData = [
    { reason: 'Nicht erhalten', count: 14 },
    { reason: 'Unautorisiert',  count: 11 },
    { reason: 'Nicht beschr.',  count: 9  },
    { reason: 'Duplikat',       count: 5  },
    { reason: 'Abo-Storno',     count: 3  },
  ];

  return (
    <SectionShell
      activeKey="alerts"
      title="Pre-Chargeback-Alerts"
      hint="Alerts kommen früher als offizielle Chargebacks. Wir refunden automatisch — bevor der Case eskaliert."
      maxWidth={1200}
    >
      {/* Activation-Card (wenn Service nicht aktiv wäre) */}
      <div
        style={{
          position: 'relative',
          background: `linear-gradient(135deg, ${T.accentSoft} 0%, ${T.surface} 65%)`,
          border: `1px solid ${T.accentLine}`,
          borderRadius: 14,
          padding: 22,
          marginBottom: 20,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'flex-start', gap: 14 }}>
          <div
            style={{
              width: 38, height: 38, borderRadius: 10,
              background: T.accent,
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              flexShrink: 0,
            }}
          >
            <Sparkles size={18} color="#fff" strokeWidth={2} />
          </div>
          <div style={{ flex: 1 }}>
            <h2 style={{ fontSize: 17, fontWeight: 600, color: T.text, margin: 0 }}>
              {'In den letzten 30 Tagen hätten 44 Chargebacks verhindert werden können'}
            </h2>
            <p style={{ fontSize: 13, color: T.textMuted, marginTop: 6, lineHeight: 1.55, maxWidth: 640 }}>
              Aktiviere Pre-Chargeback-Alerts, um Transaktionen automatisch zu refunden, bevor sie als Chargeback registriert werden.
            </p>
            <ul style={{ listStyle: 'none', padding: 0, margin: '12px 0 0', display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 6 }}>
              {[
                'Chargeback-Gebühren sparen (Ø 15 € / Case)',
                'Dispute-Ratio unter Visa VAMP-Schwelle halten',
                'Kartennetze-Strafen vermeiden',
                'Bezahlung nur pro erfolgreichem Refund',
              ].map((b) => (
                <li key={b} style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 12.5, color: T.textBody }}>
                  <span style={{ width: 4, height: 4, borderRadius: 999, background: T.accent, flexShrink: 0 }} />
                  {b}
                </li>
              ))}
            </ul>
            <div style={{ display: 'flex', gap: 10, marginTop: 14, alignItems: 'center' }}>
              <button
                style={{
                  padding: '9px 16px', fontSize: 13, fontWeight: 600,
                  color: '#fff', background: T.accent,
                  border: 'none', borderRadius: 8, cursor: 'pointer',
                  display: 'inline-flex', alignItems: 'center', gap: 6,
                }}
              >
                Alerts aktivieren <ArrowRight size={14} />
              </button>
              <button
                style={{
                  padding: '9px 14px', fontSize: 13, fontWeight: 500,
                  color: T.textBody, background: T.surface,
                  border: `1px solid ${T.lineStrong}`, borderRadius: 8, cursor: 'pointer',
                  display: 'inline-flex', alignItems: 'center', gap: 6,
                }}
              >
                <PlayCircle size={14} /> So funktioniert's
              </button>
              <span style={{ fontSize: 12, color: T.textMuted, marginLeft: 4 }}>{'29 € pro verhindertem Chargeback'}</span>
            </div>
          </div>
        </div>
      </div>

      {/* KPI-Row — monochrom: lila Icon-Badge + grauer Content */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 12, marginBottom: 20 }}>
        {stats.map(s => {
          const Ic = s.icon;
          return (
            <Card key={s.label} style={{ marginBottom: 0, padding: 18 }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 10 }}>
                <div
                  style={{
                    width: 30, height: 30, borderRadius: 8,
                    background: T.accentSoft,
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                  }}
                >
                  <Ic size={15} color={T.accent} strokeWidth={2} />
                </div>
              </div>
              <div style={{ fontSize: 22, fontWeight: 700, color: T.text, letterSpacing: '-0.01em' }}>{s.value}</div>
              <div style={{ fontSize: 12, color: T.textMuted, marginTop: 2 }}>{s.label}</div>
              <div style={{ fontSize: 11, color: T.textFaint, marginTop: 8 }}>{s.sub}</div>
            </Card>
          );
        })}
      </div>

      {/* Charts: Prevention Trend + Alerts by Reason */}
      <div style={{ display: 'grid', gridTemplateColumns: '1.6fr 1fr', gap: 12, marginBottom: 20 }}>
        <Card style={{ marginBottom: 0, padding: 20 }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 10 }}>
            <div>
              <div style={{ fontSize: 13.5, fontWeight: 600, color: T.text }}>Chargebacks-Prävention-Trend</div>
              <div style={{ fontSize: 11.5, color: T.textFaint, marginTop: 2 }}>Letzte 30 Tage</div>
            </div>
            <span
              style={{
                fontSize: 11, fontWeight: 600, color: T.accentDark,
                background: T.accentSoft, padding: '3px 8px', borderRadius: 999,
                border: `1px solid ${T.accentLine}`,
              }}
            >
              +12% vs. Vormonat
            </span>
          </div>
          <div style={{ height: 180 }}>
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={trendData} margin={{ top: 6, right: 4, left: -12, bottom: 0 }}>
                <defs>
                  <linearGradient id="prevGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor={T.accent} stopOpacity={0.35} />
                    <stop offset="100%" stopColor={T.accent} stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke={T.lineFaint} />
                <XAxis dataKey="d" axisLine={false} tickLine={false} tick={{ fontSize: 11, fill: T.textFaint }} />
                <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 11, fill: T.textFaint }} />
                <Tooltip
                  contentStyle={{ background: T.surface, border: `1px solid ${T.lineStrong}`, borderRadius: 8, fontSize: 12 }}
                  labelStyle={{ color: T.text, fontWeight: 600 }}
                />
                <Area type="monotone" dataKey="prevented" name="Verhindert" stroke={T.accent} strokeWidth={2} fill="url(#prevGrad)" />
                <Area type="monotone" dataKey="losses"    name="Verloren"   stroke={T.textFaint} strokeWidth={1.5} fill="none" strokeDasharray="4 3" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card style={{ marginBottom: 0, padding: 20 }}>
          <div style={{ fontSize: 13.5, fontWeight: 600, color: T.text, marginBottom: 4 }}>Alerts nach Grund</div>
          <div style={{ fontSize: 11.5, color: T.textFaint, marginBottom: 10 }}>Letzte 90 Tage</div>
          <div style={{ height: 180 }}>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={reasonData} layout="vertical" margin={{ top: 4, right: 8, left: -10, bottom: 0 }}>
                <CartesianGrid horizontal={false} stroke={T.lineFaint} />
                <XAxis type="number" axisLine={false} tickLine={false} tick={{ fontSize: 11, fill: T.textFaint }} />
                <YAxis type="category" dataKey="reason" axisLine={false} tickLine={false} tick={{ fontSize: 11, fill: T.textMuted }} width={95} />
                <Tooltip
                  contentStyle={{ background: T.surface, border: `1px solid ${T.lineStrong}`, borderRadius: 8, fontSize: 12 }}
                  cursor={{ fill: T.softer }}
                />
                <Bar dataKey="count" name="Fälle" fill={T.accent} radius={[0, 4, 4, 0]} barSize={12} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>
      </div>

      {/* Alerts-Tabelle */}
      <Card style={{ padding: 0 }}>
        <div
          style={{
            padding: '14px 20px',
            borderBottom: `1px solid ${T.lineFaint}`,
            display: 'flex', alignItems: 'center', justifyContent: 'space-between',
          }}
        >
          <div style={{ fontSize: 14, fontWeight: 600, color: T.text }}>Letzte Alerts</div>
          <button
            style={{
              fontSize: 12, color: T.accent, fontWeight: 500,
              background: 'none', border: 'none', cursor: 'pointer',
              display: 'flex', alignItems: 'center', gap: 4,
            }}
          >
            Alle anzeigen <ArrowRight size={12} />
          </button>
        </div>
        <div>
          {mockAlerts.map((a, i) => {
            const st = statusColor[a.status];
            return (
              <div
                key={a.id}
                style={{
                  display: 'grid',
                  gridTemplateColumns: '100px 1fr 100px 110px 110px 110px',
                  alignItems: 'center',
                  padding: '14px 20px',
                  borderBottom: i === mockAlerts.length - 1 ? 'none' : `1px solid ${T.lineFaint}`,
                  fontSize: 13,
                }}
              >
                <span style={{ color: T.textFaint, fontSize: 11.5 }}>{a.time}</span>
                <span style={{ color: T.text, fontWeight: 500 }}>{a.customer}</span>
                <span style={{ color: T.text, fontWeight: 600, textAlign: 'right' }}>
                  {a.amount.toLocaleString('de-DE', { style: 'currency', currency: 'EUR' })}
                </span>
                <span style={{ color: T.textMuted, textAlign: 'center' }}>{a.processor}</span>
                <span style={{ color: T.textMuted, fontFamily: 'ui-monospace, monospace', fontSize: 11.5 }}>{a.descriptor}</span>
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                  <span style={{ width: 6, height: 6, borderRadius: 999, background: st.dot, flexShrink: 0 }} />
                  <span style={{ fontSize: 12, color: T.textBody }}>{st.label}</span>
                </span>
              </div>
            );
          })}
        </div>
      </Card>
    </SectionShell>
  );
}
