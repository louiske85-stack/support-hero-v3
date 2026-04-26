import React, { useState } from 'react';
import { MoreHorizontal, ExternalLink } from 'lucide-react';
import SectionShell from './SectionShell';
import { Card } from './primitives';
import { T } from '@/components/returns-settings/SettingsPageShell';
import { getProviderDisputeUrl, getProviderLabel, openProviderDispute } from '../providerLinks';

function WorkLink({ provider, disputeId, compact = false }) {
  const [hov, setHov] = useState(false);
  const url = getProviderDisputeUrl(provider, disputeId);
  if (!url) return null;
  return (
    <button
      onClick={(e) => { e.stopPropagation(); openProviderDispute(provider, disputeId); }}
      onMouseEnter={() => setHov(true)}
      onMouseLeave={() => setHov(false)}
      title={`Beim ${getProviderLabel(provider)} bearbeiten`}
      style={{
        display: 'inline-flex', alignItems: 'center', gap: 5,
        padding: compact ? '3px 8px' : '5px 10px',
        fontSize: compact ? 11.5 : 12,
        fontWeight: 500,
        border: `1px solid ${hov ? '#CBD5E1' : T.lineStrong}`,
        background: hov ? T.soft : T.surface,
        color: hov ? T.text : T.textBody,
        borderRadius: 6, cursor: 'pointer', fontFamily: 'inherit',
        transition: 'all 120ms ease',
      }}
    >
      Arbeiten
      <ExternalLink size={compact ? 10 : 11} strokeWidth={2} />
    </button>
  );
}

/* ============================================================
   Pipeline — 4-Spalten-Kanban
   ============================================================ */
const MOCK_DISPUTES = [
  { id: 'dp_001', stage: 'processing', customer: 'J. Becker',   amount: 89.90,  reason: 'Not Received',      processor: 'Stripe', dueDays: 6 },
  { id: 'dp_002', stage: 'processing', customer: 'S. Meyer',    amount: 129.00, reason: 'Fraudulent',        processor: 'Stripe', dueDays: 3 },
  { id: 'dp_003', stage: 'bank',       customer: 'A. Klein',    amount: 349.00, reason: 'Not As Described',  processor: 'PayPal', dueDays: 14 },
  { id: 'dp_004', stage: 'buyer',      customer: 'M. Weber',    amount: 59.00,  reason: 'Duplicate Charge',  processor: 'Klarna', dueDays: 2 },
  { id: 'dp_005', stage: 'review',     customer: 'L. Schmidt',  amount: 199.00, reason: 'Unauthorized',      processor: 'Stripe', dueDays: 1 },
];

/* Stages: 4-stufiger Bearbeitungs-Workflow (Monitor → Bearbeiten → Überarbeiten → Abschicken) */
const STAGES = [
  { key: 'processing', label: 'In Bearbeitung', tint: '#818CF8' },
  { key: 'review',     label: 'Zu Überarbeiten', tint: '#6366F1' },
  { key: 'bank',       label: 'Bank Review',    tint: '#A5B4FC' },
  { key: 'buyer',      label: 'Käufer-Review',  tint: '#CBD5E1' },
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
      <div style={{
        marginTop: 10, paddingTop: 10, borderTop: `1px dashed ${T.lineFaint}`,
        display: 'flex', justifyContent: 'flex-end',
        opacity: hov ? 1 : 0.65, transition: 'opacity 120ms ease',
      }}>
        <WorkLink provider={d.processor} disputeId={d.id} compact />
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
              gridTemplateColumns: '80px 1fr 120px 140px 120px 100px 120px',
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
            <span />
          </div>
          {MOCK_DISPUTES.map((d, i) => {
            const stage = STAGES.find(s => s.key === d.stage);
            return (
              <div
                key={d.id}
                style={{
                  display: 'grid',
                  gridTemplateColumns: '80px 1fr 120px 140px 120px 100px 120px',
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
                <span style={{ textAlign: 'right' }}>
                  <WorkLink provider={d.processor} disputeId={d.id} compact />
                </span>
              </div>
            );
          })}
        </Card>
      )}
    </SectionShell>
  );
}
